// Simulador do iFood: mesmo contrato do cliente real, sem rede e sem credenciais.
// Preço e prazo saem do CEP (determinístico); o ciclo da entrega avança com o tempo.
const DRIVERS = [
  { name: 'Carlos M.', plate: 'NDR-4G21', vehicle: 'Moto · Honda CG', rating: 4.9 },
  { name: 'Aline S.', plate: 'OHT-7B03', vehicle: 'Moto · Yamaha Factor', rating: 4.8 },
  { name: 'Rafael P.', plate: 'NEB-2J88', vehicle: 'Moto · Honda Biz', rating: 4.95 },
];
// segundos desde o pedido até cada estado
const TIMELINE = [['REQUESTED', 0], ['ASSIGN_DRIVER', 6], ['ARRIVED_AT_ORIGIN', 12], ['DISPATCHED', 18], ['ARRIVED_AT_DESTINATION', 28], ['CONCLUDED', 36]];

const kmFromCep = (cep) => {
  const d = String(cep).replace(/\D/g, '');
  const n = parseInt(d.slice(0, 5), 10) + parseInt(d.slice(5) || '0', 10);
  return 1 + (n % 130) / 10; // 1,0 a 13,9 km
};

function create() {
  return {
    mode: 'mock',
    async quote({ cep }) {
      if (String(cep).replace(/\D/g, '').length !== 8) return { available: false, reason: 'Informe o CEP com 8 números.' };
      const km = Math.round(kmFromCep(cep) * 10) / 10;
      const original = Math.round((7.5 + km * 1.35) * 100) / 100;
      const discount = km <= 4 ? 2 : 0;
      const final = Math.round((original - discount) * 100) / 100;
      return { available: true, original, discount, final, eta: [Math.round(km * 2.4 + 12), Math.round(km * 2.4 + 22)], km, quoteId: 'mock-' + String(cep).replace(/\D/g, ''), simulated: true };
    },
    async request({ orderCode }) { return { ifoodOrderId: 'mock-' + orderCode, status: 'REQUESTED' }; },
    async safeCode() { return null; },
    async cancel() {},
    async tracking() { return null; },
    // Estado calculado pelo relógio, sem timers.
    progress(delivery) {
      if (delivery.status === 'CANCELLED') return delivery;
      const secs = (Date.now() - delivery.requestedAt) / 1000;
      let cur = TIMELINE[0][0];
      for (const [s, t] of TIMELINE) if (secs >= t) cur = s;
      const seq = parseInt(String(delivery.orderCode).replace(/\D/g, ''), 10) || 0;
      const events = TIMELINE.filter(([, t]) => secs >= t).map(([code, t]) => ({ code, at: new Date(delivery.requestedAt + t * 1000).toTimeString().slice(0, 5) })).reverse();
      const out = { ...delivery, status: cur, events };
      if (cur !== 'REQUESTED') { out.driver = DRIVERS[seq % 3]; out.pickupCode = String(1000 + ((seq * 37) % 9000)); }
      return out;
    },
    parseEvent() { return null; },
    verifySignature() { return false; },   // o simulado não recebe webhook: o relógio faz esse papel
  };
}

module.exports = { create };
