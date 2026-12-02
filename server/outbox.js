// Fila de envio (outbox) para WhatsApp e e-mail.
//  - enqueue: grava a mensagem (ou "skipped" com o motivo); idempotente pela dedupe_key pedido|etapa|canal
//  - tick: envia as vencidas; erro temporário -> tenta de novo com espera crescente; permanente -> failed
//  - status do provedor (entregue/lido/falhou) atualiza a linha e guarda o histórico
const crypto = require('crypto');
const BACKOFF_MS = [60e3, 5 * 60e3, 30 * 60e3];   // depois da 1ª, 2ª e 3ª falha; a 4ª é definitiva
const MAX_ATTEMPTS = BACKOFF_MS.length + 1;
const RANK = { pending: 0, sending: 1, sent: 2, delivered: 3, read: 4 };

function create(db, providers, { secret = 'dev', publicUrl = 'http://127.0.0.1:8080' } = {}) {
  const now = () => Date.now();
  const iso = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const event = (id, state, detail) => db.prepare('INSERT INTO message_events(outbox_id, state, detail, at) VALUES (?,?,?,?)').run(id, state, detail || null, iso());
  // descadastro é por ENDEREÇO de e-mail (o e-mail do pedido é de quem pediu, não do cadastro do telefone)
  const mac = (email) => crypto.createHmac('sha256', secret).update('unsub:' + email).digest('base64url');
  const unsubscribeUrl = (email) => { const e = String(email).trim().toLowerCase(); return `${publicUrl}/api/unsubscribe?e=${Buffer.from(e).toString('base64url')}&s=${mac(e)}`; };
  const unsubscribeEmail = (enc, sig) => {
    let e; try { e = Buffer.from(String(enc || ''), 'base64url').toString('utf8').trim().toLowerCase(); } catch { return null; }
    if (!e || e.length > 254 || !e.includes('@')) return null;
    const a = Buffer.from(mac(e)), b = Buffer.from(String(sig || '')); return a.length === b.length && crypto.timingSafeEqual(a, b) ? e : null;
  };

  async function enqueue({ channel = 'whatsapp', orderCode, customerId, statusKey, to, body, templateName, templateParams, skip, dedupeKey }) {
    const dedupe = dedupeKey || `${orderCode}|${statusKey}|${channel}`;
    const r = await db.prepare(`INSERT INTO message_outbox(order_code, customer_id, channel, status_key, to_address, body, template_name, template_params, state, skip_reason, next_attempt_at, dedupe_key, created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT (dedupe_key) DO NOTHING`).run(orderCode, customerId, channel, statusKey, to, body, templateName || null, JSON.stringify(templateParams || []), skip ? 'skipped' : 'pending', skip || null, 0, dedupe, iso());
    if (r.changes) await event(Number(r.lastInsertRowid), skip ? 'skipped' : 'pending', skip);
    return r.changes ? Number(r.lastInsertRowid) : null;   // null = já existia (não repete)
  }

  async function sendOne(row) {
    await db.prepare("UPDATE message_outbox SET state='sending', attempts=attempts+1 WHERE id=?").run(row.id);
    try {
      const prov = providers[row.channel];
      if (!prov) throw Object.assign(new Error('canal ' + row.channel + ' sem provedor'), { permanent: true });
      const params = JSON.parse(row.template_params || '[]');
      const out = row.channel === 'email'
        ? await prov.send({ to: row.to_address, subject: params.subject, html: params.html, text: row.body })
        : await prov.send({ to: row.to_address, body: row.body, templateName: row.template_name, templateParams: params }, (pid, st) => onProviderStatus(pid, st));
      await db.prepare("UPDATE message_outbox SET state='sent', provider_message_id=?, sent_at=?, error=NULL WHERE id=? AND state='sending'").run(out.id, iso(), row.id);
      await event(row.id, 'sent', out.id);
    } catch (e) {
      const attempts = row.attempts + 1;
      const final = e.permanent || attempts >= MAX_ATTEMPTS;
      await db.prepare('UPDATE message_outbox SET state=?, error=?, next_attempt_at=? WHERE id=?').run(final ? 'failed' : 'pending', String(e.message).slice(0, 300), final ? 0 : now() + BACKOFF_MS[attempts - 1], row.id);
      await event(row.id, final ? 'failed' : 'retry', e.message);
    }
  }

  let busy = false;
  async function tick(limit = 10) {
    if (busy) return 0; busy = true;
    try {
      await db.prepare("UPDATE message_outbox SET state='pending' WHERE state='sending' AND next_attempt_at < ?").run(now() - 120e3);   // preso (servidor caiu): volta à fila
      const rows = await db.prepare("SELECT * FROM message_outbox WHERE state='pending' AND next_attempt_at <= ? ORDER BY id LIMIT ?").all(now(), limit);
      for (const row of rows) { await sendOne(row); await new Promise((r) => setTimeout(r, 120)); }   // ~8 msg/s no máximo
      return rows.length;
    } finally { busy = false; }
  }

  // entregue / lido / falhou, vindo do provedor. Nunca "volta atrás" (lido não vira entregue).
  async function onProviderStatus(providerId, state, detail) {
    const row = await db.prepare('SELECT id, state FROM message_outbox WHERE provider_message_id = ?').get(providerId);
    if (!row) return false;
    if (state === 'failed') { await db.prepare("UPDATE message_outbox SET state='failed', error=? WHERE id=?").run(String(detail || 'falhou no WhatsApp').slice(0, 300), row.id); await event(row.id, 'failed', detail); return true; }
    if (!(state in RANK) || (RANK[state] <= (RANK[row.state] ?? -1))) return false;
    const col = state === 'delivered' ? 'delivered_at' : state === 'read' ? 'read_at' : null;
    await db.prepare(`UPDATE message_outbox SET state=?${col ? `, ${col}=?` : ''} WHERE id=?`).run(...(col ? [state, iso(), row.id] : [state, row.id]));
    await event(row.id, state, detail);
    return true;
  }

  const retry = async (id) => (await db.prepare("UPDATE message_outbox SET state='pending', attempts=0, error=NULL, next_attempt_at=0 WHERE id=? AND state='failed'").run(id)).changes > 0;
  const list = async ({ state, channel, limit = 100 } = {}) => {
    const w = [], a = []; if (state) { w.push('o.state = ?'); a.push(state); } if (channel) { w.push('o.channel = ?'); a.push(channel); }
    return db.prepare(`SELECT o.*, c.name AS customer_name FROM message_outbox o LEFT JOIN customers c ON c.id=o.customer_id ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY o.id DESC LIMIT ?`).all(...a, Math.min(500, limit));
  };
  const stats = async () => Object.fromEntries((await db.prepare('SELECT state, COUNT(*) n FROM message_outbox GROUP BY state').all()).map((r) => [r.state, Number(r.n)]));

  return { enqueue, tick, onProviderStatus, retry, list, stats, unsubscribeUrl, unsubscribeEmail, MAX_ATTEMPTS };
}

module.exports = { create };
