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
// ---- verificação em duas etapas (TOTP, RFC 6238: o mesmo do Google Authenticator / Authy) ----
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function b32encode(buf) { let bits = 0, v = 0, out = ''; for (const b of buf) { v = (v << 8) | b; bits += 8; while (bits >= 5) { out += B32[(v >>> (bits - 5)) & 31]; bits -= 5; } } if (bits > 0) out += B32[(v << (5 - bits)) & 31]; return out; }
function b32decode(s) { let bits = 0, v = 0; const out = []; for (const ch of String(s).toUpperCase().replace(/[^A-Z2-7]/g, '')) { v = (v << 5) | B32.indexOf(ch); bits += 5; if (bits >= 8) { out.push((v >>> (bits - 8)) & 255); bits -= 8; } } return Buffer.from(out); }
function totpAt(secret, step) {
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac('sha1', b32decode(secret)).update(msg).digest(); const o = h[h.length - 1] & 15;
  return String(((h.readUInt32BE(o) & 0x7fffffff) % 1e6)).padStart(6, '0');
}
// devolve o passo (janela de 30 s) que bateu, aceitando 30 s de diferença no relógio; 0 se não bateu
function totpMatch(secret, code, now = Date.now()) {
  const c = String(code || '').replace(/\s/g, ''); if (!/^\d{6}$/.test(c) || !secret) return 0;
  const step = Math.floor(now / 30000);
  for (const d of [0, -1, 1]) { const want = totpAt(secret, step + d); if (crypto.timingSafeEqual(Buffer.from(want), Buffer.from(c))) return step + d; }
  return 0;
}
const ROLES = ['dono', 'cozinha'];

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

  async function login(username, password, ip, code) {
    username = String(username || '').slice(0, 80); password = String(password || '').slice(0, 200);
    // Limite só por IP (e atraso progressivo na rota): travar por usuário deixaria qualquer um bloquear a dona da loja digitando senha errada.
    const kIp = 'login:ip:' + ip;
    if ((await limiter.count(kIp)) >= 10) throw httpError(429, 'Muitas tentativas. Espere alguns minutos.');
    const u = await q('SELECT * FROM admin_users WHERE lower(username) = lower(?)').get(username);
    const ok = verifyPassword(password, u ? u.password_hash : DUMMY) && !!u;
    if (!ok) { await limiter.hit(kIp, 1e9, 10 * 60e3); throw httpError(401, 'Usuário ou senha incorretos.'); }
    if (u.totp_enabled) {   // senha certa: falta o código do aplicativo (código errado conta como tentativa errada)
      if (!code) throw httpError(401, 'Digite o código de 6 dígitos do aplicativo autenticador.', { code: 'TOTP' });
      const st = totpMatch(u.totp_secret, code);
      if (!st || st <= Number(u.totp_last || 0)) { await limiter.hit(kIp, 1e9, 10 * 60e3); throw httpError(401, 'Código inválido ou já usado. Use o código atual do aplicativo.', { code: 'TOTP' }); }
      await q('UPDATE admin_users SET totp_last = ? WHERE id = ?').run(st, u.id);
    }
    await limiter.clear(kIp);
    const t = token(32);
    await q('INSERT INTO sessions(token_hash, user_id, expires_at, created_at) VALUES (?,?,?,?)').run(sha256(t), u.id, Date.now() + SESSION_MS, iso());
    return { token: t, user: { id: u.id, username: u.username, role: u.role || 'dono' }, mustChange: !!u.must_change, maxAge: SESSION_MS };
  }

  async function userFromToken(t) {
    if (!t) return null;
    const s = await q('SELECT s.user_id, s.expires_at, u.username, u.must_change, u.role, u.totp_enabled FROM sessions s JOIN admin_users u ON u.id = s.user_id WHERE s.token_hash = ?').get(sha256(t));
    if (!s || Number(s.expires_at) < Date.now()) return null;
    return { id: s.user_id, username: s.username, mustChange: !!s.must_change, role: s.role || 'dono', totp: !!s.totp_enabled };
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

  // ---- verificação em duas etapas da própria pessoa ----
  async function totpSetup(userId) {
    const u = await q('SELECT username FROM admin_users WHERE id = ?').get(userId);
    const secret = b32encode(crypto.randomBytes(20));
    await q('UPDATE admin_users SET totp_pending = ? WHERE id = ?').run(secret, userId);
    const label = encodeURIComponent('Flor de Tangerina:' + u.username);
    return { secret, otpauth: `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent('Flor de Tangerina')}&digits=6&period=30` };
  }
  async function totpEnable(userId, code) {
    const u = await q('SELECT totp_pending FROM admin_users WHERE id = ?').get(userId);
    const st = u && totpMatch(u.totp_pending, code); if (!st) throw httpError(400, 'Código não confere. Confira a hora do celular e digite o código atual.');
    await q('UPDATE admin_users SET totp_secret = totp_pending, totp_pending = NULL, totp_enabled = 1, totp_last = ? WHERE id = ?').run(st, userId);
  }
  async function totpDisable(userId, password, code) {
    const u = await q('SELECT * FROM admin_users WHERE id = ?').get(userId);
    if (!u || !verifyPassword(String(password || ''), u.password_hash)) throw httpError(403, 'Senha incorreta.');
    if (u.totp_enabled && !totpMatch(u.totp_secret, code)) throw httpError(403, 'Código do aplicativo incorreto.');
    await q('UPDATE admin_users SET totp_enabled = 0, totp_secret = NULL, totp_pending = NULL WHERE id = ?').run(userId);
  }

  // ---- usuários do painel (só a dona gerencia) ----
  const listUsers = async () => (await q('SELECT id, username, role, totp_enabled, must_change, created_at FROM admin_users ORDER BY id').all()).map((u) => ({ id: Number(u.id), username: u.username, role: u.role || 'dono', totp: !!u.totp_enabled, mustChange: !!u.must_change, created: u.created_at }));
  async function createUser({ username, password, role }) {
    const name = String(username || '').trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,30}$/.test(name)) throw httpError(400, 'Usuário: 3 a 30 letras minúsculas, números, ponto, hífen ou _.');
    if (!ROLES.includes(role)) throw httpError(400, 'Perfil inválido.');
    const bad = passwordProblem(password, name); if (bad) throw httpError(400, bad);
    if (await q('SELECT 1 FROM admin_users WHERE lower(username) = ?').get(name)) throw httpError(409, 'Já existe um usuário com esse nome.');
    await q('INSERT INTO admin_users(username, password_hash, must_change, role, created_at) VALUES (?,?,1,?,?)').run(name, hashPassword(password), role, iso());
  }
  const owners = async () => (await q("SELECT COUNT(*) n FROM admin_users WHERE role = 'dono'").get()).n;
  async function updateUser(id, selfId, { role, password }) {
    const u = await q('SELECT * FROM admin_users WHERE id = ?').get(id); if (!u) throw httpError(404, 'Usuário não encontrado.');
    if (role !== undefined) {
      if (!ROLES.includes(role)) throw httpError(400, 'Perfil inválido.');
      if (u.role === 'dono' && role !== 'dono' && (Number(id) === Number(selfId) || (await owners()) <= 1)) throw httpError(400, 'O painel precisa de pelo menos uma conta de dona, e você não pode tirar o seu próprio acesso.');
      await q('UPDATE admin_users SET role = ? WHERE id = ?').run(role, id);
    }
    if (password !== undefined) {   // senha temporária: a pessoa troca no próximo acesso; sessões abertas caem
      const bad = passwordProblem(password, u.username); if (bad) throw httpError(400, bad);
      await q('UPDATE admin_users SET password_hash = ?, must_change = 1 WHERE id = ?').run(hashPassword(password), id);
      await q('DELETE FROM sessions WHERE user_id = ?').run(id);
    }
  }
  async function deleteUser(id, selfId) {
    if (Number(id) === Number(selfId)) throw httpError(400, 'Você não pode apagar a sua própria conta.');
    const u = await q('SELECT role FROM admin_users WHERE id = ?').get(id); if (!u) throw httpError(404, 'Usuário não encontrado.');
    if (u.role === 'dono' && (await owners()) <= 1) throw httpError(400, 'O painel precisa de pelo menos uma conta de dona.');
    await q('DELETE FROM sessions WHERE user_id = ?').run(id); await q('DELETE FROM admin_users WHERE id = ?').run(id);
  }

  return { ensureAdmin, login, userFromToken, logout, changePassword, sweep, totpSetup, totpEnable, totpDisable, listUsers, createUser, updateUser, deleteUser, COOKIE };
}

module.exports = { create, hashPassword, verifyPassword, passwordProblem, totpAt, totpMatch, b32encode, ROLES, COOKIE };
