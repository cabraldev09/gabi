-- Cupom de aniversário (dia e mês, sem ano) e cupom pessoal criado pela dona para uma cliente.
CREATE TABLE IF NOT EXISTS birthdays (
  phone       TEXT PRIMARY KEY,
  day         INTEGER NOT NULL,
  month       INTEGER NOT NULL,
  last_year   INTEGER,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS birthdays_month ON birthdays(month);
ALTER TABLE personal_coupons ADD COLUMN IF NOT EXISTS pct INTEGER;
ALTER TABLE personal_coupons ADD COLUMN IF NOT EXISTS min_cents INTEGER NOT NULL DEFAULT 0;
ALTER TABLE personal_coupons ADD COLUMN IF NOT EXISTS note TEXT;
ALTER TABLE personal_coupons DROP CONSTRAINT IF EXISTS personal_coupons_kind_check; -- pg-only
ALTER TABLE personal_coupons ADD CONSTRAINT personal_coupons_kind_check CHECK (kind IN ('fidelidade','indicacao','aniversario','manual')); -- pg-only
