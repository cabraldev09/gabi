-- Cupom por avaliação e pagamentos reais (Efí): cobranças Pix e cartão ligadas ao pedido.
ALTER TABLE personal_coupons DROP CONSTRAINT IF EXISTS personal_coupons_kind_check; -- pg-only
ALTER TABLE personal_coupons ADD CONSTRAINT personal_coupons_kind_check CHECK (kind IN ('fidelidade','indicacao','aniversario','manual','avaliacao')); -- pg-only
CREATE TABLE IF NOT EXISTS payments (
  id            BIGSERIAL PRIMARY KEY,
  order_code    TEXT NOT NULL,
  gateway       TEXT NOT NULL,
  kind          TEXT NOT NULL,
  ref           TEXT NOT NULL UNIQUE,
  status        TEXT NOT NULL,
  amount_cents  BIGINT NOT NULL,
  qr            TEXT,
  copia         TEXT,
  expires_at    TEXT,
  paid_at       TEXT,
  detail        TEXT,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS payments_order ON payments(order_code);
CREATE INDEX IF NOT EXISTS payments_status ON payments(status, created_at);
