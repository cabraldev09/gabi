-- Erros do site, do painel e do servidor (sem dados pessoais), agrupados por mensagem e dia.
CREATE TABLE IF NOT EXISTS app_errors (
  id          BIGSERIAL PRIMARY KEY,
  day         TEXT NOT NULL,
  source      TEXT NOT NULL,
  message     TEXT NOT NULL,
  place       TEXT,
  count       INTEGER NOT NULL DEFAULT 1,
  first_at    TEXT NOT NULL,
  last_at     TEXT NOT NULL,
  UNIQUE (day, source, message)
);
