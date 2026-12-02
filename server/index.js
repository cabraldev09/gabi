// Servidor do projeto: site (estáticos) + API (banco Postgres/Supabase, login do admin, pedidos, entrega iFood, WhatsApp,
// e-mail, agente de IA). Local: `node server/index.js` -> http://127.0.0.1:8080. Na Vercel, api/[...all].js importa
// `requestHandler` e chama para cada requisição (função sem servidor: sem porta própria, sem timer de fundo).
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
const PUBLIC_URL = H.publicUrl(process.env, PORT);
const CONNECTION_STRING = process.env.DATABASE_URL;

// Tudo que depende do banco é montado uma vez (init) e reaproveitado entre chamadas (também em serverless "morno").
let initPromise = null;
function init() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try { return await initOnce(); } catch (e) { initPromise = null; throw e; }   // falhou: não fica preso em erro para sempre nesta instância
  })();
  return initPromise;
}
async function initOnce() {
  {
    if (!CONNECTION_STRING) throw new Error('Defina DATABASE_URL (connection string do Postgres/Supabase).');
    const db = await require('./db').open(CONNECTION_STRING);
    const limiter = H.rateLimiter(db);
    const auth = require('./auth').create(db, limiter);
    const boot = await auth.ensureAdmin();

    // segredo do servidor (assina cotações e links de descadastro); gerado uma vez e guardado no banco
    let secretRow = await db.prepare("SELECT value FROM app_state WHERE key='_secret'").get();
    let secret;
    if (secretRow) secret = JSON.parse(secretRow.value);
    else { secret = crypto.randomBytes(32).toString('hex'); await db.prepare("INSERT INTO app_state(key, value, updated_at) VALUES ('_secret', ?, ?)").run(JSON.stringify(secret), new Date().toISOString()); }

    const whatsapp = require('./whatsapp').fromEnv();
    // e-mail: chave do Resend na Vercel (RESEND_API_KEY) ou colada no painel (guardada cifrada); sem chave, modo de teste
    const mailcfg = require('./mailcfg').create({ db });
    const emailer = require('./email').dynamic({ apiKey: mailcfg.apiKey, from: mailcfg.from, url: () => process.env.RESEND_URL });
    const outbox = require('./outbox').create(db, { whatsapp, email: emailer }, { secret, publicUrl: PUBLIC_URL });
    const orders = require('./orders').create(db, outbox);
    const quote = require('./quote').create(secret);
    const catalog = require('./catalog');
    // o pagamento só é simulado se alguém pedir explicitamente (npm run dev); sem isso o padrão é o real, nunca aprova pedido sozinho
    const simulatedPayments = process.env.PAYMENTS_MODE === 'simulated';
    const rewards = require('./rewards').create({ db, orders, outbox, publicUrl: () => PUBLIC_URL });
    orders.setOnPaid(rewards.onPaid);
    const ready = require('./ready').create({ db, orders, catalog });
    const errors = require('./errors').create({ db });
    const report = require('./report').create({ db });
    const customers = require('./customers').create({ db });
    const campaigns = require('./campaigns').create({ db, customers, outbox, emailer, publicUrl: () => PUBLIC_URL });
    const nfseCerts = require('./nfse-cert').create({ db });
    const nfse = require('./nfse').create({ db, orders, certs: nfseCerts, emailer });
    // pagamento real (Efí): credenciais e certificado cifrados no banco, configurados pelo painel
    const efiCerts = require('./nfse-cert').create({ db, row: '_efi_cert', what: 'o certificado .p12 da Efí em Configurações → Integrações' });
    const efi = require('./efi').create({ db, orders, certs: efiCerts, publicUrl: () => PUBLIC_URL });
    const payLimits = async () => (await orders.getState('payments', {})) || {};
    const checkout = require('./checkout').create({ db, orders, quote, simulated: simulatedPayments, rewards, ready, efi, payLimits });

    // ---------- iFood ----------
    const cfg = { baseUrl: process.env.IFOOD_BASE_URL || 'https://merchant-api.ifood.com.br', clientId: process.env.IFOOD_CLIENT_ID, clientSecret: process.env.IFOOD_CLIENT_SECRET, merchantId: process.env.IFOOD_MERCHANT_ID, webhookSecret: process.env.IFOOD_WEBHOOK_SECRET };
    const ATELIE = { lat: Number(process.env.ATELIE_LAT || -8.7937), lng: Number(process.env.ATELIE_LNG || -63.8828) };
    const geoCache = new Map();
    async function geocode(args) {
      const key = `${args.cep}|${args.address}`.toLowerCase();
      if (!geoCache.has(key)) {
        if (!(await limiter.hit('geo:global', 60, 60e3))) return null;   // teto global: ninguém usa o servidor para martelar o serviço de mapas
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
    const leads = require('./leads').create({ db, orders, catalog });
    const carts = require('./carts').create({ db, orders, catalog });
    const seo = require('./seo').create({ orders, catalog, publicUrl: () => PUBLIC_URL });

    const getDelivery = async (code) => {
      const d = await db.prepare('SELECT * FROM deliveries WHERE order_code = ?').get(code); if (!d) return null;
      const events = (await db.prepare('SELECT code, at FROM delivery_events WHERE order_code = ? ORDER BY id DESC').all(code)).map((e) => ({ code: e.code, at: e.at }));
      return { orderCode: code, ifoodOrderId: d.ifood_order_id, status: d.status, requestedAt: d.requested_at, quote: d.quote && JSON.parse(d.quote), driver: d.driver && JSON.parse(d.driver), pickupCode: d.pickup_code, safeCode: d.safe_code, costCents: d.cost_cents, costFinal: !!d.cost_final, events };
    };
    const view = (d) => (ifood.progress ? ifood.progress(d) : d);
    const saveEvent = (code, ev) => db.prepare('INSERT INTO delivery_events(order_code, code, at) VALUES (?,?,?)').run(code, ev, new Date().toISOString().replace(/\.\d+Z$/, 'Z'));
    async function persistProgress(code, p) {
      await db.tx(async () => {
        await db.prepare('UPDATE deliveries SET status=?, driver=?, pickup_code=COALESCE(?, pickup_code) WHERE order_code=?').run(p.status, p.driver ? JSON.stringify(p.driver) : null, p.pickupCode || null, code);
        const have = new Set((await db.prepare('SELECT code FROM delivery_events WHERE order_code=?').all(code)).map((e) => e.code));
        for (const e of [...(p.events || [])].reverse()) if (!have.has(e.code)) await saveEvent(code, e.code);
      });
    }
    async function reconcileDeliveries() {   // no modo simulado o relógio faz o papel do webhook do iFood
      if (!ifood.progress) return;
      for (const r of await db.prepare("SELECT order_code FROM deliveries WHERE status NOT IN ('CONCLUDED','CANCELLED')").all()) {
        const cur = await getDelivery(r.order_code), p = ifood.progress(cur);
        if (p.status !== cur.status) { await persistProgress(r.order_code, p); await orders.applyDelivery(r.order_code, p.status); }
      }
    }

    // fotos enviadas: em uso se algum dado salvo (produtos, promoções, loja...) aponta para elas
    const uploadInUse = async (id) => !!(await db.prepare("SELECT 1 x FROM app_state WHERE value LIKE ? LIMIT 1").get('%/media/' + id + '%'));
    async function purgeOrphanUploads(hours = 24) {   // foto escolhida e nunca publicada (ou trocada) some sozinha depois de 1 dia
      const cut = new Date(Date.now() - hours * 3600e3).toISOString().replace(/\.\d+Z$/, 'Z');
      const rows = await db.prepare('SELECT id FROM uploads WHERE created_at < ?').all(cut); let n = 0;
      for (const r of rows) if (!(await uploadInUse(r.id))) { await db.prepare('DELETE FROM uploads WHERE id = ?').run(r.id); n++; }
      return n;
    }

    // ---------- estado público e do admin ----------
    async function publicState() {
      const today = catalog.todayISO();
      const stockAuto = await orders.getState('stockAuto', true);
      const recipes = await orders.getState('recipes', {}), ingredients = await orders.getState('ingredients', []);
      const products = (await orders.getState('products', [])).filter((p) => p.active !== false).map((p) => {
        const cap = catalog.capacity(p.id, { recipes, ingredients });
        const stockOn = stockAuto !== false && cap.linked;
        return { ...p, soldOut: p.soldOut || (stockOn && cap.max === 0), lowStock: stockOn && cap.max > 0 && cap.max <= 3 ? cap.max : undefined };
      });
      const promos = (await orders.getState('promos', [])).filter((x) => x.active);
      const agenda = await orders.getAgenda(); const taken = await orders.takenByDate(today);
      return { now: Date.now(), today, products, categories: await orders.getState('categories', null), subcats: await orders.getState('subcats', null), promos, shop: await orders.getState('shop', {}), agenda: { ...agenda, taken }, giftbox: catalog.shared.FDT_GIFTBOX, paymentsSimulated: simulatedPayments, chat: await agent.webChatOn(), payments: await (async () => { const st = await efi.state(); const lim = await payLimits(); return { mode: simulatedPayments ? 'simulado' : st.pix ? 'efi' : 'manual', card: simulatedPayments || st.card, cardEnv: st.c && st.c.env === 'producao' ? 'production' : 'sandbox', payee: st.card ? st.c.payeeCode : null, maxInstallments: Number(lim.maxInstallments) || 3, minInstallment: Number(lim.minInstallment) || 50 }; })(), corporate: require('./corporate').normalize(await orders.getState('corporate', null)), rewards: await rewards.config(), ready: await ready.publicList(products), ratings: await orders.productRatings() };
    }
    async function adminState() {
      const state = {};
      for (const k of orders.STATE_KEYS) { if (k === 'agenda') continue; const v = await orders.getState(k, undefined); if (v !== undefined) state[k] = v; }
      state.agenda = await orders.getAgenda();
      state.orders = (await db.prepare('SELECT data FROM orders ORDER BY created_at DESC, code DESC').all()).map((r) => JSON.parse(r.data));
      const rev = await orders.revOf();
      const g = (await db.prepare("SELECT string_agg(code || status || updated_at || total_cents, '') g FROM orders").get()).g || '';
      rev.orders = crypto.createHash('sha1').update(g).digest('hex');
      return { state, rev, empty: !(await orders.getState('products', null)) };
    }

    // ---------- rotas ----------
    const mustAdmin = async (req) => {
      const u = await auth.userFromToken(H.parseCookies(req)[auth.COOKIE]);
      if (!u) throw httpError(401, 'Entre para continuar.', { code: 'LOGIN' });
      if (req.method !== 'GET' && req.headers['x-fdt'] !== '1') throw httpError(403, 'Requisição recusada.');
      if (u.mustChange) throw httpError(403, 'Troque a senha padrão para continuar.', { code: 'MUST_CHANGE' });
      return u;
    };
    // perfil "cozinha": vê pedidos, produção, agenda, estoque e motoboy; não mexe em dinheiro, cupons, chaves, IA nem usuários
    const KITCHEN = [['GET', /^\/api\/admin\/(state|pulse|health)$/], ['PUT', /^\/api\/admin\/orders\/FT-\d+$/], ['PUT', /^\/api\/admin\/state\/(ingredients|stockLog)$/], [null, /^\/api\/admin\/ready(\/PE-[0-9a-f]{8})?$/],
      [null, /^\/api\/admin\/2fa\//], [null, /^\/api\/delivery\//], ['GET', /^\/api\/agenda$/]];
    const kitchenOk = (M, p) => KITCHEN.some(([m, re]) => (!m || m === M) && re.test(p));
    const ip = (req) => H.clientIp(req);
    const enc = (s) => encodeURIComponent(s);

    async function api(req, res, url) {
      const p = url.pathname, M = req.method;
      if (M !== 'GET' && M !== 'HEAD' && !H.sameOrigin(req)) throw httpError(403, 'Origem não permitida.');
      if (!(await limiter.hit('api:' + ip(req), 600, 60e3))) throw httpError(429, 'Muitas requisições. Espere um pouco.');

      if (M === 'GET' && p === '/api/health') return send(res, 200, { ok: true });

      // tarefas de fundo: sem timer em serverless, então aproveitamos chamadas frequentes (estado público) para adiantar o essencial
      if (M === 'GET' && (p === '/api/public/state' || p === '/api/health')) { outbox.tick().catch(() => {}); reconcileDeliveries().catch(() => {}); limiter.hit('maint:purge', 1, 12 * 3600e3).then((go) => go && Promise.all([agent.purgeOld(), leads.purgeOld(), rewards.releaseStale(), purgeOrphanUploads(), errors.purgeOld(), carts.purgeOld()])).catch((e) => console.error('limpeza:', e.message)); limiter.hit('maint:pix', 1, 120e3).then((go) => go && efi.sweep()).catch((e) => console.error('pix:', e.message)); limiter.hit('maint:niver', 1, 3 * 3600e3).then((go) => go && rewards.birthdaySweep()).catch((e) => console.error('aniversários:', e.message)); limiter.hit('maint:ready', 1, 5 * 60e3).then((go) => go && ready.releaseStale()).catch((e) => console.error('pronta entrega:', e.message)); }

      // ----- webhooks (assinatura própria) -----
      // pagamentos Efí: situação do pedido, novo Pix, webhook do Pix e notificação do cartão
      if (/^\/api\/orders\/FT-\d+\/(payment|pix)$/.test(p) || p.startsWith('/api/efi/')) { const done = await efi.publicRoute(req, res, url, { send, readBody, readRaw, parseJson, limiter, ip }); if (done !== null) return; }
      if (M === 'POST' && p === '/api/ifood/webhook') {
        const raw = await readRaw(req, 1e6);
        if (!ifood.verifySignature(raw, req.headers['x-ifood-signature'])) throw httpError(401, 'Assinatura inválida.');
        const ev = ifood.parseEvent(parseJson(raw.toString('utf8'))); const d = ev && (await getDelivery(ev.orderId));
        if (d) {
          await db.prepare('UPDATE deliveries SET status=?, driver=COALESCE(?, driver), pickup_code=COALESCE(?, pickup_code) WHERE order_code=?').run(ev.status, ev.driver ? JSON.stringify(ev.driver) : null, ev.pickupCode, ev.orderId);
          await saveEvent(ev.orderId, ev.status);
          if (ev.cost != null) await db.prepare('UPDATE deliveries SET cost_cents=?, cost_final=1 WHERE order_code=?').run(Math.round(ev.cost * 100), ev.orderId);
          if (ev.status === 'ARRIVED_AT_ORIGIN' && ifood.safeCode) { const sc = await ifood.safeCode(d.ifoodOrderId).catch(() => null); if (sc) await db.prepare('UPDATE deliveries SET safe_code=? WHERE order_code=?').run(sc, ev.orderId); }
          await orders.applyDelivery(ev.orderId, ev.status);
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
          for (const s of statuses) await outbox.onProviderStatus(s.id, s.state, s.detail);
          for (const m of inbound) {
            const from = orders.normPhone(m.from).digits;   // mesmo formato do cadastro (com o 9)
            await db.prepare('INSERT INTO message_inbound(from_phone, body, provider_message_id, at) VALUES (?,?,?,?) ON CONFLICT (provider_message_id) DO NOTHING').run(from, String(m.body || '').slice(0, 2000), m.id, new Date().toISOString().replace(/\.\d+Z$/, 'Z'));
            const t = String(m.body || '').trim().toUpperCase();
            if (['PARAR', 'SAIR', 'STOP'].includes(t)) { await orders.optOut(from); await agent.reply(from, 'Pronto, você não vai mais receber mensagens automáticas da Flor de Tangerina. Se mudar de ideia, é só responder SIM.', { system: true }); }
            else if (['SIM', 'QUERO', 'VOLTAR'].includes(t) && (await orders.reoptIn(from))) await agent.reply(from, 'Combinado! Você volta a receber o andamento dos seus pedidos por aqui.', { system: true });   // só quem tem o celular consegue responder
            else agent.handleInbound({ from, text: m.body, id: m.id }).catch((e) => console.error('agente:', e.message));
          }
          return send(res, 200, { ok: true });
        }
      }

      // ----- login do admin -----
      if (M === 'POST' && p === '/api/auth/login') {
        const b = parseJson(await readBody(req, 5e3));
        let r;
        try { r = await auth.login(b.username, b.password, ip(req), b.code); }
        catch (e) { if (e.status === 401) { const f = await limiter.count('login:ip:' + ip(req)); const base = process.env.LOGIN_DELAY_MS === undefined ? 500 : Number(process.env.LOGIN_DELAY_MS); if (f > 3 && base > 0) await new Promise((ok) => setTimeout(ok, Math.min(4000, (f - 3) * base))); } throw e; }   // cada erro seguido demora mais: força bruta fica inviável sem travar a dona da loja
        H.setCookie(res, req, auth.COOKIE, r.token, { maxAge: r.maxAge });
        return send(res, 200, { user: r.user, mustChange: r.mustChange });
      }
      if (M === 'POST' && p === '/api/auth/logout') { await auth.logout(H.parseCookies(req)[auth.COOKIE]); H.setCookie(res, req, auth.COOKIE, '', { clear: true }); return send(res, 200, { ok: true }); }
      if (M === 'GET' && p === '/api/auth/me') { const u = await auth.userFromToken(H.parseCookies(req)[auth.COOKIE]); return send(res, 200, { user: u ? { username: u.username, role: u.role, totp: u.totp } : null, mustChange: !!(u && u.mustChange) }); }
      if (M === 'POST' && p === '/api/auth/password') {
        const t = H.parseCookies(req)[auth.COOKIE], u = await auth.userFromToken(t);
        if (!u) throw httpError(401, 'Entre para continuar.'); if (req.headers['x-fdt'] !== '1') throw httpError(403, 'Requisição recusada.');
        const b = parseJson(await readBody(req, 5e3)); await auth.changePassword(u.id, b.current, b.next, t);
        return send(res, 200, { ok: true });
      }

      // ----- público: vitrine, cotação, cupom, pedido, acompanhamento -----
      if (M === 'GET' && p === '/api/public/state') return send(res, 200, await publicState());
      if (M === 'GET' && p === '/api/public/reviews') { const pid = url.searchParams.get('product'); return send(res, 200, { items: pid ? await orders.productReviews(String(pid).slice(0, 80)) : await orders.publicReviews() }); }
      // benefícios da cliente (fidelidade, cupons, código de amiga, vales comprados): quem prova é o token de um pedido dela
      if (M === 'GET' && p === '/api/public/rewards') {
        if (!(await limiter.hit('rewards:' + ip(req), 120, 10 * 60e3))) throw httpError(429, 'Muitas consultas.');
        const r = await orders.orderByToken(String(url.searchParams.get('code') || ''), url.searchParams.get('t'));
        if (!r) throw httpError(404, 'Pedido não encontrado.');
        const ph = orders.normPhone((JSON.parse(r.data).customer || {}).whatsapp); if (!ph.valid) throw httpError(404, 'Pedido sem WhatsApp.');
        const mk = await db.prepare('SELECT marketing_optin FROM customers WHERE phone = ?').get(ph.digits);
        return send(res, 200, { ...(await rewards.forPhone(ph.digits)), marketing: !!(mk && Number(mk.marketing_optin)) });
      }
      // novidades e promoções: a cliente liga ou desliga (identificada pelo token de um pedido dela)
      if (M === 'POST' && p === '/api/public/marketing') {
        if (!(await limiter.hit('mkt:' + ip(req), 30, 10 * 60e3))) throw httpError(429, 'Muitas tentativas.');
        const b = parseJson(await readBody(req, 2e3)) || {};
        const r = await orders.orderByToken(String(b.code || ''), b.t);
        if (!r) throw httpError(404, 'Pedido não encontrado.');
        const ph = orders.normPhone((JSON.parse(r.data).customer || {}).whatsapp); if (!ph.valid) throw httpError(404, 'Pedido sem WhatsApp.');
        return send(res, 200, { marketing: await orders.setMarketing(ph.digits, b.on === true) });
      }
      // lista de espera e encomenda especial: entram como contato para a equipe responder pelo WhatsApp
      if (M === 'POST' && p === '/api/public/errors') {   // erro na tela de quem usa o site ou o painel (sem dado pessoal)
        if (!(await limiter.hit('err:' + ip(req), 20, 10 * 60e3))) return send(res, 200, { ok: true });
        const b = parseJson(await readBody(req, 4e3));
        await errors.record({ source: b.source === 'admin' ? 'admin' : 'site', message: b.message, place: b.place });
        return send(res, 200, { ok: true });
      }
      if (M === 'POST' && p === '/api/public/leads') {
        if (!(await limiter.hit('lead:' + ip(req), Number(process.env.LEAD_RATE_LIMIT) || 8, 3600e3))) throw httpError(429, 'Muitos envios deste aparelho. Fale com a gente pelo WhatsApp.');
        return send(res, 201, await leads.createPublic(parseJson(await readBody(req, 8e3))));
      }
      // chat do site com a atendente IA: sessão anônima em cookie HttpOnly; limites por IP e por sessão
      if (M === 'POST' && p === '/api/public/chat') {
        if (!(await limiter.hit('chat:' + ip(req), Number(process.env.CHAT_IP_LIMIT) || 60, 3600e3))) throw httpError(429, 'Muitas mensagens. Continue pelo WhatsApp ou tente mais tarde.');
        let sid = H.parseCookies(req).fdt_chat;
        if (!/^[a-f0-9]{32}$/.test(sid || '')) { sid = crypto.randomBytes(16).toString('hex'); H.setCookie(res, req, 'fdt_chat', sid, { maxAge: 7 * 86400e3 }); }
        const b = parseJson(await readBody(req, 8e3));
        return send(res, 200, await agent.webChat({ session: sid, text: b.text, own: b.own }));
      }
      if (M === 'POST' && p === '/api/delivery/quote') {
        if (!(await limiter.hit('quote:' + ip(req), 30, 10 * 60e3))) throw httpError(429, 'Muitas consultas de entrega. Tente em alguns minutos.');
        const b = parseJson(await readBody(req, 5e3)); const cep = String(b.cep || ''), address = catalog.clean(b.address, 200);
        const q = await ifood.quote({ cep, address });
        return send(res, 200, q.available ? { ...q, geo: undefined, quoteToken: quote.sign(q, { cep, address }) } : q);
      }
      if (M === 'POST' && p === '/api/coupons/apply') {
        if (!(await limiter.hit('coupon:' + ip(req), 30, 10 * 60e3))) throw httpError(429, 'Muitas tentativas de cupom.');
        const b = parseJson(await readBody(req, 20e3));
        const products = await orders.getState('products', []);
        const items = catalog.priceItems(b.items, { products, recipes: {}, ingredients: [], stockAuto: false, ready: await ready.available(products) });
        const subtotalCents = items.reduce((s, i) => s + i.priceCents * i.qty, 0);
        const qv = b.mode === 'Entrega' ? quote.verify(b.quoteToken, { cep: b.cep, address: b.address }) : null;
        const digitalOnly = items.length > 0 && items.every((i) => i.digital);
        const rw = await rewards.resolve(b.coupon, { preview: true, subtotalCents, feeCents: qv ? qv.finalCents : 0, digitalOnly });
        if (rw) return send(res, 200, rw.ok ? { ok: true, code: rw.code, type: rw.kind, reward: true, discount: catalog.reais(rw.discountCents), pendingFirst: !!rw.pendingFirst, pendingOwner: !!rw.pendingOwner, msg: rw.msg } : { ok: false, msg: rw.msg });
        const r = catalog.applyCoupon(b.coupon, { subtotalCents, feeCents: qv ? qv.finalCents : 0, returning: null, coupons: await orders.getState('coupons', []), today: catalog.todayISO() });   // CPF/telefone não entram aqui (senão virava consulta de "quem já comprou"); o pedido confere de verdade
        return send(res, 200, r.ok ? { ok: true, code: r.coupon.code, type: r.coupon.type, discount: catalog.reais(r.discountCents), pendingFirst: !!r.coupon.firstOnly, msg: r.msg } : { ok: false, msg: r.msg });
      }
      if (M === 'POST' && p === '/api/public/cart-draft') {   // só com autorização da cliente (caixa no checkout)
        if (!(await limiter.hit('cart:' + ip(req), 30, 10 * 60e3))) return send(res, 200, { ok: true, saved: false });
        return send(res, 200, await carts.savePublic(parseJson(await readBody(req, 20e3))));
      }
      if (M === 'POST' && p === '/api/orders') {
        if (!(await limiter.hit('order:' + ip(req), Number(process.env.ORDER_RATE_LIMIT) || 10, 3600e3))) throw httpError(429, 'Muitos pedidos deste dispositivo. Fale com a gente pelo WhatsApp.');
        const r = await checkout.createOrder(parseJson(await readBody(req, 60e3)));
        outbox.tick().catch(() => {}); carts.convert(r.order.customer.whatsapp, r.order.code).catch(() => {});
        return send(res, 201, { order: await orders.publicOrder({ code: r.order.code, status: r.order.status, data: JSON.stringify(r.order) }), token: r.trackToken, pix: r.pix || null, payMode: r.payMode || null });
      }
      let m = p.match(/^\/api\/orders\/(FT-\d+)$/);
      if (M === 'GET' && m) {
        if (!(await limiter.hit('track:' + ip(req), 120, 10 * 60e3))) throw httpError(429, 'Muitas consultas.');
        const r = await orders.orderByToken(m[1], url.searchParams.get('t')); if (!r) throw httpError(404, 'Pedido não encontrado.');
        return send(res, 200, { order: await orders.publicOrder(r) });
      }
      m = p.match(/^\/api\/orders\/(FT-\d+)\/(review|demo-pay)$/);
      if (M === 'POST' && m) {
        const b = parseJson(await readBody(req, 5e3)); const r = await orders.orderByToken(m[1], b.t); if (!r) throw httpError(404, 'Pedido não encontrado.');
        if (m[2] === 'review') { if (!(await limiter.hit('review:' + ip(req), 10, 3600e3))) throw httpError(429, 'Muitas tentativas.'); const rv = await orders.addReview(m[1], b.t, Number(b.stars), b.text, b.show === true); let coupon = null; try { coupon = await rewards.onReview(JSON.parse(r.data)); } catch (e) { console.error('cupom de avaliação:', e.message); } outbox.tick().catch(() => {}); return send(res, 200, { ...rv, coupon }); }
        if (!simulatedPayments) throw httpError(403, 'Pagamento simulado desligado.');
        const o = JSON.parse(r.data); if (r.status !== 'recebido') throw httpError(409, 'Pedido já confirmado.');
        await orders.syncOrder({ ...o, status: 'confirmado', payment: { ...o.payment, status: 'RECEIVED' } }, { source: 'site' }); outbox.tick().catch(() => {});
        return send(res, 200, { order: await orders.publicOrder(await orders.orderByToken(m[1], b.t)) });
      }
      if (M === 'GET' && p === '/api/unsubscribe') {
        const em = outbox.unsubscribeEmail(url.searchParams.get('e'), url.searchParams.get('s')); const ok = !!em;
        if (ok) await orders.emailOptOut(em);
        return send(res, ok ? 200 : 400, `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:Arial;background:#FBF1E2;color:#7A4A2A;padding:32px;text-align:center"><h1 style="font-weight:400">${ok ? 'Pronto, você não receberá mais e-mails.' : 'Link inválido.'}</h1><p>Flor de Tangerina</p></body>`, 'text/html; charset=utf-8');
      }

      // ----- tudo abaixo exige o admin logado -----
      if (p.startsWith('/api/admin/') || p === '/api/outbox' || p.startsWith('/api/outbox/') || p.startsWith('/api/delivery/') || p === '/api/agenda') {
        if (p === '/api/agenda' && M === 'GET') return send(res, 200, (await publicState()).agenda);   // agenda é pública (sem dado de cliente)
        const u = await mustAdmin(req);
        if (u.role === 'cozinha' && !kitchenOk(M, p)) throw httpError(403, 'O acesso da cozinha não inclui esta área.', { code: 'ROLE' });
        if (M === 'GET' && p === '/api/admin/state') {
          const st = await adminState();
          if (u.role === 'cozinha') for (const k of ['coupons', 'promos', 'integrations', 'agent', 'rewards', 'corporate']) delete st.state[k];   // nada de chave, cupom ou configuração para a cozinha
          return send(res, 200, st);
        }
        // verificação em duas etapas da própria pessoa
        if (M === 'POST' && p === '/api/admin/2fa/setup') return send(res, 200, await auth.totpSetup(u.id));
        if (M === 'POST' && p === '/api/admin/2fa/enable') { const b = parseJson(await readBody(req, 2e3)); await auth.totpEnable(u.id, b.code); return send(res, 200, { ok: true }); }
        if (M === 'POST' && p === '/api/admin/2fa/disable') { const b = parseJson(await readBody(req, 2e3)); await auth.totpDisable(u.id, b.password, b.code); return send(res, 200, { ok: true }); }
        // usuários do painel (a cozinha já foi barrada acima)
        if (p === '/api/admin/users' && M === 'GET') return send(res, 200, { items: await auth.listUsers(), me: u.id });
        if (p === '/api/admin/users' && M === 'POST') { const b = parseJson(await readBody(req, 2e3)); await auth.createUser(b); return send(res, 201, { items: await auth.listUsers() }); }
        if ((m = p.match(/^\/api\/admin\/users\/(\d+)$/))) {
          if (M === 'PATCH') { const b = parseJson(await readBody(req, 2e3)); await auth.updateUser(Number(m[1]), u.id, { role: b.role, password: b.password }); return send(res, 200, { items: await auth.listUsers() }); }
          if (M === 'DELETE') { await auth.deleteUser(Number(m[1]), u.id); return send(res, 200, { items: await auth.listUsers() }); }
        }
        if (M === 'POST' && p === '/api/admin/seed') {   // primeira carga do admin (só com o banco vazio)
          if (await orders.getState('products', null)) throw httpError(409, 'O banco já tem dados.');
          const b = parseJson(await readBody(req, 4e6));
          for (const k of orders.STATE_KEYS) if (b.state && b.state[k] !== undefined) await orders.putState(k, b.state[k]);
          for (const o of (b.orders || []).slice(0, 200)) await orders.syncOrder(o, { baseline: true });
          return send(res, 200, await adminState());
        }
        m = p.match(/^\/api\/admin\/state\/(\w+)$/);
        if (M === 'PUT' && m) { const b = parseJson(await readBody(req, 4e6)); const rev = await orders.putState(m[1], b.value, b.rev); return send(res, 200, { rev }); }
        m = p.match(/^\/api\/admin\/orders\/(FT-\d+)$/);
        if (M === 'PUT' && m) { const b = parseJson(await readBody(req, 200e3)); if (!b.order || b.order.code !== m[1]) throw httpError(400, 'Pedido inconsistente.');
          if (u.role === 'cozinha') {   // a cozinha só muda a etapa: valores, itens e dados da cliente continuam os gravados
            const cur = await db.prepare('SELECT data FROM orders WHERE code = ?').get(m[1]); if (!cur) throw httpError(404, 'Pedido não encontrado.');
            b.order = { ...JSON.parse(cur.data), status: String(b.order.status || ''), stockDone: !!b.order.stockDone || !!JSON.parse(cur.data).stockDone };
          } const r = await orders.syncOrder(b.order, { source: 'admin' }); outbox.tick().catch(() => {}); return send(res, 200, { status: r.status }); }
        if (M === 'POST' && p === '/api/admin/uploads') {
          const b = parseJson(await readBody(req, 5e6)); const r = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(b.dataUrl || ''));
          if (!r) throw httpError(400, 'Envie uma imagem JPG, PNG ou WebP.');
          const buf = Buffer.from(r[2], 'base64'); if (buf.length > 3.5e6) throw httpError(413, 'Imagem grande demais (máx. 3 MB).');
          const ext = buf.slice(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? 'jpg' : buf.slice(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) ? 'png' : buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP' ? 'webp' : null;
          if (!ext) throw httpError(400, 'O arquivo não é uma imagem válida.');
          const id = crypto.randomBytes(12).toString('hex') + '.' + ext;
          await db.prepare('INSERT INTO uploads(id, mime, bytes, data, created_at) VALUES (?,?,?,?,?)').run(id, 'image/' + (ext === 'jpg' ? 'jpeg' : ext), buf.length, buf, new Date().toISOString().replace(/\.\d+Z$/, 'Z'));
          return send(res, 201, { url: '/media/' + id });
        }
        const um = /^\/api\/admin\/uploads\/([a-f0-9]{24}\.(?:jpg|png|webp))$/.exec(p);
        if (M === 'DELETE' && um) {   // apaga a foto do servidor, desde que nenhum produto (ou outra configuração) ainda use
          if (await uploadInUse(um[1])) throw httpError(409, 'Esta foto ainda está em um produto salvo. Tire do produto e salve antes.');
          await db.prepare('DELETE FROM uploads WHERE id = ?').run(um[1]); return send(res, 200, { ok: true });
        }
        if (M === 'GET' && p === '/api/admin/pulse') {   // leve, para o aviso de pedido novo com o painel em segundo plano
          const last = await db.prepare('SELECT code, created_at FROM orders ORDER BY created_at DESC, code DESC LIMIT 1').get();
          const fresh = (await db.prepare("SELECT COUNT(*) n FROM leads WHERE status='novo'").get()).n;
          return send(res, 200, { lastOrder: last ? last.code : null, leadsNew: Number(fresh) });
        }
        if (M === 'GET' && p === '/api/admin/health') return send(res, 200, { ok: true, user: u.username, ifood: ifood.mode, whatsapp: whatsapp.name, email: await emailer.refresh(), efi: await (async () => { const st = await efi.state(); return { pix: st.pix, card: st.card, env: (st.c && st.c.env) || null }; })(), ai: agent.mode, paymentsSimulated: simulatedPayments, db: 'postgres (supabase)', devPassword: false, backups: [] });
        m = p.match(/^\/api\/admin\/reviews\/(FT-\d+)$/);
        if (m && M === 'GET') return send(res, 200, { review: await orders.reviewOf(m[1]) });
        if (m && M === 'PUT') { await orders.setApproved(m[1], parseJson(await readBody(req, 2e3)).approved === true); return send(res, 200, { ok: true }); }
        if (M === 'POST' && p === '/api/admin/backup') return send(res, 200, { file: 'o Supabase faz backup automático do banco; não é preciso um botão aqui' });
        // agente de IA
        if (p.startsWith('/api/admin/agent')) return agent.adminRoute(req, res, url, { readBody, parseJson, send, httpError, user: u });
        if (p === '/api/admin/carts' || p.startsWith('/api/admin/carts/')) return carts.adminRoute(req, res, url, { readBody, parseJson, send });
        if (p.startsWith('/api/admin/leads')) return leads.adminRoute(req, res, url, { readBody, parseJson, send });
        if (p === '/api/admin/report') return report.adminRoute(req, res, url, { send });
        // e-mail (Resend): chave cifrada, domínio, verificação e teste
        if (p === '/api/admin/efi' || p.startsWith('/api/admin/efi/')) return efi.adminRoute(req, res, url, { send, readBody, parseJson });
        if (p === '/api/admin/email' || p.startsWith('/api/admin/email/')) {
          if (M === 'GET' && p === '/api/admin/email') return send(res, 200, await mailcfg.status());
          if (M === 'PUT' && p === '/api/admin/email') { const r = await mailcfg.save((parseJson(await readBody(req, 2e3)) || {}).apiKey); await emailer.refresh(); return send(res, 200, { ...(await mailcfg.status()), restricted: r.restricted }); }
          if (M === 'DELETE' && p === '/api/admin/email') { await mailcfg.remove(); await emailer.refresh(); return send(res, 200, await mailcfg.status()); }
          if (M === 'POST' && p === '/api/admin/email/verify') return send(res, 200, { domain: await mailcfg.verify() });
          if (M === 'POST' && p === '/api/admin/email/test') {
            const to = String((parseJson(await readBody(req, 2e3)) || {}).to || '').trim().toLowerCase();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to)) throw httpError(400, 'Informe um e-mail válido.');
            const { brandEmail } = require('./messages');
            try {
              const r = await emailer.send({ to, subject: 'Teste da Flor de Tangerina', text: 'Se você recebeu este e-mail, o envio está funcionando.', html: brandEmail({ text: 'Oi! Este é um e-mail de teste do painel da Flor de Tangerina.\n\nSe você recebeu, os avisos de pedido, as notas fiscais e as campanhas vão chegar às clientes.', cta: { href: PUBLIC_URL + '/', label: 'Abrir o site' }, reason: 'E-mail de teste enviado pelo painel.' }) });
              return send(res, 200, { ok: true, mode: emailer.name === 'resend' ? 'real' : 'teste', id: r.id });
            } catch (e) { throw httpError(502, 'O Resend recusou o envio: ' + String(e.message).slice(0, 160)); }
          }
          throw httpError(404, 'Rota não encontrada.');
        }
        if (p === '/api/admin/campaigns' || p.startsWith('/api/admin/campaigns/')) return campaigns.adminRoute(req, res, url, { send, readBody, parseJson });
        if (p === '/api/admin/customers' || p.startsWith('/api/admin/customers/')) return customers.adminRoute(req, res, url, { send, readBody, parseJson });
        if (p.startsWith('/api/admin/rewards')) return rewards.adminRoute(req, res, url, { send, readBody, parseJson });
        if (p === '/api/admin/nfse' || p.startsWith('/api/admin/nfse/')) return nfse.adminRoute(req, res, url, { readBody, parseJson, send });
        if (p === '/api/admin/errors') {
          if (M === 'GET') return send(res, 200, { items: await errors.list() });
          if (M === 'DELETE') { await errors.clear(); return send(res, 200, { items: [] }); }
        }
        if (p === '/api/admin/ready' || p.startsWith('/api/admin/ready/')) return ready.adminRoute(req, res, url, { readBody, parseJson, send });
        // fila de envios
        if (M === 'GET' && p === '/api/outbox') return send(res, 200, { stats: await outbox.stats(), provider: whatsapp.name, email: emailer.name, items: await outbox.list({ state: url.searchParams.get('state') || undefined, channel: url.searchParams.get('channel') || undefined, limit: Number(url.searchParams.get('limit') || 100) }) });
        if (M === 'POST' && p === '/api/outbox/tick') return send(res, 200, { sent: await outbox.tick() });
        m = p.match(/^\/api\/outbox\/(\d+)\/retry$/);
        if (M === 'POST' && m) { const ok = await outbox.retry(Number(m[1])); if (ok) outbox.tick().catch(() => {}); return send(res, ok ? 200 : 409, { ok }); }
        // entrega iFood
        if (M === 'POST' && p === '/api/delivery/request') {
          const b = parseJson(await readBody(req, 50e3)); if (!/^FT-\d+$/.test(String(b.orderCode))) throw httpError(400, 'Pedido inválido.');
          const row = await db.prepare('SELECT data FROM orders WHERE code = ?').get(b.orderCode); if (!row) throw httpError(409, 'Pedido ainda não está no servidor.');
          const o = JSON.parse(row.data); if (o.mode !== 'Entrega') throw httpError(409, 'Este pedido é de retirada.');
          const ex = await getDelivery(b.orderCode); if (ex && ex.status !== 'CANCELLED') throw httpError(409, 'Já solicitado.', { delivery: view(ex) });
          const r = await ifood.request({ orderCode: o.code, quoteId: o.delivery && o.delivery.quoteId, customer: o.customer, address: o.addressBase || o.address, cep: o.cep, items: o.items, total: o.total });
          const q = (b.quote && Number(b.quote.final) > 0) ? b.quote : (o.delivery && o.delivery.quote) || null;
          await db.tx(async () => { await db.prepare('DELETE FROM deliveries WHERE order_code = ?').run(o.code); await db.prepare('INSERT INTO deliveries(order_code, provider, ifood_order_id, status, quote, requested_at, cost_cents) VALUES (?,?,?,?,?,?,?)').run(o.code, 'ifood', r.ifoodOrderId, 'REQUESTED', q ? JSON.stringify(q) : null, Date.now(), q ? Math.round(Number(q.final) * 100) : null); await saveEvent(o.code, 'REQUESTED'); });
          return send(res, 200, view(await getDelivery(o.code)));
        }
        m = p.match(/^\/api\/delivery\/(FT-\d+)(\/cancel)?$/);
        if (m) {
          const d = await getDelivery(m[1]); if (!d) throw httpError(404, 'Entrega não encontrada.');
          if (M === 'GET' && !m[2]) return send(res, 200, view(d));
          if (M === 'POST' && m[2]) {
            if (view(d).status !== 'REQUESTED') throw httpError(409, 'Só dá para cancelar antes de um motoboy aceitar.');
            await ifood.cancel(d.ifoodOrderId); await db.prepare("UPDATE deliveries SET status='CANCELLED' WHERE order_code=?").run(m[1]); await saveEvent(m[1], 'CANCELLED');
            return send(res, 200, view(await getDelivery(m[1])));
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
    async function serveStatic(req, res, url) {
      const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
      let mm;
      if ((mm = /^media\/([a-f0-9]{24}\.(?:jpg|png|webp))$/.exec(rel))) {                          // fotos enviadas pelo admin (gravadas no banco, não em disco)
        const row = await db.prepare('SELECT mime, data FROM uploads WHERE id = ?').get(mm[1]);
        if (!row || !row.data) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': row.mime, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' }); return res.end(row.data);
      }
      if ((mm = /^pedido\/(FT-\d+)$/.exec(rel))) { res.writeHead(302, { Location: `/ui_kits/site/index.html#/pedido/${mm[1]}?t=${enc(url.searchParams.get('t') || '')}${url.searchParams.get('avaliar') ? '&avaliar=1' : ''}` }); return res.end(); }
      if (rel === '' || /^(p|c)\/[^/]+$/.test(rel) || rel === 'empresas' || rel === 'sitemap.xml' || rel === 'robots.txt') { const done = await seo.handle(req, res, url, { send }); if (done !== null) return; }   // Google e prévia de link
      let file = path.normalize(path.join(ROOT, rel));
      if (!file.startsWith(ROOT + path.sep) || rel.split('/').some((s) => s.startsWith('.')) || !okPath(rel.replace(/\/$/, ''))) { res.writeHead(403); return res.end('proibido'); }
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      fs.readFile(file, (err, buf) => { if (err) { res.writeHead(404); return res.end('não encontrado'); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(buf); });
    }

    async function requestHandler(req, res) {
      H.securityHeaders(res, req);
      const url = new URL(req.url, 'http://x');
      try { return url.pathname.startsWith('/api/') ? await api(req, res, url) : await serveStatic(req, res, url); }
      catch (e) {
        const status = e.status && e.status >= 400 && e.status < 600 ? e.status : 500;
        if (status >= 500) { console.error('erro:', e.stack || e.message); errors.record({ source: 'server', message: String(e.message || e), place: req.method + ' ' + url.pathname.replace(/FT-\d+/g, 'FT-…') }).catch(() => {}); }
        send(res, status, { error: status >= 500 ? 'Erro interno. Tente de novo.' : e.message, code: status < 500 && e.code && typeof e.code === 'string' ? e.code : undefined, ...(status === 409 && e.current !== undefined ? { current: e.current, rev: e.rev } : {}) });
      }
    }

    return { requestHandler, db, outbox, orders, rewards, customers, efi, efiCerts, whatsapp, auth, checkout, quote, ready, errors, carts, nfse, nfseCerts, purgeOrphanUploads, agent, boot, simulatedPayments, liveIfood, emailer, reconcileDeliveries };
  }
}

if (require.main === module) {
  (async () => {
    const { requestHandler, auth, outbox, boot, simulatedPayments, liveIfood, whatsapp, emailer, agent, reconcileDeliveries } = await init();
    const server = http.createServer(requestHandler);
    const worker = setInterval(() => {
      reconcileDeliveries().catch((e) => console.error('rotina:', e.message));
      auth.sweep().catch((e) => console.error('rotina:', e.message));
      outbox.tick().catch((e) => console.error('fila:', e.message));
    }, 3000);
    worker.unref();
    server.listen(PORT, HOST, () => {
      console.log(`http://${HOST}:${PORT}  ·  banco: Postgres (Supabase)  ·  iFood: ${liveIfood ? 'REAL' : 'simulado'}  ·  WhatsApp: ${whatsapp.name === 'meta' ? 'REAL' : 'simulado'}  ·  e-mail: ${emailer.name === 'resend' ? 'REAL' : 'simulado'}  ·  IA: ${agent.mode}  ·  pagamentos: ${simulatedPayments ? 'SIMULADOS' : 'reais'}`);
      if (boot.dev) console.warn('⚠  Admin de desenvolvimento: usuário "flor", senha "tangerina". O sistema obriga a trocar no primeiro acesso. Em produção defina ADMIN_USER e ADMIN_PASSWORD.');
      if (simulatedPayments) console.warn('⚠  Pagamentos SIMULADOS: nenhum dinheiro é cobrado. Antes de vender de verdade, ligue o gateway (Efí) e defina PAYMENTS_MODE=real.');
    });
  })().catch((e) => { console.error('falha ao iniciar:', e.message); process.exit(1); });
}

module.exports = { init };
