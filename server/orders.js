// Pedidos, clientes, modelos de mensagem, agenda e estado do admin no banco.
const { render, renderEmail } = require('./messages');
const { token: newToken, safeEq, httpError } = require('./http');

const PIPELINE = ['recebido', 'confirmado', 'producao', 'pronto', 'a_caminho', 'chegando', 'entregue'];
const FROM_DELIVERY = { DISPATCHED: 'a_caminho', ARRIVED_AT_DESTINATION: 'chegando', CONCLUDED: 'entregue' };
const idx = (s) => PIPELINE.indexOf(s);
const iso = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
const cents = (n) => (n == null || Number.isNaN(Number(n)) ? null : Math.round(Number(n) * 100));
const digits = (v) => String(v || '').replace(/\D/g, '');

function normPhone(raw) {
  let d = digits(raw);
  if (d.length === 10 || d.length === 11) d = '55' + d;
  if (/^55\d{2}[6-9]\d{7}$/.test(d)) d = d.slice(0, 4) + '9' + d.slice(4);   // celular digitado sem o 9: mesmo número, mesma cliente
  return { digits: d, valid: /^55\d{2}(9\d{8}|[2-5]\d{7})$/.test(d) };
}

// chaves do estado do admin que o servidor guarda (o resto é recusado)
const STATE_KEYS = ['products', 'coupons', 'promos', 'categories', 'subcats', 'templates', 'notify', 'ingredients', 'recipes', 'stockAuto', 'stockLog', 'purchases', 'suppliers', 'shop', 'seq', 'agenda', 'integrations', 'agent', 'rewards', 'corporate', 'payments'];

// produtos vindos do painel: fotos só do próprio site (/media/...), textos com tamanho certo, alérgenos e
// "combina com" só com valores válidos. Campos antigos passam como estão.
const ALLERGENS = ['glúten', 'lactose', 'ovo', 'castanhas', 'amendoim', 'soja'];
const MEDIA = /^\/media\/[a-f0-9]{24}\.(?:jpg|png|webp)$/;
function sanitizeProducts(list) {
  if (!Array.isArray(list)) return list;
  const ids = new Set(list.map((p) => p && p.id));
  const txt = (v, n) => (v == null ? undefined : String(v).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').slice(0, n) || undefined);
  return list.map((p) => {
    if (!p || typeof p !== 'object') return p;
    const out = { ...p };
    if ('images' in p) out.images = (Array.isArray(p.images) ? p.images : []).filter((x) => x && MEDIA.test(x.url) && (!x.thumb || MEDIA.test(x.thumb))).slice(0, 5).map((x) => ({ url: x.url, thumb: x.thumb || x.url }));
    if ('details' in p) out.details = txt(p.details, 800);
    if ('ingredients' in p) out.ingredients = txt(p.ingredients, 600);
    if ('allergens' in p) out.allergens = [...new Set((Array.isArray(p.allergens) ? p.allergens : []).filter((a) => ALLERGENS.includes(a)))];
    if ('pairs' in p) out.pairs = [...new Set((Array.isArray(p.pairs) ? p.pairs : []).filter((id) => id !== p.id && ids.has(id)))].slice(0, 4);
    return out;
  });
}

function create(db, outbox) {
  let onPaid = null;   // recompensas (fidelidade, indicação, vale): ligado pelo index depois de criar o módulo
  const setOnPaid = (fn) => { onPaid = fn; };
  const q = (sql) => db.prepare(sql);

  // ---------- estado do admin (JSON por chave, com versão) ----------
  const getState = async (key, dflt) => { const r = await q('SELECT value FROM app_state WHERE key = ?').get(key); return r ? JSON.parse(r.value) : dflt; };
  const revOf = async () => Object.fromEntries((await q("SELECT key, rev FROM app_state WHERE key NOT LIKE '\\_%' ESCAPE '\\'").all()).map((r) => [r.key, r.rev]));
  async function putState(key, value, baseRev) {
    if (!STATE_KEYS.includes(key)) throw httpError(400, 'Chave de estado desconhecida: ' + key);
    if (key === 'products') value = sanitizeProducts(value);
    return db.tx(async () => {
      const cur = await q('SELECT rev FROM app_state WHERE key = ?').get(key);
      if (cur && baseRev != null && baseRev !== cur.rev) throw httpError(409, 'Outra pessoa alterou isto antes de você.', { current: await getState(key), rev: cur.rev });
      const rev = (cur ? cur.rev : 0) + 1;
      await q('INSERT INTO app_state(key, value, rev, updated_at) VALUES (?,?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, rev=excluded.rev, updated_at=excluded.updated_at').run(key, JSON.stringify(value), rev, iso());
      if (key === 'agenda') await saveAgenda(value);
      if (key === 'coupons') await projectCoupons(value);
      if (key === 'templates' || key === 'notify') await saveTemplates({ templates: await getState('templates', {}), notify: await getState('notify', {}) });
      return rev;
    });
  }

  // ---------- clientes ----------
  // O telefone identifica a cliente, mas QUEM DIGITA o número num pedido não é necessariamente o dono dele.
  // Por isso um pedido novo nunca reescreve nome, CPF, e-mail nem desfaz o PARAR de um cadastro que já existe.
  // O consentimento de e-mail vale por pedido (para o e-mail daquele pedido); reativar o WhatsApp só respondendo SIM.
  async function upsertCustomer(c, orderCode) {
    const ph = normPhone(c.whatsapp);
    const phone = ph.valid ? ph.digits : 'invalid-' + orderCode;
    const optin = c.optin === true || c.optin === 1 ? 1 : 0;
    const cpf = digits(c.cpf) || null, email = String(c.email || '').trim().toLowerCase() || null;
    const ex = await q('SELECT * FROM customers WHERE phone = ?').get(phone);
    if (!ex) await q('INSERT INTO customers(phone, name, cpf, email, optin_whatsapp, optin_email, optin_at, created_at) VALUES (?,?,?,?,?,?,?,?)').run(phone, c.name || '', cpf, email, optin, optin ? 1 : 0, optin ? iso() : null, iso());
    else {
      if (!ex.optin_whatsapp && !ex.opted_out_at && optin) await q('UPDATE customers SET optin_whatsapp=1, optin_at=COALESCE(optin_at, ?) WHERE id=?').run(iso(), ex.id);
      await q("UPDATE customers SET name=COALESCE(NULLIF(name,''), ?), cpf=COALESCE(cpf, ?), email=COALESCE(email, ?) WHERE id=?").run(c.name || '', cpf, email, ex.id);
    }
    // novidades e promoções: consentimento à parte, só quando marcado; nunca desfaz um "não quero mais"
    if (c.marketing === true && ph.valid) await q('UPDATE customers SET marketing_optin=1, marketing_at=COALESCE(marketing_at, ?) WHERE phone=? AND marketing_out_at IS NULL').run(iso(), phone);
    const cur = await q('SELECT * FROM customers WHERE phone = ?').get(phone);
    const mailOut = !!email && !!(await q('SELECT 1 FROM email_optouts WHERE email = ?').get(email));
    return { id: cur.id, phone, phoneValid: ph.valid, email, wa: !!cur.optin_whatsapp && !cur.opted_out_at, waOut: !!cur.opted_out_at, mail: !!optin && !!email, mailOut };
  }
  // volta a receber WhatsApp: só por quem tem o celular na mão (resposta SIM)
  const reoptIn = async (phone) => (await q('UPDATE customers SET opted_out_at=NULL, optin_whatsapp=1 WHERE phone=? AND opted_out_at IS NOT NULL').run(phone)).changes > 0;
  const optOut = (phone) => q('UPDATE customers SET opted_out_at=?, optin_whatsapp=0, marketing_optin=0, marketing_out_at=COALESCE(marketing_out_at, ?) WHERE phone=?').run(iso(), iso(), phone);
  const emailOptOut = async (email) => { await q('INSERT INTO email_optouts(email, at) VALUES (?,?) ON CONFLICT DO NOTHING').run(email, iso()); await q('UPDATE customers SET optin_email=0, email_opted_out_at=?, marketing_optin=0, marketing_out_at=COALESCE(marketing_out_at, ?) WHERE email=?').run(iso(), iso(), email); };
  // a cliente liga/desliga novidades em "Meus pedidos" (identificada pelo token de um pedido dela)
  async function setMarketing(phone, on) {
    if (on) await q('UPDATE customers SET marketing_optin=1, marketing_at=?, marketing_out_at=NULL WHERE phone=?').run(iso(), phone);
    else await q('UPDATE customers SET marketing_optin=0, marketing_out_at=? WHERE phone=?').run(iso(), phone);
    const r = await q('SELECT marketing_optin FROM customers WHERE phone=?').get(phone); return !!(r && Number(r.marketing_optin));
  }

  // cupons: o estado do admin é a fonte; esta tabela é a projeção que o pedido referencia
  async function projectCoupons(list) {
    for (const c of Array.isArray(list) ? list : []) {
      const code = String((c && c.code) || '').trim().toUpperCase();
      if (!/^[A-Z0-9_-]{2,30}$/.test(code) || !['pct', 'valor', 'frete'].includes(c.type)) continue;
      await q('INSERT INTO coupons(code, type, value, min_order, first_only, active, note) VALUES (?,?,?,?,?,?,?) ON CONFLICT(code) DO UPDATE SET type=excluded.type, value=excluded.value, min_order=excluded.min_order, first_only=excluded.first_only, active=excluded.active, note=excluded.note')
        .run(code, c.type, Number(c.value) || 0, Number(c.min) || 0, c.firstOnly ? 1 : 0, c.active === false ? 0 : 1, c.note ? String(c.note).slice(0, 120) : null);
    }
  }

  // ---------- mensagens ----------
  async function queueStatusMessages(order, cust, status, trackToken) {
    const o = { ...order, trackToken };
    const tpl = await q("SELECT * FROM message_templates WHERE status = ? AND mode = '*'").get(status);
    const out = [];
    if (!tpl || tpl.wa_enabled) {
      const m = render(o, status, tpl);
      const skip = !cust.phoneValid ? 'telefone inválido' : cust.waOut ? 'cliente pediu para parar' : !cust.wa ? 'sem consentimento da cliente' : null;
      out.push(await outbox.enqueue({ channel: 'whatsapp', orderCode: order.code, customerId: cust.id, statusKey: status, to: cust.phone, body: m.body, templateName: m.templateName, templateParams: m.templateParams, skip }));
    }
    if (!tpl || tpl.email_enabled) {
      const m = renderEmail(o, status, tpl, { unsubscribe: cust.email && outbox.unsubscribeUrl ? outbox.unsubscribeUrl(cust.email) : undefined });
      const skip = !cust.email ? 'cliente sem e-mail' : cust.mailOut ? 'cliente descadastrou o e-mail' : !cust.mail ? 'sem consentimento da cliente' : null;
      out.push(await outbox.enqueue({ channel: 'email', orderCode: order.code, customerId: cust.id, statusKey: status, to: cust.email || '-', body: m.text, templateParams: { subject: m.subject, html: m.html }, skip }));
    }
    return out.filter(Boolean);
  }

  // Grava o pedido. `baseline` = carga inicial: só o que ainda não existe, sem mensagem.
  async function syncOrder(o, { baseline = false, source = 'site', trackToken } = {}) {
    if (!o || !/^FT-\d+$/.test(String(o.code)) || !o.customer) throw httpError(400, 'Pedido inválido.');
    return db.tx(async () => {
      const prev = await q('SELECT status, track_token FROM orders WHERE code = ?').get(o.code);
      if (baseline && prev) return { code: o.code, status: prev.status, changed: false };
      const cust = await upsertCustomer(o.customer, o.code);
      let status = PIPELINE.includes(o.status) ? o.status : 'recebido';
      // o iFood é mais novo que a tela do admin: não deixa uma tela velha "desfazer" uma etapa que já andou
      if (prev && idx(prev.status) > idx(status) && (await q("SELECT 1 FROM order_status_log WHERE order_code=? AND source='ifood' AND status=?").get(o.code, prev.status))) status = prev.status;
      const tok = (prev && prev.track_token) || trackToken || newToken(16);
      const p = o.payment || {};
      const data = { ...o, status }; delete data.trackToken;
      const couponOk = o.coupon && (await q('SELECT 1 FROM coupons WHERE code = ?').get(o.coupon));
      const row = [cust.id, o.mode, status, o.date || null, o.dateISO || null, o.address || null, o.cep || null, o.notes || null, cents(o.subtotal), cents(o.fee) || 0, cents(o.discount) || 0, cents(o.total) || 0, cents(o.deposit), (couponOk ? o.coupon : null), p.method || null, p.status || null, cents(p.fee), (o.gift && o.gift.to) || null, (o.gift && o.gift.msg) || null, o.deliveryCode || null, JSON.stringify(data), o.createdAt || iso(), tok];
      if (!prev) await q(`INSERT INTO orders(customer_id, mode, status, date_label, delivery_date, address, cep, notes, subtotal_cents, fee_cents, discount_cents, total_cents, deposit_cents, coupon, pay_method, pay_status, pay_fee_cents, gift_to, gift_msg, delivery_code, data, created_at, track_token, code, updated_at) VALUES (${'?,'.repeat(24)}?)`).run(...row, o.code, iso());
      else await q('UPDATE orders SET customer_id=?, mode=?, status=?, date_label=?, delivery_date=COALESCE(?, delivery_date), address=?, cep=?, notes=?, subtotal_cents=?, fee_cents=?, discount_cents=?, total_cents=?, deposit_cents=?, coupon=?, pay_method=?, pay_status=?, pay_fee_cents=?, gift_to=?, gift_msg=?, delivery_code=?, data=?, created_at=?, track_token=?, updated_at=? WHERE code=?').run(...row, iso(), o.code);
      await q('DELETE FROM order_items WHERE order_code = ?').run(o.code);
      for (const it of o.items || []) await q('INSERT INTO order_items(order_code, product_id, name, size, flavor, qty, price_cents) VALUES (?,?,?,?,?,?,?)').run(o.code, it.id || null, it.name, it.size || null, it.flavor || null, it.qty, cents(it.price) || 0);
      const changed = !prev || prev.status !== status;
      if (changed) await q('INSERT INTO order_status_log(order_code, status, source, at) VALUES (?,?,?,?)').run(o.code, status, source, iso());
      if (onPaid && !baseline && status !== 'recebido' && (!prev || prev.status === 'recebido')) await onPaid({ ...o, status });   // virou "pago": dentro da mesma transação
      const queued = changed && !baseline ? await queueStatusMessages({ ...o, status }, cust, status, tok) : [];
      return { code: o.code, status, changed, queued, trackToken: tok };
    });
  }

  // Evento do iFood: leva o pedido para a etapa correspondente (e manda mensagem), mesmo com o admin fechado.
  async function applyDelivery(code, deliveryStatus) {
    const next = FROM_DELIVERY[deliveryStatus];
    if (!next) return null;
    const row = await q('SELECT data, status FROM orders WHERE code = ?').get(code);
    if (!row || idx(row.status) >= idx(next)) return row ? row.status : null;
    await syncOrder({ ...JSON.parse(row.data), status: next }, { source: 'ifood' });
    return next;
  }

  // ---------- acompanhamento pelo cliente (token) ----------
  async function orderByToken(code, tok) {
    const r = await q('SELECT code, data, status, track_token FROM orders WHERE code = ?').get(String(code));
    if (!r || !r.track_token || !safeEq(r.track_token, String(tok || ''))) return null;   // mesmo erro para "não existe" e "token errado"
    return r;
  }
  async function publicOrder(r) {
    const o = JSON.parse(r.data); const d = await q('SELECT status, driver, quote FROM deliveries WHERE order_code = ?').get(r.code);
    const rev = await q('SELECT stars, text FROM reviews WHERE order_code = ?').get(r.code);
    const phone = digits(o.customer && o.customer.whatsapp);
    const km = d && d.quote ? JSON.parse(d.quote).km : (o.delivery && o.delivery.km);
    const drv = d && d.driver ? JSON.parse(d.driver) : null;
    const track = d && d.status === 'DISPATCHED' ? { km: km || 3, eta: 8, progress: .1 } : d && d.status === 'ARRIVED_AT_DESTINATION' ? { km: .2, eta: 1, progress: .96 } : null;
    return {
      code: r.code, status: r.status, createdAt: o.createdAt, date: o.date, mode: o.mode, address: o.address, cep: o.cep, items: o.items, subtotal: o.subtotal, fee: o.fee, discount: o.discount, coupon: o.coupon, total: o.total, deposit: o.deposit,
      gift: o.gift, notes: o.notes, deliveryCode: ['a_caminho', 'chegando'].includes(r.status) ? o.deliveryCode : undefined, pay: o.pay, payment: { method: (o.payment || {}).method, status: (o.payment || {}).status, brand: (o.payment || {}).brand, last4: (o.payment || {}).last4 },
      customer: { name: (o.customer || {}).name, whatsapp: phone ? '••••' + phone.slice(-4) : '', email: ((e) => (e ? e.replace(/^(.).*(@.*)$/, '$1•••$2') : ''))((o.customer || {}).email) },
      ifood: d ? { status: d.status, driver: drv ? { name: drv.name, vehicle: drv.vehicle, plate: drv.plate } : null } : undefined, track: track || undefined, review: rev || undefined, reward: o.reward || undefined,
    };
  }
  async function addReview(code, tok, stars, text, show) {
    const r = await orderByToken(code, tok); if (!r) throw httpError(404, 'Pedido não encontrado.');
    if (r.status !== 'entregue') throw httpError(409, 'Você poderá avaliar depois da entrega.');
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw httpError(400, 'Escolha de 1 a 5 estrelas.');
    const t = String(text || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 500);
    if (await q('SELECT 1 FROM reviews WHERE order_code = ?').get(code)) throw httpError(409, 'Este pedido já foi avaliado.');
    await q('INSERT INTO reviews(order_code, stars, text, public, created_at) VALUES (?,?,?,?,?)').run(code, stars, t || null, show ? 1 : 0, iso());
    return { stars, text: t };
  }
  // avaliações para a vitrine: só com aceite da cliente + aprovação da loja; só o primeiro nome
  const publicReviews = async () => (await q("SELECT r.stars, r.text, r.created_at, u.name, (SELECT name FROM order_items WHERE order_code = r.order_code ORDER BY id LIMIT 1) AS item FROM reviews r JOIN orders o ON o.code = r.order_code JOIN customers u ON u.id = o.customer_id WHERE r.public = 1 AND r.approved = 1 AND r.stars >= 4 AND length(COALESCE(r.text, '')) >= 10 ORDER BY r.created_at DESC LIMIT 9").all()).map((r) => ({ stars: r.stars, text: r.text, name: String(r.name || '').trim().split(/\s+/)[0] || 'Cliente', item: r.item || '', at: r.created_at }));
  // nota média por produto: todas as avaliações de pedidos entregues (só a estrela; sem nome nem texto)
  const productRatings = async () => Object.fromEntries((await q('SELECT oi.product_id pid, AVG(r.stars) a, COUNT(DISTINCT r.order_code) n FROM reviews r JOIN order_items oi ON oi.order_code = r.order_code WHERE oi.product_id IS NOT NULL GROUP BY oi.product_id').all()).map((r) => [r.pid, [Math.round(Number(r.a) * 10) / 10, Number(r.n)]]));
  // comentários de um produto: mesma regra da vitrine (aceite da cliente + aprovação da loja), qualquer nota
  const productReviews = async (pid) => (await q("SELECT DISTINCT r.order_code, r.stars, r.text, r.created_at, u.name FROM reviews r JOIN orders o ON o.code = r.order_code JOIN customers u ON u.id = o.customer_id JOIN order_items oi ON oi.order_code = r.order_code WHERE oi.product_id = ? AND r.public = 1 AND r.approved = 1 AND length(COALESCE(r.text, '')) >= 10 ORDER BY r.created_at DESC LIMIT 6").all(pid)).map((r) => ({ stars: r.stars, text: r.text, name: String(r.name || '').trim().split(/\s+/)[0] || 'Cliente', at: r.created_at }));
  const reviewOf = async (code) => (await q('SELECT stars, text, public, approved, created_at FROM reviews WHERE order_code = ?').get(code)) || null;
  const setApproved = async (code, v) => { if (!(await reviewOf(code))) throw httpError(404, 'Avaliação não encontrada.'); await q('UPDATE reviews SET approved = ? WHERE order_code = ?').run(v ? 1 : 0, code); };
  const returning = async ({ cpf, phone }) => { const c = digits(cpf), p = normPhone(phone).digits; if (c.length < 11 && p.length < 12) return null; return !!(await q("SELECT 1 FROM orders o JOIN customers u ON u.id = o.customer_id WHERE o.status <> 'recebido' AND o.mode <> 'Digital' AND ((? <> '' AND u.cpf = ?) OR (? <> '' AND u.phone = ?)) LIMIT 1").get(c.length === 11 ? c : '', c, p, p)); };

  // ---------- modelos ----------
  async function saveTemplates({ templates = {}, notify = {} }) {
    return db.tx(async () => {
      for (const st of PIPELINE) {
        const t = templates[st]; if (!t) continue;
        const n = notify[st] || {};
        await q(`INSERT INTO message_templates(status, mode, wa_body, subject, wa_enabled, email_enabled, updated_at) VALUES (?, '*', ?, ?, ?, ?, ?)
           ON CONFLICT(status, mode) DO UPDATE SET wa_body=excluded.wa_body, subject=excluded.subject, wa_enabled=excluded.wa_enabled, email_enabled=excluded.email_enabled, updated_at=excluded.updated_at`)
          .run(st, String(t.wa || ''), t.subject || null, n.wa === false ? 0 : 1, n.email === false ? 0 : 1, iso());
      }
    });
  }

  // ---------- agenda ----------
  async function getAgenda() {
    const weekly = Object.fromEntries((await q('SELECT weekday, open, capacity FROM agenda_weekly').all()).map((r) => [r.weekday, { open: !!r.open, capacity: r.capacity }]));
    const days = Object.fromEntries((await q('SELECT date, open, capacity, note FROM agenda_days ORDER BY date').all()).map((r) => [r.date, { open: !!r.open, capacity: r.capacity, note: r.note || '' }]));
    const s = Object.fromEntries((await q('SELECT key, value FROM agenda_settings').all()).map((r) => [r.key, r.value]));
    return { weekly, days, defaultCapacity: Number(s.default_capacity || 8), hours: { open: s.hours_open, close: s.hours_close } };
  }
  async function saveAgenda(a) {
    return db.tx(async () => {
      for (const [wd, v] of Object.entries(a.weekly || {})) await q('INSERT INTO agenda_weekly(weekday, open, capacity) VALUES (?,?,?) ON CONFLICT(weekday) DO UPDATE SET open=excluded.open, capacity=excluded.capacity').run(Number(wd), v.open ? 1 : 0, v.capacity ?? null);
      if (a.days) { await q('DELETE FROM agenda_days').run(); for (const [d, v] of Object.entries(a.days)) { if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue; await q('INSERT INTO agenda_days(date, open, capacity, note) VALUES (?,?,?,?)').run(d, v.open ? 1 : 0, v.capacity ?? null, v.note ? String(v.note).slice(0, 60) : null); } }
      if (a.defaultCapacity != null) await q("INSERT INTO agenda_settings(key, value) VALUES ('default_capacity', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(String(Math.max(0, Math.min(500, Number(a.defaultCapacity) | 0))));
      if (a.hours) { await q("INSERT INTO agenda_settings(key, value) VALUES ('hours_open', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(String(a.hours.open).slice(0, 5)); await q("INSERT INTO agenda_settings(key, value) VALUES ('hours_close', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(String(a.hours.close).slice(0, 5)); }
    });
  }
  // pedidos por dia de entrega (para o site fechar dias lotados) — sem dado de cliente
  // Pedido ainda "recebido" (aguardando pagamento) segura a vaga por 30 min; depois solta, senão qualquer um lotaria a agenda sem pagar.
  const takenByDate = async (fromISO) => Object.fromEntries((await q("SELECT delivery_date d, COUNT(*) n FROM orders WHERE delivery_date >= ? AND delivery_date IS NOT NULL AND (status <> 'recebido' OR created_at >= ?) GROUP BY delivery_date").all(fromISO, new Date(Date.now() - 30 * 60e3).toISOString().slice(0, 16))).map((r) => [r.d, Number(r.n)]));

  return { setOnPaid, syncOrder, applyDelivery, getState, putState, revOf, saveTemplates, getAgenda, saveAgenda, takenByDate, orderByToken, publicOrder, addReview, publicReviews, productRatings, productReviews, reviewOf, setApproved, returning, normPhone, reoptIn, optOut, emailOptOut, setMarketing, PIPELINE, STATE_KEYS };
}

module.exports = { create, normPhone, PIPELINE, STATE_KEYS, sanitizeProducts, ALLERGENS };
