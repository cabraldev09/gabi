// Sincroniza o estado do navegador (pedidos, modelos de mensagem, catálogo, agenda) com o banco do servidor.
// Só liga quando o servidor existe (node server/index.js). Sem servidor, o site segue funcionando só no navegador.
//  - ao abrir: carga inicial (baseline) — grava o que o banco ainda não tem, SEM mandar mensagem
//  - depois: cada pedido novo/alterado é enviado; o servidor decide se uma mensagem de WhatsApp sai
(() => {
  const hash = (v) => JSON.stringify(v);
  const sentOrders = new Map();     // code -> hash do que já foi enviado
  let last = {};
  let timer = null, started = false;

  const post = (body) => fetch('/api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);

  function parts(s, baseline) {
    const body = { baseline };
    const orders = s.orders.filter((o) => sentOrders.get(o.code) !== hash(o));
    if (orders.length) body.orders = orders;
    const rest = { ...s }; ['orders', 'products', 'coupons', 'templates', 'notify', 'agenda'].forEach((k) => delete rest[k]);
    const cat = { products: s.products, coupons: s.coupons }, tpl = { templates: { ...window.FDT_STORE.DEFAULT_TEMPLATES, ...(s.templates || {}) }, notify: s.notify || {} };
    if (baseline || hash(cat) !== last.cat) { body.catalog = cat; }
    if (baseline || hash(tpl) !== last.tpl) { body.templates = tpl.templates; body.notify = tpl.notify; }
    if (s.agenda && (baseline || hash(s.agenda) !== last.agenda)) body.agenda = s.agenda;
    if (baseline || hash(rest) !== last.rest) body.state = rest;
    return { body, orders, cat: hash(cat), tpl: hash(tpl), rest: hash(rest) };
  }

  async function push(baseline) {
    const s = window.FDT_STORE.get();
    const p = parts(s, baseline);
    const res = await post(p.body);
    if (!res) return;                                       // servidor fora do ar: tenta na próxima mudança
    p.orders.forEach((o) => sentOrders.set(o.code, hash(o)));
    last = { cat: p.cat, tpl: p.tpl, rest: p.rest, agenda: s.agenda ? hash(s.agenda) : last.agenda };
    // o servidor pode estar mais adiantado (ex.: o iFood já marcou "saiu para entrega"): traz de volta,
    // mas só se o pedido aqui já foi enviado (nada pendente) e a etapa do servidor é mais avançada
    const ORDER = ['recebido', 'confirmado', 'producao', 'pronto', 'a_caminho', 'chegando', 'entregue'];
    const cur = window.FDT_STORE.get();
    const ahead = cur.orders.filter((o) => sentOrders.get(o.code) === hash(o) && res.statuses && ORDER.indexOf(res.statuses[o.code]) > ORDER.indexOf(o.status));
    if (ahead.length) window.FDT_STORE.save((c) => ({ ...c, orders: c.orders.map((o) => (ahead.some((x) => x.code === o.code) && sentOrders.get(o.code) === hash(o) ? { ...o, status: res.statuses[o.code] } : o)) }));
  }

  function schedule() { clearTimeout(timer); timer = setTimeout(() => push(false), 400); }

  window.FDT_SYNC = {
    start() {
      if (started) return; started = true;
      window.FDT_IFOOD.ready.then(async () => {
        if (window.FDT_IFOOD.mode === 'local') return;     // sem servidor
        await push(true);
        window.FDT_STORE.subscribe(schedule);
        setInterval(() => push(false), 5000);              // traz etapas que o servidor adiantou (iFood) mesmo sem mexer na tela
      });
    },
  };
  window.FDT_SYNC.start();
})();
