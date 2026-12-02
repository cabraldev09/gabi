// Utilidades HTTP: respostas, cookies, limite de requisições, cabeçalhos de segurança, verificação de origem.
const crypto = require('crypto');

const PROD = process.env.NODE_ENV === 'production';

// Política de conteúdo: o site usa Babel no navegador (precisa de 'unsafe-eval') e scripts inline,
// mas só carrega código de 'self' e do unpkg (com SRI nas tags) e só fala com o próprio servidor.
const CSP = [
  "default-src 'self'", "script-src 'self' 'unsafe-inline' https://unpkg.com https://cdn.jsdelivr.net https://device.clearsale.com.br"   /* sem 'unsafe-eval': as telas já vêm traduzidas (npm run build); jsdelivr/clearsale/efipay: biblioteca de cartão da Efí (versão fixa + SRI) */, "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://device.clearsale.com.br https://web.fpcs-monitor.com.br", "font-src 'self'", "connect-src 'self' https://cobrancas.api.efipay.com.br https://cobrancas-h.api.efipay.com.br https://tokenizer.sejaefi.com.br https://device.clearsale.com.br", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'", "object-src 'none'",
].join('; ');

function securityHeaders(res, req) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Content-Security-Policy', CSP);
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  if (isHttps(req)) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
}

const isHttps = (req) => !!(req.socket && req.socket.encrypted) || (process.env.TRUST_PROXY === '1' && req.headers['x-forwarded-proto'] === 'https');
// Atrás de proxy (TRUST_PROXY=1) vale o IP que o NOSSO proxy anexou (o último da lista, ou o n-ésimo de trás para frente com TRUST_PROXY_HOPS).
// Nunca o primeiro: esse o próprio cliente escreve, e burlaria todos os limites por IP.
const clientIp = (req) => {
  if (process.env.TRUST_PROXY === '1') {
    const hops = String(req.headers['x-forwarded-for'] || '').split(',').map((s) => s.trim()).filter(Boolean);
    const ip = hops[hops.length - Math.max(1, Number(process.env.TRUST_PROXY_HOPS) || 1)];
    if (ip) return ip;
  }
  return (req.socket && req.socket.remoteAddress) || '?';
};

function parseCookies(req) {
  const out = {};
  for (const p of String(req.headers.cookie || '').split(';')) { const i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); }
  return out;
}
function setCookie(res, req, name, value, { maxAge, clear } = {}) {
  const parts = [`${name}=${clear ? '' : encodeURIComponent(value)}`, 'Path=/', 'HttpOnly', 'SameSite=Strict'];
  if (clear) parts.push('Max-Age=0'); else if (maxAge) parts.push('Max-Age=' + Math.floor(maxAge / 1000));
  if (isHttps(req) || process.env.COOKIE_SECURE === '1') parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

// Limite por chave (ip, ip+usuário...): até `max` ocorrências a cada `windowMs`.
// Gravado no banco (tabela rate_hits), não em memória: em serverless (Vercel) cada chamada pode cair numa
// instância diferente, então um limitador só em memória não protegeria nada.
function rateLimiter(db) {
  const q = (sql) => db.prepare(sql);
  return {
    async hit(key, max, windowMs) {
      const now = Date.now(), reset = now + windowMs;
      if (Math.random() < 0.01) q('DELETE FROM rate_hits WHERE reset < ?').run(now).catch(() => {});   // limpeza ocasional, sem travar a resposta
      const r = await q(`INSERT INTO rate_hits(key, n, reset) VALUES (?, 1, ?)
        ON CONFLICT (key) DO UPDATE SET
          n = CASE WHEN rate_hits.reset < ? THEN 1 ELSE rate_hits.n + 1 END,
          reset = CASE WHEN rate_hits.reset < ? THEN ? ELSE rate_hits.reset END
        RETURNING n`).get(key, reset, now, now, reset);
      return r.n <= max;
    },
    async count(key) { const r = await q('SELECT n, reset FROM rate_hits WHERE key = ?').get(key); return r && Number(r.reset) > Date.now() ? r.n : 0; },
    async clear(key) { await q('DELETE FROM rate_hits WHERE key = ?').run(key); },
  };
}

// Pedidos que mudam dados precisam vir do próprio site: se o navegador mandou Origin, tem que ser este servidor.
function sameOrigin(req) {
  const o = req.headers.origin; if (!o) return true;
  try { return new URL(o).host === req.headers.host; } catch { return false; }
}

const send = (res, code, data, type) => { res.writeHead(code, { 'Content-Type': type || 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(typeof data === 'string' ? data : JSON.stringify(data)); };
// Lê o corpo como bytes (a assinatura dos webhooks é sobre os bytes exatos). Passou do limite: descarta o resto e responde 413.
const readRaw = (req, max = 1e6) => new Promise((ok, fail) => {
  const chunks = []; let n = 0, over = false;
  req.on('data', (c) => { n += c.length; if (n > max) { over = true; chunks.length = 0; if (n > max * 4 + 1e6) req.destroy(); return; } chunks.push(c); });
  req.on('end', () => (over ? fail(Object.assign(new Error('Corpo da requisição grande demais'), { status: 413 })) : ok(Buffer.concat(chunks))));
  req.on('error', fail);
});
const readBody = (req, max) => readRaw(req, max).then((b) => b.toString('utf8'));
const parseJson = (raw) => { try { return raw ? JSON.parse(raw) : {}; } catch { throw Object.assign(new Error('JSON inválido'), { status: 400 }); } };
const httpError = (status, message, extra) => Object.assign(new Error(message), { status, ...extra });
const token = (n = 24) => crypto.randomBytes(n).toString('base64url');
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };


// endereço público do site: PUBLIC_URL, se definido; na Vercel, o domínio de produção que ela informa; senão, o local
function publicUrl(env = process.env, port = env.PORT || 8080) {
  const v = env.PUBLIC_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + env.VERCEL_PROJECT_PRODUCTION_URL : env.VERCEL_URL ? 'https://' + env.VERCEL_URL : 'http://127.0.0.1:' + port);
  return String(v).replace(/\/$/, '');
}

module.exports = { publicUrl, PROD, securityHeaders, isHttps, clientIp, parseCookies, setCookie, rateLimiter, sameOrigin, send, readRaw, readBody, parseJson, httpError, token, sha256, safeEq };
