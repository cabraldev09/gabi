-- Contatos que chegam pelo site e não são pedidos: lista de espera (produto esgotado) e encomenda especial (orçamento).
CREATE TABLE IF NOT EXISTS leads (
  id          BIGSERIAL PRIMARY KEY,
  kind        TEXT NOT NULL CHECK (kind IN ('waitlist','quote','empresa')),
  status      TEXT NOT NULL DEFAULT 'novo' CHECK (status IN ('novo','contatado','fechado','descartado')),
  name        TEXT NOT NULL,
  phone       TEXT NOT NULL,
  email       TEXT,
  product_id  TEXT,
  data        TEXT NOT NULL DEFAULT '{}',
  note        TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS leads_status ON leads(kind, status, created_at);
