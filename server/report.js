// Relatório do mês para a dona: vendas pagas, campeões, entrega × retirada, clientes novas × que voltaram,
// cupons e vales, sacolas recuperadas, notas fiscais, avaliações e os assuntos mais perguntados no chat.
// O mês é o do horário de Porto Velho (UTC-4); os horários no banco são UTC.
const { httpError } = require('./http');

const TZ_H = 4;
const pad = (n) => String(n).padStart(2, '0');
// [início, fim) em UTC no formato do banco (AAAA-MM-DDTHH:MM), comparável como texto
function range(ym) {
  const [y, m] = ym.split('-').map(Number);
  const s = new Date(Date.UTC(y, m - 1, 1, TZ_H)), e = new Date(Date.UTC(y, m, 1, TZ_H));
  const f = (d) => d.toISOString().slice(0, 16);
  return { start: f(s), end: f(e), days: new Date(Date.UTC(y, m, 0)).getUTCDate() };
}
const prevMonth = (ym) => { const [y, m] = ym.split('-').map(Number); return m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`; };
const currentMonth = () => { const d = new Date(Date.now() - TZ_H * 3600e3); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`; };
const localDay = (utc) => new Date(Date.parse(utc.slice(0, 16) + ':00Z') - TZ_H * 3600e3).getUTCDate();

// assuntos do chat por palavras-chave (simples e previsível; a dona vê o que mais perguntam)
const TOPICS = [
  ['Preço', /pre[cç]o|quanto (custa|fica|é)|valor|cust/i],
  ['Entrega', /entreg|motoboy|frete|ifood|taxa|cep/i],
  ['Prazo e datas', /prazo|quando|dia|data|amanh[ãa]|hoje|anteced|horas/i],
  ['Sabores e tamanhos', /sabor|recheio|tamanho|fatia|serve|pessoas|cobertura|massa/i],
  ['Encomenda especial', /encomend|personaliz|tema|festa|casamento|anivers/i],
  ['Natal', /natal|panetone|chocotone|ceia/i],
  ['Pagamento', /pix|cart[ãa]o|pagamento|pagar|parcel/i],
  ['Pedido feito', /meu pedido|pedido|acompanh|status|chegou/i],
];

function create({ db }) {
  const q = (sql) => db.prepare(sql);

  async function sales(start, end) {
    const rows = await q("SELECT o.code, o.mode, o.total_cents, o.discount_cents, o.fee_cents, o.coupon, o.created_at, o.customer_id, o.data FROM orders o WHERE o.status <> 'recebido' AND o.created_at >= ? AND o.created_at < ?").all(start, end);
    const total = rows.reduce((s, r) => s + Number(r.total_cents || 0), 0);
    return { rows, total, count: rows.length, avg: rows.length ? Math.round(total / rows.length) : 0 };
  }

  async function build(ym) {
    const R = range(ym), P = range(prevMonth(ym));
    const isCur = ym === currentMonth();
    // mês em andamento: compara com os mesmos dias do mês anterior (senão o dia 2 sempre parece uma queda de 100%)
    const elapsed = Date.now() - Date.parse(R.start + ':00Z');
    const prevEnd = isCur ? new Date(Math.min(Date.parse(P.end + ':00Z'), Date.parse(P.start + ':00Z') + elapsed)).toISOString().slice(0, 16) : P.end;
    const cur = await sales(R.start, R.end), prev = await sales(P.start, prevEnd);
    const codes = cur.rows.map((r) => r.code);
    const inCodes = (sql, extra = []) => (codes.length ? q(sql.replace('(?)', '(' + codes.map(() => '?').join(',') + ')')).all(...codes, ...extra) : Promise.resolve([]));

    // vendas por dia (gráfico de barras)
    const byDay = Array.from({ length: R.days }, (_, i) => ({ day: i + 1, total: 0, count: 0 }));
    for (const r of cur.rows) { const d = byDay[localDay(r.created_at) - 1]; if (d) { d.total += Number(r.total_cents || 0) / 100; d.count++; } }
    // mês anterior dia a dia (inteiro), para a linha tracejada do gráfico
    const prevFull = isCur ? await sales(P.start, P.end) : prev;
    const prevByDay = Array.from({ length: P.days }, () => 0);
    for (const r of prevFull.rows) { const i = localDay(r.created_at) - 1; if (i >= 0 && i < P.days) prevByDay[i] += Number(r.total_cents || 0) / 100; }

    // campeões
    const items = await inCodes('SELECT product_id, name, qty, price_cents FROM order_items WHERE order_code IN (?)');
    const prod = new Map();
    for (const it of items) { const k = it.product_id || it.name; const p = prod.get(k) || { id: it.product_id, name: it.name, qty: 0, revenue: 0 }; p.qty += Number(it.qty); p.revenue += Number(it.qty) * Number(it.price_cents) / 100; prod.set(k, p); }
    const products = [...prod.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 8);

    // entrega × retirada
    const modes = {};
    for (const r of cur.rows) { const k = r.mode === 'Retirada no ateliê' ? 'Retirada' : r.mode; const m = modes[k] || (modes[k] = { mode: k, count: 0, total: 0 }); m.count++; m.total += Number(r.total_cents || 0) / 100; }

    // clientes novas × que voltaram (pedido pago antes do mês)
    const custIds = [...new Set(cur.rows.map((r) => r.customer_id))];
    let returning = 0;
    for (const id of custIds) if (await q("SELECT 1 AS x FROM orders WHERE customer_id = ? AND status <> 'recebido' AND created_at < ? LIMIT 1").get(id, R.start)) returning++;

    // cupons e vales
    const kinds = {}; let discount = 0;
    for (const r of cur.rows) {
      discount += Number(r.discount_cents || 0);
      let d = {}; try { d = JSON.parse(r.data || '{}'); } catch (e) { /* antigo */ }
      const k = d.reward && d.reward.kind ? { vale: 'Vale-presente', amiga: 'Código de amiga', fidelidade: 'Fidelidade', indicacao: 'Indicação', aniversario: 'Aniversário', manual: 'Cupom para cliente' }[d.reward.kind] || d.reward.kind : r.coupon ? 'Cupom ' + r.coupon : null;
      if (k) kinds[k] = (kinds[k] || 0) + 1;
    }
    const giftSold = await inCodes("SELECT COALESCE(SUM(initial_cents), 0) AS s, COUNT(*) AS n FROM giftcards WHERE order_code IN (?)");

    // sacolas recuperadas, notas e avaliações
    const carts = await q('SELECT COUNT(*) AS n, COALESCE(SUM(total_cents), 0) AS s FROM cart_drafts WHERE order_code IS NOT NULL AND updated_at >= ? AND updated_at < ?').get(R.start, R.end);
    const nf = await q("SELECT COUNT(*) AS n, COALESCE(SUM(valor_cents), 0) AS s FROM nfse WHERE status = 'autorizada' AND env = 'producao' AND created_at >= ? AND created_at < ?").get(R.start, R.end);
    const rv = await q('SELECT COUNT(*) AS n, AVG(stars) AS a FROM reviews WHERE created_at >= ? AND created_at < ?').get(R.start, R.end);

    // assuntos do chat
    const msgs = await q("SELECT body FROM chat_messages WHERE role = 'customer' AND created_at >= ? AND created_at < ?").all(R.start, R.end);
    const topics = TOPICS.map(([name, re]) => ({ name, count: msgs.filter((m) => re.test(m.body)).length })).filter((t) => t.count).sort((a, b) => b.count - a.count);

    const delta = (a, b) => (b ? Math.round(((a - b) / b) * 100) : null);
    return {
      month: ym, current: isCur, compare: isCur ? 'mesmos dias do mês anterior' : 'mês anterior',
      sales: { total: cur.total / 100, count: cur.count, avg: cur.avg / 100, prevTotal: prev.total / 100, prevCount: prev.count, prevAvg: prev.avg / 100, deltaTotal: delta(cur.total, prev.total), deltaCount: delta(cur.count, prev.count), deltaAvg: delta(cur.avg, prev.avg) },
      byDay, prevByDay, products, modes: Object.values(modes).sort((a, b) => b.count - a.count),
      customers: { total: custIds.length, new: custIds.length - returning, returning },
      discounts: { total: discount / 100, kinds: Object.entries(kinds).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count), giftcardsSold: Number((giftSold[0] || {}).s || 0) / 100, giftcardsCount: Number((giftSold[0] || {}).n || 0) },
      carts: { recovered: Number(carts.n), value: Number(carts.s) / 100 },
      nfse: { count: Number(nf.n), value: Number(nf.s) / 100 },
      reviews: { count: Number(rv.n), avg: rv.a == null ? null : Math.round(Number(rv.a) * 10) / 10 },
      chat: { messages: msgs.length, topics },
    };
  }

  async function adminRoute(req, res, url, { send }) {
    if (req.method !== 'GET') throw httpError(405, 'Método não permitido.');
    const ym = url.searchParams.get('month') || currentMonth();
    if (!/^20\d{2}-(0[1-9]|1[0-2])$/.test(ym)) throw httpError(400, 'Mês inválido. Use AAAA-MM.');
    if (ym > currentMonth()) throw httpError(400, 'Esse mês ainda não chegou.');
    return send(res, 200, await build(ym));
  }

  return { build, adminRoute };
}

module.exports = { create, range, prevMonth };
