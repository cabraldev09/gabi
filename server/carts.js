// Sacola abandonada: a cliente que AUTORIZOU no checkout ("se eu não terminar, podem me chamar") e não concluiu
// aparece no painel para a dona chamar no WhatsApp. Sem autorização, nada é guardado. Concluiu: sai da lista. 30 dias: apagada.
const { httpError } = require('./http');
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const STATUSES = ['aberta', 'contatada', 'descartada'];

function create({ db, orders, catalog }) {
  const q = (sql) => db.prepare(sql);
  const now = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const row = (r) => ({ session: r.session, name: r.name, phone: r.phone, items: JSON.parse(r.items), total: Number(r.total_cents) / 100, mode: r.mode, date: r.date_label, status: r.status, order: r.order_code, createdAt: r.created_at, updatedAt: r.updated_at });

  async function savePublic(b) {
    const sid = String(b.session || ''); if (!/^[a-f0-9]{32}$/.test(sid)) throw httpError(400, 'Sessão inválida.');
    if (b.consent !== true) { await q("DELETE FROM cart_drafts WHERE session = ? AND order_code IS NULL").run(sid); return { ok: true, saved: false }; }   // desmarcou: apaga
    const name = clean(b.name, 80); if (name.length < 2) throw httpError(400, 'Informe seu nome.');
    const ph = orders.normPhone(b.phone); if (!ph.valid) throw httpError(400, 'WhatsApp inválido.');
    // itens com preço do servidor (nunca o do navegador); o que não der para precificar vai só com o nome
    let items = [], total = 0;
    try { const priced = catalog.priceItems(b.items, { products: await orders.getState('products', []), recipes: {}, ingredients: [], stockAuto: false }); items = priced.map((i) => ({ name: i.name, size: i.size, flavor: i.flavor, qty: i.qty })); total = priced.reduce((s, i) => s + i.priceCents * i.qty, 0); }
    catch { items = (Array.isArray(b.items) ? b.items : []).slice(0, 20).map((i) => ({ name: clean(i && i.name, 80) || 'Item', qty: Math.max(1, Math.min(50, Number(i && i.qty) | 0 || 1)) })); }
    if (!items.length) throw httpError(400, 'Sacola vazia.');
    const t = now();
    await q("INSERT INTO cart_drafts(session, name, phone, items, total_cents, mode, date_label, status, created_at, updated_at) VALUES (?,?,?,?,?,?,?,'aberta',?,?) ON CONFLICT(session) DO UPDATE SET name=excluded.name, phone=excluded.phone, items=excluded.items, total_cents=excluded.total_cents, mode=excluded.mode, date_label=excluded.date_label, updated_at=excluded.updated_at WHERE cart_drafts.order_code IS NULL")
      .run(sid, name, ph.digits, JSON.stringify(items), total, clean(b.mode, 30) || null, clean(b.date, 20) || null, t, t);
    return { ok: true, saved: true };
  }
  // concluiu o pedido: a sacola daquele WhatsApp sai da lista
  const convert = async (phone, code) => { const ph = orders.normPhone(phone); if (ph.valid) await q("UPDATE cart_drafts SET order_code = ?, updated_at = ? WHERE phone = ? AND order_code IS NULL").run(code, now(), ph.digits); };
  const purgeOld = async (days = 30) => { await q('DELETE FROM cart_drafts WHERE updated_at < ?').run(new Date(Date.now() - days * 864e5).toISOString().replace(/\.\d+Z$/, 'Z')); };

  async function adminRoute(req, res, url, { readBody, parseJson, send }) {
    const M = req.method, p = url.pathname;
    if (M === 'GET' && p === '/api/admin/carts') {
      const cut = new Date(Date.now() - 30 * 60e3).toISOString().replace(/\.\d+Z$/, 'Z');   // só quem parou há mais de 30 min (pode estar pagando agora)
      return send(res, 200, { items: (await q('SELECT * FROM cart_drafts WHERE order_code IS NULL AND updated_at < ? ORDER BY updated_at DESC LIMIT 200').all(cut)).map(row) });
    }
    const m = /^\/api\/admin\/carts\/([a-f0-9]{32})$/.exec(p);
    if (m && M === 'PATCH') { const b = parseJson(await readBody(req, 2e3)); if (!STATUSES.includes(b.status)) throw httpError(400, 'Situação inválida.'); await q('UPDATE cart_drafts SET status = ?, updated_at = updated_at WHERE session = ?').run(b.status, m[1]); return send(res, 200, { ok: true }); }
    if (m && M === 'DELETE') { await q('DELETE FROM cart_drafts WHERE session = ?').run(m[1]); return send(res, 200, { ok: true }); }
    throw httpError(404, 'Rota não encontrada.');
  }
  return { savePublic, convert, purgeOld, adminRoute };
}

module.exports = { create };
