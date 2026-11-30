// Servidor do projeto: serve o site (estáticos) + API (banco SQLite, entrega iFood, automação de WhatsApp).
//   node server/index.js         -> http://127.0.0.1:8080
// Sem credenciais, iFood e WhatsApp rodam SIMULADOS. Veja .env.example e docs/whatsapp.md.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '127.0.0.1';
const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'data', 'flor.db');

const db = require('./db').open(DB_FILE);
const whatsapp = require('./whatsapp').fromEnv();
const outbox = require('./outbox').create(db, whatsapp);
const orders = require('./orders').create(db, outbox);

// ---------- iFood ----------
const cfg = {
  baseUrl: process.env.IFOOD_BASE_URL || 'https://merchant-api.ifood.com.br',
  clientId: process.env.IFOOD_CLIENT_ID, clientSecret: process.env.IFOOD_CLIENT_SECRET,
  merchantId: process.env.IFOOD_MERCHANT_ID, webhookSecret: process.env.IFOOD_WEBHOOK_SECRET,
};
const ATELIE = { lat: Number(process.env.ATELIE_LAT || -8.7937), lng: Number(process.env.ATELIE_LNG || -63.8828) };
const geoCache = new Map();
async function geocode(args) {
  const key = `${args.cep}|${args.address}`.toLowerCase();
  if (!geoCache.has(key)) geoCache.set(key, await geocodeRemote(args));
  return geoCache.get(key);
}
async function geocodeRemote({ cep, address }) {
  const url = new URL(process.env.GEOCODER_URL || 'https://nominatim.openstreetmap.org/search');
  url.searchParams.set('format', 'json'); url.searchParams.set('limit', '1'); url.searchParams.set('countrycodes', 'br');
  url.searchParams.set('q', `${address || ''}, ${cep}, Porto Velho, RO`);
  const r = await fetch(url, { headers: { 'User-Agent': 'flor-de-tangerina-delivery/1.0' } });
  const j = r.ok ? await r.json() : [];
  if (!j[0]) return null;
  const lat = Number(j[0].lat), lng = Number(j[0].lon), rad = (d) => (d * Math.PI) / 180;
  const a = Math.sin(rad(lat - ATELIE.lat) / 2) ** 2 + Math.cos(rad(ATELIE.lat)) * Math.cos(rad(lat)) * Math.sin(rad(lng - ATELIE.lng) / 2) ** 2;
  return { lat, lng, km: Math.round(6371 * 2 * Math.asin(Math.sqrt(a)) * 1.3 * 10) / 10 }; // x1,3: linha reta -> rua
}
const liveIfood = cfg.clientId && cfg.clientSecret && cfg.merchantId;
const ifood = liveIfood ? require('./ifood').create(cfg, geocode) : require('./mock').create();

// ---------- entregas no banco ----------
const hhmm = () => new Date().toTimeString().slice(0, 5);
function getDelivery(code) {
  const d = db.prepare('SELECT * FROM deliveries WHERE order_code = ?').get(code);
  if (!d) return null;
  const events = db.prepare('SELECT code, at FROM delivery_events WHERE order_code = ? ORDER BY id DESC').all(code).map((e) => ({ code: e.code, at: e.at.slice(11, 16) }));
  return { orderCode: code, ifoodOrderId: d.ifood_order_id, status: d.status, requestedAt: d.requested_at, quote: d.quote && JSON.parse(d.quote), driver: d.driver && JSON.parse(d.driver), pickupCode: d.pickup_code, safeCode: d.safe_code, events };
}
const view = (d) => (ifood.progress ? ifood.progress(d) : d);
function saveEvent(code, ev) { db.prepare('INSERT INTO delivery_events(order_code, code) VALUES (?,?)').run(code, ev); }
function persistProgress(code, p) {
  db.tx(() => {
    db.prepare('UPDATE deliveries SET status=?, driver=?, pickup_code=COALESCE(?, pickup_code) WHERE order_code=?').run(p.status, p.driver ? JSON.stringify(p.driver) : null, p.pickupCode || null, code);
    const have = new Set(db.prepare('SELECT code FROM delivery_events WHERE order_code=?').all(code).map((e) => e.code));
    for (const e of [...(p.events || [])].reverse()) if (!have.has(e.code)) saveEvent(code, e.code);
  });
}
// No modo simulado o relógio faz o papel do webhook do iFood: avança a entrega e a etapa do pedido, mesmo com o admin fechado.
function reconcileDeliveries() {
  if (!ifood.progress) return;
  for (const r of db.prepare("SELECT order_code FROM deliveries WHERE status NOT IN ('CONCLUDED','CANCELLED')").all()) {
    const cur = getDelivery(r.order_code), p = ifood.progress(cur);
    if (p.status !== cur.status) { persistProgress(r.order_code, p); orders.applyDelivery(r.order_code, p.status); }
  }
}

// ---------- HTTP ----------
const send = (res, code, data, type) => { res.writeHead(code, { 'Content-Type': type || 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(typeof data === 'string' ? data : JSON.stringify(data)); };
const readBody = (req) => new Promise((ok, fail) => { let b = ''; req.on('data', (c) => { b += c; if (b.length > 5e6) { fail(new Error('payload')); req.destroy(); } }); req.on('end', () => ok(b)); req.on('error', fail); });

async function api(req, res, url) {
  const p = url.pathname, M = req.method;
  if (M === 'GET' && p === '/api/health') return send(res, 200, { ok: true, mode: ifood.mode, whatsapp: whatsapp.name, db: path.basename(DB_FILE) });

  // webhook do iFood (assinatura HMAC)
  if (M === 'POST' && p === '/api/ifood/webhook') {
    const raw = await readBody(req);
    if (!ifood.verifySignature(raw, req.headers['x-ifood-signature'])) return send(res, 401, { error: 'assinatura inválida' });
    const ev = ifood.parseEvent(JSON.parse(raw || '{}'));
    const d = ev && getDelivery(ev.orderId);
    if (d) {
      db.prepare('UPDATE deliveries SET status=?, driver=COALESCE(?, driver), pickup_code=COALESCE(?, pickup_code) WHERE order_code=?').run(ev.status, ev.driver ? JSON.stringify(ev.driver) : null, ev.pickupCode, ev.orderId);
      saveEvent(ev.orderId, ev.status);
      if (ev.status === 'ARRIVED_AT_ORIGIN' && ifood.safeCode) { const sc = await ifood.safeCode(d.ifoodOrderId).catch(() => null); if (sc) db.prepare('UPDATE deliveries SET safe_code=? WHERE order_code=?').run(sc, ev.orderId); }
      orders.applyDelivery(ev.orderId, ev.status);
    }
    return send(res, 200, { ok: true });
  }

  // webhook do WhatsApp (Meta): verificação do endereço + status das mensagens + respostas da cliente
  if (p === '/api/whatsapp/webhook') {
    if (M === 'GET') {
      const ok = url.searchParams.get('hub.mode') === 'subscribe' && process.env.WHATSAPP_VERIFY_TOKEN && url.searchParams.get('hub.verify_token') === process.env.WHATSAPP_VERIFY_TOKEN;
      return ok ? send(res, 200, url.searchParams.get('hub.challenge'), 'text/plain') : send(res, 403, { error: 'token inválido' });
    }
    if (M === 'POST') {
      const raw = await readBody(req);
      if (!whatsapp.verify(raw, req.headers['x-hub-signature-256'])) return send(res, 401, { error: 'assinatura inválida' });
      const { statuses, inbound } = whatsapp.parse(JSON.parse(raw || '{}'));
      for (const s of statuses) outbox.onProviderStatus(s.id, s.state, s.detail);
      for (const m of inbound) {
        db.prepare('INSERT OR IGNORE INTO message_inbound(from_phone, body, provider_message_id) VALUES (?,?,?)').run(m.from, m.body || '', m.id);
        const t = String(m.body || '').trim().toUpperCase();
        if (['PARAR', 'SAIR', 'STOP'].includes(t)) db.prepare("UPDATE customers SET opted_out_at=strftime('%Y-%m-%dT%H:%M:%SZ','now'), optin_whatsapp=0 WHERE phone=?").run(m.from);
      }
      return send(res, 200, { ok: true });
    }
  }

  const body = M === 'POST' ? JSON.parse((await readBody(req)) || '{}') : {};

  // sincronização do navegador (site/admin) -> banco. `baseline` = carga inicial, sem mensagens.
  if (M === 'POST' && p === '/api/sync') {
    const out = { orders: {} };
    if (body.catalog) orders.saveCatalog(body.catalog);
    if (body.templates || body.notify) orders.saveTemplates({ templates: body.templates, notify: body.notify });
    if (body.agenda) orders.saveAgenda(body.agenda);
    if (body.state) orders.saveState(body.state);
    for (const o of body.orders || []) { try { const r = orders.syncOrder(o, { baseline: !!body.baseline }); out.orders[o.code] = r.status; } catch (e) { out.orders[o.code] = 'erro: ' + e.message; } }
    out.statuses = Object.fromEntries(db.prepare('SELECT code, status FROM orders').all().map((r) => [r.code, r.status]));
    return send(res, 200, out);
  }
  if (M === 'GET' && p === '/api/agenda') return send(res, 200, orders.getAgenda());

  // fila de envios (tela "Envios" do admin)
  if (M === 'GET' && p === '/api/outbox') return send(res, 200, { stats: outbox.stats(), provider: whatsapp.name, items: outbox.list({ state: url.searchParams.get('state') || undefined, limit: Number(url.searchParams.get('limit') || 100) }) });
  if (M === 'POST' && p === '/api/outbox/tick') return send(res, 200, { sent: await outbox.tick() });
  let m = p.match(/^\/api\/outbox\/(\d+)\/retry$/);
  if (M === 'POST' && m) { const ok = outbox.retry(Number(m[1])); if (ok) outbox.tick(); return send(res, ok ? 200 : 409, { ok }); }

  // entrega iFood
  if (M === 'POST' && p === '/api/delivery/quote') return send(res, 200, await ifood.quote({ cep: body.cep, address: body.address }));
  if (M === 'POST' && p === '/api/delivery/request') {
    if (!body.orderCode) return send(res, 400, { error: 'orderCode obrigatório' });
    if (!db.prepare('SELECT 1 FROM orders WHERE code = ?').get(body.orderCode)) return send(res, 409, { error: 'pedido ainda não sincronizado com o servidor' });
    const ex = getDelivery(body.orderCode);
    if (ex && ex.status !== 'CANCELLED') return send(res, 409, { error: 'já solicitado', delivery: view(ex) });
    const r = await ifood.request(body);
    db.tx(() => {
      db.prepare('DELETE FROM deliveries WHERE order_code = ?').run(body.orderCode);
      db.prepare("INSERT INTO deliveries(order_code, provider, ifood_order_id, status, quote, requested_at) VALUES (?,?,?,?,?,?)").run(body.orderCode, 'ifood', r.ifoodOrderId, 'REQUESTED', body.quote ? JSON.stringify(body.quote) : null, Date.now());
      saveEvent(body.orderCode, 'REQUESTED');
    });
    return send(res, 200, view(getDelivery(body.orderCode)));
  }
  m = p.match(/^\/api\/delivery\/([^/]+)(\/cancel)?$/);
  if (m) {
    const code = decodeURIComponent(m[1]), d = getDelivery(code);
    if (!d) return send(res, 404, { error: 'entrega não encontrada' });
    if (M === 'GET' && !m[2]) return send(res, 200, view(d));
    if (M === 'POST' && m[2]) {
      if (view(d).status !== 'REQUESTED') return send(res, 409, { error: 'só dá para cancelar antes de um motoboy aceitar' });
      await ifood.cancel(d.ifoodOrderId);
      db.prepare("UPDATE deliveries SET status='CANCELLED' WHERE order_code=?").run(code); saveEvent(code, 'CANCELLED');
      return send(res, 200, view(getDelivery(code)));
    }
  }
  return send(res, 404, { error: 'rota não encontrada' });
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jsx': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ttf': 'font/ttf', '.md': 'text/plain; charset=utf-8' };
function serveStatic(req, res, url) {
  let file = path.normalize(path.join(ROOT, decodeURIComponent(url.pathname)));
  if (!file.startsWith(ROOT) || file.startsWith(path.join(ROOT, 'server')) || file.includes(path.sep + '.git') || path.basename(file).startsWith('.env')) { res.writeHead(403); return res.end('proibido'); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('não encontrado'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(buf);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try { return url.pathname.startsWith('/api/') ? await api(req, res, url) : serveStatic(req, res, url); }
  catch (e) { console.error(e.message, e.data || ''); send(res, e.status && e.status < 500 ? e.status : 500, { error: e.message }); }
});

// trabalhador: avança entregas simuladas e envia a fila a cada 3 s
const worker = setInterval(() => { try { reconcileDeliveries(); } catch (e) { console.error('reconcile:', e.message); } outbox.tick().catch((e) => console.error('outbox:', e.message)); }, 3000);
worker.unref();

if (require.main === module) {
  server.listen(PORT, HOST, () => console.log(`http://${HOST}:${PORT}  ·  banco: ${path.relative(ROOT, DB_FILE)}  ·  iFood: ${liveIfood ? 'REAL' : 'simulado'}  ·  WhatsApp: ${whatsapp.name === 'meta' ? 'REAL (Meta Cloud API)' : 'simulado'}`));
}
module.exports = { server, db, outbox, orders, whatsapp };
