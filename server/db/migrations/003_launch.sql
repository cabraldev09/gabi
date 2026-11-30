-- 003 · pré-lançamento: login do admin, dinheiro em centavos, avaliações, acompanhamento por token,
--       e-mail, custo real do motoboy, fotos.

-- ---------- login do admin ----------
CREATE TABLE admin_users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,                   -- scrypt$salt$hash
  must_change   INTEGER NOT NULL DEFAULT 0,      -- 1 = senha padrão de desenvolvimento
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,                   -- sha256 do cookie; o cookie em si nunca é gravado
  user_id    INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL,                   -- epoch ms
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
CREATE INDEX sessions_exp ON sessions(expires_at);

-- ---------- dinheiro em centavos inteiros ----------
ALTER TABLE orders ADD COLUMN subtotal_cents INTEGER;
ALTER TABLE orders ADD COLUMN fee_cents      INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN discount_cents INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN total_cents    INTEGER NOT NULL DEFAULT 0;
ALTER TABLE orders ADD COLUMN deposit_cents  INTEGER;
ALTER TABLE orders ADD COLUMN pay_fee_cents  INTEGER;
UPDATE orders SET subtotal_cents = CAST(ROUND(subtotal * 100) AS INTEGER), fee_cents = CAST(ROUND(fee * 100) AS INTEGER),
  discount_cents = CAST(ROUND(discount * 100) AS INTEGER), total_cents = CAST(ROUND(total * 100) AS INTEGER),
  deposit_cents = CAST(ROUND(deposit * 100) AS INTEGER), pay_fee_cents = CAST(ROUND(pay_fee * 100) AS INTEGER);
ALTER TABLE orders DROP COLUMN subtotal;
ALTER TABLE orders DROP COLUMN fee;
ALTER TABLE orders DROP COLUMN discount;
ALTER TABLE orders DROP COLUMN total;
ALTER TABLE orders DROP COLUMN deposit;
ALTER TABLE orders DROP COLUMN pay_fee;
ALTER TABLE order_items ADD COLUMN price_cents INTEGER NOT NULL DEFAULT 0;
UPDATE order_items SET price_cents = CAST(ROUND(price * 100) AS INTEGER);
ALTER TABLE order_items DROP COLUMN price;

-- ---------- acompanhamento por link (token) e avaliação ----------
ALTER TABLE orders ADD COLUMN delivery_date TEXT;                 -- YYYY-MM-DD (a agenda conta pedidos por dia)
CREATE INDEX orders_date ON orders(delivery_date);
ALTER TABLE orders ADD COLUMN track_token TEXT;                   -- impede adivinhar pedidos pelo código (FT-1047...)
CREATE UNIQUE INDEX orders_token ON orders(track_token) WHERE track_token IS NOT NULL;
CREATE TABLE reviews (
  order_code TEXT PRIMARY KEY REFERENCES orders(code) ON DELETE CASCADE,
  stars      INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  text       TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

-- ---------- custo real do motoboy ----------
ALTER TABLE deliveries ADD COLUMN cost_cents INTEGER;             -- estimado (cotação) até o iFood informar o valor final
ALTER TABLE deliveries ADD COLUMN cost_final INTEGER NOT NULL DEFAULT 0;

-- ---------- e-mail ----------
ALTER TABLE customers ADD COLUMN optin_email INTEGER NOT NULL DEFAULT 0;
ALTER TABLE customers ADD COLUMN email_opted_out_at TEXT;
ALTER TABLE message_templates ADD COLUMN email_enabled INTEGER NOT NULL DEFAULT 1;
ALTER TABLE message_outbox RENAME COLUMN to_phone TO to_address;  -- telefone (WhatsApp) ou e-mail

-- ---------- estado do admin com controle de versão (evita sobrescrever edição de outra aba) ----------
ALTER TABLE app_state ADD COLUMN rev INTEGER NOT NULL DEFAULT 1;

-- ---------- fotos enviadas pelo admin ----------
CREATE TABLE uploads (
  id         TEXT PRIMARY KEY,                   -- nome do arquivo (aleatório)
  mime       TEXT NOT NULL,
  bytes      INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
