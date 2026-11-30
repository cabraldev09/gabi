-- Flor de Tangerina · esquema inicial (SQLite)
-- Dinheiro em reais (REAL) com 2 casas, como o site; datas em ISO 8601 (texto).

CREATE TABLE customers (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  phone         TEXT NOT NULL UNIQUE,          -- só dígitos, com DDI (55...)
  name          TEXT NOT NULL,
  cpf           TEXT,
  email         TEXT,
  optin_whatsapp INTEGER NOT NULL DEFAULT 0,   -- aceitou receber o andamento pelo WhatsApp
  optin_at      TEXT,
  opted_out_at  TEXT,                          -- respondeu PARAR
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE products (
  id          TEXT PRIMARY KEY,
  category    TEXT NOT NULL,
  name        TEXT NOT NULL,
  description TEXT,
  active      INTEGER NOT NULL DEFAULT 1,
  sold_out    INTEGER NOT NULL DEFAULT 0,
  data        TEXT NOT NULL,                   -- JSON completo (tamanhos, sabores, selos)
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE coupons (
  code       TEXT PRIMARY KEY,
  type       TEXT NOT NULL CHECK (type IN ('pct','valor','frete')),
  value      REAL NOT NULL DEFAULT 0,
  min_order  REAL NOT NULL DEFAULT 0,
  first_only INTEGER NOT NULL DEFAULT 0,
  active     INTEGER NOT NULL DEFAULT 1,
  note       TEXT
);

CREATE TABLE orders (
  code          TEXT PRIMARY KEY,              -- FT-1046
  customer_id   INTEGER NOT NULL REFERENCES customers(id),
  mode          TEXT NOT NULL CHECK (mode IN ('Entrega','Retirada no ateliê','Retirada')),
  status        TEXT NOT NULL,                 -- recebido, confirmado, producao, pronto, a_caminho, chegando, entregue
  date_label    TEXT,                          -- "Qua, 02/12" (como o site mostra)
  address       TEXT,
  cep           TEXT,
  notes         TEXT,
  subtotal      REAL, fee REAL NOT NULL DEFAULT 0, discount REAL NOT NULL DEFAULT 0, total REAL NOT NULL,
  deposit       REAL,
  coupon        TEXT REFERENCES coupons(code),
  pay_method    TEXT, pay_status TEXT, pay_fee REAL,
  gift_to       TEXT, gift_msg TEXT,
  delivery_code TEXT,
  data          TEXT NOT NULL,                 -- JSON do pedido como veio do site (nada se perde)
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
CREATE INDEX orders_status ON orders(status);
CREATE INDEX orders_customer ON orders(customer_id);

CREATE TABLE order_items (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  order_code TEXT NOT NULL REFERENCES orders(code) ON DELETE CASCADE,
  product_id TEXT, name TEXT NOT NULL, size TEXT, flavor TEXT,
  qty INTEGER NOT NULL, price REAL NOT NULL
);
CREATE INDEX order_items_order ON order_items(order_code);

CREATE TABLE order_status_log (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  order_code TEXT NOT NULL REFERENCES orders(code) ON DELETE CASCADE,
  status     TEXT NOT NULL,
  at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  source     TEXT NOT NULL DEFAULT 'site'      -- site | admin | ifood
);
CREATE INDEX status_log_order ON order_status_log(order_code);

-- Entrega pelo iFood (Entrega Fácil)
CREATE TABLE deliveries (
  order_code    TEXT PRIMARY KEY REFERENCES orders(code) ON DELETE CASCADE,
  provider      TEXT NOT NULL DEFAULT 'ifood',
  ifood_order_id TEXT,
  status        TEXT NOT NULL,                 -- REQUESTED, ASSIGN_DRIVER, ... CONCLUDED, CANCELLED
  quote         TEXT,                          -- JSON da cotação
  driver        TEXT,                          -- JSON do motoboy
  pickup_code   TEXT,
  safe_code     TEXT,
  requested_at  INTEGER NOT NULL
);
CREATE TABLE delivery_events (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  order_code TEXT NOT NULL REFERENCES orders(code) ON DELETE CASCADE,
  code       TEXT NOT NULL,
  at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

-- Mensagens automáticas: texto por etapa (editado no admin) e canal ligado/desligado
CREATE TABLE message_templates (
  status     TEXT NOT NULL,                    -- etapa do pedido
  mode       TEXT NOT NULL DEFAULT '*',        -- '*' = vale para entrega e retirada
  wa_body    TEXT NOT NULL,
  subject    TEXT,
  wa_enabled INTEGER NOT NULL DEFAULT 1,
  meta_template TEXT,                          -- nome do modelo aprovado na Meta (ex.: ft_pedido_recebido)
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  PRIMARY KEY (status, mode)
);

-- Fila de envio (outbox). Uma linha por mensagem; a chave de deduplicação impede repetir.
CREATE TABLE message_outbox (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  order_code    TEXT REFERENCES orders(code) ON DELETE CASCADE,
  customer_id   INTEGER REFERENCES customers(id),
  channel       TEXT NOT NULL DEFAULT 'whatsapp',
  status_key    TEXT NOT NULL,                 -- etapa que gerou a mensagem
  to_phone      TEXT NOT NULL,
  body          TEXT NOT NULL,                 -- texto já preenchido
  template_name TEXT,                          -- modelo Meta (modo template)
  template_params TEXT,                        -- JSON com os parâmetros, na ordem
  state         TEXT NOT NULL DEFAULT 'pending'
                CHECK (state IN ('pending','sending','sent','delivered','read','failed','skipped')),
  skip_reason   TEXT,
  attempts      INTEGER NOT NULL DEFAULT 0,
  next_attempt_at INTEGER NOT NULL DEFAULT 0,  -- epoch ms
  provider_message_id TEXT,
  error         TEXT,
  dedupe_key    TEXT NOT NULL UNIQUE,          -- pedido|etapa|canal
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
  sent_at       TEXT, delivered_at TEXT, read_at TEXT
);
CREATE INDEX outbox_due ON message_outbox(state, next_attempt_at);
CREATE INDEX outbox_provider ON message_outbox(provider_message_id);

CREATE TABLE message_events (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  outbox_id INTEGER REFERENCES message_outbox(id) ON DELETE CASCADE,
  state     TEXT NOT NULL,
  detail    TEXT,
  at        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

CREATE TABLE message_inbound (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  from_phone TEXT NOT NULL, body TEXT, provider_message_id TEXT UNIQUE,
  at         TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

-- Resto do estado do admin (estoque, receitas, promoções, loja...) enquanto não ganha tabelas próprias
CREATE TABLE app_state (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
