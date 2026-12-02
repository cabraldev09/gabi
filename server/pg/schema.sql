-- Flor de Tangerina · esquema Postgres (Supabase), equivalente ao esquema SQLite (migrations 001-006).
-- Dinheiro sempre em centavos (INTEGER). Datas/horas em texto ISO 8601 UTC com 'Z', geradas pelo app (não pelo banco),
-- para manter o mesmo formato que o código já espera.

CREATE TABLE customers (
  id             BIGSERIAL PRIMARY KEY,
  phone          TEXT NOT NULL UNIQUE,
  name           TEXT NOT NULL,
  cpf            TEXT,
  email          TEXT,
  optin_whatsapp INTEGER NOT NULL DEFAULT 0,
  optin_email    INTEGER NOT NULL DEFAULT 0,
  optin_at       TEXT,
  opted_out_at   TEXT,
  email_opted_out_at TEXT,
  created_at     TEXT NOT NULL
);

CREATE TABLE coupons (
  code       TEXT PRIMARY KEY,
  type       TEXT NOT NULL CHECK (type IN ('pct','valor','frete')),
  value      DOUBLE PRECISION NOT NULL DEFAULT 0,
  min_order  DOUBLE PRECISION NOT NULL DEFAULT 0,
  first_only INTEGER NOT NULL DEFAULT 0,
  active     INTEGER NOT NULL DEFAULT 1,
  note       TEXT
);

CREATE TABLE orders (
  code           TEXT PRIMARY KEY,
  customer_id    BIGINT NOT NULL REFERENCES customers(id),
  mode           TEXT NOT NULL CHECK (mode IN ('Entrega','Retirada no ateliê','Retirada','Digital')),
  status         TEXT NOT NULL,
  date_label     TEXT,
  address        TEXT,
  cep            TEXT,
  notes          TEXT,
  subtotal_cents INTEGER,
  fee_cents      INTEGER NOT NULL DEFAULT 0,
  discount_cents INTEGER NOT NULL DEFAULT 0,
  total_cents    INTEGER NOT NULL DEFAULT 0,
  deposit_cents  INTEGER,
  coupon         TEXT REFERENCES coupons(code),
  pay_method     TEXT, pay_status TEXT, pay_fee_cents INTEGER,
  gift_to        TEXT, gift_msg TEXT,
  delivery_code  TEXT,
  delivery_date  TEXT,
  track_token    TEXT,
  data           TEXT NOT NULL,
  created_at     TEXT NOT NULL,
  updated_at     TEXT NOT NULL
);
CREATE INDEX orders_status ON orders(status);
CREATE INDEX orders_customer ON orders(customer_id);
CREATE INDEX orders_date ON orders(delivery_date);
CREATE UNIQUE INDEX orders_token ON orders(track_token) WHERE track_token IS NOT NULL;

CREATE TABLE order_items (
  id         BIGSERIAL PRIMARY KEY,
  order_code TEXT NOT NULL REFERENCES orders(code) ON DELETE CASCADE,
  product_id TEXT, name TEXT NOT NULL, size TEXT, flavor TEXT,
  qty INTEGER NOT NULL, price_cents INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX order_items_order ON order_items(order_code);

CREATE TABLE order_status_log (
  id         BIGSERIAL PRIMARY KEY,
  order_code TEXT NOT NULL REFERENCES orders(code) ON DELETE CASCADE,
  status     TEXT NOT NULL,
  at         TEXT NOT NULL,
  source     TEXT NOT NULL DEFAULT 'site'
);
CREATE INDEX status_log_order ON order_status_log(order_code);

CREATE TABLE deliveries (
  order_code     TEXT PRIMARY KEY REFERENCES orders(code) ON DELETE CASCADE,
  provider       TEXT NOT NULL DEFAULT 'ifood',
  ifood_order_id TEXT,
  status         TEXT NOT NULL,
  quote          TEXT,
  driver         TEXT,
  pickup_code    TEXT,
  safe_code      TEXT,
  requested_at   BIGINT NOT NULL,
  cost_cents     INTEGER,
  cost_final     INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE delivery_events (
  id         BIGSERIAL PRIMARY KEY,
  order_code TEXT NOT NULL REFERENCES orders(code) ON DELETE CASCADE,
  code       TEXT NOT NULL,
  at         TEXT NOT NULL
);

CREATE TABLE message_templates (
  status        TEXT NOT NULL,
  mode          TEXT NOT NULL DEFAULT '*',
  wa_body       TEXT NOT NULL,
  subject       TEXT,
  wa_enabled    INTEGER NOT NULL DEFAULT 1,
  email_enabled INTEGER NOT NULL DEFAULT 1,
  meta_template TEXT,
  updated_at    TEXT NOT NULL,
  PRIMARY KEY (status, mode)
);

CREATE TABLE message_outbox (
  id              BIGSERIAL PRIMARY KEY,
  order_code      TEXT REFERENCES orders(code) ON DELETE CASCADE,
  customer_id     BIGINT REFERENCES customers(id),
  channel         TEXT NOT NULL DEFAULT 'whatsapp',
  status_key      TEXT NOT NULL,
  to_address      TEXT NOT NULL,
  body            TEXT NOT NULL,
  template_name   TEXT,
  template_params TEXT,
  state           TEXT NOT NULL DEFAULT 'pending'
                  CHECK (state IN ('pending','sending','sent','delivered','read','failed','skipped')),
  skip_reason     TEXT,
  attempts        INTEGER NOT NULL DEFAULT 0,
  next_attempt_at BIGINT NOT NULL DEFAULT 0,
  provider_message_id TEXT,
  error           TEXT,
  dedupe_key      TEXT NOT NULL UNIQUE,
  created_at      TEXT NOT NULL,
  sent_at TEXT, delivered_at TEXT, read_at TEXT
);
CREATE INDEX outbox_due ON message_outbox(state, next_attempt_at);
CREATE INDEX outbox_provider ON message_outbox(provider_message_id);

CREATE TABLE message_events (
  id        BIGSERIAL PRIMARY KEY,
  outbox_id BIGINT REFERENCES message_outbox(id) ON DELETE CASCADE,
  state     TEXT NOT NULL,
  detail    TEXT,
  at        TEXT NOT NULL
);

CREATE TABLE message_inbound (
  id         BIGSERIAL PRIMARY KEY,
  from_phone TEXT NOT NULL, body TEXT, provider_message_id TEXT UNIQUE,
  at         TEXT NOT NULL
);

CREATE TABLE app_state (
  key        TEXT PRIMARY KEY,
  value      TEXT NOT NULL,
  rev        INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

CREATE TABLE agenda_weekly (
  weekday  INTEGER PRIMARY KEY CHECK (weekday BETWEEN 0 AND 6),
  open     INTEGER NOT NULL DEFAULT 1,
  capacity INTEGER
);
CREATE TABLE agenda_days (
  date     TEXT PRIMARY KEY,
  open     INTEGER NOT NULL,
  capacity INTEGER,
  note     TEXT
);
CREATE TABLE agenda_settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
INSERT INTO agenda_weekly(weekday, open) VALUES (0,0),(1,0),(2,1),(3,1),(4,1),(5,1),(6,1);
INSERT INTO agenda_settings(key, value) VALUES ('default_capacity','8'),('hours_open','09:00'),('hours_close','18:00');

CREATE TABLE admin_users (
  id            BIGSERIAL PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  must_change   INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL
);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    BIGINT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at BIGINT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX sessions_exp ON sessions(expires_at);

CREATE TABLE reviews (
  order_code TEXT PRIMARY KEY REFERENCES orders(code) ON DELETE CASCADE,
  stars      INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  text       TEXT,
  public     INTEGER NOT NULL DEFAULT 0,
  approved   INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE uploads (
  id         TEXT PRIMARY KEY,
  mime       TEXT NOT NULL,
  bytes      INTEGER NOT NULL,
  data       BYTEA,              -- conteúdo do arquivo (sem disco local em serverless)
  created_at TEXT NOT NULL
);

CREATE TABLE email_optouts (
  email TEXT PRIMARY KEY,
  at    TEXT NOT NULL
);

CREATE TABLE conversations (
  id             BIGSERIAL PRIMARY KEY,
  phone          TEXT NOT NULL UNIQUE,
  name           TEXT,
  mode           TEXT NOT NULL DEFAULT 'ai' CHECK (mode IN ('ai','human','closed')),
  handoff_reason TEXT,
  unread         INTEGER NOT NULL DEFAULT 0,
  last_at        TEXT NOT NULL,
  created_at     TEXT NOT NULL
);
CREATE INDEX conversations_last ON conversations(last_at);

CREATE TABLE chat_messages (
  id              BIGSERIAL PRIMARY KEY,
  conversation_id BIGINT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role            TEXT NOT NULL CHECK (role IN ('customer','ai','human','system')),
  body            TEXT NOT NULL,
  provider_message_id TEXT UNIQUE,
  tools           TEXT,
  verdict         TEXT CHECK (verdict IN ('good','bad')),
  correction      TEXT,
  created_at      TEXT NOT NULL
);
CREATE INDEX chat_conv ON chat_messages(conversation_id, id);

CREATE TABLE agent_examples (
  id         BIGSERIAL PRIMARY KEY,
  question   TEXT NOT NULL,
  answer     TEXT NOT NULL,
  active     INTEGER NOT NULL DEFAULT 1,
  source_message_id BIGINT REFERENCES chat_messages(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE agent_config_history (
  id         BIGSERIAL PRIMARY KEY,
  config     TEXT NOT NULL,
  author     TEXT,
  created_at TEXT NOT NULL
);

-- limitador de tentativas (login, pedidos, IA, geocodificação) — era um Map em memória; em serverless precisa estar no banco
CREATE TABLE rate_hits (
  key   TEXT PRIMARY KEY,
  n     INTEGER NOT NULL,
  reset BIGINT NOT NULL
);
