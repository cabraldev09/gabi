// Catálogo, preços, estoque, cupom e agenda no SERVIDOR. O navegador nunca define preço: só diz "o quê" e "quando".
// Os dados fixos (produtos de exemplo, caixa, prazos) vêm dos mesmos arquivos do site, carregados num contexto isolado.
const vm = require('vm');
const fs = require('fs');
const path = require('path');
const { httpError } = require('./http');

function loadShared() {
  const dir = path.join(__dirname, '..', 'ui_kits', 'site');
  const ctx = { window: {} }; vm.createContext(ctx);
  for (const f of ['data.js', 'delivery.js', 'payments.js']) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f, timeout: 2000 });
  return ctx.window;
}
const shared = loadShared();

const cents = (n) => Math.round(Number(n) * 100);
// prazo de produção por categoria; chave herdada do protótipo (constructor, __proto__...) nunca vale
const leadOf = (cat) => (Object.hasOwn(shared.FDT_LEAD, String(cat)) ? shared.FDT_LEAD[cat] : 2);
const reais = (c) => c / 100;
const clean = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

// ---------- estoque ----------
const UNIT = { g: ['g', 1], kg: ['g', 1000], ml: ['ml', 1], L: ['ml', 1000], un: ['un', 1], cx: ['cx', 1], pct: ['pct', 1], m: ['m', 1] };
const conv = (qty, from, to) => { const a = UNIT[from || to], b = UNIT[to]; if (!a || !b || a[0] !== b[0]) return qty; return (qty * a[1]) / b[1]; };
// quantas unidades-base do produto os insumos aguentam (null = sem receita ligada, não bloqueia)
function capacity(pid, { recipes = {}, ingredients = [] }) {
  const r = recipes[pid]; if (!r || !r.length) return { linked: false, max: null };
  let max = Infinity;
  for (const row of r) { const i = ingredients.find((x) => x.id === row.ing); const need = i ? conv(row.qty, row.unit || i.unit, i.unit) : 0; const can = i && need > 0 ? Math.floor((i.qty + 1e-9) / need) : 0; if (can < max) max = can; }
  return { linked: true, max: max === Infinity ? 0 : max };
}
const sizeFactor = (p, label) => { const sz = (p.sizes || []).findIndex((z) => z.label === label); return sz > 0 ? (p.sizes[sz].factor || p.sizes[sz].price / p.sizes[0].price) : 1; };

// ---------- agenda ----------
function dayState(agenda, iso, taken = 0) {
  const d = new Date(iso + 'T12:00:00'); const ex = agenda.days[iso]; const wk = agenda.weekly[d.getDay()] || { open: true };
  const open = ex ? !!ex.open : !!wk.open;
  const capacity = (ex && ex.capacity != null ? ex.capacity : wk.capacity != null ? wk.capacity : agenda.defaultCapacity) | 0;
  const full = open && capacity > 0 && taken >= capacity;
  return { open, capacity, taken, full, available: open && !full, note: (ex && ex.note) || '' };
}

// "hoje" em Porto Velho (UTC-4, sem horário de verão)
function todayISO(now = Date.now()) { return new Date(now - 4 * 3600e3).toISOString().slice(0, 10); }
const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const WEEK = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const dayLabel = (iso) => `${WEEK[new Date(iso + 'T12:00:00Z').getUTCDay()]}, ${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

// ---------- itens ----------
// Devolve [{id,name,size,flavor,price,qty,priceCents,lead,natal}] com preço do BANCO. Qualquer divergência vira erro.
const VALE_VALUES = [50, 100, 150, 300];
function priceItems(rawItems, state) {
  if (!Array.isArray(rawItems) || !rawItems.length) throw httpError(400, 'A sacola está vazia.');
  if (rawItems.length > 30) throw httpError(400, 'Itens demais no pedido.');
  const products = state.products || [];
  const out = [];
  const needed = {};   // soma por produto: três linhas do mesmo item também são conferidas juntas
  for (const it of rawItems) {
    const qty = Number(it && it.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) throw httpError(400, 'Quantidade inválida.');
    if (it.id === 'vale') {   // vale-presente: valores fixos, digital (sem produção nem data)
      const value = Number(it.value);
      if (!VALE_VALUES.includes(value)) throw httpError(400, 'Valor de vale-presente inválido.');
      if (qty > 5) throw httpError(400, 'No máximo 5 vales por pedido.');
      const priceCents = cents(value);
      out.push({ id: 'vale', name: 'Vale-presente', size: 'R$ ' + value, flavor: '', price: reais(priceCents), priceCents, qty, lead: 0, natal: false, digital: true, giftcard: { to: clean(it.giftcard && it.giftcard.to, 40), msg: clean(it.giftcard && it.giftcard.msg, 200) } });
      continue;
    }
    if (it.id === 'caixa') {
      const G = shared.FDT_GIFTBOX, gb = it.giftbox && typeof it.giftbox === 'object' ? it.giftbox : {};
      const box = typeof gb.box === 'string' && Object.hasOwn(G.boxes, gb.box) ? G.boxes[gb.box] : null;   // hasOwn: 'constructor'/'__proto__' não são caixas
      if (!box) throw httpError(400, 'Caixa inválida.');
      const picked = Object.entries(gb.qty && typeof gb.qty === 'object' && !Array.isArray(gb.qty) ? gb.qty : {}).filter(([, n]) => n > 0);
      let used = 0, sum = 0; const names = [];
      for (const [id, n] of picked) { const g = G.items.find((x) => x.id === id); if (!g || !Number.isInteger(n) || n < 1 || n > 20) throw httpError(400, 'Item da caixa inválido.'); used += n; sum += cents(g.price) * n; names.push(n + '× ' + g.name.split(' (')[0]); }
      if (!used) throw httpError(400, 'Escolha pelo menos um doce para a caixa.');
      if (used > box.slots) throw httpError(400, `Essa caixa comporta ${box.slots} doces.`);
      const gift = !!(it.giftbox && it.giftbox.gift); const card = gift && !!gb.card;
      const priceCents = cents(box.price) + (card ? cents(G.cardPrice) : 0) + sum;
      if (!Number.isFinite(priceCents) || priceCents <= 0) throw httpError(400, 'Caixa inválida.');
      out.push({ id: 'caixa', name: gift ? 'Caixa de presente' : 'Caixa de doces', size: gb.box, flavor: names.join(', '), price: reais(priceCents), priceCents, qty, lead: leadOf('caixa'), natal: false, gift: gift ? { to: clean(it.gift && it.gift.to, 40), from: clean(it.gift && it.gift.from, 40), msg: card ? clean(it.gift && it.gift.msg, 160) : '' } : null });
      continue;
    }
    if (it.ready != null) {   // pronta entrega: unidade já feita, tamanho e sabor fixos, sai hoje e não gasta insumo
      const r = (state.ready || []).find((x) => x.id === String(it.ready));
      const p = r && products.find((x) => x.id === r.productId && x.id === it.id);
      if (!r || !p || p.active === false) throw httpError(409, 'Um item da pronta entrega já foi vendido. Confira a sacola.', { code: 'STOCK' });
      needed['ready:' + r.id] = (needed['ready:' + r.id] || 0) + qty;
      if (needed['ready:' + r.id] > r.qty) throw httpError(409, r.qty ? `Só temos ${r.qty} de ${p.name} na pronta entrega.` : `${p.name} da pronta entrega acabou.`, { code: 'STOCK' });
      const size = (p.sizes || []).find((z) => z.label === r.size) || (p.sizes || [])[0];
      const priceCents = cents(size ? size.price : p.price);
      if (!Number.isFinite(priceCents) || !(priceCents > 0)) throw httpError(409, 'Item sem preço.');
      out.push({ id: p.id, name: p.name, size: r.size, flavor: r.flavor, price: reais(priceCents), priceCents, qty, lead: 0, natal: (p.badges || []).some((b) => b.variant === 'natal'), ready: r.id });
      continue;
    }
    const p = products.find((x) => x.id === it.id);
    if (!p || p.active === false) throw httpError(409, 'Um item da sacola não está mais disponível.');
    if (p.soldOut) throw httpError(409, `${p.name} está esgotado.`);
    const sizes = p.sizes || []; const size = sizes.length ? sizes.find((z) => z.label === it.size) : null;
    if (sizes.length && !size) throw httpError(400, 'Tamanho inválido.');
    const flavors = p.flavors || []; if (flavors.length && it.flavor && !flavors.includes(it.flavor)) throw httpError(400, 'Sabor inválido.');
    const priceCents = cents(size ? size.price : p.price);
    if (!Number.isFinite(priceCents) || !(priceCents > 0)) throw httpError(409, 'Item sem preço.');
    const cap = capacity(p.id, state);
    needed[p.id] = (needed[p.id] || 0) + qty * sizeFactor(p, size && size.label);
    const need = needed[p.id];
    if (state.stockAuto !== false && cap.linked && cap.max < need) throw httpError(409, cap.max <= 0 ? `${p.name} acabou. Escolha outro item ou outro dia.` : `Só dá para fazer mais ${cap.max} de ${p.name}.`, { code: 'STOCK' });
    out.push({ id: p.id, name: p.name, size: size ? size.label : '', flavor: flavors.length ? (it.flavor || flavors[0]) : '', price: reais(priceCents), priceCents, qty, lead: leadOf(p.cat), natal: (p.badges || []).some((b) => b.variant === 'natal') });
  }
  return out;
}

// ---------- cupom ----------
function applyCoupon(code, { subtotalCents, feeCents, returning, coupons, today }) {
  const c = (coupons || []).find((x) => x.code === String(code || '').trim().toUpperCase());
  if (!c) return { ok: false, msg: 'Cupom não encontrado.' };
  if (!c.active) return { ok: false, msg: 'Este cupom não está ativo.' };
  if (c.until) { const [d, m] = String(c.until).split('/').map(Number); if (d && m) { const y = Number(today.slice(0, 4)); if (new Date(y, m - 1, d, 23, 59) < new Date(today + 'T12:00:00')) return { ok: false, msg: 'Este cupom expirou.' }; } }
  if (c.limit && (c.used || 0) >= c.limit) return { ok: false, msg: 'Este cupom já atingiu o limite de usos.' };
  if (c.min && subtotalCents < cents(c.min)) return { ok: false, msg: `Vale para pedidos a partir de R$ ${Number(c.min).toFixed(2).replace('.', ',')}.` };
  if (c.firstOnly && returning === true) return { ok: false, msg: 'Este cupom é só para a primeira compra.' };
  const discountCents = c.type === 'pct' ? Math.round(subtotalCents * c.value / 100) : c.type === 'valor' ? Math.min(cents(c.value), subtotalCents) : feeCents;
  return { ok: true, coupon: c, discountCents, msg: c.type === 'frete' ? 'Entrega grátis aplicada.' : 'Desconto aplicado.' };
}

module.exports = { VALE_VALUES, leadOf, shared, cents, reais, clean, capacity, sizeFactor, dayState, todayISO, addDays, dayLabel, priceItems, applyCoupon };
