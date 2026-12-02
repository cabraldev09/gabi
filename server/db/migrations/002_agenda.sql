-- Agenda: quando a confeiteira atende ou não.
-- Regra semanal (padrão) + exceções por data + capacidade de pedidos por dia.

CREATE TABLE agenda_weekly (
  weekday  INTEGER PRIMARY KEY CHECK (weekday BETWEEN 0 AND 6),  -- 0 = domingo
  open     INTEGER NOT NULL DEFAULT 1,
  capacity INTEGER                                                -- NULL = usa o padrão geral
);

CREATE TABLE agenda_days (
  date     TEXT PRIMARY KEY,                                      -- YYYY-MM-DD
  open     INTEGER NOT NULL,                                      -- 1 = atende (mesmo se o padrão fecha), 0 = não atende
  capacity INTEGER,                                               -- NULL = usa o da regra semanal
  note     TEXT                                                   -- "Feriado", "Viagem", "Natal: agenda cheia"
);

CREATE TABLE agenda_settings (
  key   TEXT PRIMARY KEY,                                         -- default_capacity, hours_open, hours_close
  value TEXT NOT NULL
);

INSERT INTO agenda_weekly(weekday, open) VALUES (0,0),(1,0),(2,1),(3,1),(4,1),(5,1),(6,1);
INSERT INTO agenda_settings(key, value) VALUES ('default_capacity','8'),('hours_open','09:00'),('hours_close','18:00');
