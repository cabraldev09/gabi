-- Sacolas abandonadas: só de quem autorizou ser chamada no WhatsApp se não concluísse. Apagadas em 30 dias.
CREATE TABLE IF NOT EXISTS cart_drafts (
  session      TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  phone        TEXT NOT NULL,
  items        TEXT NOT NULL,
  total_cents  BIGINT NOT NULL DEFAULT 0,
  mode         TEXT,
  date_label   TEXT,
  status       TEXT NOT NULL DEFAULT 'aberta',
  order_code   TEXT,
  created_at   TEXT NOT NULL,
  updated_at   TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS cart_drafts_phone ON cart_drafts(phone);
