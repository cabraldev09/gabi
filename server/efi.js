// Pagamento real pela Efí Bank: Pix (QR Code com confirmação automática) e cartão (token gerado no navegador).
// - Credenciais (Client ID/Secret, chave Pix, identificador de conta) e o certificado .p12 ficam CIFRADOS no banco
//   (mesma chave NFSE_KEY da Vercel). Nada disso volta para o navegador.
// - Um pagamento só confirma o pedido depois de conferido NA EFÍ (nunca pelo corpo de uma notificação),
//   uma vez só, e se o valor bater.
// - Confirmação do Pix por 3 caminhos: a tela da cliente consultando, o webhook (com HMAC) e uma varredura.
const crypto = require('crypto');
const http = require('http');
const https = require('https');
const { httpError } = require('./http');
const { seal, open, keyOf } = require('./nfse-cert');

const ROW = '_efi_cfg';
const PIX_TTL = 1800;   // 30 min: o mesmo tempo que a agenda segura o dia do pedido não pago
const HOSTS = {
  producao: { pix: 'https://pix.api.efipay.com.br', card: 'https://cobrancas.api.efipay.com.br' },
  homologacao: { pix: 'https://pix-h.api.efipay.com.br', card: 'https://cobrancas-h.api.efipay.com.br' },
};
const ALNUM = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const txidNew = () => Array.from(crypto.randomBytes(32), (b) => ALNUM[b % ALNUM.length]).join('');
const now = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
const cents = (v) => Math.round(Number(v) * 100);
const digits = (v) => String(v || '').replace(/\D/g, '');
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);

// HTTPS com certificado (Pix) ou sem (cartão). Também aceita http:// para os testes com a Efí simulada.
function request({ method, url, body, headers = {}, cert, timeout = 25000, form }) {
  return new Promise((resolve, reject) => {
    const data = form ? Buffer.from(new URLSearchParams(form).toString()) : body ? Buffer.from(JSON.stringify(body)) : null;
    const u = new URL(url); const lib = u.protocol === 'http:' ? http : https;
    const opts = { method, timeout, headers: { Accept: 'application/json', ...headers, ...(data ? { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json', 'Content-Length': data.length } : {}) } };
    if (cert && lib === https) { opts.pfx = cert.pfx; opts.passphrase = cert.password; }
    const req = lib.request(u, opts, (res) => {
      const chunks = []; res.on('data', (c) => chunks.push(c));
      res.on('end', () => { const text = Buffer.concat(chunks).toString('utf8'); let json = null; try { json = JSON.parse(text); } catch (e) { /* sem JSON */ } resolve({ status: res.statusCode, json, text }); });
    });
    req.on('timeout', () => req.destroy(Object.assign(new Error('A Efí não respondeu a tempo.'), { code: 'TIMEOUT' })));
    req.on('error', (e) => reject(e.code === 'ERR_OSSL_EVP_UNSUPPORTED' ? Object.assign(new Error('O certificado .p12 usa uma criptografia antiga. Gere outro na conta Efí.'), { code: 'PFX' }) : e));
    if (data) req.write(data); req.end();
  });
}

function create({ db, orders, certs, env = process.env, publicUrl = () => '', transport = request }) {
  const q = (sql) => db.prepare(sql);
  const tokens = {};   // cache do token OAuth por API/ambiente
  let cfgCache = { at: 0, v: null };

  // ---------- configuração cifrada ----------
  async function loadCfg() {
    if (Date.now() - cfgCache.at < 30e3) return cfgCache.v;
    const r = await q('SELECT value FROM app_state WHERE key = ?').get(ROW);
    let v = null; if (r) { try { v = open(JSON.parse(r.value).box, keyOf(env)); } catch (e) { v = null; } }
    cfgCache = { at: Date.now(), v }; return v;
  }
  async function saveCfg(patch) {
    const cur = (await loadCfg()) || {};
    const next = { ...cur, ...patch, webhookHmac: cur.webhookHmac || crypto.randomBytes(18).toString('base64url'), savedAt: now() };
    const box = seal(next, keyOf(env));
    await q('INSERT INTO app_state(key, value, rev, updated_at) VALUES (?,?,1,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at').run(ROW, JSON.stringify({ box }), now());
    cfgCache = { at: 0, v: null }; for (const k of Object.keys(tokens)) delete tokens[k];
    return next;
  }
  const base = (c, api) => (api === 'pix' ? env.EFI_PIX_URL : env.EFI_CARD_URL) || HOSTS[c.env === 'producao' ? 'producao' : 'homologacao'][api];
  const hasCert = async () => !!(certs && (await certs.meta()));
  async function state() {
    const c = await loadCfg();
    const pix = !!(c && c.clientId && c.clientSecret && c.pixKey && (await hasCert()));
    const card = !!(c && c.clientId && c.clientSecret && c.payeeCode);
    return { c, pix, card };
  }

  // ---------- OAuth ----------
  async function token(c, api) {
    const key = api + ':' + (c.env || 'homologacao');
    if (tokens[key] && tokens[key].exp > Date.now() + 30e3) return tokens[key].v;
    const basic = 'Basic ' + Buffer.from(c.clientId + ':' + c.clientSecret).toString('base64');
    const r = api === 'pix'
      ? await transport({ method: 'POST', url: base(c, 'pix') + '/oauth/token', body: { grant_type: 'client_credentials' }, headers: { Authorization: basic }, cert: await certs.load() })
      : await transport({ method: 'POST', url: base(c, 'card') + '/v1/authorize', body: { grant_type: 'client_credentials' }, headers: { Authorization: basic } });
    const j = r.json || {};
    if (r.status >= 300 || !j.access_token) throw httpError(502, api === 'pix' ? 'A Efí recusou as credenciais do Pix (confira Client ID, Secret, certificado e o ambiente).' : 'A Efí recusou as credenciais do cartão (confira Client ID, Secret e se a API de cobranças está ativa no app).', { code: 'EFI_AUTH' });
    tokens[key] = { v: j.access_token, exp: Date.now() + (Number(j.expires_in) || 600) * 1000 };
    return j.access_token;
  }
  async function pixCall(c, method, path, body) {
    const t = await token(c, 'pix');
    return transport({ method, url: base(c, 'pix') + path, body, headers: { Authorization: 'Bearer ' + t }, cert: await certs.load() });
  }
  async function cardCall(c, method, path, body) {
    const t = await token(c, 'card');
    return transport({ method, url: base(c, 'card') + path, body, headers: { Authorization: 'Bearer ' + t } });
  }

  // ---------- pagamentos ----------
  const rowOf = (ref) => q('SELECT * FROM payments WHERE ref = ?').get(ref);
  const pub = (p) => p && ({ kind: p.kind, status: p.status, amount: Number(p.amount_cents) / 100, qr: p.qr || null, copia: p.copia || null, expiresAt: p.expires_at || null, paid: p.status === 'paid' });

  // confirma o pedido UMA vez, só se o valor recebido bater
  async function markPaid(p, receivedCents, detail) {
    if (receivedCents + 1 < Number(p.amount_cents)) { await q('UPDATE payments SET detail = ?, updated_at = ? WHERE id = ?').run('valor recebido menor: ' + receivedCents, now(), p.id); return false; }
    return db.tx(async () => {
      const r = await q("UPDATE payments SET status = 'paid', paid_at = ?, detail = ?, updated_at = ? WHERE id = ? AND status <> 'paid'").run(now(), detail ? JSON.stringify(detail).slice(0, 1000) : null, now(), p.id);
      if (r.changes !== 1) return false;
      const o = await q('SELECT data, status FROM orders WHERE code = ?').get(p.order_code);
      if (!o) return false;
      const order = JSON.parse(o.data);
      if (o.status === 'recebido') await orders.syncOrder({ ...order, status: 'confirmado', payment: { ...(order.payment || {}), gateway: 'efi', status: 'RECEIVED', paidAt: now() } }, { source: 'efi' });
      return true;
    });
  }

  async function createPix(order, amountCents) {
    const { c, pix } = await state(); if (!pix) throw httpError(409, 'Pix indisponível no momento.');
    const cpf = digits(order.customer && order.customer.cpf);
    if (cpf.length !== 11) throw httpError(400, 'Informe o CPF de quem paga para gerar o Pix.');
    const txid = txidNew();
    const body = { calendario: { expiracao: PIX_TTL }, devedor: { cpf, nome: clean(order.customer.name, 200) || 'Cliente' }, valor: { original: (amountCents / 100).toFixed(2) }, chave: c.pixKey, solicitacaoPagador: ('Pedido ' + order.code + ' · Flor de Tangerina').slice(0, 140) };
    const r = await pixCall(c, 'PUT', '/v2/cob/' + txid, body);
    if (r.status >= 300 || !r.json || !r.json.loc) throw httpError(502, 'Não conseguimos gerar o Pix agora. Tente de novo em instantes.', { code: 'EFI_PIX' });
    let qr = null, copia = r.json.pixCopiaECola || null;
    const qrr = await pixCall(c, 'GET', '/v2/loc/' + r.json.loc.id + '/qrcode');
    if (qrr.status < 300 && qrr.json) { qr = /^data:image\/(svg\+xml|png);base64,/.test(qrr.json.imagemQrcode || '') ? qrr.json.imagemQrcode : null; copia = qrr.json.qrcode || copia; }
    const expires = new Date(Date.now() + PIX_TTL * 1000).toISOString().replace(/\.\d+Z$/, 'Z');
    await q('INSERT INTO payments(order_code, gateway, kind, ref, status, amount_cents, qr, copia, expires_at, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)').run(order.code, 'efi', 'pix', txid, 'ATIVA', amountCents, qr, copia, expires, now(), now());
    return pub(await rowOf(txid));
  }

  async function checkPix(p) {
    if (!p || p.kind !== 'pix' || p.status === 'paid') return p;
    const { c } = await state(); if (!c) return p;
    const r = await pixCall(c, 'GET', '/v2/cob/' + p.ref);
    if (r.status >= 300 || !r.json) return p;
    const st = String(r.json.status || '');
    const got = (r.json.pix || []).reduce((s, x) => s + cents(x.valor), 0);
    if (st === 'CONCLUIDA' && got) await markPaid(p, got, { endToEndId: (r.json.pix[0] || {}).endToEndId });
    else if (st && st !== p.status) await q('UPDATE payments SET status = ?, updated_at = ? WHERE id = ? AND status <> ?').run(st, now(), p.id, 'paid');
    return rowOf(p.ref);
  }

  // cartão: cobra com o token do navegador. Recusado → erro (o pedido não é criado, a transação desfaz).
  async function payCard(order, amountCents, card) {
    const { c, card: ok } = await state(); if (!ok) throw httpError(409, 'Pagamento com cartão indisponível no momento. Use o Pix.');
    const token = clean(card && card.paymentToken, 200); if (!/^[\w-]{20,200}$/.test(token)) throw httpError(400, 'Não conseguimos validar o cartão. Confira os dados e tente de novo.');
    const b = (card && card.billing) || {};
    const billing = { street: clean(b.street, 200), number: clean(b.number, 20) || 'S/N', neighborhood: clean(b.neighborhood, 120), zipcode: digits(b.zipcode).slice(0, 8), city: clean(b.city, 120) || 'Porto Velho', state: clean(b.state, 2).toUpperCase() || 'RO', complement: clean(b.complement, 120) || undefined };
    if (!billing.street || !billing.neighborhood || billing.zipcode.length !== 8) throw httpError(400, 'Preencha o endereço de cobrança do cartão (CEP, rua, número e bairro).');
    const cu = order.customer || {}; const phone = digits(cu.whatsapp).replace(/^55/, '');
    const body = {
      items: [{ name: ('Pedido ' + order.code + ' Flor de Tangerina').slice(0, 255), value: amountCents, amount: 1 }],
      metadata: { custom_id: order.code, notification_url: publicUrl() + '/api/efi/card-notify?hmac=' + encodeURIComponent(c.webhookHmac) },
      payment: { credit_card: { installments: Math.max(1, Math.min(12, Number(card.installments) || 1)), payment_token: token, billing_address: billing, customer: { name: clean(cu.name, 255), cpf: digits(cu.cpf), email: clean(cu.email, 255) || undefined, phone_number: phone.length >= 10 ? phone : undefined } } },
    };
    const r = await cardCall(c, 'POST', '/v1/charge/one-step', body);
    const d = (r.json && r.json.data) || {};
    if (r.status >= 300 || !d.charge_id) throw httpError(402, (r.json && (r.json.error_description && (r.json.error_description.message || r.json.error_description))) ? 'O cartão foi recusado: ' + String(r.json.error_description.message || r.json.error_description).slice(0, 120) : 'O cartão foi recusado. Confira os dados ou use outro cartão ou o Pix.', { code: 'CARD' });
    const st = String(d.status || '');
    if (st === 'unpaid') throw httpError(402, 'O cartão foi recusado' + (d.refusal && d.refusal.reason ? ': ' + clean(d.refusal.reason, 120) : '.') + ' Tente outro cartão ou pague com Pix.', { code: 'CARD' });
    return { chargeId: String(d.charge_id), status: st, approved: st === 'approved' || st === 'paid' };
  }
  // grava o pagamento do cartão já ligado ao pedido (chamado na mesma transação da criação do pedido)
  async function recordCard(orderCode, amountCents, res) {
    await q('INSERT INTO payments(order_code, gateway, kind, ref, status, amount_cents, created_at, updated_at, paid_at) VALUES (?,?,?,?,?,?,?,?,?)').run(orderCode, 'efi', 'card', 'card:' + res.chargeId, res.approved ? 'paid' : res.status, amountCents, now(), now(), res.approved ? now() : null);
  }

  // ---------- rotas públicas ----------
  const hmacOk = async (given) => { const c = await loadCfg(); if (!c || !c.webhookHmac) return false; const a = Buffer.from(String(given || '')), b = Buffer.from(c.webhookHmac); return a.length === b.length && crypto.timingSafeEqual(a, b); };
  const lastCheck = new Map();

  async function publicRoute(req, res, url, { send, readBody, readRaw, parseJson, limiter, ip }) {
    const p = url.pathname, M = req.method; let m;
    // situação do pagamento do pedido (a tela de confirmação consulta a cada 5 s)
    if ((m = /^\/api\/orders\/(FT-\d+)\/payment$/.exec(p)) && M === 'GET') {
      if (!(await limiter.hit('paycheck:' + ip(req), 240, 10 * 60e3))) throw httpError(429, 'Muitas consultas.');
      const o = await orders.orderByToken(m[1], url.searchParams.get('t')); if (!o) throw httpError(404, 'Pedido não encontrado.');
      let pay = await q('SELECT * FROM payments WHERE order_code = ? ORDER BY id DESC LIMIT 1').get(m[1]);
      if (pay && pay.kind === 'pix' && pay.status !== 'paid' && Date.now() - (lastCheck.get(pay.ref) || 0) > 4000) { lastCheck.set(pay.ref, Date.now()); try { pay = await checkPix(pay); } catch (e) { /* tenta na próxima */ } }
      const cur = await q('SELECT status FROM orders WHERE code = ?').get(m[1]);
      return send(res, 200, { orderStatus: cur.status, paid: cur.status !== 'recebido', payment: pub(pay) });
    }
    // novo Pix quando o anterior venceu sem pagamento
    if ((m = /^\/api\/orders\/(FT-\d+)\/pix$/.exec(p)) && M === 'POST') {
      if (!(await limiter.hit('pixnew:' + ip(req), 10, 3600e3))) throw httpError(429, 'Muitas tentativas.');
      const b = parseJson(await readBody(req, 2e3)) || {};
      const o = await orders.orderByToken(m[1], b.t); if (!o) throw httpError(404, 'Pedido não encontrado.');
      if (o.status !== 'recebido') throw httpError(409, 'Este pedido já está pago.');
      const last = await q("SELECT * FROM payments WHERE order_code = ? AND kind = 'pix' ORDER BY id DESC LIMIT 1").get(m[1]);
      if (last && last.status === 'ATIVA' && last.expires_at > now()) return send(res, 200, { payment: pub(last) });
      const order = JSON.parse(o.data);
      const amount = order.deposit != null ? cents(order.deposit) : cents(order.total);
      return send(res, 200, { payment: await createPix(order, amount) });
    }
    // webhook do Pix (a Efí acrescenta /pix ao endereço registrado; usamos ?ignorar= para evitar, mas aceitamos os dois)
    if ((p === '/api/efi/webhook' || p === '/api/efi/webhook/pix') && M === 'POST') {
      if (!(await hmacOk(url.searchParams.get('hmac')))) throw httpError(401, 'Não autorizado.');
      const b = parseJson((await readRaw(req, 2e5)).toString('utf8')) || {};
      for (const it of (Array.isArray(b.pix) ? b.pix : []).slice(0, 50)) {
        const pay = it && it.txid ? await rowOf(String(it.txid)) : null;
        if (pay) { try { await checkPix(pay); } catch (e) { console.error('webhook pix:', e.message); } }   // confere na Efí; o corpo não basta
      }
      return send(res, 200, { ok: true });
    }
    // notificação do cartão: chega só um token; os detalhes vêm da própria Efí
    if (p === '/api/efi/card-notify' && M === 'POST') {
      if (!(await hmacOk(url.searchParams.get('hmac')))) throw httpError(401, 'Não autorizado.');
      const raw = (await readRaw(req, 2e4)).toString('utf8');
      const tok = new URLSearchParams(raw).get('notification') || ((parseJson(raw) || {}).notification);
      if (!/^[\w-]{8,200}$/.test(String(tok || ''))) throw httpError(400, 'Notificação inválida.');
      const { c } = await state(); if (!c) return send(res, 200, { ok: true });
      const r = await cardCall(c, 'GET', '/v1/notification/' + tok);
      for (const ev of ((r.json && r.json.data) || [])) {
        const id = ev && ev.identifiers && ev.identifiers.charge_id; const st = ev && ev.status && ev.status.current;
        const pay = id ? await rowOf('card:' + id) : null; if (!pay) continue;
        if (st === 'paid' || st === 'approved') await markPaid(pay, Number(pay.amount_cents), { charge: id, status: st });
        else if (st && pay.status !== 'paid') await q('UPDATE payments SET status = ?, updated_at = ? WHERE id = ?').run(st, now(), pay.id);
      }
      return send(res, 200, { ok: true });
    }
    return null;
  }

  // varredura: confere os Pix ATIVOS das últimas 2 h (caso o webhook não chegue)
  async function sweep() {
    const since = new Date(Date.now() - 2 * 3600e3).toISOString().replace(/\.\d+Z$/, 'Z');
    const list = await q("SELECT * FROM payments WHERE kind = 'pix' AND status = 'ATIVA' AND created_at > ? ORDER BY id DESC LIMIT 30").all(since);
    let n = 0; for (const p of list) { try { const r = await checkPix(p); if (r && r.status === 'paid') n++; } catch (e) { /* próxima */ } }
    return n;
  }

  // ---------- painel ----------
  async function status() {
    const { c, pix, card } = await state(); const meta = certs ? await certs.meta() : null;
    return {
      env: (c && c.env) || 'homologacao', pix, card, canStore: (() => { try { keyOf(env); return true; } catch (e) { return false; } })(),
      clientId: c && c.clientId ? c.clientId.slice(0, 6) + '…' + c.clientId.slice(-4) : null, hasSecret: !!(c && c.clientSecret),
      pixKey: (c && c.pixKey) || '', payeeCode: (c && c.payeeCode) || '', cert: meta ? { holder: meta.holder, validTo: meta.validTo } : null,
      webhook: (c && c.webhookAt) || null, savedAt: (c && c.savedAt) || null,
    };
  }
  async function adminRoute(req, res, url, { send, readBody, parseJson }) {
    const p = url.pathname, M = req.method;
    if (p === '/api/admin/efi' && M === 'GET') return send(res, 200, await status());
    if (p === '/api/admin/efi' && M === 'PUT') {
      const b = parseJson(await readBody(req, 4e3)) || {};
      const patch = { env: b.env === 'producao' ? 'producao' : 'homologacao' };
      if (b.clientId !== undefined) { const v = clean(b.clientId, 120); if (v && !/^Client_Id_[\w-]{10,100}$/.test(v)) throw httpError(400, 'O Client ID começa com "Client_Id_".'); if (v) patch.clientId = v; }
      if (b.clientSecret) { const v = clean(b.clientSecret, 120); if (!/^Client_Secret_[\w-]{10,100}$/.test(v)) throw httpError(400, 'O Client Secret começa com "Client_Secret_".'); patch.clientSecret = v; }
      if (b.pixKey !== undefined) patch.pixKey = clean(b.pixKey, 77);
      if (b.payeeCode !== undefined) { const v = clean(b.payeeCode, 64); if (v && !/^[a-f0-9]{16,64}$/i.test(v)) throw httpError(400, 'O identificador de conta tem só letras e números (copie em API → Introdução).'); patch.payeeCode = v; }
      await saveCfg(patch); return send(res, 200, await status());
    }
    if (p === '/api/admin/efi/cert' && M === 'POST') { const b = parseJson(await readBody(req, 120e3)) || {}; await certs.save({ pfxBase64: b.pfxBase64, password: b.password || '' }); tokens.pix = null; for (const k of Object.keys(tokens)) delete tokens[k]; return send(res, 200, await status()); }
    if (p === '/api/admin/efi/cert' && M === 'DELETE') { await certs.remove(); return send(res, 200, await status()); }
    if (p === '/api/admin/efi/test' && M === 'POST') {
      const { c, pix, card } = await state(); if (!c || !c.clientId) throw httpError(409, 'Salve o Client ID e o Client Secret primeiro.');
      const out = { pix: null, card: null };
      if (pix) { try { await token(c, 'pix'); out.pix = 'ok'; } catch (e) { out.pix = e.message; } } else out.pix = 'falta ' + (!c.pixKey ? 'a chave Pix' : 'o certificado .p12');
      if (card || c.clientSecret) { try { await token(c, 'card'); out.card = c.payeeCode ? 'ok' : 'ok, falta o identificador de conta'; } catch (e) { out.card = e.message; } }
      return send(res, 200, out);
    }
    if (p === '/api/admin/efi/webhook' && M === 'POST') {
      const { c, pix } = await state(); if (!pix) throw httpError(409, 'Configure o Pix (credenciais, chave e certificado) primeiro.');
      const hook = publicUrl() + '/api/efi/webhook?hmac=' + encodeURIComponent(c.webhookHmac) + '&ignorar=';
      const t = await token(c, 'pix');
      const r = await transport({ method: 'PUT', url: base(c, 'pix') + '/v2/webhook/' + encodeURIComponent(c.pixKey), body: { webhookUrl: hook }, headers: { Authorization: 'Bearer ' + t, 'x-skip-mtls-checking': 'true' }, cert: await certs.load() });
      if (r.status >= 300) throw httpError(502, 'A Efí não aceitou o webhook (' + ((r.json && (r.json.mensagem || r.json.message)) || r.status) + '). Sem problema: a confirmação do Pix continua funcionando pela consulta automática.');
      await saveCfg({ webhookAt: now() }); return send(res, 200, await status());
    }
    throw httpError(404, 'Rota não encontrada.');
  }

  return { state, createPix, checkPix, payCard, recordCard, markPaid, sweep, publicRoute, adminRoute, status, PIX_TTL };
}

module.exports = { create, request, txidNew };
