-- Fidelidade, indicação, vale-presente e segurança do painel (perfis e verificação em duas etapas).
CREATE TABLE IF NOT EXISTS customer_codes (
  phone       TEXT PRIMARY KEY,
  code        TEXT NOT NULL UNIQUE,
  created_at  TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS personal_coupons (
  code         TEXT PRIMARY KEY,
  phone        TEXT NOT NULL,
  kind         TEXT NOT NULL CHECK (kind IN ('fidelidade','indicacao','aniversario','manual','avaliacao')),
  value_cents  INTEGER NOT NULL,
  expires_at   TEXT NOT NULL,
  used_order   TEXT,
  source_order TEXT,
  created_at   TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS personal_coupons_phone ON personal_coupons(phone);
CREATE TABLE IF NOT EXISTS loyalty (
  phone            TEXT PRIMARY KEY,
  spent_cents      BIGINT NOT NULL DEFAULT 0,
  rewarded_blocks  INTEGER NOT NULL DEFAULT 0,
  updated_at       TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS referrals (
  order_code      TEXT PRIMARY KEY,
  referrer_phone  TEXT NOT NULL,
  friend_phone    TEXT NOT NULL,
  rewarded        INTEGER NOT NULL DEFAULT 0,
  created_at      TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS giftcards (
  code           TEXT PRIMARY KEY,
  order_code     TEXT NOT NULL,
  initial_cents  INTEGER NOT NULL,
  balance_cents  INTEGER NOT NULL CHECK (balance_cents >= 0),
  to_name        TEXT,
  message        TEXT,
  buyer_phone    TEXT NOT NULL,
  expires_at     TEXT NOT NULL,
  created_at     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS giftcards_buyer ON giftcards(buyer_phone);
CREATE TABLE IF NOT EXISTS giftcard_uses (
  id            BIGSERIAL PRIMARY KEY,
  code          TEXT NOT NULL,
  order_code    TEXT NOT NULL,
  amount_cents  INTEGER NOT NULL,
  released      INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS reward_events (
  order_code  TEXT NOT NULL,
  kind        TEXT NOT NULL,
  created_at  TEXT NOT NULL,
  PRIMARY KEY (order_code, kind)
);
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'dono';
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS totp_secret TEXT;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS totp_pending TEXT;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS totp_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS totp_last BIGINT NOT NULL DEFAULT 0;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_mode_check; -- pg-only
ALTER TABLE orders ADD CONSTRAINT orders_mode_check CHECK (mode IN ('Entrega','Retirada no ateliê','Retirada','Digital')); -- pg-only
