// Camada de entrega iFood usada pelo site, pelo admin e pelo app do entregador.
// Com `node server/index.js` rodando, tudo passa pela API (/api/delivery/*), que fala com o iFood
// (ou com o simulador do servidor). Sem servidor, cai numa simulação local com o mesmo formato.
(function () {
  const kmFromCep = (cep) => { const d = String(cep).replace(/\D/g, ''); const n = parseInt(d.slice(0, 5), 10) + parseInt(d.slice(5) || '0', 10); return 1 + (n % 130) / 10; };
  const localQuote = ({ cep }) => {
    if (String(cep).replace(/\D/g, '').length !== 8) return { available: false, reason: 'Informe o CEP com 8 números.' };
    const km = Math.round(kmFromCep(cep) * 10) / 10;
    const original = Math.round((7.5 + km * 1.35) * 100) / 100;
    const discount = km <= 4 ? 2 : 0;
    return { available: true, original, discount, final: Math.round((original - discount) * 100) / 100, eta: [Math.round(km * 2.4 + 12), Math.round(km * 2.4 + 22)], km, quoteId: 'local-' + String(cep).replace(/\D/g, ''), simulated: true };
  };
  const LOCAL_KEY = 'fdt_ifood_local';
  const localDb = () => { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}'); } catch { return {}; } };
  const localSave = (d) => { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(d)); } catch {} };
  const TIMELINE = [['REQUESTED', 0], ['ASSIGN_DRIVER', 6], ['ARRIVED_AT_ORIGIN', 12], ['DISPATCHED', 18], ['ARRIVED_AT_DESTINATION', 28], ['CONCLUDED', 36]];
  const DRIVERS = [{ name: 'Carlos M.', plate: 'NDR-4G21', vehicle: 'Moto · Honda CG', rating: 4.9 }, { name: 'Aline S.', plate: 'OHT-7B03', vehicle: 'Moto · Yamaha Factor', rating: 4.8 }, { name: 'Rafael P.', plate: 'NEB-2J88', vehicle: 'Moto · Honda Biz', rating: 4.95 }];
  const localView = (d) => {
    if (d.status === 'CANCELLED') return d;
    const secs = (Date.now() - d.requestedAt) / 1000; let cur = 'REQUESTED';
    for (const [s, t] of TIMELINE) if (secs >= t) cur = s;
    const seq = parseInt(String(d.orderCode).replace(/\D/g, ''), 10) || 0;
    const out = { ...d, status: cur, events: TIMELINE.filter(([, t]) => secs >= t).map(([code, t]) => ({ code, at: new Date(d.requestedAt + t * 1000).toTimeString().slice(0, 5) })).reverse() };
    if (cur !== 'REQUESTED') { out.driver = DRIVERS[seq % 3]; out.pickupCode = String(1000 + ((seq * 37) % 9000)); }
    return out;
  };

  let mode = null; // 'ifood' | 'mock' (servidor) | 'local' (sem servidor)
  const ready = fetch('/api/health').then((r) => (r.ok ? r.json() : null)).then((j) => { mode = j && j.mode ? j.mode : 'local'; }).catch(() => { mode = 'local'; });
  const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }).then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error || 'erro'), { data: j }); return j; });

  window.FDT_IFOOD = {
    ready,
    get mode() { return mode; },
    get live() { return mode === 'ifood'; },
    get label() { return mode === 'ifood' ? 'iFood (produção)' : mode === 'mock' ? 'Simulado pelo servidor' : 'Simulado no navegador'; },
    async quote(addr) { await ready; if (mode === 'local') return localQuote(addr); try { return await post('/api/delivery/quote', addr); } catch { return { available: false, reason: 'Não conseguimos cotar a entrega agora. Tente de novo em instantes.' }; } },
    async request(order) {
      await ready;
      const payload = { orderCode: order.code, quoteId: order.delivery && order.delivery.quoteId, quote: order.delivery && order.delivery.quote, customer: order.customer, address: order.address, cep: order.cep, items: order.items, total: order.total };
      if (mode === 'local') { const db = localDb(); db[order.code] = { orderCode: order.code, status: 'REQUESTED', requestedAt: Date.now(), events: [] }; localSave(db); return localView(db[order.code]); }
      return post('/api/delivery/request', payload);
    },
    async status(code) {
      await ready;
      if (mode === 'local') { const d = localDb()[code]; return d ? localView(d) : null; }
      const r = await fetch('/api/delivery/' + encodeURIComponent(code)); return r.ok ? r.json() : null;
    },
    async cancel(code) {
      await ready;
      if (mode === 'local') { const db = localDb(); if (db[code]) { db[code].status = 'CANCELLED'; localSave(db); } return db[code]; }
      return post('/api/delivery/' + encodeURIComponent(code) + '/cancel');
    },
  };
})();
