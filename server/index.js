// Servidor do projeto: serve o site (arquivos estáticos) e a API de entrega.
//   node server/index.js         -> http://127.0.0.1:8080
// Sem credenciais do iFood no ambiente, roda no modo SIMULADO. Com elas, fala com a Merchant API.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || '127.0.0.1';
const DB_FILE = path.join(__dirname, 'data', 'deliveries.json');

const cfg = {
  baseUrl: process.env.IFOOD_BASE_URL || 'https://merchant-api.ifood.com.br',
  clientId: process.env.IFOOD_CLIENT_ID,
  clientSecret: process.env.IFOOD_CLIENT_SECRET,
  merchantId: process.env.IFOOD_MERCHANT_ID,
  webhookSecret: process.env.IFOOD_WEBHOOK_SECRET,
};
const ATELIE = { lat: Number(process.env.ATELIE_LAT || -8.7937), lng: Number(process.env.ATELIE_LNG || -63.8828) };

// Geocodificação (só no modo real): Nominatim por padrão, trocável por GEOCODER_URL.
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
  const lat = Number(j[0].lat), lng = Number(j[0].lon);
  const rad = (d) => (d * Math.PI) / 180;
  const a = Math.sin(rad(lat - ATELIE.lat) / 2) ** 2 + Math.cos(rad(ATELIE.lat)) * Math.cos(rad(lat)) * Math.sin(rad(lng - ATELIE.lng) / 2) ** 2;
  const km = Math.round(6371 * 2 * Math.asin(Math.sqrt(a)) * 1.3 * 10) / 10; // x1,3: de linha reta para rua
  return { lat, lng, km };
}

const live = cfg.clientId && cfg.clientSecret && cfg.merchantId;
const provider = live ? require('./ifood').create(cfg, geocode) : require('./mock').create();

// Persistência simples em arquivo (troque por banco de dados em produção).
let db = {};
try { db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')); } catch { db = {}; }
const save = () => { fs.mkdirSync(path.dirname(DB_FILE), { recursive: true }); fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 1)); };
const view = (d) => (provider.progress ? provider.progress(d) : d);

const send = (res, code, data) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(data)); };
const readBody = (req) => new Promise((ok, fail) => { let b = ''; req.on('data', (c) => { b += c; if (b.length > 1e6) { fail(new Error('payload')); req.destroy(); } }); req.on('end', () => ok(b)); req.on('error', fail); });

async function api(req, res, url) {
  const p = url.pathname;
  if (req.method === 'GET' && p === '/api/health') return send(res, 200, { ok: true, mode: provider.mode });
  if (req.method === 'POST' && p === '/api/ifood/webhook') {
    const raw = await readBody(req);
    if (!provider.verifySignature(raw, req.headers['x-ifood-signature'])) return send(res, 401, { error: 'assinatura inválida' });
    const ev = provider.parseEvent(JSON.parse(raw || '{}'));
    const d = ev && db[ev.orderId];
    if (d) {
      d.status = ev.status; if (ev.driver) d.driver = ev.driver; if (ev.pickupCode) d.pickupCode = ev.pickupCode;
      d.events = [{ code: ev.status, at: new Date().toTimeString().slice(0, 5) }, ...(d.events || [])];
      if (ev.status === 'ARRIVED_AT_ORIGIN' && provider.safeCode) d.safeCode = await provider.safeCode(d.ifoodOrderId).catch(() => null);
      save();
    }
    return send(res, 200, { ok: true });
  }
  const body = req.method === 'POST' ? JSON.parse((await readBody(req)) || '{}') : {};
  if (req.method === 'POST' && p === '/api/delivery/quote') return send(res, 200, await provider.quote({ cep: body.cep, address: body.address }));
  if (req.method === 'POST' && p === '/api/delivery/request') {
    if (!body.orderCode) return send(res, 400, { error: 'orderCode obrigatório' });
    if (db[body.orderCode] && db[body.orderCode].status !== 'CANCELLED') return send(res, 409, { error: 'já solicitado', delivery: view(db[body.orderCode]) });
    const r = await provider.request(body);
    db[body.orderCode] = { orderCode: body.orderCode, ...r, requestedAt: Date.now(), quote: body.quote || null, events: [{ code: 'REQUESTED', at: new Date().toTimeString().slice(0, 5) }] };
    save();
    return send(res, 200, view(db[body.orderCode]));
  }
  const m = p.match(/^\/api\/delivery\/([^/]+)(\/cancel)?$/);
  if (m) {
    const d = db[decodeURIComponent(m[1])];
    if (!d) return send(res, 404, { error: 'entrega não encontrada' });
    if (req.method === 'GET' && !m[2]) return send(res, 200, view(d));
    if (req.method === 'POST' && m[2]) {
      if (view(d).status !== 'REQUESTED') return send(res, 409, { error: 'só dá para cancelar antes de um entregador aceitar' });
      await provider.cancel(d.ifoodOrderId); d.status = 'CANCELLED';
      d.events = [{ code: 'CANCELLED', at: new Date().toTimeString().slice(0, 5) }, ...(d.events || [])]; save();
      return send(res, 200, view(d));
    }
  }
  return send(res, 404, { error: 'rota não encontrada' });
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jsx': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ttf': 'font/ttf', '.md': 'text/plain; charset=utf-8' };
function serveStatic(req, res, url) {
  let file = path.normalize(path.join(ROOT, decodeURIComponent(url.pathname)));
  if (!file.startsWith(ROOT) || file.startsWith(path.join(ROOT, 'server')) || file.includes(path.sep + '.git')) { res.writeHead(403); return res.end('proibido'); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('não encontrado'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(buf);
  });
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try { return url.pathname.startsWith('/api/') ? await api(req, res, url) : serveStatic(req, res, url); }
  catch (e) { console.error(e.message, e.data || ''); send(res, e.status && e.status < 500 ? 502 : 500, { error: 'falha na integração com o iFood', detail: e.message }); }
}).listen(PORT, HOST, () => console.log(`http://${HOST}:${PORT}  ·  entrega iFood: ${live ? 'REAL (' + cfg.baseUrl + ')' : 'SIMULADA (defina IFOOD_CLIENT_ID, IFOOD_CLIENT_SECRET e IFOOD_MERCHANT_ID para usar o iFood de verdade)'}`));
