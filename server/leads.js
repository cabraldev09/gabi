// Contatos do site que não são pedidos: lista de espera (produto esgotado) e encomenda especial (pedido de orçamento).
const { httpError } = require('./http');

const KINDS = ['waitlist', 'quote', 'empresa'];
const corporate = require('./corporate');
const STATUSES = ['novo', 'contatado', 'fechado', 'descartado'];
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);

function create({ db, orders, catalog }) {
  const q = (sql) => db.prepare(sql);
  const now = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');

  async function createPublic(b) {
    const kind = String(b.kind || '');
    if (!KINDS.includes(kind)) throw httpError(400, 'Tipo inválido.');
    if (b.consent !== true) throw httpError(400, 'Precisamos da sua autorização para entrar em contato.');
    const name = clean(b.name, 80); if (name.length < 2) throw httpError(400, 'Informe seu nome.');
    const ph = orders.normPhone(b.phone); if (!ph.valid) throw httpError(400, 'WhatsApp inválido. Use DDD + número.');
    const email = clean(b.email, 120); if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw httpError(400, 'E-mail inválido.');
    let productId = null; let data = {};
    if (kind === 'waitlist') {
      const products = await orders.getState('products', []);
      const p = products.find((x) => x.id === String(b.productId || '')); if (!p) throw httpError(400, 'Produto não encontrado.');
      productId = p.id; data = { product: p.name };
      const dup = await q("SELECT id FROM leads WHERE kind='waitlist' AND phone=? AND product_id=? AND status IN ('novo','contatado')").get(ph.digits, productId);
      if (dup) { await q('UPDATE leads SET name=?, email=?, updated_at=? WHERE id=?').run(name, email || null, now(), dup.id); return { ok: true, id: Number(dup.id), again: true }; }
    } else if (kind === 'empresa') {
      const cfg = corporate.normalize(await orders.getState('corporate', null));
      if (!cfg.enabled) throw httpError(409, 'Os kits para empresas estão pausados no momento.');
      const kit = cfg.kits.find((k) => k.id === String(b.kitId || '')); if (!kit) throw httpError(400, 'Escolha um kit.');
      const est = corporate.price(kit, b.qty); if (!est) throw httpError(400, `O ${kit.name} é a partir de ${kit.minQty} unidades.`);
      if (est.qty > 10000) throw httpError(400, 'Quantidade muito alta: fale com a gente pelo WhatsApp.');
      const company = clean(b.company, 100); if (company.length < 2) throw httpError(400, 'Informe o nome da empresa.');
      const cnpj = String(b.cnpj || '').replace(/\D/g, ''); if (cnpj && cnpj.length !== 14) throw httpError(400, 'CNPJ inválido (14 números) ou deixe em branco.');
      const date = String(b.date || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date + 'T00:00:00Z').toISOString().slice(0, 10) !== date) throw httpError(400, 'Escolha a data de entrega.');
      if (date < catalog.addDays(catalog.todayISO(), kit.leadDays)) throw httpError(400, `Para o ${kit.name}, peça com pelo menos ${kit.leadDays} dias de antecedência.`);
      const custom = (Array.isArray(b.custom) ? b.custom : []).map((o) => clean(o, 40)).filter((o) => kit.options.includes(o));
      // o estimado vem SEMPRE da tabela salva; o que o navegador mandar é ignorado
      data = { company, cnpj, kitId: kit.id, kit: kit.name, qty: est.qty, unit: est.unit, tierMin: est.tierMin, estimate: est.total, date, custom, address: clean(b.address, 200), details: clean(b.details, 1200) };
    } else {
      const date = String(b.date || '');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || new Date(date + 'T00:00:00Z').toISOString().slice(0, 10) !== date) throw httpError(400, 'Escolha a data do evento.');
      if (date < catalog.addDays(catalog.todayISO(), 3)) throw httpError(400, 'Encomendas especiais pedem pelo menos 3 dias de antecedência.');
      const people = Math.round(Number(b.people)); if (!(people >= 1 && people <= 500)) throw httpError(400, 'Informe para quantas pessoas (1 a 500).');
      const details = clean(b.details, 1200); if (details.length < 10) throw httpError(400, 'Conte um pouco do que você imagina (sabor, tema, cores).');
      data = { occasion: clean(b.occasion, 60), date, people, details, budget: clean(b.budget, 40), delivery: b.delivery === 'Entrega' ? 'Entrega' : 'Retirada' };
    }
    const r = await q('INSERT INTO leads(kind, name, phone, email, product_id, data, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)').run(kind, name, ph.digits, email || null, productId, JSON.stringify(data), now(), now());
    return { ok: true, id: Number(r.lastInsertRowid) };
  }

  const row = (r) => ({ ...r, id: Number(r.id), data: JSON.parse(r.data || '{}') });

  async function adminRoute(req, res, url, { readBody, parseJson, send }) {
    const p = url.pathname, M = req.method; let m;
    if (M === 'GET' && p === '/api/admin/leads') {
      const items = (await q('SELECT * FROM leads ORDER BY id DESC LIMIT 300').all()).map(row);
      return send(res, 200, { items, fresh: items.filter((x) => x.status === 'novo').length });
    }
    if ((m = p.match(/^\/api\/admin\/leads\/(\d+)$/))) {
      const cur = await q('SELECT * FROM leads WHERE id=?').get(m[1]); if (!cur) throw httpError(404, 'Contato não encontrado.');
      if (M === 'DELETE') { await q('DELETE FROM leads WHERE id=?').run(m[1]); return send(res, 200, { ok: true }); }
      if (M === 'PATCH') {
        const b = parseJson(await readBody(req, 4e3));
        const status = b.status === undefined ? cur.status : String(b.status); if (!STATUSES.includes(status)) throw httpError(400, 'Status inválido.');
        const note = b.note === undefined ? cur.note : clean(b.note, 600) || null;
        await q('UPDATE leads SET status=?, note=?, updated_at=? WHERE id=?').run(status, note, now(), m[1]);
        return send(res, 200, row(await q('SELECT * FROM leads WHERE id=?').get(m[1])));
      }
    }
    throw httpError(404, 'Rota não encontrada.');
  }

  // LGPD: contatos encerrados há mais de 1 ano são apagados
  async function purgeOld() {
    const cut = new Date(Date.now() - 365 * 864e5).toISOString().replace(/\.\d+Z$/, 'Z');
    await q("DELETE FROM leads WHERE status IN ('fechado','descartado') AND updated_at < ?").run(cut);
  }

  return { createPublic, adminRoute, purgeOld };
}

module.exports = { create, KINDS, STATUSES };
