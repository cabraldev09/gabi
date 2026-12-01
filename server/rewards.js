// Fidelidade, indique uma amiga e vale-presente. Todo valor é calculado e conferido aqui no servidor.
// - Fidelidade: a cada R$ 300 em pedidos pagos, um cupom de R$ 20 (preso ao WhatsApp da cliente, 90 dias).
// - Indicação: o código AMIGA-xxxxx dá 10% na primeira compra; quem indicou ganha R$ 15 quando a compra for paga.
// - Vale-presente: comprado no site (R$ 50, 100, 150 ou 300); vira um código VALE-xxxx-xxxx com saldo, válido 1 ano.
const crypto = require('crypto');
const { httpError } = require('./http');

const RULES = {
  loyalty: { blockCents: 30000, rewardCents: 2000, days: 90 },
  referral: { friendPct: 10, rewardCents: 1500, days: 90 },
  giftcard: { values: [50, 100, 150, 300], days: 365 },
};
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rand = (n) => Array.from(crypto.randomBytes(n), (b) => ALPHA[b % ALPHA.length]).join('');
const brl = (c) => 'R$ ' + (c / 100).toFixed(2).replace('.', ',');

function create({ db, orders }) {
  const q = (sql) => db.prepare(sql);
  const now = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const inDays = (d) => new Date(Date.now() + d * 864e5).toISOString().replace(/\.\d+Z$/, 'Z');
  const phoneOf = (v) => { const p = orders.normPhone(v); return p.valid ? p.digits : null; };
  const config = async () => ({ loyalty: true, referral: true, giftcard: true, ...((await orders.getState('rewards', {})) || {}) });

  async function codeFor(phone) {
    const r = await q('SELECT code FROM customer_codes WHERE phone = ?').get(phone); if (r) return r.code;
    for (let i = 0; i < 5; i++) {
      const code = 'AMIGA-' + rand(5);
      try { await q('INSERT INTO customer_codes(phone, code, created_at) VALUES (?,?,?)').run(phone, code, now()); return code; } catch (e) { /* colisão: tenta outro */ }
    }
    throw httpError(500, 'Não foi possível gerar o código.');
  }

  // Resolve um código digitado no checkout. Devolve null se não for um código de recompensa (aí vale o cupom comum).
  // `preview` (prévia do carrinho) não conhece o telefone: confere o que dá e deixa o resto para a criação do pedido.
  async function resolve(raw, { phone, returning, subtotalCents, feeCents, digitalOnly, preview }) {
    const code = String(raw || '').trim().toUpperCase(); const cfg = await config();
    if (/^VALE-/.test(code)) {
      if (!cfg.giftcard) return { ok: false, msg: 'Vale-presente indisponível no momento.' };
      if (digitalOnly) return { ok: false, msg: 'O vale-presente não pode ser usado para comprar outro vale.' };
      const g = await q('SELECT * FROM giftcards WHERE code = ?').get(code);
      if (!g) return { ok: false, msg: 'Vale-presente não encontrado.' };
      if (g.expires_at < now()) return { ok: false, msg: 'Este vale-presente venceu.' };
      if (g.balance_cents <= 0) return { ok: false, msg: 'Este vale-presente já foi usado por completo.' };
      const d = Math.min(Number(g.balance_cents), subtotalCents + feeCents);
      return { ok: true, kind: 'vale', code, discountCents: d, msg: `Vale-presente aplicado: ${brl(d)} (saldo ${brl(Number(g.balance_cents))}).`,
        async apply(orderCode) {
          const r = await q('UPDATE giftcards SET balance_cents = balance_cents - ? WHERE code = ? AND balance_cents >= ?').run(d, code, d);
          if (!r.changes) throw httpError(409, 'O saldo deste vale mudou. Confira e tente de novo.', { code: 'COUPON' });
          await q('INSERT INTO giftcard_uses(code, order_code, amount_cents, created_at) VALUES (?,?,?,?)').run(code, orderCode, d, now());
        } };
    }
    if (/^(FID|IND)-/.test(code)) {
      const c = await q('SELECT * FROM personal_coupons WHERE code = ?').get(code);
      if (!c) return { ok: false, msg: 'Cupom não encontrado.' };
      if (c.used_order) return { ok: false, msg: 'Este cupom já foi usado.' };
      if (c.expires_at < now()) return { ok: false, msg: 'Este cupom venceu.' };
      if (!preview && phone !== c.phone) return { ok: false, msg: 'Este cupom é pessoal: use o mesmo WhatsApp do pedido em que você ganhou.' };
      const d = Math.min(Number(c.value_cents), subtotalCents);
      return { ok: true, kind: c.kind, code, discountCents: d, pendingOwner: !!preview, msg: `Cupom de ${c.kind === 'fidelidade' ? 'fidelidade' : 'indicação'} aplicado: ${brl(d)}.`,
        async apply(orderCode) {
          const r = await q('UPDATE personal_coupons SET used_order = ? WHERE code = ? AND used_order IS NULL').run(orderCode, code);
          if (!r.changes) throw httpError(409, 'Este cupom acabou de ser usado.', { code: 'COUPON' });
        } };
    }
    if (/^AMIGA-/.test(code)) {
      if (!cfg.referral) return { ok: false, msg: 'Indicação indisponível no momento.' };
      const ref = await q('SELECT phone FROM customer_codes WHERE code = ?').get(code);
      if (!ref) return { ok: false, msg: 'Código de indicação não encontrado.' };
      if (digitalOnly) return { ok: false, msg: 'O código de amiga vale para doces, não para vale-presente.' };
      if (!preview && ref.phone === phone) return { ok: false, msg: 'Esse é o seu próprio código: mande para uma amiga usar.' };
      if (!preview && returning === true) return { ok: false, msg: 'O código de amiga é só para a primeira compra.' };
      const d = Math.round(subtotalCents * RULES.referral.friendPct / 100);
      return { ok: true, kind: 'amiga', code, discountCents: d, pendingFirst: !!preview, msg: `Código de amiga aplicado: ${RULES.referral.friendPct}% de desconto.`,
        async apply(orderCode) { await q('INSERT INTO referrals(order_code, referrer_phone, friend_phone, created_at) VALUES (?,?,?,?)').run(orderCode, ref.phone, phone, now()); } };
    }
    return null;
  }

  // códigos aleatórios: em caso (raríssimo) de repetição, tenta outro em vez de travar o pedido
  // db.tx aninhado vira SAVEPOINT: no Postgres, um INSERT que falha não derruba a transação do pedido
  async function insertUnique(make, run) { for (let i = 0; i < 5; i++) { const code = make(); if (await db.tx(() => run(code)).then(() => true, () => false)) return code; } throw new Error('não foi possível gerar um código único'); }
  async function issueCoupon(phone, kind, cents, days, sourceOrder) {
    return insertUnique(() => (kind === 'fidelidade' ? 'FID-' : 'IND-') + rand(6), (code) => q('INSERT INTO personal_coupons(code, phone, kind, value_cents, expires_at, source_order, created_at) VALUES (?,?,?,?,?,?,?)').run(code, phone, kind, cents, inDays(days), sourceOrder, now()));
  }
  // cada recompensa de um pedido acontece uma vez só, mesmo se o status voltar e avançar de novo
  const once = async (orderCode, kind) => (await q('INSERT INTO reward_events(order_code, kind, created_at) VALUES (?,?,?) ON CONFLICT DO NOTHING').run(orderCode, kind, now())).changes === 1;

  // chamado dentro da transação de syncOrder quando o pedido passa a "pago"
  async function onPaid(o) {
    const phone = phoneOf(o.customer && o.customer.whatsapp); if (!phone) return;
    const cfg = await config();
    const items = o.items || [];
    const vales = items.filter((i) => i.id === 'vale');
    if (vales.length && (await once(o.code, 'vale'))) {
      for (const it of vales) for (let k = 0; k < Math.max(1, Number(it.qty) || 1); k++) {
        const cents = Math.round(Number(it.price) * 100);
        await insertUnique(() => 'VALE-' + rand(4) + '-' + rand(4), (code) => q('INSERT INTO giftcards(code, order_code, initial_cents, balance_cents, to_name, message, buyer_phone, expires_at, created_at) VALUES (?,?,?,?,?,?,?,?,?)')
          .run(code, o.code, cents, cents, (it.giftcard && it.giftcard.to) || null, (it.giftcard && it.giftcard.msg) || null, phone, inDays(RULES.giftcard.days), now()));
      }
    }
    const valeCents = vales.reduce((s, i) => s + Math.round(Number(i.price) * 100) * (Number(i.qty) || 1), 0);
    const spent = Math.max(0, Math.round(Number(o.total) * 100) - valeCents);
    if (cfg.loyalty && spent > 0 && (await once(o.code, 'loyalty'))) {
      const cur = await q('SELECT * FROM loyalty WHERE phone = ?').get(phone);
      const total = (cur ? Number(cur.spent_cents) : 0) + spent; let blocks = cur ? Number(cur.rewarded_blocks) : 0;
      const due = Math.floor(total / RULES.loyalty.blockCents);
      while (blocks < due) { await issueCoupon(phone, 'fidelidade', RULES.loyalty.rewardCents, RULES.loyalty.days, o.code); blocks++; }
      if (cur) await q('UPDATE loyalty SET spent_cents = ?, rewarded_blocks = ?, updated_at = ? WHERE phone = ?').run(total, blocks, now(), phone);
      else await q('INSERT INTO loyalty(phone, spent_cents, rewarded_blocks, updated_at) VALUES (?,?,?,?)').run(phone, total, blocks, now());
    }
    const ref = await q('SELECT * FROM referrals WHERE order_code = ? AND rewarded = 0').get(o.code);
    if (ref && (await once(o.code, 'referral'))) {
      await issueCoupon(ref.referrer_phone, 'indicacao', RULES.referral.rewardCents, RULES.referral.days, o.code);
      await q('UPDATE referrals SET rewarded = 1 WHERE order_code = ?').run(o.code);
    }
  }

  // o que a cliente vê em "Meus pedidos" (identificada pelo token de um pedido dela)
  async function forPhone(phone) {
    const cfg = await config();
    const l = await q('SELECT * FROM loyalty WHERE phone = ?').get(phone);
    const spent = l ? Number(l.spent_cents) : 0;
    const coupons = (await q('SELECT code, kind, value_cents, expires_at FROM personal_coupons WHERE phone = ? AND used_order IS NULL AND expires_at > ? ORDER BY created_at DESC').all(phone, now()))
      .map((c) => ({ code: c.code, kind: c.kind, value: c.value_cents / 100, until: c.expires_at.slice(0, 10) }));
    const giftcards = (await q('SELECT code, order_code, initial_cents, balance_cents, to_name, message, expires_at FROM giftcards WHERE buyer_phone = ? ORDER BY created_at DESC LIMIT 20').all(phone))
      .map((g) => ({ code: g.code, order: g.order_code, value: g.initial_cents / 100, balance: g.balance_cents / 100, to: g.to_name, msg: g.message, until: g.expires_at.slice(0, 10) }));
    return {
      rules: { loyaltyBlock: RULES.loyalty.blockCents / 100, loyaltyReward: RULES.loyalty.rewardCents / 100, friendPct: RULES.referral.friendPct, referralReward: RULES.referral.rewardCents / 100 },
      enabled: { loyalty: !!cfg.loyalty, referral: !!cfg.referral, giftcard: !!cfg.giftcard },
      loyalty: { spent: spent / 100, toNext: (RULES.loyalty.blockCents - (spent % RULES.loyalty.blockCents)) / 100 },
      referralCode: cfg.referral ? await codeFor(phone) : null, coupons, giftcards,
    };
  }

  // devolve saldo de vale e cupom pessoal presos em pedidos que nunca foram pagos (Pix vencido)
  async function releaseStale(hours = 48) {
    const cut = new Date(Date.now() - hours * 3600e3).toISOString().replace(/\.\d+Z$/, 'Z');
    const uses = await q("SELECT u.* FROM giftcard_uses u JOIN orders o ON o.code = u.order_code WHERE u.released = 0 AND o.status = 'recebido' AND u.created_at < ?").all(cut);
    for (const u of uses) { await q('UPDATE giftcards SET balance_cents = balance_cents + ? WHERE code = ?').run(u.amount_cents, u.code); await q('UPDATE giftcard_uses SET released = 1 WHERE id = ?').run(u.id); }
    await q("UPDATE personal_coupons SET used_order = NULL WHERE used_order IN (SELECT code FROM orders WHERE status = 'recebido' AND created_at < ?)").run(cut);
    return uses.length;
  }

  async function adminRoute(req, res, url, { send }) {
    if (req.method === 'GET' && url.pathname === '/api/admin/rewards') {
      const giftcards = (await q('SELECT code, order_code, initial_cents, balance_cents, to_name, buyer_phone, expires_at, created_at FROM giftcards ORDER BY created_at DESC LIMIT 200').all())
        .map((g) => ({ code: g.code, order: g.order_code, value: g.initial_cents / 100, balance: g.balance_cents / 100, to: g.to_name, buyer: g.buyer_phone, until: g.expires_at.slice(0, 10), created: g.created_at }));
      const coupons = (await q('SELECT code, phone, kind, value_cents, expires_at, used_order, source_order, created_at FROM personal_coupons ORDER BY created_at DESC LIMIT 200').all())
        .map((c) => ({ code: c.code, phone: c.phone, kind: c.kind, value: c.value_cents / 100, until: c.expires_at.slice(0, 10), used: c.used_order, from: c.source_order, created: c.created_at }));
      const referrals = await q('SELECT order_code, referrer_phone, friend_phone, rewarded, created_at FROM referrals ORDER BY created_at DESC LIMIT 200').all();
      const top = (await q('SELECT phone, spent_cents, rewarded_blocks FROM loyalty ORDER BY spent_cents DESC LIMIT 20').all()).map((r) => ({ phone: r.phone, spent: Number(r.spent_cents) / 100, rewards: Number(r.rewarded_blocks) }));
      return send(res, 200, { rules: RULES, config: await config(), giftcards, coupons, referrals, top });
    }
    throw httpError(404, 'Rota não encontrada.');
  }

  return { resolve, onPaid, forPhone, codeFor, releaseStale, adminRoute, config, RULES };
}

module.exports = { create, RULES };
