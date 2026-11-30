// Pedidos, clientes, modelos de mensagem, agenda e catálogo no banco.
// O site/admin guardam o estado no navegador e o enviam para cá (ver ui_kits/site/sync.js);
// aqui ele vira dado de verdade e as mudanças de etapa disparam as mensagens de WhatsApp.
const { render } = require('./messages');

const PIPELINE = ['recebido', 'confirmado', 'producao', 'pronto', 'a_caminho', 'chegando', 'entregue'];
const FROM_DELIVERY = { DISPATCHED: 'a_caminho', ARRIVED_AT_DESTINATION: 'chegando', CONCLUDED: 'entregue' };
const idx = (s) => PIPELINE.indexOf(s);

function normPhone(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 10 || d.length === 11) d = '55' + d;               // DDD + número
  const valid = /^55\d{2}9?\d{8}$/.test(d);                            // celular ou fixo do Brasil
  return { digits: d, valid };
}
const iso = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
const money = (n) => (n == null || Number.isNaN(Number(n)) ? null : Number(n));

function create(db, outbox) {
  const q = (sql) => db.prepare(sql);

  function upsertCustomer(c, orderCode, createdAt) {
    const ph = normPhone(c.whatsapp);
    const phone = ph.valid ? ph.digits : 'invalid-' + orderCode;
    const optin = c.optin === true || c.optin === 1 ? 1 : 0;
    const ex = q('SELECT id, optin_whatsapp, opted_out_at FROM customers WHERE phone = ?').get(phone);
    if (!ex) {
      const r = q('INSERT INTO customers(phone, name, cpf, email, optin_whatsapp, optin_at) VALUES (?,?,?,?,?,?)').run(phone, c.name || '', c.cpf || null, c.email || null, optin, optin ? iso() : null);
      return { id: Number(r.lastInsertRowid), phoneValid: ph.valid, optin: !!optin, optedOut: false, phone };
    }
    // quem respondeu PARAR só volta a receber se pedir de novo e marcar o aceite de novo
    const reOpt = ex.opted_out_at && optin && String(createdAt || '') > ex.opted_out_at; // só um pedido NOVO (depois do PARAR) reativa
    q('UPDATE customers SET name=?, cpf=COALESCE(?,cpf), email=COALESCE(?,email), optin_whatsapp=?, optin_at=COALESCE(optin_at,?), opted_out_at=? WHERE id=?')
      .run(c.name || '', c.cpf || null, c.email || null, reOpt ? 1 : (ex.opted_out_at ? 0 : optin), optin ? iso() : null, reOpt ? null : ex.opted_out_at, ex.id);
    const cur = q('SELECT optin_whatsapp, opted_out_at FROM customers WHERE id=?').get(ex.id);
    return { id: ex.id, phoneValid: ph.valid, optin: !!cur.optin_whatsapp, optedOut: !!cur.opted_out_at, phone };
  }

  function queueStatusMessage(order, cust, status) {
    const tpl = q("SELECT * FROM message_templates WHERE status = ? AND mode = '*'").get(status);
    if (tpl && !tpl.wa_enabled) return null;                                   // canal desligado no admin: não gera linha
    const m = render(order, status, tpl);
    let skip = null;
    if (!cust.phoneValid) skip = 'telefone inválido';
    else if (cust.optedOut) skip = 'cliente pediu para parar';
    else if (!cust.optin) skip = 'sem consentimento da cliente';
    return outbox.enqueue({ orderCode: order.code, customerId: cust.id, statusKey: status, to: cust.phone, body: m.body, templateName: m.templateName, templateParams: m.templateParams, skip });
  }

  // Grava o pedido. `baseline` = carga inicial: grava o que ainda não existe, sem mandar mensagem.
  function syncOrder(o, { baseline = false, source = 'site' } = {}) {
    if (!o || !o.code || !o.customer) throw Object.assign(new Error('pedido inválido'), { status: 400 });
    return db.tx(() => {
      const prev = q('SELECT status FROM orders WHERE code = ?').get(o.code);
      if (baseline && prev) return { code: o.code, status: prev.status, changed: false };
      const cust = upsertCustomer(o.customer, o.code, o.createdAt);
      let status = PIPELINE.includes(o.status) ? o.status : 'recebido';
      // a entrega do iFood é mais nova do que o navegador: não deixa a tela "desfazer" uma etapa que já andou
      if (prev && idx(prev.status) > idx(status) && q("SELECT 1 FROM order_status_log WHERE order_code=? AND source='ifood' AND status=?").get(o.code, prev.status)) status = prev.status;
      const coupon = o.coupon && q('SELECT 1 FROM coupons WHERE code = ?').get(o.coupon) ? o.coupon : null;
      const p = o.payment || {};
      const row = [cust.id, o.mode, status, o.date || null, o.address || null, o.cep || null, o.notes || null, money(o.subtotal), money(o.fee) || 0, money(o.discount) || 0, money(o.total) || 0, money(o.deposit), coupon, p.method || null, p.status || null, money(p.fee), o.gift && o.gift.to || null, o.gift && o.gift.msg || null, o.deliveryCode || null, JSON.stringify(o), o.createdAt || iso()];
      if (!prev) q(`INSERT INTO orders(customer_id, mode, status, date_label, address, cep, notes, subtotal, fee, discount, total, deposit, coupon, pay_method, pay_status, pay_fee, gift_to, gift_msg, delivery_code, data, created_at, code) VALUES (${'?,'.repeat(21)}?)`).run(...row, o.code);
      else q("UPDATE orders SET customer_id=?, mode=?, status=?, date_label=?, address=?, cep=?, notes=?, subtotal=?, fee=?, discount=?, total=?, deposit=?, coupon=?, pay_method=?, pay_status=?, pay_fee=?, gift_to=?, gift_msg=?, delivery_code=?, data=?, created_at=?, updated_at=strftime('%Y-%m-%dT%H:%M:%SZ','now') WHERE code=?").run(...row, o.code);
      q('DELETE FROM order_items WHERE order_code = ?').run(o.code);
      for (const it of o.items || []) q('INSERT INTO order_items(order_code, product_id, name, size, flavor, qty, price) VALUES (?,?,?,?,?,?,?)').run(o.code, it.id || null, it.name, it.size || null, it.flavor || null, it.qty, it.price);
      const changed = !prev || prev.status !== status;
      if (changed) q('INSERT INTO order_status_log(order_code, status, source) VALUES (?,?,?)').run(o.code, status, source);
      let queued = null;
      if (changed && !baseline) queued = queueStatusMessage({ ...o, status }, cust, status);
      return { code: o.code, status, changed, queued };
    });
  }

  // Evento do iFood: leva o pedido para a etapa correspondente (e manda a mensagem), mesmo com o admin fechado.
  function applyDelivery(code, deliveryStatus) {
    const next = FROM_DELIVERY[deliveryStatus];
    if (!next) return null;
    const row = q('SELECT data, status FROM orders WHERE code = ?').get(code);
    if (!row || idx(row.status) >= idx(next)) return row ? row.status : null;
    const o = JSON.parse(row.data);
    syncOrder({ ...o, status: next }, { source: 'ifood' });
    return next;
  }

  function saveTemplates({ templates = {}, notify = {} }) {
    return db.tx(() => {
      for (const st of PIPELINE) {
        const t = templates[st]; if (!t) continue;
        const on = (notify[st] && notify[st].wa === false) ? 0 : 1;
        q(`INSERT INTO message_templates(status, mode, wa_body, subject, wa_enabled) VALUES (?, '*', ?, ?, ?)
           ON CONFLICT(status, mode) DO UPDATE SET wa_body=excluded.wa_body, subject=excluded.subject, wa_enabled=excluded.wa_enabled, updated_at=strftime('%Y-%m-%dT%H:%M:%SZ','now')`).run(st, t.wa, t.subject || null, on);
      }
    });
  }

  function saveCatalog({ products = [], coupons = [] }) {
    return db.tx(() => {
      for (const p of products) q(`INSERT INTO products(id, category, name, description, active, sold_out, data) VALUES (?,?,?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET category=excluded.category, name=excluded.name, description=excluded.description, active=excluded.active, sold_out=excluded.sold_out, data=excluded.data, updated_at=strftime('%Y-%m-%dT%H:%M:%SZ','now')`)
        .run(p.id, p.cat, p.name, p.description || null, p.active === false ? 0 : 1, p.soldOut ? 1 : 0, JSON.stringify(p));
      for (const c of coupons) q(`INSERT INTO coupons(code, type, value, min_order, first_only, active, note) VALUES (?,?,?,?,?,?,?)
        ON CONFLICT(code) DO UPDATE SET type=excluded.type, value=excluded.value, min_order=excluded.min_order, first_only=excluded.first_only, active=excluded.active, note=excluded.note`)
        .run(c.code, c.type, c.value || 0, c.min || 0, c.firstOnly ? 1 : 0, c.active === false ? 0 : 1, c.note || null);
    });
  }

  function saveState(rest) {
    return db.tx(() => { for (const [k, v] of Object.entries(rest || {})) q(`INSERT INTO app_state(key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=strftime('%Y-%m-%dT%H:%M:%SZ','now')`).run(k, JSON.stringify(v)); });
  }

  // ---- agenda ----
  function getAgenda() {
    const weekly = Object.fromEntries(q('SELECT weekday, open, capacity FROM agenda_weekly').all().map((r) => [r.weekday, { open: !!r.open, capacity: r.capacity }]));
    const days = Object.fromEntries(q('SELECT date, open, capacity, note FROM agenda_days ORDER BY date').all().map((r) => [r.date, { open: !!r.open, capacity: r.capacity, note: r.note || '' }]));
    const s = Object.fromEntries(q('SELECT key, value FROM agenda_settings').all().map((r) => [r.key, r.value]));
    return { weekly, days, defaultCapacity: Number(s.default_capacity || 8), hours: { open: s.hours_open, close: s.hours_close } };
  }
  function saveAgenda(a) {
    return db.tx(() => {
      for (const [wd, v] of Object.entries(a.weekly || {})) q('INSERT INTO agenda_weekly(weekday, open, capacity) VALUES (?,?,?) ON CONFLICT(weekday) DO UPDATE SET open=excluded.open, capacity=excluded.capacity').run(Number(wd), v.open ? 1 : 0, v.capacity ?? null);
      q('DELETE FROM agenda_days').run();                       // o admin manda o conjunto completo de exceções
      for (const [d, v] of Object.entries(a.days || {})) { if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue; q('INSERT INTO agenda_days(date, open, capacity, note) VALUES (?,?,?,?)').run(d, v.open ? 1 : 0, v.capacity ?? null, v.note || null); }
      if (a.defaultCapacity != null) q("INSERT INTO agenda_settings(key, value) VALUES ('default_capacity', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(String(a.defaultCapacity));
      if (a.hours) { q("INSERT INTO agenda_settings(key, value) VALUES ('hours_open', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(a.hours.open); q("INSERT INTO agenda_settings(key, value) VALUES ('hours_close', ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").run(a.hours.close); }
    });
  }

  return { syncOrder, applyDelivery, saveTemplates, saveCatalog, saveState, getAgenda, saveAgenda, normPhone, PIPELINE };
}

module.exports = { create, normPhone, PIPELINE };
