// Chave do Resend colada no painel (em vez de ir na Vercel). Fica no banco CIFRADA (AES-256-GCM) com a mesma
// chave do servidor da NFS-e (NFSE_KEY): quem copiar o banco não consegue usar a chave. Ela nunca volta ao navegador.
const { seal, open, keyOf } = require('./nfse-cert');
const { httpError } = require('./http');

const ROW = '_email_cfg';
const DEFAULT_FROM = 'Flor de Tangerina <pedidos@flordetangerina.app.br>';
const API = 'https://api.resend.com';

function create({ db, env = process.env }) {
  const q = (sql) => db.prepare(sql);
  const now = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const base = () => (env.RESEND_URL ? env.RESEND_URL.replace(/\/emails\/?$/, '') : API);
  let cache = { at: 0, key: null };

  async function stored() {
    const r = await q('SELECT value FROM app_state WHERE key = ?').get(ROW); if (!r) return null;
    try { const v = JSON.parse(r.value); return { key: open(v.box, keyOf(env)).apiKey, last4: v.last4, savedAt: v.savedAt }; } catch (e) { return null; }
  }
  // chave em uso: a da Vercel (RESEND_API_KEY) vale mais; senão a do painel (com cache de 60 s)
  async function apiKey() {
    if (env.RESEND_API_KEY) return env.RESEND_API_KEY;
    if (Date.now() - cache.at < 60e3) return cache.key;
    const s = await stored(); cache = { at: Date.now(), key: s ? s.key : null }; return cache.key;
  }
  const from = () => env.EMAIL_FROM || DEFAULT_FROM;

  async function resend(path, key, init = {}) {
    const r = await fetch(base() + path, { ...init, headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json', ...(init.headers || {}) } });
    const j = await r.json().catch(() => ({}));
    return { ok: r.ok, status: r.status, j };
  }
  // o domínio do remetente no Resend, com cada registro (verificado ou pendente)
  async function domain(key) {
    const host = (/@([^>\s]+)/.exec(from()) || [])[1] || 'flordetangerina.app.br';
    const l = await resend('/domains', key); if (!l.ok) return { error: l.j.message || 'Resend ' + l.status };
    const d = (l.j.data || []).find((x) => x.name === host);
    if (!d) return { name: host, missing: true };
    const full = await resend('/domains/' + d.id, key);
    const recs = ((full.ok && full.j.records) || []).map((x) => ({ type: x.type, name: x.name, status: x.status }));
    return { id: d.id, name: d.name, status: (full.ok && full.j.status) || d.status, records: recs };
  }

  async function status() {
    const viaEnv = !!env.RESEND_API_KEY; const s = viaEnv ? null : await stored();
    const key = viaEnv ? env.RESEND_API_KEY : s && s.key;
    const out = { mode: key ? 'real' : 'teste', source: viaEnv ? 'vercel' : s ? 'painel' : null, keyHint: viaEnv ? 'definida na Vercel' : s ? 're_…' + s.last4 : null, savedAt: s ? s.savedAt : null, from: from(), canStore: (() => { try { keyOf(env); return true; } catch (e) { return false; } })() };
    if (key) { try { out.domain = await domain(key); } catch (e) { out.domain = { error: 'Não consegui falar com o Resend agora.' }; } }
    return out;
  }

  async function save(raw) {
    const k = String(raw || '').trim();
    if (!/^re_[A-Za-z0-9_-]{10,200}$/.test(k)) throw httpError(400, 'Essa não parece uma chave do Resend (começa com re_).');
    const t = await resend('/domains', k).catch(() => ({ ok: false, status: 0, j: {} }));
    // chave só de envio ("Sending access") não lista domínios: o Resend responde 401 com restricted_api_key — ainda assim é válida
    const restricted = t.status === 401 && /restricted/i.test(JSON.stringify(t.j));
    if (!t.ok && !restricted) throw httpError(400, t.status === 401 || t.status === 403 ? 'O Resend recusou essa chave. Confira se copiou inteira.' : 'Não consegui conferir a chave no Resend agora. Tente de novo.');
    const box = seal({ apiKey: k }, keyOf(env));
    await q('INSERT INTO app_state(key, value, rev, updated_at) VALUES (?,?,1,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at').run(ROW, JSON.stringify({ box, last4: k.slice(-4), savedAt: now(), restricted }), now());
    cache = { at: 0, key: null };
    return { restricted };
  }
  async function remove() { await q('DELETE FROM app_state WHERE key = ?').run(ROW); cache = { at: 0, key: null }; }
  async function verify() {
    const key = await apiKey(); if (!key) throw httpError(409, 'Cole a chave do Resend primeiro.');
    const d = await domain(key); if (d.error) throw httpError(409, d.error.includes('restricted') ? 'A chave salva é só de envio: para verificar pelo painel, crie uma chave com "Full access" (ou clique em Verify no site do Resend).' : d.error);
    if (d.missing) throw httpError(404, 'O domínio ' + d.name + ' não está cadastrado no Resend.');
    const r = await resend('/domains/' + d.id + '/verify', key, { method: 'POST' });
    if (!r.ok) throw httpError(409, r.j.message || 'O Resend não aceitou a verificação agora.');
    return domain(key);
  }
  return { status, save, remove, verify, apiKey, from, DEFAULT_FROM };
}

module.exports = { create, DEFAULT_FROM };
