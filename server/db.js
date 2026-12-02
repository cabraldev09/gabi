// Banco de dados: Postgres (Supabase), acessado com o pacote "pg".
// A API imita a do node:sqlite usada antes (db.prepare(sql).get/all/run), só que cada método é assíncrono
// (devolve uma Promise), porque não existe driver de Postgres síncrono. Por isso toda função que toca o
// banco em cima disto precisa ser "async" e usar "await" — é a única mudança que o resto do código pede.
const { Pool, types } = require('pg');
const fs = require('fs');
const path = require('path');

// BIGINT (epoch ms) e NUMERIC voltam como número, não string: os valores aqui nunca passam de Number.MAX_SAFE_INTEGER
types.setTypeParser(20, (v) => (v == null ? v : parseInt(v, 10)));   // int8/bigint
types.setTypeParser(1700, (v) => (v == null ? v : parseFloat(v)));   // numeric

// troca os "?" do SQLite por "$1, $2, ..." do Postgres (nenhuma consulta daqui tem "?" literal dentro de texto)
function toPg(sql) {
  let i = 0;
  return sql.replace(/\?/g, () => '$' + (++i));
}

function wrapRow(r) { return r || undefined; }

function makeStatement(pool, sql) {
  const text = toPg(sql);
  const isInsert = /^\s*INSERT\b/i.test(sql) && !/RETURNING/i.test(sql);
  const withReturning = isInsert ? text + ' RETURNING *' : text;
  return {
    async get(...params) { const r = await pool.query(text, params); return wrapRow(r.rows[0]); },
    async all(...params) { const r = await pool.query(text, params); return r.rows; },
    async run(...params) {
      const r = await pool.query(withReturning, params);
      const row = r.rows[0];
      return { changes: r.rowCount, lastInsertRowid: row && row.id != null ? row.id : undefined };
    },
  };
}

// ---------- modo de teste: SQLite em memória, sem rede ----------
// Mesma forma (prepare/exec/tx assíncronos), mas sem precisar de um Postgres de verdade: os testes automáticos
// usam isto (DATABASE_URL="sqlite::memory:"). Nunca usado em produção (lá a connection string é sempre postgresql://).
function toSqliteSyntax(sql) {
  return sql.replace(/SUBSTRING\(([\w.]+)\s+FROM\s+(\d+)\)/gi, 'SUBSTR($1,$2)').replace(/string_agg\(/gi, 'group_concat(');
}
// migrações depois do esquema inicial: cada uma roda uma vez no Postgres (e sempre no SQLite dos testes)
const EXTRA_MIGRATIONS = [['flor_v2_leads', '002_leads.sql'], ['flor_v3_rewards', '003_rewards.sql'], ['flor_v4_ready', '004_ready.sql'], ['flor_v5_errors', '005_errors.sql'], ['flor_v6_nfse', '006_nfse.sql'], ['flor_v7_carts', '007_carts.sql'], ['flor_v8_birthdays', '008_birthdays.sql'], ['flor_v9_crm', '009_crm.sql'], ['flor_v10_pay_reviews', '010_pay_reviews.sql']];
function toSqliteSchema(sql) {
  sql = sql.split('\n').filter((l) => !/--\s*pg-only\s*$/.test(l)).join('\n').replace(/ADD COLUMN IF NOT EXISTS/gi, 'ADD COLUMN');   // SQLite (testes) não altera CHECK nem aceita IF NOT EXISTS em coluna
  return sql.replace(/\bBIGSERIAL PRIMARY KEY\b/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT').replace(/\bBIGINT\b/gi, 'INTEGER').replace(/\bDOUBLE PRECISION\b/gi, 'REAL').replace(/\bBYTEA\b/gi, 'BLOB');
}
function makeStatementSqlite(sqlite, sql) {
  const stmt = sqlite.prepare(toSqliteSyntax(sql));
  return {
    async get(...params) { return stmt.get(...params) || undefined; },
    async all(...params) { return stmt.all(...params); },
    async run(...params) { const r = stmt.run(...params); return { changes: r.changes, lastInsertRowid: r.lastInsertRowid != null ? Number(r.lastInsertRowid) : undefined }; },
  };
}
function openSqlite(file) {
  const { DatabaseSync } = require('node:sqlite');
  const sqlite = new DatabaseSync(file || ':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON;');
  sqlite.exec(toSqliteSchema(fs.readFileSync(path.join(__dirname, 'pg', 'schema.sql'), 'utf8')));
  for (const [, file] of EXTRA_MIGRATIONS) sqlite.exec(toSqliteSchema(fs.readFileSync(path.join(__dirname, 'pg', file), 'utf8')));

  const db = { prepare: (sql) => makeStatementSqlite(sqlite, sql), async exec(sql) { sqlite.exec(sql); } };
  let depth = 0;
  db.tx = async (fn) => {
    const sp = 'sp' + depth;
    sqlite.exec(depth === 0 ? 'BEGIN' : 'SAVEPOINT ' + sp); depth++;
    try { const r = await fn(); depth--; sqlite.exec(depth === 0 ? 'COMMIT' : 'RELEASE ' + sp); return r; }
    catch (e) { depth--; sqlite.exec(depth === 0 ? 'ROLLBACK' : 'ROLLBACK TO ' + sp); if (depth > 0) sqlite.exec('RELEASE ' + sp); throw e; }
  };
  return db;
}

async function open(connectionString) {
  if (connectionString && connectionString.startsWith('sqlite:')) return openSqlite(connectionString.slice('sqlite:'.length));
  const pool = new Pool({ connectionString, ssl: { rejectUnauthorized: false } });

  const db = {
    prepare: (sql) => makeStatement(pool, sql),
    async exec(sql) { await pool.query(sql); },
    pool,
  };

  // migração: aplica server/pg/schema.sql uma vez só (tabela "migrations" guarda o que já rodou)
  await db.exec('CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())');
  const done = new Set((await db.prepare('SELECT name FROM migrations').all()).map((r) => r.name));
  const name = 'flor_schema_v1';
  if (!done.has(name)) {
    const sql = fs.readFileSync(path.join(__dirname, 'pg', 'schema.sql'), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO migrations(name) VALUES ($1) ON CONFLICT DO NOTHING', [name]);
      await client.query('COMMIT');
      console.log('migração aplicada:', name);
    } catch (e) { await client.query('ROLLBACK'); if (!/already exists/i.test(e.message)) throw e; }
    finally { client.release(); }
  }
  for (const [mname, file] of EXTRA_MIGRATIONS) {
    if (done.has(mname)) continue;
    const client = await pool.connect();
    try {
      await client.query('BEGIN'); await client.query(fs.readFileSync(path.join(__dirname, 'pg', file), 'utf8'));
      await client.query('INSERT INTO migrations(name) VALUES ($1) ON CONFLICT DO NOTHING', [mname]); await client.query('COMMIT');
      console.log('migração aplicada:', mname);
    } catch (e) { await client.query('ROLLBACK'); throw e; }
    finally { client.release(); }
  }

  // transação (aninhável: a de dentro vira SAVEPOINT); se lançar erro, desfaz só o que ela fez.
  // Como o pool normal tira uma conexão por query, uma transação precisa prender UMA conexão só até o fim:
  // por isso db.tx troca db.prepare/exec por versões que usam sempre o mesmo "client" enquanto ela roda.
  let active = null; // { client, depth }
  db.tx = async (fn) => {
    const outer = active;
    const client = outer ? outer.client : await pool.connect();
    const depth = outer ? outer.depth + 1 : 0;
    active = { client, depth };
    const sp = 'sp' + depth;
    const txPrepare = (sql) => {
      const text = toPg(sql); const isInsert = /^\s*INSERT\b/i.test(sql) && !/RETURNING/i.test(sql);
      const withReturning = isInsert ? text + ' RETURNING *' : text;
      return {
        async get(...p) { const r = await client.query(text, p); return wrapRow(r.rows[0]); },
        async all(...p) { const r = await client.query(text, p); return r.rows; },
        async run(...p) { const r = await client.query(withReturning, p); const row = r.rows[0]; return { changes: r.rowCount, lastInsertRowid: row && row.id != null ? row.id : undefined }; },
      };
    };
    try {
      await client.query(depth === 0 ? 'BEGIN' : 'SAVEPOINT ' + sp);
      const savedPrepare = db.prepare, savedExec = db.exec;
      db.prepare = txPrepare; db.exec = (s) => client.query(s);
      let result;
      try { result = await fn(); } finally { db.prepare = savedPrepare; db.exec = savedExec; }
      await client.query(depth === 0 ? 'COMMIT' : 'RELEASE ' + sp);
      return result;
    } catch (e) {
      try { await client.query(depth === 0 ? 'ROLLBACK' : 'ROLLBACK TO ' + sp); if (depth > 0) await client.query('RELEASE ' + sp); } catch { /* ok */ }
      throw e;
    } finally {
      active = outer;
      if (depth === 0) client.release();
    }
  };

  return db;
}

module.exports = { open };
