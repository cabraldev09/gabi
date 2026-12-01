// Pronta entrega: produtos já feitos (com tamanho, sabor, quantidade e validade) que podem sair hoje.
// A quantidade fica numa tabela própria e é baixada com UPDATE condicional: duas clientes nunca levam a mesma unidade.
const crypto = require('crypto');
const { httpError } = require('./http');

const HOLD_MINUTES = 120;   // pedido não pago em 2 h devolve as unidades para a vitrine
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const validDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;

function create({ db, orders, catalog }) {
  const q = (sql) => db.prepare(sql);
  const now = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const row = (r) => ({ id: r.id, productId: r.product_id, size: r.size || '', flavor: r.flavor || '', qty: Number(r.qty), bestUntil: r.best_until || '', note: r.note || '', updatedAt: r.updated_at });

  const all = async () => (await q('SELECT * FROM ready_stock ORDER BY updated_at DESC').all()).map(row);
  // o que a cliente vê: tem unidade, ainda está na validade e o produto existe e está ativo
  async function available(products) {
    const today = catalog.todayISO();
    const list = products || (await orders.getState('products', []));
    return (await all()).filter((r) => r.qty > 0 && (!r.bestUntil || r.bestUntil >= today) && list.some((p) => p.id === r.productId && p.active !== false));
  }
  const publicList = async (products) => (await available(products)).map(({ id, productId, size, flavor, qty, bestUntil, note }) => ({ id, productId, size, flavor, qty, bestUntil, note }));

  // reserva as unidades do pedido (chamado dentro da transação do pedido)
  async function reserve(code, items) {
    const need = {};
    for (const i of items) if (i.ready) need[i.ready] = (need[i.ready] || 0) + i.qty;
    for (const [id, n] of Object.entries(need)) {
      const r = await q('UPDATE ready_stock SET qty = qty - ?, updated_at = ? WHERE id = ? AND qty >= ?').run(n, now(), id, n);
      if (!r.changes) throw httpError(409, 'Alguém acabou de levar uma unidade da pronta entrega. Confira a sacola.', { code: 'STOCK' });
      await q('INSERT INTO ready_holds(order_code, ready_id, qty, released, created_at) VALUES (?,?,?,0,?)').run(code, id, n, now());
    }
  }

  // Pix não pago: devolve as unidades para a vitrine
  async function releaseStale(minutes = HOLD_MINUTES) {
    const cut = new Date(Date.now() - minutes * 60e3).toISOString().replace(/\.\d+Z$/, 'Z');
    const holds = await q("SELECT h.* FROM ready_holds h JOIN orders o ON o.code = h.order_code WHERE h.released = 0 AND o.status = 'recebido' AND h.created_at < ?").all(cut);
    for (const h of holds) {
      await db.tx(async () => {
        const r = await q('UPDATE ready_holds SET released = 1 WHERE id = ? AND released = 0').run(h.id);
        if (r.changes) await q('UPDATE ready_stock SET qty = qty + ?, updated_at = ? WHERE id = ?').run(Number(h.qty), now(), h.ready_id);
      });
    }
    return holds.length;
  }

  function parse(b, products, partial) {
    const out = {};
    if (!partial || b.productId !== undefined) {
      const p = products.find((x) => x.id === String(b.productId || ''));
      if (!p) throw httpError(400, 'Escolha o produto.');
      out.product_id = p.id;
      const sizes = p.sizes || [], flavors = p.flavors || [];
      const size = clean(b.size, 40), flavor = clean(b.flavor, 60);
      if (sizes.length > 1 && !sizes.some((s) => s.label === size)) throw httpError(400, 'Escolha o tamanho.');
      if (flavors.length > 1 && !flavors.includes(flavor)) throw httpError(400, 'Escolha o sabor.');
      out.size = sizes.length ? (sizes.length > 1 ? size : sizes[0].label) : '';
      out.flavor = flavors.length ? (flavors.length > 1 ? flavor : flavors[0]) : '';
    }
    if (!partial || b.qty !== undefined) { const n = Number(b.qty); if (!Number.isInteger(n) || n < 0 || n > 500) throw httpError(400, 'Quantidade inválida (0 a 500).'); out.qty = n; }
    if (!partial || b.bestUntil !== undefined) { const d = String(b.bestUntil || ''); if (d && !validDay(d)) throw httpError(400, 'Data de validade inválida.'); out.best_until = d || null; }
    if (!partial || b.note !== undefined) out.note = clean(b.note, 80) || null;
    return out;
  }

  async function adminRoute(req, res, url, { readBody, parseJson, send }) {
    const M = req.method, p = url.pathname;
    const products = await orders.getState('products', []);
    const listing = async () => {
      const held = await q("SELECT h.ready_id, SUM(h.qty) n FROM ready_holds h JOIN orders o ON o.code = h.order_code WHERE h.released = 0 AND o.status = 'recebido' GROUP BY h.ready_id").all();
      const sold = await q("SELECT h.ready_id, SUM(h.qty) n FROM ready_holds h JOIN orders o ON o.code = h.order_code WHERE h.released = 0 AND o.status <> 'recebido' AND h.created_at >= ? GROUP BY h.ready_id").all(catalog.todayISO() + 'T04:00:00Z');
      const m = (rows) => Object.fromEntries(rows.map((r) => [r.ready_id, Number(r.n)]));
      const H = m(held), S = m(sold);
      return { items: (await all()).map((r) => ({ ...r, waitingPay: H[r.id] || 0, soldToday: S[r.id] || 0 })), today: catalog.todayISO(), holdMinutes: HOLD_MINUTES };
    };
    if (M === 'GET' && p === '/api/admin/ready') return send(res, 200, await listing());
    if (M === 'POST' && p === '/api/admin/ready') {
      const v = parse(parseJson(await readBody(req, 4e3)), products, false);
      const same = await q('SELECT id FROM ready_stock WHERE product_id = ? AND size = ? AND flavor = ?').get(v.product_id, v.size, v.flavor);
      if (same) await q('UPDATE ready_stock SET qty = qty + ?, best_until = ?, note = COALESCE(?, note), updated_at = ? WHERE id = ?').run(v.qty, v.best_until, v.note, now(), same.id);   // mesma variação: soma na que já existe
      else await q('INSERT INTO ready_stock(id, product_id, size, flavor, qty, best_until, note, updated_at) VALUES (?,?,?,?,?,?,?,?)').run('PE-' + crypto.randomBytes(4).toString('hex'), v.product_id, v.size, v.flavor, v.qty, v.best_until, v.note, now());
      return send(res, 201, await listing());
    }
    const m = /^\/api\/admin\/ready\/(PE-[0-9a-f]{8})$/.exec(p);
    if (m && M === 'PATCH') {
      const b = parseJson(await readBody(req, 4e3));
      if (b.delta !== undefined) {   // + / − rápido: soma no banco, não sobrescreve venda que entrou no meio
        const d = Number(b.delta); if (!Number.isInteger(d) || Math.abs(d) > 500) throw httpError(400, 'Quantidade inválida.');
        const r = await q('UPDATE ready_stock SET qty = qty + ?, updated_at = ? WHERE id = ? AND qty + ? >= 0 AND qty + ? <= 500').run(d, now(), m[1], d, d);
        if (!r.changes) throw httpError(409, 'Não dá para ficar com quantidade negativa.');
      } else {
        const v = parse(b, products, true); const keys = Object.keys(v).filter((k) => k !== 'product_id' && k !== 'size' && k !== 'flavor');
        if (!keys.length) throw httpError(400, 'Nada para alterar.');
        const r = await q(`UPDATE ready_stock SET ${keys.map((k) => k + ' = ?').join(', ')}, updated_at = ? WHERE id = ?`).run(...keys.map((k) => v[k]), now(), m[1]);
        if (!r.changes) throw httpError(404, 'Item não encontrado.');
      }
      return send(res, 200, await listing());
    }
    if (m && M === 'DELETE') { await q('DELETE FROM ready_stock WHERE id = ?').run(m[1]); return send(res, 200, await listing()); }
    throw httpError(404, 'Rota não encontrada.');
  }

  return { all, available, publicList, reserve, releaseStale, adminRoute, HOLD_MINUTES };
}

module.exports = { create };
