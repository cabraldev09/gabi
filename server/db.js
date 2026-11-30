// Banco de dados (SQLite embutido no Node: node:sqlite). Migrações em server/db/migrations/NNN_nome.sql.
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

function open(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
  db.exec('CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT (strftime(\'%Y-%m-%dT%H:%M:%SZ\',\'now\')))');
  const dir = path.join(__dirname, 'db', 'migrations');
  const done = new Set(db.prepare('SELECT name FROM migrations').all().map((r) => r.name));
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.sql')).sort()) {
    if (done.has(f)) continue;
    db.exec('BEGIN');
    try { db.exec(fs.readFileSync(path.join(dir, f), 'utf8')); db.prepare('INSERT INTO migrations(name) VALUES (?)').run(f); db.exec('COMMIT'); console.log('migração aplicada:', f); }
    catch (e) { db.exec('ROLLBACK'); throw new Error('migração ' + f + ' falhou: ' + e.message); }
  }
  // transação simples: tx(() => {...}) desfaz tudo se lançar erro
  db.tx = (fn) => { db.exec('BEGIN'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } };
  return db;
}

module.exports = { open };
