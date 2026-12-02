// Pagamento real (Efí) com a Efí SIMULADA aqui: credenciais e certificado cifrados, Pix com QR real,
// confirmação só conferindo na Efí (tela, webhook com HMAC, varredura), valor errado não confirma,
// cartão aprovado/recusado e Efí desligada (Pix manual, sem cartão).
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

process.env.DATABASE_URL = 'sqlite::memory:'; process.env.LOGIN_DELAY_MS = '0'; process.env.ORDER_RATE_LIMIT = '1000';
process.env.NFSE_KEY = 'k'.repeat(40);
delete process.env.PAYMENTS_MODE;   // modo REAL: nada é aprovado sem a Efí
delete process.env.NODE_ENV; delete process.env.ADMIN_USER; delete process.env.ADMIN_PASSWORD;
const { init } = require('../index.js');
const catalog = require('../catalog');
const pfxTeste = require('./pfx-teste');

const CID = 'Client_Id_abcdef0123456789', CSEC = 'Client_Secret_abcdef0123456789';
const cobs = {}; const calls = []; let paidValue = null;
const fake = http.createServer((req, res) => {
  let body = ''; req.on('data', (c) => (body += c)); req.on('end', () => {
    const j = (s, o) => { res.writeHead(s, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    calls.push(req.method + ' ' + req.url);
    const auth = req.headers.authorization || '';
    if (req.url === '/oauth/token' || req.url === '/v1/authorize') return auth === 'Basic ' + Buffer.from(CID + ':' + CSEC).toString('base64') ? j(200, { access_token: 'tok-' + req.url.length, expires_in: 3600 }) : j(401, { error: 'invalid_client' });
    if (!/^Bearer tok-/.test(auth)) return j(401, { error: 'no token' });
    let m;
    if ((m = /^\/v2\/cob\/([A-Za-z0-9]{26,35})$/.exec(req.url)) && req.method === 'PUT') { const b = JSON.parse(body); cobs[m[1]] = { b, status: 'ATIVA' }; return j(201, { txid: m[1], loc: { id: 77 }, status: 'ATIVA', pixCopiaECola: '000201...' + m[1], valor: b.valor }); }
    if (req.url === '/v2/loc/77/qrcode') return j(200, { qrcode: '00020101021226830014BR.GOV.BCB.PIX', imagemQrcode: 'data:image/svg+xml;base64,PHN2Zy8+' });
    if ((m = /^\/v2\/cob\/(\w+)$/.exec(req.url)) && req.method === 'GET') { const c = cobs[m[1]]; if (!c) return j(404, {}); return j(200, { txid: m[1], status: c.status, ...(c.status === 'CONCLUIDA' ? { pix: [{ endToEndId: 'E123', txid: m[1], valor: paidValue || c.b.valor.original }] } : {}) }); }
    if (req.url.startsWith('/v2/webhook/') && req.method === 'PUT') return j(200, { webhookUrl: JSON.parse(body).webhookUrl });
    if (req.url === '/v1/charge/one-step') { const b = JSON.parse(body); const tok = b.payment.credit_card.payment_token; if (/recusa/.test(tok)) return j(200, { code: 200, data: { charge_id: 9001, status: 'unpaid', refusal: { reason: 'Saldo insuficiente' } } }); return j(200, { code: 200, data: { charge_id: 9000 + calls.length, status: 'approved', total: b.items[0].value } }); }
    j(404, { message: 'not found ' + req.url });
  });
});

let base, cookie = '', app, server;
const call = async (method, url, body, { auth = true, headers = {} } = {}) => {
  const r = await fetch(base + url, { method, headers: { 'Content-Type': 'application/json', ...(auth && cookie ? { Cookie: cookie, 'X-FDT': '1' } : {}), ...headers }, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
  const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch { /* */ } return { status: r.status, json, text };
};
const day = () => { let d = catalog.addDays(catalog.todayISO(), 3); while ([0, 1].includes(new Date(d + 'T12:00:00Z').getUTCDay())) d = catalog.addDays(d, 1); return d; };
const PRODUCTS = [{ id: 'brownie', cat: 'Brownies', name: 'Brownie', description: 'x', active: true, badges: [], sizes: [{ label: '6 un', price: 54 }], flavors: [] }];
const cust = (x = {}) => ({ name: 'Maria Souza', cpf: '529.982.247-25', whatsapp: '(69) 99111-0000', email: 'maria@exemplo.com', optin: true, ...x });
const order = (extra) => call('POST', '/api/orders', { customer: cust(), items: [{ id: 'brownie', size: '6 un', qty: 1 }], mode: 'Retirada no ateliê', date: day(), pay: 'Pix', ...extra }, { auth: false });

test.before(async () => {
  await new Promise((ok) => fake.listen(0, '127.0.0.1', ok));
  process.env.EFI_PIX_URL = process.env.EFI_CARD_URL = 'http://127.0.0.1:' + fake.address().port;
  app = await init(); server = http.createServer(app.requestHandler);
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port;
  cookie = (await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'flor', password: 'tangerina' }) })).headers.get('set-cookie').split(';')[0];
  assert.equal((await call('POST', '/api/auth/password', { current: 'tangerina', next: 'Doce-Laranja-2026!' })).status, 200);
  assert.equal((await call('PUT', '/api/admin/state/products', { value: PRODUCTS })).status, 200);
});
test.after(() => { server.close(); fake.close(); });

test('Efí desligada: Pix fica manual (sem QR) e cartão é recusado com aviso', async () => {
  const st = (await call('GET', '/api/public/state', undefined, { auth: false })).json.payments;
  assert.equal(st.mode, 'manual'); assert.equal(st.card, false);
  const o = await order();
  assert.equal(o.status, 201); assert.equal(o.json.order.status, 'recebido'); assert.equal(o.json.pix, null); assert.equal(o.json.payMode, 'manual');
  const c = await order({ pay: 'Cartão de crédito', installments: 1, card: { brand: 'Visa', last4: '4242' } });
  assert.equal(c.status, 409);
  assert.equal((await call('POST', `/api/orders/${o.json.order.code}/demo-pay`, { t: o.json.token }, { auth: false })).status, 403, 'sem pagamento simulado no modo real');
});

test('painel: credenciais e certificado cifrados, nunca devolvidos; teste de conexão; cozinha não acessa', async () => {
  assert.equal((await call('GET', '/api/admin/efi', undefined, { auth: false })).status, 401);
  assert.equal((await call('PUT', '/api/admin/efi', { clientId: 'errado', clientSecret: CSEC })).status, 400);
  let r = await call('PUT', '/api/admin/efi', { env: 'homologacao', clientId: CID, clientSecret: CSEC, pixKey: 'pix@flordetangerina.app.br', payeeCode: 'abcdef0123456789abcdef0123456789' });
  assert.equal(r.status, 200); assert.equal(r.json.pix, false, 'sem certificado ainda'); assert.equal(r.json.card, true);
  assert.ok(!r.text.includes(CSEC) && !r.text.includes(CID));
  r = await call('POST', '/api/admin/efi/cert', { pfxBase64: pfxTeste({ password: '' }).toString('base64'), password: '' });
  assert.equal(r.status, 200, r.text); assert.equal(r.json.pix, true); assert.ok(r.json.cert.validTo);
  const row = await app.db.prepare("SELECT value FROM app_state WHERE key = '_efi_cfg'").get();
  assert.ok(row && !row.value.includes(CSEC) && !row.value.includes(CID), 'cifrado no banco');
  const state = await call('GET', '/api/admin/state'); assert.ok(!state.text.includes(CSEC) && !state.text.includes('_efi_cfg'));
  r = await call('POST', '/api/admin/efi/test', {});
  assert.equal(r.json.pix, 'ok'); assert.equal(r.json.card, 'ok');
  r = await call('POST', '/api/admin/efi/webhook', {});
  assert.equal(r.status, 200); assert.ok(r.json.webhook);
  assert.ok(calls.some((c) => /^PUT \/v2\/webhook\//.test(c)));
});

test('Pix real: QR no pedido, confirma só conferindo na Efí, uma vez, e valor menor não confirma', async () => {
  const o = await order();
  assert.equal(o.status, 201, o.text); assert.equal(o.json.order.status, 'recebido'); assert.equal(o.json.payMode, 'efi');
  assert.match(o.json.pix.qr, /^data:image\/svg\+xml;base64,/); assert.ok(o.json.pix.copia); assert.equal(o.json.pix.amount, 54);
  const code = o.json.order.code, t = o.json.token;
  const txid = Object.keys(cobs).pop(); assert.equal(cobs[txid].b.valor.original, '54.00'); assert.equal(cobs[txid].b.devedor.cpf, '52998224725');
  let p = await call('GET', `/api/orders/${code}/payment?t=${t}`, undefined, { auth: false });
  assert.equal(p.json.paid, false); assert.equal(p.json.payment.status, 'ATIVA');
  assert.equal((await call('GET', `/api/orders/${code}/payment?t=errado`, undefined, { auth: false })).status, 404);
  // webhook sem HMAC certo é recusado; corpo mentindo "pago" não confirma sem a Efí dizer CONCLUIDA
  assert.equal((await call('POST', '/api/efi/webhook?hmac=errado', { pix: [{ txid, valor: '54.00' }] }, { auth: false })).status, 401);
  const cfg = require('../nfse-cert').open(JSON.parse((await app.db.prepare("SELECT value FROM app_state WHERE key = '_efi_cfg'").get()).value).box, require('../nfse-cert').keyOf(process.env));
  const hook = (b) => call('POST', '/api/efi/webhook?hmac=' + encodeURIComponent(cfg.webhookHmac) + '&ignorar=', b, { auth: false });
  assert.equal((await hook({ pix: [{ txid, valor: '54.00' }] })).status, 200);
  assert.equal((await call('GET', `/api/orders/${code}/payment?t=${t}`, undefined, { auth: false })).json.paid, false, 'a Efí ainda diz ATIVA');
  // pago com valor menor: não confirma
  cobs[txid].status = 'CONCLUIDA'; paidValue = '10.00';
  await hook({ pix: [{ txid }] });
  assert.equal((await app.db.prepare('SELECT status FROM orders WHERE code = ?').get(code)).status, 'recebido');
  // pago certo: webhook confirma; consulta/varredura depois não confirma de novo
  paidValue = null;
  await new Promise((r) => setTimeout(r, 10));
  assert.equal((await hook({ pix: [{ txid }] })).status, 200);
  assert.equal((await app.db.prepare('SELECT status FROM orders WHERE code = ?').get(code)).status, 'confirmado');
  p = await call('GET', `/api/orders/${code}/payment?t=${t}`, undefined, { auth: false });
  assert.equal(p.json.paid, true); assert.equal(p.json.payment.status, 'paid');
  const logs = await app.db.prepare("SELECT COUNT(*) AS n FROM order_status_log WHERE order_code = ? AND status = 'confirmado'").get(code);
  assert.equal(Number(logs.n), 1, 'confirmou uma vez só');
  // varredura confirma um Pix sem webhook
  const o2 = await order(); const tx2 = Object.keys(cobs).pop(); cobs[tx2].status = 'CONCLUIDA';
  assert.equal(await app.efi.sweep(), 1);
  assert.equal((await app.db.prepare('SELECT status FROM orders WHERE code = ?').get(o2.json.order.code)).status, 'confirmado');
  // novo Pix: pedido já pago não gera
  assert.equal((await call('POST', `/api/orders/${code}/pix`, { t }, { auth: false })).status, 409);
});

test('cartão real: aprovado confirma na hora; recusado não cria pedido; sem endereço de cobrança pede', async () => {
  const billing = { street: 'Av. Jorge Teixeira', number: '1200', neighborhood: 'Centro', zipcode: '76820-972', city: 'Porto Velho', state: 'RO' };
  const before = Number((await app.db.prepare('SELECT COUNT(*) AS n FROM orders').get()).n);
  const bad = await order({ pay: 'Cartão de crédito', installments: 1, card: { paymentToken: 'tok_recusa_1234567890abcdef', billing } });
  assert.equal(bad.status, 402); assert.match(bad.json.error, /Saldo insuficiente/);
  assert.equal(Number((await app.db.prepare('SELECT COUNT(*) AS n FROM orders').get()).n), before, 'recusado: nenhum pedido gravado');
  assert.equal((await order({ pay: 'Cartão de crédito', installments: 1, card: { paymentToken: 'tok_ok_1234567890abcdef0000' } })).status, 400, 'sem endereço de cobrança');
  const ok = await order({ pay: 'Cartão de crédito', installments: 2, card: { paymentToken: 'tok_ok_1234567890abcdef0000', billing } });
  assert.equal(ok.status, 201, ok.text); assert.equal(ok.json.order.status, 'confirmado');
  const pay = await app.db.prepare("SELECT * FROM payments WHERE order_code = ? AND kind = 'card'").get(ok.json.order.code);
  assert.equal(pay.status, 'paid'); assert.equal(Number(pay.amount_cents), 5400);
});
