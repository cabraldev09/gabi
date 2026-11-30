// Utilidades HTTP: respostas, cookies, limite de requisições, cabeçalhos de segurança, verificação de origem.
const crypto = require('crypto');

const PROD = process.env.NODE_ENV === 'production';

// Política de conteúdo: o site usa Babel no navegador (precisa de 'unsafe-eval') e scripts inline,
// mas só carrega código de 'self' e do unpkg (com SRI nas tags) e só fala com o próprio servidor.
const CSP = [
  "default-src 'self'", "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://unpkg.com", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", "font-src 'self'", "connect-src 'self'", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'", "object-src 'none'",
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
const clientIp = (req) => (process.env.TRUST_PROXY === '1' && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || (req.socket && req.socket.remoteAddress) || '?';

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
function rateLimiter() {
  const hits = new Map();
  const sweep = setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (v.reset < now) hits.delete(k); }, 60e3); sweep.unref();
  return {
    hit(key, max, windowMs) { const now = Date.now(); let v = hits.get(key); if (!v || v.reset < now) { v = { n: 0, reset: now + windowMs }; hits.set(key, v); } v.n++; return v.n <= max; },
    count(key) { const v = hits.get(key); return v && v.reset > Date.now() ? v.n : 0; },
    clear(key) { hits.delete(key); },
  };
}

// Pedidos que mudam dados precisam vir do próprio site: se o navegador mandou Origin, tem que ser este servidor.
function sameOrigin(req) {
  const o = req.headers.origin; if (!o) return true;
  try { return new URL(o).host === req.headers.host; } catch { return false; }
}

const send = (res, code, data, type) => { res.writeHead(code, { 'Content-Type': type || 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(typeof data === 'string' ? data : JSON.stringify(data)); };
const readBody = (req, max = 1e6) => new Promise((ok, fail) => {
  let b = ''; let n = 0;
  req.on('data', (c) => { n += c.length; if (n > max) { fail(Object.assign(new Error('Corpo da requisição grande demais'), { status: 413 })); req.destroy(); return; } b += c; });
  req.on('end', () => ok(b)); req.on('error', fail);
});
const parseJson = (raw) => { try { return raw ? JSON.parse(raw) : {}; } catch { throw Object.assign(new Error('JSON inválido'), { status: 400 }); } };
const httpError = (status, message, extra) => Object.assign(new Error(message), { status, ...extra });
const token = (n = 24) => crypto.randomBytes(n).toString('base64url');
const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

module.exports = { PROD, securityHeaders, isHttps, clientIp, parseCookies, setCookie, rateLimiter, sameOrigin, send, readBody, parseJson, httpError, token, sha256, safeEq };
