// Login do admin: senha com scrypt, sessão em cookie HttpOnly (só o hash fica no banco), limite de tentativas.
const crypto = require('crypto');
const { PROD, token, sha256, safeEq, httpError } = require('./http');

const SESSION_MS = 12 * 3600e3;
const COOKIE = 'fdt_admin';

function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return `scrypt$${salt.toString('base64')}$${crypto.scryptSync(pw, salt, 64).toString('base64')}`;
}
function verifyPassword(pw, stored) {
  const [alg, s, h] = String(stored).split('$');
  if (alg !== 'scrypt' || !s || !h) return false;
  const calc = crypto.scryptSync(pw, Buffer.from(s, 'base64'), 64);
  const want = Buffer.from(h, 'base64');
  return calc.length === want.length && crypto.timingSafeEqual(calc, want);
}
const DUMMY = hashPassword('x'); // gasta o mesmo tempo quando o usuário não existe (não revela quem existe)

function passwordProblem(pw, username) {
  if (typeof pw !== 'string' || pw.length < 10) return 'A senha precisa ter pelo menos 10 caracteres.';
  if (pw.length > 200) return 'Senha longa demais.';
  if (pw.toLowerCase() === String(username || '').toLowerCase() || /^(tangerina|flor|senha|password|123456)/i.test(pw)) return 'Escolha uma senha menos óbvia.';
  return null;
}

function create(db, limiter, env = process.env) {
  const q = (sql) => db.prepare(sql);
  const iso = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');

  // Cria o primeiro admin. Produção exige ADMIN_USER + ADMIN_PASSWORD; em desenvolvimento usa uma senha padrão e obriga a trocar.
  async function ensureAdmin() {
    if ((await q('SELECT COUNT(*) n FROM admin_users').get()).n > 0) return { created: false };
    if (env.ADMIN_USER && env.ADMIN_PASSWORD) {
      const bad = passwordProblem(env.ADMIN_PASSWORD, env.ADMIN_USER); if (bad) throw new Error('ADMIN_PASSWORD recusada: ' + bad);
      await q('INSERT INTO admin_users(username, password_hash, must_change, created_at) VALUES (?,?,0,?)').run(env.ADMIN_USER, hashPassword(env.ADMIN_PASSWORD), iso());
      return { created: true, dev: false };
    }
    if (PROD) throw new Error('Defina ADMIN_USER e ADMIN_PASSWORD (mín. 10 caracteres) antes de iniciar em produção.');
    await q('INSERT INTO admin_users(username, password_hash, must_change, created_at) VALUES (?,?,1,?)').run('flor', hashPassword('tangerina'), iso());
    return { created: true, dev: true };
  }

  async function login(username, password, ip) {
    username = String(username || '').slice(0, 80); password = String(password || '').slice(0, 200);
    // Limite só por IP (e atraso progressivo na rota): travar por usuário deixaria qualquer um bloquear a dona da loja digitando senha errada.
    const kIp = 'login:ip:' + ip;
    if ((await limiter.count(kIp)) >= 10) throw httpError(429, 'Muitas tentativas. Espere alguns minutos.');
    const u = await q('SELECT * FROM admin_users WHERE lower(username) = lower(?)').get(username);
    const ok = verifyPassword(password, u ? u.password_hash : DUMMY) && !!u;
    if (!ok) { await limiter.hit(kIp, 1e9, 10 * 60e3); throw httpError(401, 'Usuário ou senha incorretos.'); }
    await limiter.clear(kIp);
    const t = token(32);
    await q('INSERT INTO sessions(token_hash, user_id, expires_at, created_at) VALUES (?,?,?,?)').run(sha256(t), u.id, Date.now() + SESSION_MS, iso());
    return { token: t, user: { id: u.id, username: u.username }, mustChange: !!u.must_change, maxAge: SESSION_MS };
  }

  async function userFromToken(t) {
    if (!t) return null;
    const s = await q('SELECT s.user_id, s.expires_at, u.username, u.must_change FROM sessions s JOIN admin_users u ON u.id = s.user_id WHERE s.token_hash = ?').get(sha256(t));
    if (!s || Number(s.expires_at) < Date.now()) return null;
    return { id: s.user_id, username: s.username, mustChange: !!s.must_change };
  }
  const logout = async (t) => { if (t) await q('DELETE FROM sessions WHERE token_hash = ?').run(sha256(t)); };

  // Trocar a senha encerra todas as outras sessões desse usuário.
  async function changePassword(userId, current, next, keepToken) {
    const u = await q('SELECT * FROM admin_users WHERE id = ?').get(userId);
    if (!u || !verifyPassword(String(current || ''), u.password_hash)) throw httpError(403, 'Senha atual incorreta.');
    const bad = passwordProblem(next, u.username); if (bad) throw httpError(400, bad);
    if (verifyPassword(next, u.password_hash)) throw httpError(400, 'A nova senha precisa ser diferente da atual.');
    await q('UPDATE admin_users SET password_hash = ?, must_change = 0 WHERE id = ?').run(hashPassword(next), userId);
    await q('DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?').run(userId, keepToken ? sha256(keepToken) : '');
  }

  const sweep = () => q('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  return { ensureAdmin, login, userFromToken, logout, changePassword, sweep, COOKIE };
}

module.exports = { create, hashPassword, verifyPassword, passwordProblem, COOKIE };
