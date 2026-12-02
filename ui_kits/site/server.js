// Ligação do site e do admin com o servidor (substitui o antigo sync.js).
//  · SITE: lê vitrine, agenda e estoque do servidor; cria pedido, aplica cupom e acompanha pedido pela API.
//    O navegador guarda só o código + token dos pedidos DESTE aparelho (nunca a lista de clientes).
//  · ADMIN: entra com usuário e senha (cookie HttpOnly); lê tudo do servidor, envia só o que mudou
//    (com número de versão para não sobrescrever a edição de outra aba) e atualiza sozinho a cada 4 s.
// Sem servidor (arquivos estáticos), tudo continua funcionando só no navegador, como protótipo.
(() => {
  const SCOPE = window.FDT_SCOPE || 'site';
  const MINE = 'fdt-my-orders';
  const j = async (url, init = {}) => {
    const r = await fetch(url, { credentials: 'same-origin', ...init, headers: { 'Content-Type': 'application/json', 'X-FDT': '1', ...(init.headers || {}) } });
    let body = null; try { body = await r.json(); } catch (e) { /* sem corpo */ }
    if (!r.ok) throw Object.assign(new Error((body && body.error) || 'Erro ' + r.status), { status: r.status, code: body && body.code, body });
    return body;
  };
  const post = (url, body, method = 'POST') => j(url, { method, body: JSON.stringify(body || {}) });
  const fromISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const hash = (v) => JSON.stringify(v);
  const S = { server: false, user: null, mustChange: false, authed: false, listeners: new Set() };

  // aviso discreto no canto da tela (erros de gravação etc.)
  function toast(msg, bad) {
    let el = document.getElementById('fdt-server-toast');
    if (!el) { el = document.createElement('div'); el.id = 'fdt-server-toast'; el.setAttribute('role', 'status'); el.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:200;max-width:min(92vw,520px);padding:12px 18px;border-radius:14px;font:700 14px var(--font-sans);color:#fff;box-shadow:0 8px 24px rgba(74,44,24,.3);transition:opacity .3s'; document.body.appendChild(el); }
    el.textContent = msg; el.style.background = bad ? '#8E1345' : '#4A2C18'; el.style.opacity = 1; clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = 0; }, 5000);
  }
  S.toast = toast;

  // ====================== SITE ======================
  const mine = () => { try { return JSON.parse(localStorage.getItem(MINE) || '[]'); } catch (e) { return []; } };
  const saveMine = (l) => { try { localStorage.setItem(MINE, JSON.stringify(l.slice(0, 30))); } catch (e) { /* sem espaço */ } };
  const remember = (code, token) => { const l = mine().filter((x) => x.code !== code); l.unshift({ code, token }); saveMine(l); };

  function applyPublic(ps) {
    window.FDT_TODAY = fromISO(ps.today);
    const m = /^(\d{1,2})\/(\d{1,2})$/.exec((ps.shop && ps.shop.cutoff) || '');
    if (m) window.FDT_NATAL_DEADLINE = new Date(window.FDT_TODAY.getFullYear(), Number(m[2]) - 1, Number(m[1]), 23, 59);
    const patch = { products: ps.products, promos: ps.promos, shop: ps.shop || {}, agenda: ps.agenda, ready: ps.ready || [], stockAuto: false, ingredients: [], recipes: {}, coupons: [], templates: {}, notify: {} };
    if (ps.categories) patch.categories = ps.categories;
    if (ps.subcats) patch.subcats = ps.subcats;
    window.FDT_STORE.replace(patch);
    window.FDT_PAYMENTS_SIMULATED = !!ps.paymentsSimulated;
    window.FDT_CHAT = !!ps.chat;
    window.FDT_RATINGS = ps.ratings || {};
    window.FDT_REWARDS = ps.rewards || { loyalty: true, referral: true, giftcard: true };
    window.FDT_CORPORATE = ps.corporate || null;
    // pagamento: simulado (testes), Efí (Pix com QR real e cartão) ou manual (a confeitaria manda a chave Pix)
    window.FDT_PAYCFG = ps.payments || { mode: ps.paymentsSimulated ? 'simulado' : 'manual', card: !!ps.paymentsSimulated };
    if (ps.payments && window.FDT_PAY) { window.FDT_PAY.maxInstallments = ps.payments.maxInstallments || 3; window.FDT_PAY.minInstallmentValue = ps.payments.minInstallment || 50; }
    const shop = ps.shop || {}; const wa = String(shop.whatsapp || '').replace(/\D/g, '');
    if (wa.length >= 10) { window.FDT_WA = wa.length <= 11 ? '55' + wa : wa; window.FDT_CONFIG.whatsapp = wa.length === 11 ? '(' + wa.slice(0, 2) + ') ' + wa.slice(2, 7) + '-' + wa.slice(7) : shop.whatsapp; }
    if (shop.instagram) window.FDT_CONFIG.instagram = '@' + String(shop.instagram).replace(/^@/, '');
  }
  async function refreshMine() {
    const list = mine(); const got = [];
    await Promise.all(list.map(async (x) => { try { const r = await j(`/api/orders/${x.code}?t=${encodeURIComponent(x.token)}`); got.push(r.order); } catch (e) { if (e.status === 404) saveMine(mine().filter((y) => y.code !== x.code)); } }));
    got.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    if (hash(got) !== hash(window.FDT_STORE.get().orders)) window.FDT_STORE.replace({ orders: got });
  }
  function mergeOrder(o) { const cur = window.FDT_STORE.get().orders.filter((x) => x.code !== o.code); window.FDT_STORE.replace({ orders: [o, ...cur] }); }

  const site = {
    // o navegador só diz O QUE (id, tamanho, sabor, quantidade); o preço o servidor calcula
    items: (cart) => cart.map((i) => (i.id === 'vale' ? { id: 'vale', value: i.value, qty: i.qty, giftcard: i.giftcard } : i.id === 'caixa' ? { id: 'caixa', qty: i.qty, giftbox: i.giftbox, gift: i.gift } : i.ready ? { id: i.id, ready: i.ready, qty: i.qty } : { id: i.id, size: i.size, flavor: i.flavor, qty: i.qty })),
    async placeOrder(payload) { const r = await post('/api/orders', payload); remember(r.order.code, r.token); mergeOrder(r.order); if (r.pix) site.savePix(r.order.code, r.pix); return { ...r.order, payMode: r.payMode }; },
    // Pix do pedido (QR e copia-e-cola reais) guardado nesta aba, e a consulta da situação do pagamento
    savePix(code, pix) { try { sessionStorage.setItem('fdt-pix-' + code, JSON.stringify(pix)); } catch (e) { /* ok */ } },
    loadPix(code) { try { return JSON.parse(sessionStorage.getItem('fdt-pix-' + code) || 'null'); } catch (e) { return null; } },
    async payment(code) { const t = (mine().find((x) => x.code === code) || {}).token; return j(`/api/orders/${code}/payment?t=${encodeURIComponent(t || '')}`); },
    async newPix(code) { const t = (mine().find((x) => x.code === code) || {}).token; const r = await post(`/api/orders/${code}/pix`, { t }); if (r.payment) site.savePix(code, r.payment); return r.payment; },
    async applyCoupon(payload) { return post('/api/coupons/apply', payload); },
    async review(code, stars, text, show) { const t = (mine().find((x) => x.code === code) || {}).token; const r = await post(`/api/orders/${code}/review`, { t, stars, text, show: !!show }); await refreshMine(); return r; },
    // benefícios da cliente: usa o token de um pedido deste aparelho (o do código pedido, ou o mais recente)
    async rewards(code) { const l = mine(); const o = (code && l.find((x) => x.code === code)) || l[0]; if (!o) return null; return j(`/api/public/rewards?code=${encodeURIComponent(o.code)}&t=${encodeURIComponent(o.token)}`); },
    async marketing(on, code) { const l = mine(); const o = (code && l.find((x) => x.code === code)) || l[0]; if (!o) return null; return post('/api/public/marketing', { code: o.code, t: o.token, on: !!on }); },
    async lead(payload) { return post('/api/public/leads', payload); },
    async chat(text) { return post('/api/public/chat', { text, own: mine().map((x) => ({ code: x.code, t: x.token })) }); },
    async demoPay(code) { const t = (mine().find((x) => x.code === code) || {}).token; await post(`/api/orders/${code}/demo-pay`, { t }); await refreshMine(); },
    refreshMine,
    // abre o link "/pedido/FT-1046?t=..." (vem do WhatsApp/e-mail): confere o token e guarda o pedido neste aparelho
    async consumeHash() {
      const m = /^#\/pedido\/(FT-\d+)\?t=([\w-]+)(&avaliar=1)?/.exec(location.hash); if (!m) return null;
      try { const r = await j(`/api/orders/${m[1]}?t=${encodeURIComponent(m[2])}`); remember(m[1], m[2]); mergeOrder(r.order); history.replaceState(null, '', location.pathname + location.search); return { code: m[1], review: !!m[3] }; }
      catch (e) { history.replaceState(null, '', location.pathname + location.search); toast('Esse link de pedido não é válido ou expirou.', true); return null; }
    },
    forgetAll() { saveMine([]); window.FDT_STORE.replace({ orders: [] }); },
  };
  async function siteBoot() {
    applyPublic(await j('/api/public/state'));
    window.FDT_STORE.replace({ orders: [] });         // some o pedido-exemplo local: aqui só existem os pedidos deste aparelho
    window.FDT_STORE.attach({ persist: false });
    await refreshMine();
    setInterval(() => { if (document.hidden) return; j('/api/public/state').then(applyPublic).catch(() => {}); }, 60e3);
    setInterval(() => { if (document.hidden) return; if (window.FDT_STORE.get().orders.some((o) => o.status !== 'entregue')) refreshMine().catch(() => {}); }, 8e3);
  }

  // ====================== ADMIN ======================
  const SYNC_KEYS = ['products', 'coupons', 'promos', 'categories', 'subcats', 'templates', 'notify', 'ingredients', 'recipes', 'stockAuto', 'stockLog', 'purchases', 'suppliers', 'shop', 'agenda', 'payments'];
  let revs = {}, ordersSig = '', pending = 0, chain = Promise.resolve(), polling = null;
  const fromServer = (r) => {
    const base = window.FDT_STORE.defaults(); const patch = {};
    SYNC_KEYS.forEach((k) => { patch[k] = r.state[k] !== undefined ? r.state[k] : base[k]; });
    patch.orders = r.state.orders || []; patch.seq = r.state.seq != null ? r.state.seq : base.seq;
    return patch;
  };
  const adminHook = (prev, next) => {
    const jobs = [];
    SYNC_KEYS.forEach((k) => { if (next[k] !== undefined && hash(prev[k]) !== hash(next[k])) jobs.push(() => saveKey(k, next[k])); });
    if (next.orders !== prev.orders) { const was = new Map(prev.orders.map((o) => [o.code, hash(o)])); next.orders.forEach((o) => { if (was.get(o.code) !== hash(o)) jobs.push(() => saveOrder(o)); }); }
    jobs.forEach((job) => { pending++; chain = chain.then(job).catch(() => {}).finally(() => { pending--; }); });
  };
  async function saveKey(k, value) {
    try { const r = await post(`/api/admin/state/${k}`, { value, rev: revs[k] }, 'PUT'); revs[k] = r.rev; }
    catch (e) {
      if (e.status === 409 && e.body) { revs[k] = e.body.rev; window.FDT_STORE.replace({ [k]: e.body.current }); toast('Outra pessoa alterou isto antes de você. Atualizei a tela com a versão mais nova.', true); }
      else if (e.status === 401) authLost(); else toast('Não foi possível salvar (' + k + '): ' + e.message, true);
    }
  }
  async function saveOrder(o) { try { await post(`/api/admin/orders/${o.code}`, { order: o }, 'PUT'); } catch (e) { if (e.status === 401) authLost(); else toast('Não foi possível salvar o pedido ' + o.code + ': ' + e.message, true); } }
  function authLost() { S.authed = false; clearInterval(polling); toast('Sua sessão terminou. Entre de novo.', true); setTimeout(() => location.reload(), 1500); }

  async function adminHydrate() {
    let r = await j('/api/admin/state');
    if (r.empty) {                                      // banco novo: grava os dados iniciais (sem pedidos; com pedidos de exemplo só se abrir com ?demo)
      const d = window.FDT_STORE.defaults(); const state = {}; SYNC_KEYS.forEach((k) => { if (d[k] !== undefined) state[k] = d[k]; }); state.seq = d.seq;
      r = await post('/api/admin/seed', { state, orders: new URLSearchParams(location.search).has('demo') ? d.orders : [] });
    }
    window.FDT_STORE.attach({ persist: false, hook: null });
    window.FDT_STORE.replace(fromServer(r)); revs = { ...r.rev }; ordersSig = hash(r.rev.orders);
    window.FDT_STORE.attach({ persist: false, hook: adminHook });
    try { localStorage.removeItem('fdt-store-v6'); } catch (e) { /* ok */ }            // nada de dados de clientes soltos no navegador
    clearInterval(polling);
    polling = setInterval(async () => {
      if (pending || document.hidden || !S.authed) return;
      try {
        const n = await j('/api/admin/state'); const patch = {};
        SYNC_KEYS.forEach((k) => { if (n.rev[k] !== revs[k] && n.state[k] !== undefined) { patch[k] = n.state[k]; revs[k] = n.rev[k]; } });
        if (hash(n.rev.orders) !== ordersSig) { patch.orders = n.state.orders; ordersSig = hash(n.rev.orders); }
        if (Object.keys(patch).length) window.FDT_STORE.replace(patch);
      } catch (e) { if (e.status === 401) authLost(); }
    }, 4000);
    S.authed = true;
  }
  let healthP = null;
  const admin = {
    async login(username, password, code) { const r = await post('/api/auth/login', { username, password, code: code || undefined }); S.user = r.user; S.mustChange = r.mustChange; if (!r.mustChange) await adminHydrate(); return r; },
    async changePassword(current, next) { await post('/api/auth/password', { current, next }); S.mustChange = false; await adminHydrate(); },
    async logout() { try { await post('/api/auth/logout'); } catch (e) { /* já saiu */ } location.reload(); },
    health() { if (!healthP) healthP = j('/api/admin/health').catch(() => null); return healthP; },
    refreshHealth() { healthP = null; return admin.health(); },
  };
  async function adminBoot() {
    const me = await j('/api/auth/me'); S.user = me.user; S.mustChange = me.mustChange;
    if (me.user && !me.mustChange) await adminHydrate();
  }

  // ====================== início ======================
  const boot = (async () => {
    await window.FDT_IFOOD.ready;
    if (!window.FDT_IFOOD.server) return { mode: 'local' };
    S.server = true;
    try { await (SCOPE === 'admin' ? adminBoot() : siteBoot()); } catch (e) { console.error('servidor:', e); S.server = false; return { mode: 'local', error: e.message }; }
    return { mode: 'server' };
  })();

  window.FDT_SERVER = Object.assign(S, { boot, site, admin, scope: SCOPE });
})();
