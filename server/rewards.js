// Fidelidade, indique uma amiga e vale-presente. Todo valor é calculado e conferido aqui no servidor.
// - Fidelidade: a cada R$ 300 em pedidos pagos, um cupom de R$ 20 (preso ao WhatsApp da cliente, 90 dias).
// - Indicação: o código AMIGA-xxxxx dá 10% na primeira compra; quem indicou ganha R$ 15 quando a compra for paga.
// - Vale-presente: comprado no site (R$ 50, 100, 150 ou 300); vira um código VALE-xxxx-xxxx com saldo, válido 1 ano.
// - Aniversário: a cliente informa dia/mês no checkout; no mês do aniversário ganha um cupom NIVER-xxxx (valor definido no painel), uma vez por ano.
// - Cupom para uma cliente: a dona cria um CLIENTE-xxxx que só vale para aquele WhatsApp.
const crypto = require('crypto');
const { httpError } = require('./http');
const { brandEmail } = require('./messages');

const RULES = {
  loyalty: { blockCents: 30000, rewardCents: 2000, days: 90 },
  referral: { friendPct: 10, rewardCents: 1500, days: 90 },
  giftcard: { values: [50, 100, 150, 300], days: 365 },
};
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rand = (n) => Array.from(crypto.randomBytes(n), (b) => ALPHA[b % ALPHA.length]).join('');
const brl = (c) => 'R$ ' + (c / 100).toFixed(2).replace('.', ',');
const NIVER_DEFAULT = { type: 'valor', value: 20, min: 0, days: 30 };
const KIND_LABEL = { fidelidade: 'fidelidade', indicacao: 'indicação', aniversario: 'aniversário', manual: 'presente', avaliacao: 'avaliação' };
const PREFIX = { fidelidade: 'FID-', indicacao: 'IND-', aniversario: 'NIVER-', manual: 'CLIENTE-', avaliacao: 'AVAL-' };
const REVIEW_DEFAULT = { type: 'pct', value: 10, min: 0, days: 60 };
// regra do cupom vinda do painel, sempre dentro de limites sãos
function couponRule(r, def = NIVER_DEFAULT) {
  r = r || def;
  const type = r && r.type === 'pct' ? 'pct' : 'valor';
  const value = Math.max(1, Math.min(type === 'pct' ? 50 : 500, Math.round(Number(r && r.value) || def.value)));
  return { type, value, min: Math.max(0, Math.min(5000, Math.round(Number(r && r.min) || 0))), days: Math.max(1, Math.min(365, Math.round(Number(r && r.days) || def.days))) };
}
const ruleText = (r) => (r.type === 'pct' ? r.value + '% de desconto' : brl(r.value * 100) + ' de desconto') + (r.min ? ' em pedidos a partir de ' + brl(r.min * 100) : '');
// dia e mês "dd/mm" (sem ano); null se vazio, false se inválido
function parseBirthday(v) {
  const t = String(v == null ? '' : v).trim(); if (!t) return null;
  const m = /^(\d{1,2})\/(\d{1,2})$/.exec(t); if (!m) return false;
  const day = Number(m[1]), month = Number(m[2]); const d = new Date(Date.UTC(2000, month - 1, day));
  return month >= 1 && month <= 12 && d.getUTCMonth() === month - 1 && d.getUTCDate() === day ? { day, month } : false;
}
const localNow = () => { const d = new Date(Date.now() - 4 * 3600e3); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 }; };   // Porto Velho (UTC-4)

function create({ db, orders, outbox, publicUrl = () => '' }) {
  const q = (sql) => db.prepare(sql);
  const now = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const inDays = (d) => new Date(Date.now() + d * 864e5).toISOString().replace(/\.\d+Z$/, 'Z');
  const phoneOf = (v) => { const p = orders.normPhone(v); return p.valid ? p.digits : null; };
  const config = async () => { const c = { loyalty: true, referral: true, giftcard: true, birthday: false, review: false, ...((await orders.getState('rewards', {})) || {}) }; c.niver = couponRule(c.niver); c.avaliacao = couponRule(c.avaliacao, REVIEW_DEFAULT); return c; };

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
    if (/^(FID|IND|NIVER|CLIENTE|AVAL)-/.test(code)) {
      const c = await q('SELECT * FROM personal_coupons WHERE code = ?').get(code);
      if (!c) return { ok: false, msg: 'Cupom não encontrado.' };
      if (c.used_order) return { ok: false, msg: 'Este cupom já foi usado.' };
      if (c.expires_at < now()) return { ok: false, msg: 'Este cupom venceu.' };
      if (!preview && phone !== c.phone) return { ok: false, msg: 'Este cupom é pessoal: use o mesmo WhatsApp ' + (c.kind === 'fidelidade' || c.kind === 'indicacao' ? 'do pedido em que você ganhou.' : 'em que você recebeu o cupom.') };
      if ((c.kind === 'aniversario' || c.kind === 'manual' || c.kind === 'avaliacao') && digitalOnly) return { ok: false, msg: 'Este cupom vale para doces, não para vale-presente.' };
      const min = Number(c.min_cents) || 0;
      if (min && subtotalCents < min) return { ok: false, msg: `Este cupom vale para pedidos a partir de ${brl(min)}.` };
      const d = c.pct ? Math.round(subtotalCents * Number(c.pct) / 100) : Math.min(Number(c.value_cents), subtotalCents);
      return { ok: true, kind: c.kind, code, discountCents: d, pendingOwner: !!preview, msg: `Cupom de ${KIND_LABEL[c.kind] || 'desconto'} aplicado: ${c.pct ? c.pct + '% (' + brl(d) + ')' : brl(d)}.`,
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
  async function issueCoupon(phone, kind, cents, days, sourceOrder, { pct = null, minCents = 0, note = null } = {}) {
    return insertUnique(() => PREFIX[kind] + rand(6), (code) => q('INSERT INTO personal_coupons(code, phone, kind, value_cents, pct, min_cents, note, expires_at, source_order, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)').run(code, phone, kind, cents, pct, minCents, note, inDays(days), sourceOrder || null, now()));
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
    const coupons = (await q('SELECT code, kind, value_cents, pct, min_cents, note, expires_at FROM personal_coupons WHERE phone = ? AND used_order IS NULL AND expires_at > ? ORDER BY created_at DESC').all(phone, now()))
      .map((c) => ({ code: c.code, kind: c.kind, label: KIND_LABEL[c.kind] || 'cupom', value: c.value_cents / 100, pct: c.pct ? Number(c.pct) : null, min: (Number(c.min_cents) || 0) / 100, note: c.note || '', until: c.expires_at.slice(0, 10) }));
    const bd = await q('SELECT day, month FROM birthdays WHERE phone = ?').get(phone);
    const giftcards = (await q('SELECT code, order_code, initial_cents, balance_cents, to_name, message, expires_at FROM giftcards WHERE buyer_phone = ? ORDER BY created_at DESC LIMIT 20').all(phone))
      .map((g) => ({ code: g.code, order: g.order_code, value: g.initial_cents / 100, balance: g.balance_cents / 100, to: g.to_name, msg: g.message, until: g.expires_at.slice(0, 10) }));
    return {
      rules: { loyaltyBlock: RULES.loyalty.blockCents / 100, loyaltyReward: RULES.loyalty.rewardCents / 100, friendPct: RULES.referral.friendPct, referralReward: RULES.referral.rewardCents / 100 },
      enabled: { loyalty: !!cfg.loyalty, referral: !!cfg.referral, giftcard: !!cfg.giftcard, birthday: !!cfg.birthday, review: !!cfg.review },
      review: cfg.review ? ruleText(cfg.avaliacao) : null,
      birthday: { saved: bd ? String(bd.day).padStart(2, '0') + '/' + String(bd.month).padStart(2, '0') : null, gift: cfg.birthday ? ruleText(cfg.niver) : null },
      loyalty: { spent: spent / 100, toNext: (RULES.loyalty.blockCents - (spent % RULES.loyalty.blockCents)) / 100 },
      referralCode: cfg.referral ? await codeFor(phone) : null, coupons, giftcards,
    };
  }

  // aniversário informado no checkout. Quem cadastra (ou muda para) o mês corrente só ganha a partir do ano seguinte,
  // para ninguém inventar um aniversário "agora" só para pegar o cupom.
  async function saveBirthday(rawPhone, value) {
    const phone = phoneOf(rawPhone); const b = parseBirthday(value);
    if (b === false) throw httpError(400, 'Aniversário inválido: use dia/mês, por exemplo 25/08.');
    if (!phone || !b) return false;
    const cur = await q('SELECT * FROM birthdays WHERE phone = ?').get(phone);
    if (cur && Number(cur.day) === b.day && Number(cur.month) === b.month) return true;
    const t = localNow(); const lock = b.month === t.month ? t.year : null;
    if (cur) await q('UPDATE birthdays SET day = ?, month = ?, last_year = CASE WHEN ? IS NULL THEN last_year WHEN last_year IS NULL OR last_year < ? THEN ? ELSE last_year END, updated_at = ? WHERE phone = ?').run(b.day, b.month, lock, lock, lock, now(), phone);
    else await q('INSERT INTO birthdays(phone, day, month, last_year, created_at, updated_at) VALUES (?,?,?,?,?,?)').run(phone, b.day, b.month, lock, now(), now());
    return true;
  }

  // avisa a cliente (WhatsApp e e-mail, só com consentimento) do cupom que ela ganhou
  async function notifyCoupon(phone, code, { kind, ruleLabel, until, note }) {
    if (!outbox) return;
    const cust = await q('SELECT * FROM customers WHERE phone = ?').get(phone); if (!cust) return;
    const first = String(cust.name || '').trim().split(/\s+/)[0] || '';
    const when = until.slice(0, 10).split('-').reverse().join('/'); const site = publicUrl() + '/';
    const intro = kind === 'avaliacao' ? `Obrigada pela avaliação${first ? ', ' + first : ''}! Como agradecimento, um cupom para o próximo pedido:` : kind === 'aniversario' ? `Feliz aniversário${first ? ', ' + first : ''}! A Flor de Tangerina preparou um presente para você:` : `Oi${first ? ', ' + first : ''}! A Flor de Tangerina separou um cupom só seu:`;
    const body = `${intro} ${ruleLabel} com o cupom ${code}, válido até ${when}.${note ? ' ' + note : ''} É só colar no campo de cupom da sacola: ${site}`;
    const key = 'cupom:' + code;
    const waSkip = cust.opted_out_at ? 'cliente pediu para parar' : !Number(cust.optin_whatsapp) ? 'sem consentimento da cliente' : null;
    await outbox.enqueue({ channel: 'whatsapp', orderCode: null, customerId: cust.id, statusKey: kind, to: phone, body, skip: waSkip, dedupeKey: key + '|whatsapp' });
    const mailSkip = !cust.email ? 'cliente sem e-mail' : cust.email_opted_out_at ? 'cliente descadastrou o e-mail' : !Number(cust.optin_email) ? 'sem consentimento da cliente' : null;
    const html = brandEmail({ text: intro + '\n\n' + ruleLabel + ', válido até ' + when + '.' + (note ? ' ' + note : ''), highlight: code, cta: { href: site, label: 'Escolher meus doces' }, reason: 'Você recebe este e-mail porque é cliente e aceitou receber avisos.', unsubscribe: cust.email && outbox.unsubscribeUrl ? outbox.unsubscribeUrl(cust.email) : undefined });
    await outbox.enqueue({ channel: 'email', orderCode: null, customerId: cust.id, statusKey: kind, to: cust.email || '-', body, templateParams: { subject: kind === 'avaliacao' ? 'Obrigada pela avaliação! Um cupom para você' : kind === 'aniversario' ? 'Feliz aniversário! Um presente da Flor de Tangerina' : 'Um cupom só seu na Flor de Tangerina', html }, skip: mailSkip, dedupeKey: key + '|email' });
  }

  async function issueFromRule(phone, kind, rule, { note = null, source = null } = {}) {
    const code = await issueCoupon(phone, kind, rule.type === 'valor' ? rule.value * 100 : 0, rule.days, source, { pct: rule.type === 'pct' ? rule.value : null, minCents: rule.min * 100, note });
    const until = inDays(rule.days);
    try { await notifyCoupon(phone, code, { kind, ruleLabel: ruleText(rule), until, note }); } catch (e) { console.error('aviso de cupom:', e.message); }
    return { code, until: until.slice(0, 10) };
  }

  // varredura (rotina de manutenção): no mês do aniversário, um cupom por cliente por ano
  async function birthdaySweep() {
    const cfg = await config(); if (!cfg.birthday) return 0;
    const t = localNow(); let n = 0;
    const rows = await q('SELECT phone FROM birthdays WHERE month = ? AND (last_year IS NULL OR last_year < ?) LIMIT 100').all(t.month, t.year);
    for (const r of rows) {
      const claim = await q('UPDATE birthdays SET last_year = ? WHERE phone = ? AND (last_year IS NULL OR last_year < ?)').run(t.year, r.phone, t.year);
      if (claim.changes !== 1) continue;   // outra instância já pegou
      await issueFromRule(r.phone, 'aniversario', cfg.niver, { source: 'NIVER-' + t.year }); n++;
    }
    return n;
  }

  // cupom por avaliação: uma vez por pedido avaliado, só com o programa ligado, preso ao WhatsApp do pedido
  async function onReview(o) {
    const cfg = await config(); if (!cfg.review) return null;
    const phone = phoneOf(o.customer && o.customer.whatsapp); if (!phone) return null;
    if (!(await once(o.code, 'review'))) return null;
    const r = await issueFromRule(phone, 'avaliacao', cfg.avaliacao, { source: o.code });
    return { code: r.code, until: r.until, label: ruleText(cfg.avaliacao) };
  }

  // devolve saldo de vale e cupom pessoal presos em pedidos que nunca foram pagos (Pix vencido)
  async function releaseStale(hours = 48) {
    const cut = new Date(Date.now() - hours * 3600e3).toISOString().replace(/\.\d+Z$/, 'Z');
    const uses = await q("SELECT u.* FROM giftcard_uses u JOIN orders o ON o.code = u.order_code WHERE u.released = 0 AND o.status = 'recebido' AND u.created_at < ?").all(cut);
    for (const u of uses) { await q('UPDATE giftcards SET balance_cents = balance_cents + ? WHERE code = ?').run(u.amount_cents, u.code); await q('UPDATE giftcard_uses SET released = 1 WHERE id = ?').run(u.id); }
    await q("UPDATE personal_coupons SET used_order = NULL WHERE used_order IN (SELECT code FROM orders WHERE status = 'recebido' AND created_at < ?)").run(cut);
    return uses.length;
  }

  async function adminRoute(req, res, url, { send, readBody, parseJson }) {
    if (req.method === 'POST' && url.pathname === '/api/admin/rewards/coupon') {   // cupom para uma cliente específica
      const b = parseJson(await readBody(req, 4e3)) || {};
      const phone = phoneOf(b.phone); if (!phone) throw httpError(400, 'Informe um WhatsApp válido, com DDD.');
      if (!(Number(b.value) > 0)) throw httpError(400, 'Informe o valor do cupom.');
      if (b.type === 'pct' && Number(b.value) > 50) throw httpError(400, 'O desconto em porcentagem vai até 50%.');
      if (b.type !== 'pct' && Number(b.value) > 500) throw httpError(400, 'O cupom em reais vai até R$ 500.');
      const rule = couponRule(b); const note = String(b.note || '').replace(/\s+/g, ' ').trim().slice(0, 160) || null;
      const r = await issueFromRule(phone, 'manual', rule, { note });
      const when = r.until.split('-').reverse().join('/');
      return send(res, 201, { code: r.code, phone, until: r.until, text: `Oi! Separei um cupom só seu na Flor de Tangerina: ${ruleText(rule)} com o código ${r.code}, válido até ${when}.${note ? ' ' + note : ''} É só colar no campo de cupom da sacola: ${publicUrl()}/` });
    }
    let m = /^\/api\/admin\/rewards\/coupon\/([A-Z0-9-]{4,30})\/cancel$/.exec(url.pathname);
    if (m && req.method === 'POST') {
      const r = await q('UPDATE personal_coupons SET expires_at = ? WHERE code = ? AND used_order IS NULL').run(inDays(-1), m[1]);   // vencido desde ontem: para de valer na hora
      if (!r.changes) throw httpError(404, 'Cupom não encontrado ou já usado.');
      return send(res, 200, { ok: true });
    }
    if (req.method === 'GET' && url.pathname === '/api/admin/rewards') {
      const giftcards = (await q('SELECT code, order_code, initial_cents, balance_cents, to_name, buyer_phone, expires_at, created_at FROM giftcards ORDER BY created_at DESC LIMIT 200').all())
        .map((g) => ({ code: g.code, order: g.order_code, value: g.initial_cents / 100, balance: g.balance_cents / 100, to: g.to_name, buyer: g.buyer_phone, until: g.expires_at.slice(0, 10), created: g.created_at }));
      const coupons = (await q('SELECT code, phone, kind, value_cents, pct, min_cents, note, expires_at, used_order, source_order, created_at FROM personal_coupons ORDER BY created_at DESC LIMIT 200').all())
        .map((c) => ({ code: c.code, phone: c.phone, kind: c.kind, value: c.value_cents / 100, pct: c.pct ? Number(c.pct) : null, min: (Number(c.min_cents) || 0) / 100, note: c.note || '', until: c.expires_at.slice(0, 10), expired: c.expires_at < now(), used: c.used_order, from: c.source_order, created: c.created_at }));
      const t = localNow(); const next = t.month % 12 + 1;
      const bdTotal = Number((await q('SELECT COUNT(*) AS n FROM birthdays').get()).n);
      const sentNow = new Set((await q("SELECT phone FROM personal_coupons WHERE kind = 'aniversario' AND source_order = ?").all('NIVER-' + t.year)).map((r) => r.phone));
      const bdSoon = (await q('SELECT b.phone, b.day, b.month, b.last_year, c.name FROM birthdays b LEFT JOIN customers c ON c.phone = b.phone WHERE b.month IN (?, ?) ORDER BY b.month, b.day LIMIT 100').all(t.month, next))
        .map((r) => { const thisMonth = Number(r.month) === t.month; return { phone: r.phone, name: r.name || '', date: String(r.day).padStart(2, '0') + '/' + String(r.month).padStart(2, '0'), thisMonth, sent: thisMonth && sentNow.has(r.phone), nextYear: thisMonth && !sentNow.has(r.phone) && Number(r.last_year) === t.year }; })
        .sort((a, b) => (a.thisMonth === b.thisMonth ? 0 : a.thisMonth ? -1 : 1));
      const referrals = await q('SELECT order_code, referrer_phone, friend_phone, rewarded, created_at FROM referrals ORDER BY created_at DESC LIMIT 200').all();
      const top = (await q('SELECT phone, spent_cents, rewarded_blocks FROM loyalty ORDER BY spent_cents DESC LIMIT 20').all()).map((r) => ({ phone: r.phone, spent: Number(r.spent_cents) / 100, rewards: Number(r.rewarded_blocks) }));
      return send(res, 200, { rules: RULES, config: await config(), giftcards, coupons, referrals, top, birthdays: { total: bdTotal, soon: bdSoon } });
    }
    throw httpError(404, 'Rota não encontrada.');
  }

  return { resolve, onPaid, onReview, forPhone, codeFor, releaseStale, adminRoute, config, saveBirthday, birthdaySweep, RULES };
}

module.exports = { create, RULES, parseBirthday, couponRule };
