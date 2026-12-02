// Store compartilhado entre o site e o admin (localStorage). Em produção vira API + banco.
(() => {
  const KEY = 'fdt-store-v6';
  const STATUS = [
    { id: 'recebido', label: 'Pedido recebido', icon: 'check' },
    { id: 'confirmado', label: 'Pagamento confirmado', icon: 'check' },
    { id: 'producao', label: 'Em produção', icon: 'heart' },
    { id: 'pronto', label: 'Pronto e embalado', icon: 'gift' },
    { id: 'a_caminho', label: 'Saiu para entrega', icon: 'truck' },
    { id: 'chegando', label: 'Chegando', icon: 'map-pin' },
    { id: 'entregue', label: 'Entregue', icon: 'heart' },
  ];
  const STATUS_RETIRADA = STATUS.filter((s) => !['a_caminho', 'chegando'].includes(s.id)).map((s) => s.id === 'entregue' ? { ...s, label: 'Retirado' } : s.id === 'pronto' ? { ...s, label: 'Pronto para retirar' } : s);
  const STATUS_DIGITAL = STATUS.filter((s) => ['recebido', 'confirmado', 'entregue'].includes(s.id)).map((s) => s.id === 'recebido' ? { ...s, label: 'Aguardando pagamento' } : s.id === 'confirmado' ? { ...s, label: 'Vale liberado' } : { ...s, label: 'Concluído' });
  const defaults = () => ({
    products: (window.FDT_PRODUCTS || []).map((p) => ({ active: true, ...p })),
    coupons: [
      { code: 'BEMVINDA', type: 'pct', value: 10, min: 0, firstOnly: true, active: true, note: 'Primeira compra' },
      { code: 'NATAL15', type: 'pct', value: 15, min: 200, active: true, note: 'Natal 2026' },
      { code: 'FRETEGRATIS', type: 'frete', value: 0, min: 150, active: false, note: 'Entrega grátis acima de R$ 150' },
    ],
    promos: [
      { id: 'p1', title: 'Panetone de Tangerina + Caixa de Brownies', text: 'Os dois mais pedidos do Natal, embalados juntos com laço e tag.', active: true, until: '20/12', productIds: ['panetone', 'brownie'], pct: 10 },
    ],
    orders: [
      { code: 'FT-1041', createdAt: '2026-11-28T10:12', customer: { name: 'Mariana Lopes', optin: true, whatsapp: '(69) 99231-4410', email: 'mari@email.com' }, items: [{ name: 'Bolo Flor de Tangerina', size: 'M', flavor: 'Tradicional', price: 139, qty: 1 }], mode: 'Entrega', address: 'Rua Tenreiro Aranha, 2200', fee: 22.9, discount: 0, total: 161.9, date: 'Qua, 02/12', status: 'producao', gift: null },
      { code: 'FT-1043', createdAt: '2026-11-29T18:05', customer: { name: 'Juliana Prado', optin: true, cpf: '', whatsapp: '(69) 99310-7788', email: 'ju@email.com' }, items: [{ name: 'Bolo Guirlanda de Natal', size: 'M', price: 169, qty: 1 }], mode: 'Entrega', address: 'Rua Abunã, 1250, ap 302', fee: 20.9, discount: 0, total: 189.9, date: 'Qua, 02/12', status: 'pronto', gift: null },
      { code: 'FT-1044', createdAt: '2026-11-29T19:20', customer: { name: 'Patrícia Melo', optin: true, cpf: '', whatsapp: '(69) 98402-1133', email: 'pati@email.com' }, items: [{ name: 'Caixa de presente', size: 'Média · 6', price: 70, qty: 1 }], mode: 'Entrega', address: 'Rua das Mangueiras, 88', fee: 14.9, discount: 0, total: 84.9, date: 'Qua, 02/12', status: 'pronto', gift: { to: 'Dona Rosa', from: 'Patrícia', msg: 'Feliz Natal, vó!' } },
      { code: 'FT-1045', createdAt: '2026-11-30T08:10', customer: { name: 'Renata Alves', optin: true, cpf: '', whatsapp: '(69) 99920-5544', email: 'rena@email.com' }, items: [{ name: 'Mousse de Maracujá com Chocolate', size: '12 potes', price: 132, qty: 1 }], mode: 'Entrega', address: 'Av. Rio de Janeiro, 4100', fee: 22.9, discount: 0, total: 154.9, date: 'Qua, 02/12', status: 'pronto', gift: null },
      { code: 'FT-1042', createdAt: '2026-11-29T16:40', customer: { name: 'Carla Souza', optin: true, whatsapp: '(69) 98114-0021', email: 'carla@email.com' }, items: [{ name: 'Caixa de Brownies', size: '12 un', flavor: 'Tangerina', price: 98, qty: 1 }], mode: 'Retirada no ateliê', fee: 0, discount: 9.8, coupon: 'BEMVINDA', total: 88.2, date: 'Qui, 03/12', status: 'confirmado', gift: { to: 'Ana', from: 'Carla', msg: 'Feliz aniversário!' } },
    ],
    ingredients: [
      { id: 'farinha', name: 'Farinha de trigo', unit: 'kg', qty: 12, min: 5, cost: 6.5, group: 'Secos' },
      { id: 'acucar', name: 'Açúcar', unit: 'kg', qty: 8, min: 4, cost: 5.2, group: 'Secos' },
      { id: 'cacau', name: 'Cacau 50%', unit: 'kg', qty: 1.2, min: 1, cost: 58, group: 'Secos' },
      { id: 'chocolate', name: 'Chocolate meio amargo', unit: 'kg', qty: 3, min: 2, cost: 72, group: 'Secos' },
      { id: 'ovos', name: 'Ovos', unit: 'un', qty: 90, min: 30, cost: 0.75, group: 'Refrigerados', exp: '18/12' },
      { id: 'manteiga', name: 'Manteiga', unit: 'kg', qty: 4, min: 2, cost: 48, group: 'Refrigerados' },
      { id: 'leitecond', name: 'Leite condensado', unit: 'cx', qty: 24, min: 10, cost: 7.9, group: 'Refrigerados' },
      { id: 'creme', name: 'Creme de leite', unit: 'cx', qty: 14, min: 10, cost: 4.5, group: 'Refrigerados', exp: '05/12' },
      { id: 'mascarpone', name: 'Mascarpone', unit: 'kg', qty: 1.5, min: 1, cost: 89, group: 'Refrigerados', exp: '12/12' },
      { id: 'tangerina', name: 'Tangerina', unit: 'un', qty: 30, min: 20, cost: 1.2, group: 'Frutas' },
      { id: 'maracuja', name: 'Polpa de maracujá', unit: 'kg', qty: 0.4, min: 1, cost: 22, group: 'Frutas' },
      { id: 'cxbolo', name: 'Caixa de bolo', unit: 'un', qty: 15, min: 10, cost: 6.8, group: 'Embalagens' },
      { id: 'cxbrownie', name: 'Caixa de brownie', unit: 'un', qty: 6, min: 10, cost: 3.9, group: 'Embalagens' },
      { id: 'pote', name: 'Pote de sobremesa', unit: 'un', qty: 60, min: 24, cost: 1.4, group: 'Embalagens' },
      { id: 'tag', name: 'Tag de presente', unit: 'un', qty: 50, min: 20, cost: 0.9, group: 'Embalagens' },
    ],
    recipes: {
      'bolo-tangerina': [{ ing: 'farinha', qty: 0.5 }, { ing: 'acucar', qty: 0.4 }, { ing: 'ovos', qty: 6 }, { ing: 'manteiga', qty: 0.2 }, { ing: 'tangerina', qty: 4 }, { ing: 'mascarpone', qty: 0.25 }, { ing: 'cxbolo', qty: 1 }],
      'bolo-cenoura': [{ ing: 'farinha', qty: 0.4 }, { ing: 'acucar', qty: 0.35 }, { ing: 'ovos', qty: 4 }, { ing: 'leitecond', qty: 1 }, { ing: 'cacau', qty: 0.08 }, { ing: 'cxbolo', qty: 1 }],
      'brownie': [{ ing: 'chocolate', qty: 0.3 }, { ing: 'manteiga', qty: 0.15 }, { ing: 'acucar', qty: 0.2 }, { ing: 'ovos', qty: 3 }, { ing: 'farinha', qty: 0.1 }, { ing: 'cxbrownie', qty: 1 }],
      'mousse-maracuja': [{ ing: 'maracuja', qty: 0.3 }, { ing: 'leitecond', qty: 1 }, { ing: 'creme', qty: 2 }, { ing: 'chocolate', qty: 0.1 }, { ing: 'pote', qty: 6 }],
      'pave-tangerina': [{ ing: 'tangerina', qty: 6 }, { ing: 'leitecond', qty: 2 }, { ing: 'creme', qty: 2 }],
    },
    stockAuto: true,
    stockLog: [],
    templates: {},
    notify: {},
    categories: ['Bolos', 'Doces', 'Sobremesas', 'Panetones', 'Brownies', 'Especial de Natal'],
    subcats: window.FDT_SUBCATS || {},
    seq: 1046,
  });
  const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.products) { const seedExp = { creme: '05/12', mascarpone: '12/12', ovos: '18/12' }; if (s.ingredients) s.ingredients = s.ingredients.map((i) => (i.exp === undefined && seedExp[i.id] ? { ...i, exp: seedExp[i.id] } : i)); } if (s && s.products) return { ingredients: [], recipes: {}, stockAuto: true, stockLog: [], templates: {}, notify: {}, categories: ['Bolos', 'Doces', 'Sobremesas', 'Panetones', 'Brownies', 'Especial de Natal'], ...s }; } catch (e) {} return defaults(); };
  const listeners = new Set();
  let state = load();
  // Modo servidor: o admin NÃO guarda nada no navegador (dados de clientes); o gancho envia o que mudou ao servidor.
  let persist = true, hook = null;
  const persistNow = () => { if (persist) { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* cota cheia: segue só na memória */ } } };
  const save = (next) => { const prev = state; state = typeof next === 'function' ? next(state) : next; persistNow(); listeners.forEach((f) => f(state)); if (hook) hook(prev, state); };
  window.addEventListener('storage', (e) => { if (persist && e.key === KEY) { state = load(); listeners.forEach((f) => f(state)); } });

  const digits = (v) => String(v || '').replace(/\D/g, '');
  const isReturning = (cust) => { if (!cust) return null; const cpf = digits(cust.cpf), wa = digits(cust.whatsapp).slice(-8); if (cpf.length < 11 && wa.length < 8) return null; return state.orders.some((o) => o.status !== 'recebido' && ((cpf.length === 11 && digits(o.customer.cpf) === cpf) || (wa.length === 8 && digits(o.customer.whatsapp).endsWith(wa)))); };
  const applyCoupon = (code, subtotal, fee, customer) => {
    const c = state.coupons.find((x) => x.code === String(code || '').trim().toUpperCase());
    if (!c) return { ok: false, msg: 'Cupom não encontrado.' };
    if (!c.active) return { ok: false, msg: 'Este cupom não está ativo.' };
    if (c.until) { const [d, m] = c.until.split('/').map(Number); if (d && m && new Date(2026, m - 1, d, 23, 59) < window.FDT_TODAY) return { ok: false, msg: 'Este cupom expirou.' }; }
    if (c.limit && (c.used || 0) >= c.limit) return { ok: false, msg: 'Este cupom já atingiu o limite de usos.' };
    if (c.min && subtotal < c.min) return { ok: false, msg: `Vale para pedidos a partir de ${window.FDT_brl(c.min)}. Faltam ${window.FDT_brl(c.min - subtotal)}.` };
    if (c.firstOnly && isReturning(customer) === true) return { ok: false, msg: 'Este cupom é só para a primeira compra.' };
    const discount = c.type === 'pct' ? Math.round(subtotal * c.value) / 100 : c.type === 'valor' ? c.value : fee;
    return { ok: true, coupon: c, discount, pendingFirst: !!c.firstOnly && isReturning(customer) === null, msg: c.type === 'frete' ? 'Entrega grátis aplicada.' : `${c.type === 'pct' ? c.value + '%' : window.FDT_brl(c.value)} de desconto aplicado.` };
  };

  const first = (n) => (n || '').split(' ')[0];
  const codeOf = (o) => o.deliveryCode || String((parseInt(String(o.code).replace(/\D/g, ''), 10) * 7919) % 9000 + 1000);
  const DEFAULT_TEMPLATES = {
    recebido: { subject: 'Recebemos seu pedido {pedido}', wa: 'Oi, {nome}! Recebemos seu pedido {pedido} 🍊\n{itens}\nTotal: {total}\n{modo}: {data}\n\nAssim que o pagamento for confirmado, ele entra na nossa agenda. Acompanhe aqui: {link}' },
    confirmado: { subject: 'Pedido {pedido} confirmado', wa: '{nome}, pagamento confirmado! Seu pedido {pedido} já está na nossa agenda para {data}.' },
    producao: { subject: 'Seu pedido está sendo feito à mão', wa: '{nome}, seu pedido {pedido} já está sendo preparado. Feito à mão, com calma, do jeito que tem que ser.' },
    pronto: { subject: 'Pedido pronto', wa: '{nome}, seu pedido {pedido} está pronto e embalado. {proximo}' },
    a_caminho: { subject: 'Seu pedido está a caminho', wa: 'Saiu para entrega! Seu pedido {pedido} está indo para {endereco} e chega em cerca de {tempo}. Acompanhe: {link}' },
    chegando: { subject: 'Estamos chegando', wa: '{nome}, estamos chegando! Faltam {tempo}. Seu código de entrega é {codigo}: é só dizer ao motoboy.' },
    entregue: { subject: 'Obrigada pelo pedido!', wa: 'Entregue! Obrigada, {nome}. Conta pra gente o que achou? Sua avaliação ajuda muito: {avaliar}' },
  };
  const VARS = [
    ['nome', 'Primeiro nome da cliente'], ['pedido', 'Código do pedido'], ['itens', 'Lista de itens'], ['total', 'Valor total'],
    ['data', 'Dia da entrega/retirada'], ['modo', 'Entrega ou Retirada'], ['endereco', 'Endereço de entrega'], ['tempo', 'Tempo estimado'],
    ['codigo', 'Código de entrega'], ['link', 'Link de acompanhamento'], ['avaliar', 'Link para avaliar o pedido'], ['atelie', 'Nome do ateliê'], ['proximo', 'Frase de entrega ou retirada'],
  ];
  const fill = (tpl, o) => {
    const v = {
      nome: first(o.customer.name), pedido: o.code, total: window.FDT_brl(o.total), data: o.date, endereco: window.FDT_WHERE(o) || 'o seu endereço', bairro: window.FDT_WHERE(o),
      modo: o.mode === 'Entrega' ? 'Entrega' : 'Retirada', itens: o.items.map((i) => `• ${i.qty}× ${i.name}${i.size ? ' ' + i.size : ''}`).join('\n'),
      tempo: o.track && o.track.eta ? o.track.eta + ' min' : 'uns minutos', codigo: codeOf(o), link: `flordetangerina.app.br/pedido/${o.code}`, avaliar: `flordetangerina.app.br/pedido/${o.code}?avaliar=1`,
      atelie: window.FDT_ATELIE.nome, proximo: o.mode === 'Entrega' ? 'Logo sai para entrega.' : `Pode retirar no ateliê (${window.FDT_ATELIE.nome}).`,
    };
    return String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  };
  const messages = (o, statusId, templates) => {
    const T = { ...DEFAULT_TEMPLATES, ...((templates || state.templates) || {}) };
    const t = T[statusId] || T.recebido;
    const wa = fill(t.wa, o);
    const ch = { wa: true, email: true, ...((state.notify || {})[statusId] || {}) };
    return { channels: ch, wa, subject: fill(t.subject, o), email: wa.replace(/\s?[\u{1F300}-\u{1FAFF}]/gu, '') };
  };

  const UNIT_GROUP = { g: ['g', 1], kg: ['g', 1000], ml: ['ml', 1], L: ['ml', 1000], un: ['un', 1], cx: ['cx', 1], pct: ['pct', 1], m: ['m', 1] };
  const conv = (qty, from, to) => { const a = UNIT_GROUP[from || to], b = UNIT_GROUP[to]; if (!a || !b || a[0] !== b[0]) return qty; return (qty * a[1]) / b[1]; };
  const unitsFor = (u) => { const g = (UNIT_GROUP[u] || [u])[0]; return Object.keys(UNIT_GROUP).filter((k) => UNIT_GROUP[k][0] === g); };
  const rowQty = (row, ingUnit) => conv(row.qty, row.unit || ingUnit, ingUnit);
  const capacity = (pid, st = state) => {
    const r = (st.recipes || {})[pid];
    if (!r || !r.length) return { linked: false, max: null, limit: null };
    let max = Infinity, limit = null;
    r.forEach((row) => { const i = st.ingredients.find((x) => x.id === row.ing); const qty = i ? rowQty(row, i.unit) : 0; const can = i && qty > 0 ? Math.floor((i.qty + 1e-9) / qty) : 0; if (can < max) { max = can; limit = i ? i.name : row.ing; } });
    return { linked: true, max: max === Infinity ? 0 : max, limit };
  };
  const productOfItem = (item, st = state) => st.products.find((p) => p.id === item.id) || st.products.find((p) => p.name === item.name);
  const consumption = (orders, st = state) => {
    const use = {};
    orders.forEach((o) => o.items.forEach((it) => { if (it.ready) return; const p = productOfItem(it, st);   // pronta entrega já foi feita: não gasta insumo de novo
 const r = p && (st.recipes || {})[p.id]; if (!r) return; const sz = p.sizes.findIndex((z) => z.label === it.size); const f = sz > 0 ? (p.sizes[sz].factor || (p.sizes[sz].price / p.sizes[0].price)) : 1; r.forEach((row) => { const i = st.ingredients.find((x) => x.id === row.ing); const q = i ? rowQty(row, i.unit) : row.qty; const countable = !i || i.group === 'Embalagens' || !['g', 'kg', 'ml', 'L'].includes(i.unit); const per = countable ? (i && i.group === 'Embalagens' ? q : Math.ceil(q * f - 1e-9)) : q * f; use[row.ing] = (use[row.ing] || 0) + per * (it.qty || 1); }); }));
    return use;
  };
  const consumeOrder = (o) => save((st) => { const use = consumption([o], st); return { ...st, ingredients: st.ingredients.map((i) => (use[i.id] ? { ...i, qty: Math.max(0, Math.round((i.qty - use[i.id]) * 1000) / 1000) } : i)), stockLog: [{ at: new Date().toISOString().slice(0, 16), type: 'saida', ref: o.code, items: use }, ...(st.stockLog || [])].slice(0, 60) }; });

  window.FDT_STORE = {
    capacity, consumption, consumeOrder, productOfItem, conv, unitsFor, rowQty,
    get: () => state, save, codeOf,
    defaults: () => defaults(),
    attach: (o) => { persist = o.persist !== false; hook = o.hook || null; },
    replace: (patch) => { state = { ...state, ...patch }; persistNow(); listeners.forEach((f) => f(state)); }, isReturning, STATUS, STATUS_RETIRADA, applyCoupon, messages, fill, VARS, DEFAULT_TEMPLATES,
    statusesFor: (o) => (o.mode === 'Entrega' ? STATUS : o.mode === 'Digital' ? STATUS_DIGITAL : STATUS_RETIRADA),
    subscribe: (f) => { listeners.add(f); return () => listeners.delete(f); },
    reset: () => save(defaults()),
    newCode: () => { const c = 'FT-' + state.seq; save((s) => ({ ...s, seq: s.seq + 1 })); return c; },
  };
  window.useFdtStore = () => {
    const [s, set] = React.useState(state);
    React.useEffect(() => window.FDT_STORE.subscribe(set), []);
    return s;
  };
})();
