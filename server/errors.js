// Registro de erros: o que quebrou no site, no painel ou no servidor, para a dona ver em "Saúde do site".
// Nunca guarda dado pessoal: tira números longos (telefone, CPF, cartão), e-mails, tokens e o "?..." dos endereços.
const SOURCES = ['site', 'admin', 'server'];
const scrub = (s, n) => String(s == null ? '' : s)
  .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[e-mail]')
  .replace(/\b[A-Za-z0-9_-]{24,}\b/g, '[código]')
  .replace(/\d[\d .\-/()]{6,}\d/g, '[número]')
  .replace(/\?[^\s'"]*/g, '')
  .replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

function create({ db }) {
  const q = (sql) => db.prepare(sql);
  const now = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  async function record({ source, message, place }) {
    const src = SOURCES.includes(source) ? source : 'site';
    const msg = scrub(message, 300); if (!msg) return;
    const at = now();
    await q('INSERT INTO app_errors(day, source, message, place, count, first_at, last_at) VALUES (?,?,?,?,1,?,?) ON CONFLICT(day, source, message) DO UPDATE SET count = app_errors.count + 1, last_at = excluded.last_at, place = excluded.place')
      .run(at.slice(0, 10), src, msg, scrub(place, 200) || null, at, at);
  }
  const list = async () => (await q('SELECT source, message, place, SUM(count) n, MIN(first_at) first_at, MAX(last_at) last_at FROM app_errors GROUP BY source, message, place ORDER BY MAX(last_at) DESC LIMIT 100').all())
    .map((r) => ({ source: r.source, message: r.message, place: r.place || '', count: Number(r.n), first: r.first_at, last: r.last_at }));
  const clear = async () => { await q('DELETE FROM app_errors').run(); };
  const purgeOld = async (days = 30) => { await q('DELETE FROM app_errors WHERE day < ?').run(new Date(Date.now() - days * 864e5).toISOString().slice(0, 10)); };
  return { record, list, clear, purgeOld };
}

module.exports = { create, scrub };
