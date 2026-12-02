-- Clientes (CRM), consentimento de novidades (separado do andamento do pedido), campanhas e orçamento de empresas.
ALTER TABLE customers ADD COLUMN IF NOT EXISTS marketing_optin INTEGER NOT NULL DEFAULT 0;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS marketing_at TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS marketing_out_at TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS tags TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS note TEXT;
CREATE TABLE IF NOT EXISTS campaigns (
  id          BIGSERIAL PRIMARY KEY,
  title       TEXT NOT NULL,
  subject     TEXT NOT NULL,
  body        TEXT NOT NULL,
  audience    TEXT NOT NULL DEFAULT '{}',
  status      TEXT NOT NULL DEFAULT 'rascunho',
  counts      TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  sent_at     TEXT
);
ALTER TABLE leads DROP CONSTRAINT IF EXISTS leads_kind_check; -- pg-only
ALTER TABLE leads ADD CONSTRAINT leads_kind_check CHECK (kind IN ('waitlist','quote','empresa')); -- pg-only
