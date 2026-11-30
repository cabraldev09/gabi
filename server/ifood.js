// Cliente da Merchant API do iFood (módulo Shipping / Entrega Fácil).
// Caminhos e nomes de campos seguem docs/entregas-ifood.md. Confirme cada um na documentação
// oficial ao credenciar o app: eles estão todos concentrados em EP e nos mapeadores abaixo.
const crypto = require('crypto');

const EP = {
  token: '/authentication/v1.0/oauth/token',
  quote: (m) => `/shipping/v1.0/merchants/${m}/deliveryAvailabilities`,
  order: (m) => `/shipping/v1.0/merchants/${m}/order`,
  safe: (id) => `/shipping/v1.0/orders/${id}/safeDelivery`,
  cancel: (id) => `/shipping/v1.0/orders/${id}/cancel`,
  tracking: (id) => `/shipping/v1.0/orders/${id}/tracking`,
};

function create(cfg, geocode) {
  const base = cfg.baseUrl;
  let tok = { value: null, exp: 0 };

  async function token() {
    if (tok.value && Date.now() < tok.exp - 60000) return tok.value;
    const body = new URLSearchParams({ grantType: 'client_credentials', clientId: cfg.clientId, clientSecret: cfg.clientSecret });
    const r = await fetch(base + EP.token, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
    if (!r.ok) throw new Error('iFood auth ' + r.status);
    const j = await r.json();
    tok = { value: j.accessToken || j.access_token, exp: Date.now() + (j.expiresIn || j.expires_in || 3600) * 1000 };
    return tok.value;
  }

  async function api(method, path, { query, body } = {}) {
    const url = new URL(base + path);
    Object.entries(query || {}).forEach(([k, v]) => url.searchParams.set(k, v));
    const r = await fetch(url, { method, headers: { Authorization: 'Bearer ' + (await token()), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const text = await r.text();
    let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
    if (!r.ok) { const e = new Error('iFood ' + r.status + ' ' + path); e.status = r.status; e.data = data; throw e; }
    return data;
  }

  const money = (v) => (v && typeof v === 'object' ? Number(v.value ?? v.amount ?? 0) : Number(v || 0));

  return {
    mode: 'ifood',

    // 1. Cotar: disponibilidade, preço (original, desconto, final) e janela de tempo.
    async quote({ cep, address }) {
      const g = await geocode({ cep, address });
      if (!g) return { available: false, reason: 'Não encontramos esse endereço. Confira o CEP e o número.' };
      const j = await api('GET', EP.quote(cfg.merchantId), { query: { latitude: g.lat, longitude: g.lng } });
      const o = Array.isArray(j) ? j[0] : j;
      if (!o || o.available === false || o.status === 'UNAVAILABLE') return { available: false, reason: 'O iFood não atende esse endereço agora.' };
      const q = o.quote || o.price || o;
      const original = money(q.originalPrice ?? q.original ?? q.price);
      const discount = money(q.discount ?? 0);
      const final = money(q.finalPrice ?? q.final ?? original - discount);
      const t = o.deliveryTime || o.estimatedTime || {};
      const eta = [Math.round(t.min ?? t.minimum ?? 30), Math.round(t.max ?? t.maximum ?? 45)];
      return { available: true, original, discount, final, eta, km: g.km, quoteId: o.id || o.quoteId || null, geo: g };
    },

    // 2. Pedir motoboy (assíncrono: eventos chegam por webhook ou polling).
    async request({ orderCode, quoteId, customer, address, cep, items, total, geo }) {
      const g = geo || (await geocode({ cep, address }));
      const j = await api('POST', EP.order(cfg.merchantId), {
        body: {
          externalId: orderCode, quoteId,
          customer: { name: customer.name, phone: customer.whatsapp, email: customer.email },
          delivery: { postalCode: cep, address, latitude: g && g.lat, longitude: g && g.lng },
          items: items.map((i) => ({ name: i.name, quantity: i.qty, unitPrice: i.price })),
          total,
        },
      });
      return { ifoodOrderId: j.id || j.orderId, status: 'REQUESTED' };
    },

    // 5. Entrega Segura: código de confirmação.
    async safeCode(ifoodOrderId) {
      const j = await api('GET', EP.safe(ifoodOrderId));
      return j && (j.code || j.deliveryCode || j.safeDeliveryCode);
    },

    async cancel(ifoodOrderId) { await api('POST', EP.cancel(ifoodOrderId), { body: {} }); },

    async tracking(ifoodOrderId) {
      const j = await api('GET', EP.tracking(ifoodOrderId));
      return j && { lat: j.latitude, lng: j.longitude };
    },

    // 3. Eventos do webhook -> estados que o resto do sistema entende.
    parseEvent(ev) {
      const map = {
        ASSIGN_DRIVER: 'ASSIGN_DRIVER', GOING_TO_ORIGIN: 'ASSIGN_DRIVER', ARRIVED_AT_ORIGIN: 'ARRIVED_AT_ORIGIN',
        DISPATCHED: 'DISPATCHED', GOING_TO_DESTINATION: 'DISPATCHED', ARRIVED_AT_DESTINATION: 'ARRIVED_AT_DESTINATION',
        CONCLUDED: 'CONCLUDED', CANCELLED: 'CANCELLED',
      };
      const code = map[ev.code || ev.fullCode || ev.status];
      if (!code) return null;
      const d = ev.driver || ev.metadata?.driver || null;
      return { orderId: ev.orderId || ev.externalId, status: code, driver: d && { name: d.name, plate: d.licensePlate || d.plate, vehicle: d.vehicle || d.vehicleType || 'Moto', rating: d.rating || null }, pickupCode: ev.metadata?.pickupCode || null };
    },

    verifySignature(rawBody, header) {
      if (!cfg.webhookSecret) return false;   // sem segredo configurado ninguém pode se passar pelo iFood
      const sig = crypto.createHmac('sha256', cfg.webhookSecret).update(rawBody).digest('hex');
      try { return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(String(header || ''))); } catch { return false; }
    },
  };
}

module.exports = { create };
