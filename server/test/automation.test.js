// node --test server/test
const test = require('node:test');
const assert = require('node:assert');
const { open } = require('../db');
const outboxMod = require('../outbox');
const ordersMod = require('../orders');

async function setup(sendImpl) {
  const db = await open('sqlite::memory:');
  const sent = [];
  const provider = { name: 'fake', async send(m) { sent.push(m); return sendImpl ? sendImpl(m, sent.length) : { id: 'wamid.' + sent.length }; } };
  const outbox = outboxMod.create(db, { whatsapp: provider, email: { name: 'fake-mail', async send() { return { id: 'mail.1' }; } } });
  return { db, sent, outbox, orders: ordersMod.create(db, outbox) };
}
const order = (over = {}) => ({
  code: 'FT-1', status: 'recebido', mode: 'Entrega', date: 'Qua, 02/12', address: 'Rua A, 10', total: 101.9, fee: 12.9, createdAt: '2026-11-30T10:00',
  customer: { name: 'Maria Souza', whatsapp: '(69) 99999-0000', email: 'm@x.com', optin: true },
  items: [{ name: 'Bolo Flor de Tangerina', size: 'P', qty: 1, price: 89 }], ...over,
});

test('pedido novo com consentimento gera uma mensagem; o telefone vira E.164 (55 + DDD)', async () => {
  const { orders, outbox, sent } = await setup();
  const r = await orders.syncOrder(order());
  assert.ok(r.queued);
  await outbox.tick();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, '5569999990000');
  assert.match(sent[0].body, /Oi, Maria!.*FT-1/s);
  assert.equal(sent[0].templateName, 'ft_pedido_recebido');
  assert.deepEqual(sent[0].templateParams.slice(0, 2), ['Maria', 'FT-1']);
  assert.ok(!sent[0].templateParams.some((p) => p.includes('\n')), 'parâmetro de modelo não pode ter quebra de linha');
});

test('sem consentimento ou com telefone inválido: não envia, e registra o motivo', async () => {
  const a = await setup(); await a.orders.syncOrder(order({ customer: { ...order().customer, optin: false } })); await a.outbox.tick();
  assert.equal(a.sent.length, 0);
  assert.equal((await a.outbox.list({ channel: 'whatsapp' }))[0].skip_reason, 'sem consentimento da cliente');
  const b = await setup(); await b.orders.syncOrder(order({ customer: { ...order().customer, whatsapp: '123' } })); await b.outbox.tick();
  assert.equal(b.sent.length, 0);
  assert.equal((await b.outbox.list({ channel: 'whatsapp' }))[0].skip_reason, 'telefone inválido');
});

test('não repete: sincronizar o mesmo pedido/etapa de novo não gera outra mensagem', async () => {
  const { orders, outbox, sent } = await setup();
  await orders.syncOrder(order()); await orders.syncOrder(order()); await orders.syncOrder(order());
  await outbox.tick();
  assert.equal(sent.length, 1);
});

test('cada mudança de etapa gera uma mensagem; "voltar etapa" e avançar de novo não reenvia', async () => {
  const { orders, outbox, sent } = await setup();
  await orders.syncOrder(order());
  for (const s of ['confirmado', 'producao', 'confirmado', 'producao']) await orders.syncOrder(order({ status: s }));
  await outbox.tick(20);
  assert.deepEqual((await outbox.list({ channel: 'whatsapp' })).map((m) => m.status_key).reverse(), ['recebido', 'confirmado', 'producao']);
  assert.equal(sent.length, 3);
});

test('carga inicial (baseline) grava os pedidos sem mandar nada e não altera o que já existe', async () => {
  const { orders, outbox, sent, db } = await setup();
  await orders.syncOrder(order({ status: 'producao' }), { baseline: true });
  await orders.syncOrder(order({ status: 'recebido' }), { baseline: true });
  await outbox.tick();
  assert.equal(sent.length, 0);
  assert.equal((await db.prepare('SELECT status FROM orders WHERE code=?').get('FT-1')).status, 'producao');
});

test('modelo editado no admin é usado; canal desligado não gera mensagem', async () => {
  const { orders, outbox, sent } = await setup();
  await orders.saveTemplates({ templates: { recebido: { wa: 'Oi {nome}, pedido {pedido} anotado!' }, confirmado: { wa: 'x' } }, notify: { confirmado: { wa: false } } });
  await orders.syncOrder(order()); await orders.syncOrder(order({ status: 'confirmado' }));
  await outbox.tick();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].body, 'Oi Maria, pedido FT-1 anotado!');
});

test('erro temporário: tenta de novo com espera; erro permanente falha na hora', async () => {
  let n = 0;
  const { orders, outbox, db } = await setup(() => { n++; throw Object.assign(new Error('timeout'), { permanent: false }); });
  await orders.syncOrder(order()); await outbox.tick();
  let row = (await outbox.list({ channel: 'whatsapp' }))[0];
  assert.equal(row.state, 'pending'); assert.equal(row.attempts, 1); assert.ok(row.next_attempt_at > Date.now());
  await outbox.tick(); assert.equal(n, 1, 'ainda não venceu a espera');
  await db.prepare('UPDATE message_outbox SET next_attempt_at = 0').run();
  await outbox.tick(); assert.equal(n, 2);

  const p = await setup(() => { throw Object.assign(new Error('número inválido'), { permanent: true }); });
  await p.orders.syncOrder(order()); await p.outbox.tick();
  assert.equal((await p.outbox.list({ channel: 'whatsapp' }))[0].state, 'failed');
  assert.ok(await p.outbox.retry((await p.outbox.list({ channel: 'whatsapp' }))[0].id));
});

test('após 4 falhas temporárias a mensagem fica como falha definitiva', async () => {
  const { orders, outbox, db } = await setup(() => { throw new Error('fora do ar'); });
  await orders.syncOrder(order());
  for (let i = 0; i < 4; i++) { await db.prepare('UPDATE message_outbox SET next_attempt_at = 0').run(); await outbox.tick(); }
  assert.equal((await outbox.list({ channel: 'whatsapp' }))[0].state, 'failed');
  assert.equal((await outbox.list({ channel: 'whatsapp' }))[0].attempts, 4);
});

test('status do provedor só avança: sent -> delivered -> read, e lido nunca volta a entregue', async () => {
  const { orders, outbox } = await setup();
  await orders.syncOrder(order()); await outbox.tick();
  assert.ok(await outbox.onProviderStatus('wamid.1', 'delivered'));
  assert.ok(await outbox.onProviderStatus('wamid.1', 'read'));
  assert.equal(await outbox.onProviderStatus('wamid.1', 'delivered'), false);
  assert.equal((await outbox.list({ channel: 'whatsapp' }))[0].state, 'read');
  assert.ok((await outbox.list({ channel: 'whatsapp' }))[0].read_at);
});

test('evento do iFood leva o pedido adiante e manda a mensagem; o navegador não desfaz a etapa', async () => {
  const { orders, outbox, sent, db } = await setup();
  await orders.syncOrder(order({ status: 'pronto' }));
  assert.equal(await orders.applyDelivery('FT-1', 'DISPATCHED'), 'a_caminho');
  await orders.syncOrder(order({ status: 'pronto' }));                       // navegador desatualizado
  assert.equal((await db.prepare('SELECT status FROM orders WHERE code=?').get('FT-1')).status, 'a_caminho');
  await outbox.tick(20);
  assert.ok(sent.some((m) => m.body.includes('Saiu para entrega')));
  assert.equal(await orders.applyDelivery('FT-1', 'ASSIGN_DRIVER'), null);   // evento sem etapa de pedido
});

test('"chegando" não repete o tempo da corrida inteira', async () => {
  const { orders, outbox, sent } = await setup();
  await orders.syncOrder(order({ status: 'pronto', delivery: { eta: [27, 37] } }));
  await orders.applyDelivery('FT-1', 'DISPATCHED'); await orders.applyDelivery('FT-1', 'ARRIVED_AT_DESTINATION');
  await outbox.tick(20);
  assert.match(sent.find((m) => m.body.includes('Saiu para entrega')).body, /37 min/);
  assert.match(sent.find((m) => m.body.includes('estamos chegando')).body, /poucos minutos/);
});

test('quem responde PARAR deixa de receber', async () => {
  const { orders, outbox, sent, db } = await setup();
  await orders.syncOrder(order()); await outbox.tick();
  await db.prepare("UPDATE customers SET opted_out_at='2026-12-01T00:00:00Z', optin_whatsapp=0").run();
  await orders.syncOrder(order({ status: 'confirmado' })); await outbox.tick();
  assert.equal(sent.length, 1);
  assert.equal((await outbox.list({ channel: 'whatsapp' }))[0].skip_reason, 'cliente pediu para parar');
});

test('agenda: salva e devolve regra semanal, exceções e capacidade', async () => {
  const { orders } = await setup();
  await orders.saveAgenda({ weekly: { 3: { open: false } }, days: { '2026-12-24': { open: false, note: 'Véspera de Natal' }, '2026-12-06': { open: true, capacity: 3, note: 'Domingo especial' } }, defaultCapacity: 6, hours: { open: '08:00', close: '17:00' } });
  const a = await orders.getAgenda();
  assert.equal(a.weekly[3].open, false); assert.equal(a.weekly[0].open, false); assert.equal(a.weekly[2].open, true);
  assert.equal(a.days['2026-12-24'].open, false); assert.equal(a.days['2026-12-06'].capacity, 3);
  assert.equal(a.defaultCapacity, 6); assert.equal(a.hours.close, '17:00');
  await orders.saveAgenda({ days: {} });                                     // apagar exceções
  assert.deepEqual((await orders.getAgenda()).days, {});
});

// ---- provedor real (Meta) contra um servidor falso ----
const http = require('node:http');
const crypto = require('node:crypto');
const { meta, fromEnv } = require('../whatsapp');

function fakeGraph(handler) {
  return new Promise((ok) => { const calls = []; const srv = http.createServer((req, res) => { let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => { calls.push({ url: req.url, auth: req.headers.authorization, body: JSON.parse(b || '{}') }); const [code, out] = handler(calls.length); res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(out)); }); }); srv.listen(0, '127.0.0.1', () => ok({ srv, calls, url: 'http://127.0.0.1:' + srv.address().port })); });
}
const cfg = (url, over = {}) => ({ token: 'T', phoneNumberId: '123', appSecret: 'segredo', sendMode: 'template', language: 'pt_BR', graphUrl: url, apiVersion: 'v21.0', ...over });

test('Meta: envia o modelo aprovado com as variáveis em ordem; token vai no cabeçalho', async () => {
  const g = await fakeGraph(() => [200, { messages: [{ id: 'wamid.ABC' }] }]);
  const out = await meta(cfg(g.url)).send({ to: '5569999990000', body: 'x', templateName: 'ft_pedido_recebido', templateParams: ['Maria', 'FT-1'] });
  g.srv.close();
  assert.equal(out.id, 'wamid.ABC');
  assert.equal(g.calls[0].url, '/v21.0/123/messages');
  assert.equal(g.calls[0].auth, 'Bearer T');
  assert.equal(g.calls[0].body.type, 'template');
  assert.equal(g.calls[0].body.template.name, 'ft_pedido_recebido');
  assert.deepEqual(g.calls[0].body.template.components[0].parameters.map((p) => p.text), ['Maria', 'FT-1']);
});

test('Meta: modo texto manda texto livre; 4xx é erro permanente, 429/5xx é temporário', async () => {
  const g = await fakeGraph((n) => (n === 1 ? [200, { messages: [{ id: 'w1' }] }] : n === 2 ? [400, { error: { message: 'Número inválido' } }] : n === 3 ? [429, { error: { message: 'limite' } }] : [500, {}]));
  const w = meta(cfg(g.url, { sendMode: 'text' }));
  await w.send({ to: '1', body: 'Oi', templateName: 'x', templateParams: [] });
  assert.equal(g.calls[0].body.type, 'text'); assert.equal(g.calls[0].body.text.body, 'Oi');
  await assert.rejects(() => w.send({ to: '1', body: 'a' }), (e) => e.permanent === true && /inválido/.test(e.message));
  await assert.rejects(() => w.send({ to: '1', body: 'a' }), (e) => e.permanent === false);
  await assert.rejects(() => w.send({ to: '1', body: 'a' }), (e) => e.permanent === false);
  g.srv.close();
});

test('Meta: assinatura do webhook (HMAC SHA-256) e leitura de status e respostas', () => {
  const w = meta(cfg('http://x'));
  const raw = JSON.stringify({ entry: [{ changes: [{ value: { statuses: [{ id: 'w1', status: 'read' }, { id: 'w2', status: 'failed', errors: [{ title: 'Fora da janela' }] }], messages: [{ id: 'm1', from: '5569999990000', text: { body: 'PARAR' } }] } }] }] });
  const good = 'sha256=' + crypto.createHmac('sha256', 'segredo').update(raw).digest('hex');
  assert.equal(w.verify(raw, good), true);
  assert.equal(w.verify(raw, 'sha256=00'), false);
  assert.equal(w.verify(raw, undefined), false);
  assert.equal(meta(cfg('http://x', { appSecret: '' })).verify(raw, good), false, 'sem segredo configurado, recusa');
  const p = w.parse(JSON.parse(raw));
  assert.deepEqual(p.statuses, [{ id: 'w1', state: 'read', detail: undefined }, { id: 'w2', state: 'failed', detail: 'Fora da janela' }]);
  assert.deepEqual(p.inbound, [{ id: 'm1', from: '5569999990000', body: 'PARAR' }]);
});

test('provedor: sem token usa o simulado; com token e número usa a Meta', () => {
  assert.equal(fromEnv({}).name, 'mock');
  assert.equal(fromEnv({ WHATSAPP_TOKEN: 't', WHATSAPP_PHONE_NUMBER_ID: '1' }).name, 'meta');
});
