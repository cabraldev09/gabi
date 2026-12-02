-- 004 · agente de IA de pré-atendimento (WhatsApp)

CREATE TABLE conversations (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  phone      TEXT NOT NULL UNIQUE,                 -- com DDI
  name       TEXT,
  mode       TEXT NOT NULL DEFAULT 'ai' CHECK (mode IN ('ai','human','closed')),   -- quem está respondendo
  handoff_reason TEXT,
  unread     INTEGER NOT NULL DEFAULT 0,           -- mensagens da cliente que a equipe ainda não viu
  last_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
CREATE INDEX conversations_last ON conversations(last_at);

CREATE TABLE chat_messages (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role            TEXT NOT NULL CHECK (role IN ('customer','ai','human','system')),
  body            TEXT NOT NULL,
  provider_message_id TEXT UNIQUE,
  tools           TEXT,                            -- JSON: o que a IA consultou para responder
  verdict         TEXT CHECK (verdict IN ('good','bad')),   -- avaliação da equipe sobre a resposta da IA
  correction      TEXT,                            -- resposta certa, escrita pela equipe
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
CREATE INDEX chat_conv ON chat_messages(conversation_id, id);

-- Exemplos aprendidos: correções da equipe viram exemplos que entram nas instruções da IA
CREATE TABLE agent_examples (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  question   TEXT NOT NULL,
  answer     TEXT NOT NULL,
  active     INTEGER NOT NULL DEFAULT 1,
  source_message_id INTEGER REFERENCES chat_messages(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

-- Histórico das instruções (para voltar atrás se um ajuste piorar)
CREATE TABLE agent_config_history (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  config     TEXT NOT NULL,
  author     TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
