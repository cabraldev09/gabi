-- NFS-e (padrão nacional): notas emitidas pelo painel. O certificado fica cifrado em app_state ('_nfse_cert'),
-- com chave que só existe na variável de ambiente NFSE_KEY (vazar o banco não vaza o certificado).
CREATE TABLE IF NOT EXISTS nfse (
  id            BIGSERIAL PRIMARY KEY,
  order_code    TEXT,
  n_dps         BIGINT NOT NULL,
  serie         TEXT NOT NULL,
  env           TEXT NOT NULL,
  status        TEXT NOT NULL,
  chave         TEXT,
  numero        TEXT,
  valor_cents   BIGINT NOT NULL,
  tomador       TEXT,
  descricao     TEXT,
  dps_xml       TEXT,
  nfse_xml      TEXT,
  erro          TEXT,
  email         TEXT,
  email_at      TEXT,
  created_at    TEXT NOT NULL,
  updated_at    TEXT NOT NULL,
  UNIQUE (env, serie, n_dps)
);
CREATE INDEX IF NOT EXISTS nfse_order ON nfse(order_code);
