// Servidor do projeto: site (estáticos) + API (banco SQLite, login do admin, pedidos, entrega iFood, WhatsApp, e-mail, agente de IA).
//   node server/index.js         -> http://127.0.0.1:8080
// Sem credenciais, iFood/WhatsApp/e-mail/IA rodam SIMULADOS. Veja .env.example e docs/.
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const H = require('./http');
const { send, readRaw, readBody, parseJson, httpError } = H;

const ROOT = path.join(__dirname, '..');
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '127.0.0.1';
const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'data', 'flor.db');
const MEDIA_DIR = process.env.MEDIA_DIR || path.join(path.dirname(DB_FILE), 'media');
const PUBLIC_URL = (process.env.PUBLIC_URL || `http://127.0.0.1:${PORT}`).replace(/\/$/, '');

const db = require('./db').open(DB_FILE);
const limiter = H.rateLimiter();
const auth = require('./auth').create(db, limiter);
const boot = auth.ensureAdmin();

// segredo do servidor (assina cotações e links de descadastro); gerado uma vez e guardado no banco
const secret = (() => { const r = db.prepare("SELECT value FROM app_state WHERE key='_secret'").get(); if (r) return JSON.parse(r.value); const s = crypto.randomBytes(32).toString('hex'); db.prepare("INSERT INTO app_state(key, value) VALUES ('_secret', ?)").run(JSON.stringify(s)); return s; })();

const whatsapp = require('./whatsapp').fromEnv();
const emailer = require('./email').fromEnv();
const outbox = require('./outbox').create(db, { whatsapp, email: emailer }, { secret, publicUrl: PUBLIC_URL });
const orders = require('./orders').create(db, outbox);
const quote = require('./quote').create(secret);
const catalog = require('./catalog');
// o pagamento só é simulado se alguém pedir explicitamente (npm run dev); sem isso o padrão é o real, nunca aprova pedido sozinho
const simulatedPayments = process.env.PAYMENTS_MODE === 'simulated';
const checkout = require('./checkout').create({ db, orders, quote, simulated: simulatedPayments });
const backup = require('./backup').create(db, path.join(path.dirname(DB_FILE), 'backups'));

// ---------- iFood ----------
const cfg = { baseUrl: process.env.IFOOD_BASE_URL || 'https://merchant-api.ifood.com.br', clientId: process.env.IFOOD_CLIENT_ID, clientSecret: process.env.IFOOD_CLIENT_SECRET, merchantId: process.env.IFOOD_MERCHANT_ID, webhookSecret: process.env.IFOOD_WEBHOOK_SECRET };
const ATELIE = { lat: Number(process.env.ATELIE_LAT || -8.7937), lng: Number(process.env.ATELIE_LNG || -63.8828) };
const geoCache = new Map();
async function geocode(args) {
  const key = `${args.cep}|${args.address}`.toLowerCase();
  if (!geoCache.has(key)) {
    if (!limiter.hit('geo:global', 60, 60e3)) return null;   // teto global: ninguém usa o servidor para martelar o serviço de mapas
    let g = null; try { g = await geocodeRemote(args); } catch { return null; }
    if (geoCache.size > 500) geoCache.clear(); geoCache.set(key, g);
  }
  return geoCache.get(key);
}
async function geocodeRemote({ cep, address }) {
  const url = new URL(process.env.GEOCODER_URL || 'https://nominatim.openstreetmap.org/search');
  url.searchParams.set('format', 'json'); url.searchParams.set('limit', '1'); url.searchParams.set('countrycodes', 'br'); url.searchParams.set('q', `${address || ''}, ${cep}, Porto Velho, RO`);
  const r = await fetch(url, { headers: { 'User-Agent': 'flor-de-tangerina-delivery/1.0' }, signal: AbortSignal.timeout(4000) });
  const j = r.ok ? await r.json() : []; if (!j[0]) return null;
  const lat = Number(j[0].lat), lng = Number(j[0].lon), rad = (d) => (d * Math.PI) / 180;
  const a = Math.sin(rad(lat - ATELIE.lat) / 2) ** 2 + Math.cos(rad(ATELIE.lat)) * Math.cos(rad(lat)) * Math.sin(rad(lng - ATELIE.lng) / 2) ** 2;
  return { lat, lng, km: Math.round(6371 * 2 * Math.asin(Math.sqrt(a)) * 1.3 * 10) / 10 };
}
const liveIfood = !!(cfg.clientId && cfg.clientSecret && cfg.merchantId);
if (liveIfood && !cfg.webhookSecret) console.warn('⚠  iFood real sem IFOOD_WEBHOOK_SECRET: os avisos do iFood serão RECUSADOS até você definir o segredo.');
const ifood = liveIfood ? require('./ifood').create(cfg, geocode) : require('./mock').create();

const agent = require('./agent').create({ db, orders, outbox, whatsapp, catalog, ifood, env: process.env });

const getDelivery = (code) => {
  const d = db.prepare('SELECT * FROM deliveries WHERE order_code = ?').get(code); if (!d) return null;
  const events = db.prepare('SELECT code, at FROM delivery_events WHERE order_code = ? ORDER BY id DESC').all(code).map((e) => ({ code: e.code, at: e.at }));
  return { orderCode: code, ifoodOrderId: d.ifood_order_id, status: d.status, requestedAt: d.requested_at, quote: d.quote && JSON.parse(d.quote), driver: d.driver && JSON.parse(d.driver), pickupCode: d.pickup_code, safeCode: d.safe_code, costCents: d.cost_cents, costFinal: !!d.cost_final, events };
};
const view = (d) => (ifood.progress ? ifood.progress(d) : d);
const saveEvent = (code, ev) => db.prepare('INSERT INTO delivery_events(order_code, code) VALUES (?,?)').run(code, ev);
function persistProgress(code, p) {
  db.tx(() => {
    db.prepare('UPDATE deliveries SET status=?, driver=?, pickup_code=COALESCE(?, pickup_code) WHERE order_code=?').run(p.status, p.driver ? JSON.stringify(p.driver) : null, p.pickupCode || null, code);
    const have = new Set(db.prepare('SELECT code FROM delivery_events WHERE order_code=?').all(code).map((e) => e.code));
    for (const e of [...(p.events || [])].reverse()) if (!have.has(e.code)) saveEvent(code, e.code);
  });
}
function reconcileDeliveries() {   // no modo simulado o relógio faz o papel do webhook do iFood
  if (!ifood.progress) return;
  for (const r of db.prepare("SELECT order_code FROM deliveries WHERE status NOT IN ('CONCLUDED','CANCELLED')").all()) {
    const cur = getDelivery(r.order_code), p = ifood.progress(cur);
    if (p.status !== cur.status) { persistProgress(r.order_code, p); orders.applyDelivery(r.order_code, p.status); }
  }
}

// ---------- estado público e do admin ----------
function publicState() {
  const today = catalog.todayISO();
  const products = orders.getState('products', []).filter((p) => p.active !== false).map((p) => {
    const cap = catalog.capacity(p.id, { recipes: orders.getState('recipes', {}), ingredients: orders.getState('ingredients', []) });
    const stockOn = orders.getState('stockAuto', true) !== false && cap.linked;
    return { ...p, soldOut: p.soldOut || (stockOn && cap.max === 0), lowStock: stockOn && cap.max > 0 && cap.max <= 3 ? cap.max : undefined };
  });
  const promos = orders.getState('promos', []).filter((x) => x.active);
  return { now: Date.now(), today, products, categories: orders.getState('categories', null), promos, shop: orders.getState('shop', {}), agenda: { ...orders.getAgenda(), taken: orders.takenByDate(today) }, giftbox: catalog.shared.FDT_GIFTBOX, paymentsSimulated: simulatedPayments };
}
function adminState() {
  const state = {};
  for (const k of orders.STATE_KEYS) { if (k === 'agenda') continue; const v = orders.getState(k, undefined); if (v !== undefined) state[k] = v; }
  state.agenda = orders.getAgenda();
  state.orders = db.prepare('SELECT data FROM orders ORDER BY created_at DESC, code DESC').all().map((r) => JSON.parse(r.data));
  const rev = orders.revOf(); rev.orders = require('crypto').createHash('sha1').update(db.prepare('SELECT group_concat(code || status || updated_at || total_cents) g FROM orders').get().g || '').digest('hex');
  return { state, rev, empty: !orders.getState('products', null) };
}

// ---------- rotas ----------
const mustAdmin = (req) => {
  const u = auth.userFromToken(H.parseCookies(req)[auth.COOKIE]);
  if (!u) throw httpError(401, 'Entre para continuar.', { code: 'LOGIN' });
  if (req.method !== 'GET' && req.headers['x-fdt'] !== '1') throw httpError(403, 'Requisição recusada.');
  if (u.mustChange) throw httpError(403, 'Troque a senha padrão para continuar.', { code: 'MUST_CHANGE' });
  return u;
};
const ip = (req) => H.clientIp(req);
const enc = (s) => encodeURIComponent(s);

async function api(req, res, url) {
  const p = url.pathname, M = req.method;
  if (M !== 'GET' && M !== 'HEAD' && !H.sameOrigin(req)) throw httpError(403, 'Origem não permitida.');
  if (!limiter.hit('api:' + ip(req), 600, 60e3)) throw httpError(429, 'Muitas requisições. Espere um pouco.');

  if (M === 'GET' && p === '/api/health') return send(res, 200, { ok: true });

  // ----- webhooks (assinatura própria) -----
  if (M === 'POST' && p === '/api/ifood/webhook') {
    const raw = await readRaw(req, 1e6);
    if (!ifood.verifySignature(raw, req.headers['x-ifood-signature'])) throw httpError(401, 'Assinatura inválida.');
    const ev = ifood.parseEvent(parseJson(raw.toString('utf8'))); const d = ev && getDelivery(ev.orderId);
    if (d) {
      db.prepare('UPDATE deliveries SET status=?, driver=COALESCE(?, driver), pickup_code=COALESCE(?, pickup_code) WHERE order_code=?').run(ev.status, ev.driver ? JSON.stringify(ev.driver) : null, ev.pickupCode, ev.orderId);
      saveEvent(ev.orderId, ev.status);
      if (ev.cost != null) db.prepare('UPDATE deliveries SET cost_cents=?, cost_final=1 WHERE order_code=?').run(Math.round(ev.cost * 100), ev.orderId);
      if (ev.status === 'ARRIVED_AT_ORIGIN' && ifood.safeCode) { const sc = await ifood.safeCode(d.ifoodOrderId).catch(() => null); if (sc) db.prepare('UPDATE deliveries SET safe_code=? WHERE order_code=?').run(sc, ev.orderId); }
      orders.applyDelivery(ev.orderId, ev.status);
    }
    return send(res, 200, { ok: true });
  }
  if (p === '/api/whatsapp/webhook') {
    if (M === 'GET') {
      const ok = url.searchParams.get('hub.mode') === 'subscribe' && process.env.WHATSAPP_VERIFY_TOKEN && H.safeEq(url.searchParams.get('hub.verify_token') || '', process.env.WHATSAPP_VERIFY_TOKEN);
      return ok ? send(res, 200, url.searchParams.get('hub.challenge') || '', 'text/plain') : send(res, 403, { error: 'Token inválido.' });
    }
    if (M === 'POST') {
      const raw = await readRaw(req, 1e6);
      if (!whatsapp.verify(raw, req.headers['x-hub-signature-256'])) throw httpError(401, 'Assinatura inválida.');
      const { statuses, inbound } = whatsapp.parse(parseJson(raw.toString('utf8')));
      for (const s of statuses) outbox.onProviderStatus(s.id, s.state, s.detail);
      for (const m of inbound) {
        const from = orders.normPhone(m.from).digits;   // mesmo formato do cadastro (com o 9)
        db.prepare('INSERT OR IGNORE INTO message_inbound(from_phone, body, provider_message_id) VALUES (?,?,?)').run(from, String(m.body || '').slice(0, 2000), m.id);
        const t = String(m.body || '').trim().toUpperCase();
        if (['PARAR', 'SAIR', 'STOP'].includes(t)) { orders.optOut(from); await agent.reply(from, 'Pronto, você não vai mais receber mensagens automáticas da Flor de Tangerina. Se mudar de ideia, é só responder SIM.', { system: true }); }
        else if (['SIM', 'QUERO', 'VOLTAR'].includes(t) && orders.reoptIn(from)) await agent.reply(from, 'Combinado! Você volta a receber o andamento dos seus pedidos por aqui.', { system: true });   // só quem tem o celular consegue responder
        else agent.handleInbound({ from, text: m.body, id: m.id }).catch((e) => console.error('agente:', e.message));
      }
      return send(res, 200, { ok: true });
    }
  }

  // ----- login do admin -----
  if (M === 'POST' && p === '/api/auth/login') {
    const b = parseJson(await readBody(req, 5e3));
    let r;
    try { r = auth.login(b.username, b.password, ip(req)); }
    catch (e) { if (e.status === 401) { const f = limiter.count('login:ip:' + ip(req)); const base = process.env.LOGIN_DELAY_MS === undefined ? 500 : Number(process.env.LOGIN_DELAY_MS); if (f > 3 && base > 0) await new Promise((ok) => setTimeout(ok, Math.min(4000, (f - 3) * base))); } throw e; }   // cada erro seguido demora mais: força bruta fica inviável sem travar a dona da loja
    H.setCookie(res, req, auth.COOKIE, r.token, { maxAge: r.maxAge });
    return send(res, 200, { user: r.user, mustChange: r.mustChange });
  }
  if (M === 'POST' && p === '/api/auth/logout') { auth.logout(H.parseCookies(req)[auth.COOKIE]); H.setCookie(res, req, auth.COOKIE, '', { clear: true }); return send(res, 200, { ok: true }); }
  if (M === 'GET' && p === '/api/auth/me') { const u = auth.userFromToken(H.parseCookies(req)[auth.COOKIE]); return send(res, 200, { user: u ? { username: u.username } : null, mustChange: !!(u && u.mustChange) }); }
  if (M === 'POST' && p === '/api/auth/password') {
    const t = H.parseCookies(req)[auth.COOKIE], u = auth.userFromToken(t);
    if (!u) throw httpError(401, 'Entre para continuar.'); if (req.headers['x-fdt'] !== '1') throw httpError(403, 'Requisição recusada.');
    const b = parseJson(await readBody(req, 5e3)); auth.changePassword(u.id, b.current, b.next, t);
    return send(res, 200, { ok: true });
  }

  // ----- público: vitrine, cotação, cupom, pedido, acompanhamento -----
  if (M === 'GET' && p === '/api/public/state') return send(res, 200, publicState());
  if (M === 'GET' && p === '/api/public/reviews') return send(res, 200, { items: orders.publicReviews() });
  if (M === 'POST' && p === '/api/delivery/quote') {
    if (!limiter.hit('quote:' + ip(req), 30, 10 * 60e3)) throw httpError(429, 'Muitas consultas de entrega. Tente em alguns minutos.');
    const b = parseJson(await readBody(req, 5e3)); const cep = String(b.cep || ''), address = catalog.clean(b.address, 200);
    const q = await ifood.quote({ cep, address });
    return send(res, 200, q.available ? { ...q, geo: undefined, quoteToken: quote.sign(q, { cep, address }) } : q);
  }
  if (M === 'POST' && p === '/api/coupons/apply') {
    if (!limiter.hit('coupon:' + ip(req), 30, 10 * 60e3)) throw httpError(429, 'Muitas tentativas de cupom.');
    const b = parseJson(await readBody(req, 20e3));
    const items = catalog.priceItems(b.items, { products: orders.getState('products', []), recipes: {}, ingredients: [], stockAuto: false });
    const subtotalCents = items.reduce((s, i) => s + i.priceCents * i.qty, 0);
    const qv = b.mode === 'Entrega' ? quote.verify(b.quoteToken, { cep: b.cep, address: b.address }) : null;
    const r = catalog.applyCoupon(b.coupon, { subtotalCents, feeCents: qv ? qv.finalCents : 0, returning: null, coupons: orders.getState('coupons', []), today: catalog.todayISO() });   // CPF/telefone não entram aqui (senão virava consulta de "quem já comprou"); o pedido confere de verdade
    return send(res, 200, r.ok ? { ok: true, code: r.coupon.code, type: r.coupon.type, discount: catalog.reais(r.discountCents), pendingFirst: !!r.coupon.firstOnly, msg: r.msg } : { ok: false, msg: r.msg });
  }
  if (M === 'POST' && p === '/api/orders') {
    if (!limiter.hit('order:' + ip(req), Number(process.env.ORDER_RATE_LIMIT) || 10, 3600e3)) throw httpError(429, 'Muitos pedidos deste dispositivo. Fale com a gente pelo WhatsApp.');
    const r = checkout.createOrder(parseJson(await readBody(req, 60e3)));
    outbox.tick().catch(() => {});
    return send(res, 201, { order: orders.publicOrder({ code: r.order.code, status: r.order.status, data: JSON.stringify(r.order) }), token: r.trackToken });
  }
  let m = p.match(/^\/api\/orders\/(FT-\d+)$/);
  if (M === 'GET' && m) {
    if (!limiter.hit('track:' + ip(req), 120, 10 * 60e3)) throw httpError(429, 'Muitas consultas.');
    const r = orders.orderByToken(m[1], url.searchParams.get('t')); if (!r) throw httpError(404, 'Pedido não encontrado.');
    return send(res, 200, { order: orders.publicOrder(r) });
  }
  m = p.match(/^\/api\/orders\/(FT-\d+)\/(review|demo-pay)$/);
  if (M === 'POST' && m) {
    const b = parseJson(await readBody(req, 5e3)); const r = orders.orderByToken(m[1], b.t); if (!r) throw httpError(404, 'Pedido não encontrado.');
    if (m[2] === 'review') { if (!limiter.hit('review:' + ip(req), 10, 3600e3)) throw httpError(429, 'Muitas tentativas.'); return send(res, 200, orders.addReview(m[1], b.t, Number(b.stars), b.text, b.show === true)); }
    if (!simulatedPayments) throw httpError(403, 'Pagamento simulado desligado.');
    const o = JSON.parse(r.data); if (r.status !== 'recebido') throw httpError(409, 'Pedido já confirmado.');
    orders.syncOrder({ ...o, status: 'confirmado', payment: { ...o.payment, status: 'RECEIVED' } }, { source: 'site' }); outbox.tick().catch(() => {});
    return send(res, 200, { order: orders.publicOrder(orders.orderByToken(m[1], b.t)) });
  }
  if (M === 'GET' && p === '/api/unsubscribe') {
    const em = outbox.unsubscribeEmail(url.searchParams.get('e'), url.searchParams.get('s')); const ok = !!em;
    if (ok) orders.emailOptOut(em);
    return send(res, ok ? 200 : 400, `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:Arial;background:#FBF1E2;color:#7A4A2A;padding:32px;text-align:center"><h1 style="font-weight:400">${ok ? 'Pronto, você não receberá mais e-mails.' : 'Link inválido.'}</h1><p>Flor de Tangerina</p></body>`, 'text/html; charset=utf-8');
  }

  // ----- tudo abaixo exige o admin logado -----
  if (p.startsWith('/api/admin/') || p === '/api/outbox' || p.startsWith('/api/outbox/') || p.startsWith('/api/delivery/') || p === '/api/agenda') {
    if (p === '/api/agenda' && M === 'GET') return send(res, 200, publicState().agenda);   // agenda é pública (sem dado de cliente)
    const u = mustAdmin(req);
    if (M === 'GET' && p === '/api/admin/state') return send(res, 200, adminState());
    if (M === 'POST' && p === '/api/admin/seed') {   // primeira carga do admin (só com o banco vazio)
      if (orders.getState('products', null)) throw httpError(409, 'O banco já tem dados.');
      const b = parseJson(await readBody(req, 4e6));
      for (const k of orders.STATE_KEYS) if (b.state && b.state[k] !== undefined) orders.putState(k, b.state[k]);
      for (const o of (b.orders || []).slice(0, 200)) orders.syncOrder(o, { baseline: true });
      return send(res, 200, adminState());
    }
    m = p.match(/^\/api\/admin\/state\/(\w+)$/);
    if (M === 'PUT' && m) { const b = parseJson(await readBody(req, 4e6)); const rev = orders.putState(m[1], b.value, b.rev); return send(res, 200, { rev }); }
    m = p.match(/^\/api\/admin\/orders\/(FT-\d+)$/);
    if (M === 'PUT' && m) { const b = parseJson(await readBody(req, 200e3)); if (!b.order || b.order.code !== m[1]) throw httpError(400, 'Pedido inconsistente.'); const r = orders.syncOrder(b.order, { source: 'admin' }); outbox.tick().catch(() => {}); return send(res, 200, { status: r.status }); }
    if (M === 'POST' && p === '/api/admin/uploads') {
      const b = parseJson(await readBody(req, 5e6)); const r = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(b.dataUrl || ''));
      if (!r) throw httpError(400, 'Envie uma imagem JPG, PNG ou WebP.');
      const buf = Buffer.from(r[2], 'base64'); if (buf.length > 3.5e6) throw httpError(413, 'Imagem grande demais (máx. 3 MB).');
      const ext = buf.slice(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? 'jpg' : buf.slice(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) ? 'png' : buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP' ? 'webp' : null;
      if (!ext) throw httpError(400, 'O arquivo não é uma imagem válida.');
      const id = crypto.randomBytes(12).toString('hex') + '.' + ext; fs.mkdirSync(MEDIA_DIR, { recursive: true }); fs.writeFileSync(path.join(MEDIA_DIR, id), buf);
      db.prepare('INSERT INTO uploads(id, mime, bytes) VALUES (?,?,?)').run(id, 'image/' + (ext === 'jpg' ? 'jpeg' : ext), buf.length);
      return send(res, 201, { url: '/media/' + id });
    }
    if (M === 'GET' && p === '/api/admin/health') return send(res, 200, { ok: true, user: u.username, ifood: ifood.mode, whatsapp: whatsapp.name, email: emailer.name, ai: agent.mode, paymentsSimulated: simulatedPayments, db: path.basename(DB_FILE), devPassword: false, backups: backup.list().slice(0, 5) });
    m = p.match(/^\/api\/admin\/reviews\/(FT-\d+)$/);
    if (m && M === 'GET') return send(res, 200, { review: orders.reviewOf(m[1]) });
    if (m && M === 'PUT') { orders.setApproved(m[1], parseJson(await readBody(req, 2e3)).approved === true); return send(res, 200, { ok: true }); }
    if (M === 'POST' && p === '/api/admin/backup') return send(res, 200, { file: backup.now() });
    // agente de IA
    if (p.startsWith('/api/admin/agent')) return agent.adminRoute(req, res, url, { readBody, parseJson, send, httpError, user: u });
    // fila de envios
    if (M === 'GET' && p === '/api/outbox') return send(res, 200, { stats: outbox.stats(), provider: whatsapp.name, email: emailer.name, items: outbox.list({ state: url.searchParams.get('state') || undefined, channel: url.searchParams.get('channel') || undefined, limit: Number(url.searchParams.get('limit') || 100) }) });
    if (M === 'POST' && p === '/api/outbox/tick') return send(res, 200, { sent: await outbox.tick() });
    m = p.match(/^\/api\/outbox\/(\d+)\/retry$/);
    if (M === 'POST' && m) { const ok = outbox.retry(Number(m[1])); if (ok) outbox.tick(); return send(res, ok ? 200 : 409, { ok }); }
    // entrega iFood
    if (M === 'POST' && p === '/api/delivery/request') {
      const b = parseJson(await readBody(req, 50e3)); if (!/^FT-\d+$/.test(String(b.orderCode))) throw httpError(400, 'Pedido inválido.');
      const row = db.prepare('SELECT data FROM orders WHERE code = ?').get(b.orderCode); if (!row) throw httpError(409, 'Pedido ainda não está no servidor.');
      const o = JSON.parse(row.data); if (o.mode !== 'Entrega') throw httpError(409, 'Este pedido é de retirada.');
      const ex = getDelivery(b.orderCode); if (ex && ex.status !== 'CANCELLED') throw httpError(409, 'Já solicitado.', { delivery: view(ex) });
      const r = await ifood.request({ orderCode: o.code, quoteId: o.delivery && o.delivery.quoteId, customer: o.customer, address: o.addressBase || o.address, cep: o.cep, items: o.items, total: o.total });
      const q = (b.quote && Number(b.quote.final) > 0) ? b.quote : (o.delivery && o.delivery.quote) || null;
      db.tx(() => { db.prepare('DELETE FROM deliveries WHERE order_code = ?').run(o.code); db.prepare("INSERT INTO deliveries(order_code, provider, ifood_order_id, status, quote, requested_at, cost_cents) VALUES (?,?,?,?,?,?,?)").run(o.code, 'ifood', r.ifoodOrderId, 'REQUESTED', q ? JSON.stringify(q) : null, Date.now(), q ? Math.round(Number(q.final) * 100) : null); saveEvent(o.code, 'REQUESTED'); });
      return send(res, 200, view(getDelivery(o.code)));
    }
    m = p.match(/^\/api\/delivery\/(FT-\d+)(\/cancel)?$/);
    if (m) {
      const d = getDelivery(m[1]); if (!d) throw httpError(404, 'Entrega não encontrada.');
      if (M === 'GET' && !m[2]) return send(res, 200, view(d));
      if (M === 'POST' && m[2]) {
        if (view(d).status !== 'REQUESTED') throw httpError(409, 'Só dá para cancelar antes de um motoboy aceitar.');
        await ifood.cancel(d.ifoodOrderId); db.prepare("UPDATE deliveries SET status='CANCELLED' WHERE order_code=?").run(m[1]); saveEvent(m[1], 'CANCELLED');
        return send(res, 200, view(getDelivery(m[1])));
      }
    }
  }
  throw httpError(404, 'Rota não encontrada.');
}

// ---------- arquivos estáticos (lista de permissão) ----------
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jsx': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.md': 'text/plain; charset=utf-8' };
const ALLOW_DEV = ['ui_kits', 'assets', 'fonts', 'tokens', 'components', 'guidelines', 'styles.css', '_ds_bundle.js', 'thumbnail.html'];
const ALLOW_PROD = ['ui_kits/site', 'ui_kits/admin', 'assets', 'fonts', 'tokens', 'styles.css', '_ds_bundle.js'];
const okPath = (rel) => (H.PROD ? ALLOW_PROD : ALLOW_DEV).some((a) => rel === a || rel.startsWith(a + '/'));
function serveStatic(req, res, url) {
  const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
  let mm;
  if ((mm = /^media\/([a-f0-9]{24}\.(?:jpg|png|webp))$/.exec(rel))) {                          // fotos enviadas pelo admin
    return fs.readFile(path.join(MEDIA_DIR, mm[1]), (err, buf) => { if (err) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES['.' + mm[1].split('.')[1]], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' }); res.end(buf); });
  }
  if ((mm = /^pedido\/(FT-\d+)$/.exec(rel))) { res.writeHead(302, { Location: `/ui_kits/site/index.html#/pedido/${mm[1]}?t=${enc(url.searchParams.get('t') || '')}${url.searchParams.get('avaliar') ? '&avaliar=1' : ''}` }); return res.end(); }
  if (rel === '' ) { res.writeHead(302, { Location: '/ui_kits/site/index.html' }); return res.end(); }
  let file = path.normalize(path.join(ROOT, rel));
  if (!file.startsWith(ROOT + path.sep) || rel.split('/').some((s) => s.startsWith('.')) || !okPath(rel.replace(/\/$/, ''))) { res.writeHead(403); return res.end('proibido'); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  fs.readFile(file, (err, buf) => { if (err) { res.writeHead(404); return res.end('não encontrado'); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(buf); });
}

const server = http.createServer(async (req, res) => {
  H.securityHeaders(res, req);
  const url = new URL(req.url, 'http://x');
  try { return url.pathname.startsWith('/api/') ? await api(req, res, url) : serveStatic(req, res, url); }
  catch (e) {
    const status = e.status && e.status >= 400 && e.status < 600 ? e.status : 500;
    if (status >= 500) console.error('erro:', e.stack || e.message);
    send(res, status, { error: status >= 500 ? 'Erro interno. Tente de novo.' : e.message, code: status < 500 && e.code && typeof e.code === 'string' ? e.code : undefined, ...(status === 409 && e.current !== undefined ? { current: e.current, rev: e.rev } : {}) });
  }
});

const worker = setInterval(() => {
  try { reconcileDeliveries(); auth.sweep(); backup.maybe(); } catch (e) { console.error('rotina:', e.message); }
  outbox.tick().catch((e) => console.error('fila:', e.message));
}, 3000);
worker.unref();

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`http://${HOST}:${PORT}  ·  banco: ${path.relative(ROOT, DB_FILE)}  ·  iFood: ${liveIfood ? 'REAL' : 'simulado'}  ·  WhatsApp: ${whatsapp.name === 'meta' ? 'REAL' : 'simulado'}  ·  e-mail: ${emailer.name === 'resend' ? 'REAL' : 'simulado'}  ·  IA: ${agent.mode}  ·  pagamentos: ${simulatedPayments ? 'SIMULADOS' : 'reais'}`);
    if (boot.dev) console.warn('⚠  Admin de desenvolvimento: usuário "flor", senha "tangerina". O sistema obriga a trocar no primeiro acesso. Em produção defina ADMIN_USER e ADMIN_PASSWORD.');
    if (simulatedPayments) console.warn('⚠  Pagamentos SIMULADOS: nenhum dinheiro é cobrado. Antes de vender de verdade, ligue o gateway (Efí) e defina PAYMENTS_MODE=real.');
  });
}
module.exports = { server, db, outbox, orders, whatsapp, auth, checkout, quote, agent };
