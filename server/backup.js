// Backup do banco: cópia consistente (VACUUM INTO) uma vez por dia, guardando as últimas 14.
const fs = require('fs');
const path = require('path');

function create(db, dir, keep = 14) {
  const stamp = () => new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');
  function now() {
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `flor-${stamp()}.db`);
    if (fs.existsSync(file)) fs.rmSync(file);
    db.exec(`VACUUM INTO '${file.replace(/'/g, "''")}'`);
    const all = list(); for (const old of all.slice(keep)) fs.rmSync(path.join(dir, old.name));
    return path.basename(file);
  }
  function list() {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir).filter((f) => /^flor-\d{12}\.db$/.test(f)).sort().reverse().map((name) => ({ name, bytes: fs.statSync(path.join(dir, name)).size }));
  }
  let last = list()[0] ? list()[0].name.slice(5, 13) : '';
  function maybe() { const day = new Date().toISOString().slice(0, 10).replace(/-/g, ''); if (day !== last) { now(); last = day; } }
  return { now, list, maybe };
}
module.exports = { create };
