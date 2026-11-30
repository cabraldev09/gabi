// Fila de envio de WhatsApp (outbox).
//  - enqueue: grava a mensagem (ou "skipped" com o motivo) — idempotente pela dedupe_key
//  - tick: envia as vencidas; erro temporário -> tenta de novo com espera crescente; permanente -> failed
//  - status do provedor (entregue/lido/falhou) atualiza a linha e guarda o histórico
const BACKOFF_MS = [60e3, 5 * 60e3, 30 * 60e3]; // depois da 1ª, 2ª e 3ª falha; a 4ª é definitiva
const MAX_ATTEMPTS = BACKOFF_MS.length + 1;
const RANK = { pending: 0, sending: 1, sent: 2, delivered: 3, read: 4 };

function create(db, provider) {
  const now = () => Date.now();
  const iso = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const event = (id, state, detail) => db.prepare('INSERT INTO message_events(outbox_id, state, detail) VALUES (?,?,?)').run(id, state, detail || null);

  function enqueue({ orderCode, customerId, statusKey, to, body, templateName, templateParams, skip }) {
    const dedupe = `${orderCode}|${statusKey}|whatsapp`;
    const r = db.prepare(`INSERT OR IGNORE INTO message_outbox(order_code, customer_id, channel, status_key, to_phone, body, template_name, template_params, state, skip_reason, next_attempt_at, dedupe_key)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`).run(orderCode, customerId, 'whatsapp', statusKey, to, body, templateName || null, JSON.stringify(templateParams || []), skip ? 'skipped' : 'pending', skip || null, 0, dedupe);
    if (r.changes) event(Number(r.lastInsertRowid), skip ? 'skipped' : 'pending', skip);
    return r.changes ? Number(r.lastInsertRowid) : null; // null = já existia (não repete)
  }

  async function sendOne(row) {
    db.prepare("UPDATE message_outbox SET state='sending', attempts=attempts+1 WHERE id=?").run(row.id);
    try {
      const out = await provider.send({ to: row.to_phone, body: row.body, templateName: row.template_name, templateParams: JSON.parse(row.template_params || '[]') }, (pid, st) => onProviderStatus(pid, st));
      db.prepare("UPDATE message_outbox SET state='sent', provider_message_id=?, sent_at=?, error=NULL WHERE id=? AND state='sending'").run(out.id, iso(), row.id);
      event(row.id, 'sent', out.id);
    } catch (e) {
      const attempts = row.attempts + 1;
      const final = e.permanent || attempts >= MAX_ATTEMPTS;
      db.prepare('UPDATE message_outbox SET state=?, error=?, next_attempt_at=? WHERE id=?').run(final ? 'failed' : 'pending', String(e.message).slice(0, 300), final ? 0 : now() + BACKOFF_MS[attempts - 1], row.id);
      event(row.id, final ? 'failed' : 'retry', e.message);
    }
  }

  let busy = false;
  async function tick(limit = 10) {
    if (busy) return 0; busy = true;
    try {
      // "sending" preso (servidor caiu no meio): volta para a fila depois de 2 min
      db.prepare("UPDATE message_outbox SET state='pending' WHERE state='sending' AND next_attempt_at < ?").run(now() - 120e3);
      const rows = db.prepare("SELECT * FROM message_outbox WHERE state='pending' AND next_attempt_at <= ? ORDER BY id LIMIT ?").all(now(), limit);
      for (const row of rows) { await sendOne(row); await new Promise((r) => setTimeout(r, 120)); } // ~8 msg/s no máximo
      return rows.length;
    } finally { busy = false; }
  }

  // entregue / lido / falhou, vindo do provedor. Nunca "volta atrás" (lido não vira entregue).
  function onProviderStatus(providerId, state, detail) {
    const row = db.prepare('SELECT id, state FROM message_outbox WHERE provider_message_id = ?').get(providerId);
    if (!row) return false;
    if (state === 'failed') { db.prepare("UPDATE message_outbox SET state='failed', error=? WHERE id=?").run(detail || 'falhou no WhatsApp', row.id); event(row.id, 'failed', detail); return true; }
    if (!(state in RANK) || (RANK[state] <= (RANK[row.state] ?? -1))) return false;
    const col = state === 'delivered' ? 'delivered_at' : state === 'read' ? 'read_at' : null;
    db.prepare(`UPDATE message_outbox SET state=?${col ? `, ${col}=?` : ''} WHERE id=?`).run(...(col ? [state, iso(), row.id] : [state, row.id]));
    event(row.id, state, detail);
    return true;
  }

  const retry = (id) => db.prepare("UPDATE message_outbox SET state='pending', attempts=0, error=NULL, next_attempt_at=0 WHERE id=? AND state IN ('failed','skipped')").run(id).changes > 0;
  const list = ({ state, limit = 100 } = {}) => db.prepare(`SELECT o.*, c.name AS customer_name FROM message_outbox o LEFT JOIN customers c ON c.id=o.customer_id ${state ? 'WHERE o.state = ?' : ''} ORDER BY o.id DESC LIMIT ?`).all(...(state ? [state, limit] : [limit]));
  const stats = () => Object.fromEntries(db.prepare('SELECT state, COUNT(*) n FROM message_outbox GROUP BY state').all().map((r) => [r.state, r.n]));

  return { enqueue, tick, onProviderStatus, retry, list, stats, MAX_ATTEMPTS };
}

module.exports = { create };
