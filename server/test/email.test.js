// E-mail pelo painel: chave do Resend colada na tela, guardada cifrada, conferida no Resend (simulado aqui),
// nunca devolvida ao navegador; verificação do domínio e e-mail de teste saindo pelo provedor real.
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

process.env.DATABASE_URL = 'sqlite::memory:'; process.env.PAYMENTS_MODE = 'simulated'; process.env.LOGIN_DELAY_MS = '0';
process.env.NFSE_KEY = 'k'.repeat(40);
delete process.env.NODE_ENV; delete process.env.ADMIN_USER; delete process.env.ADMIN_PASSWORD; delete process.env.RESEND_API_KEY; delete process.env.EMAIL_FROM;
const { init } = require('../index.js');

const GOOD = 're_good_1234567890abcd', SENDONLY = 're_send_only_99999999xyz';
const sent = []; let verifyCalls = 0;
const fake = http.createServer((req, res) => {
  let body = ''; req.on('data', (c) => (body += c)); req.on('end', () => {
    const auth = req.headers.authorization || ''; const j = (s, o) => { res.writeHead(s, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (auth === 'Bearer ' + SENDONLY && req.url !== '/emails') return j(401, { name: 'restricted_api_key', message: 'This API key is restricted to only send emails' });
    if (auth !== 'Bearer ' + GOOD && auth !== 'Bearer ' + SENDONLY) return j(401, { name: 'validation_error', message: 'API key is invalid' });
    if (req.method === 'GET' && req.url === '/domains') return j(200, { data: [{ id: 'dom1', name: 'flordetangerina.app.br', status: 'pending' }] });
    if (req.method === 'GET' && req.url === '/domains/dom1') return j(200, { id: 'dom1', status: verifyCalls ? 'verified' : 'pending', records: [{ type: 'TXT', name: 'resend._domainkey', status: verifyCalls ? 'verified' : 'pending' }] });
    if (req.method === 'POST' && req.url === '/domains/dom1/verify') { verifyCalls++; return j(200, { object: 'domain', id: 'dom1' }); }
    if (req.method === 'POST' && req.url === '/emails') { sent.push(JSON.parse(body)); return j(200, { id: 'em_' + sent.length }); }
    j(404, { message: 'not found' });
  });
});

let base, cookie = '', app, server;
const call = async (method, url, body, { auth = true } = {}) => {
  const r = await fetch(base + url, { method, headers: { 'Content-Type': 'application/json', ...(auth && cookie ? { Cookie: cookie, 'X-FDT': '1' } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch { /* */ } return { status: r.status, json, text };
};
test.before(async () => {
  await new Promise((ok) => fake.listen(0, '127.0.0.1', ok));
  process.env.RESEND_URL = 'http://127.0.0.1:' + fake.address().port + '/emails';
  app = await init(); server = http.createServer(app.requestHandler);
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); base = 'http://127.0.0.1:' + server.address().port;
  const l = await call('POST', '/api/auth/login', { username: 'flor', password: 'tangerina' }, { auth: false });
  cookie = (await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'flor', password: 'tangerina' }) })).headers.get('set-cookie').split(';')[0];
  assert.equal(l.status, 200);
  const ch = await call('POST', '/api/auth/password', { current: 'tangerina', next: 'Doce-Laranja-2026!' });
  assert.equal(ch.status, 200);
});
test.after(() => { server.close(); fake.close(); });

test('e-mail pelo painel: chave cifrada, nunca devolvida, verificação e teste pelo Resend', async () => {
  assert.equal((await call('GET', '/api/admin/email', undefined, { auth: false })).status, 401);
  let st = (await call('GET', '/api/admin/email')).json;
  assert.equal(st.mode, 'teste'); assert.equal(st.source, null); assert.match(st.from, /pedidos@flordetangerina\.app\.br/); assert.equal(st.canStore, true);
  assert.equal((await call('PUT', '/api/admin/email', { apiKey: 'qualquer' })).status, 400, 'formato errado');
  assert.equal((await call('PUT', '/api/admin/email', { apiKey: 're_chave_errada_0000000' })).status, 400, 'Resend recusa');
  assert.equal((await call('GET', '/api/admin/email')).json.mode, 'teste', 'nada salvo');
  const s = await call('PUT', '/api/admin/email', { apiKey: GOOD });
  assert.equal(s.status, 200); assert.equal(s.json.mode, 'real'); assert.equal(s.json.keyHint, 're_…abcd'); assert.equal(s.json.domain.status, 'pending');
  assert.ok(!s.text.includes(GOOD), 'a chave não volta');
  const row = await app.db.prepare("SELECT value FROM app_state WHERE key = '_email_cfg'").get();
  assert.ok(row && !row.value.includes(GOOD), 'no banco fica cifrada');
  const state = await call('GET', '/api/admin/state'); assert.ok(!state.text.includes(GOOD) && !state.text.includes('_email_cfg'));
  const v = await call('POST', '/api/admin/email/verify', {});
  assert.equal(v.status, 200); assert.equal(v.json.domain.status, 'verified'); assert.equal(verifyCalls, 1);
  assert.equal((await call('POST', '/api/admin/email/test', { to: 'x' })).status, 400);
  const t = await call('POST', '/api/admin/email/test', { to: 'dona@exemplo.com' });
  assert.equal(t.status, 200); assert.equal(t.json.mode, 'real');
  assert.equal(sent.length, 1); assert.equal(sent[0].to[0], 'dona@exemplo.com'); assert.match(sent[0].from, /pedidos@flordetangerina\.app\.br/);
  // chave só de envio também é aceita (o painel avisa que não vê o domínio)
  const r = await call('PUT', '/api/admin/email', { apiKey: SENDONLY });
  assert.equal(r.status, 200); assert.equal(r.json.restricted, true);
  assert.equal((await call('POST', '/api/admin/email/test', { to: 'dona@exemplo.com' })).json.mode, 'real'); assert.equal(sent.length, 2);
  // remover volta ao modo de teste
  assert.equal((await call('DELETE', '/api/admin/email')).json.mode, 'teste');
  assert.equal((await call('POST', '/api/admin/email/test', { to: 'dona@exemplo.com' })).json.mode, 'teste'); assert.equal(sent.length, 2);
});
