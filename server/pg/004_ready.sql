-- Pronta entrega: unidades já feitas, com quantidade e validade. O pedido reserva na hora (sem corrida entre duas clientes).
CREATE TABLE IF NOT EXISTS ready_stock (
  id          TEXT PRIMARY KEY,
  product_id  TEXT NOT NULL,
  size        TEXT NOT NULL DEFAULT '',
  flavor      TEXT NOT NULL DEFAULT '',
  qty         INTEGER NOT NULL DEFAULT 0 CHECK (qty >= 0),
  best_until  TEXT,
  note        TEXT,
  updated_at  TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS ready_holds (
  id          BIGSERIAL PRIMARY KEY,
  order_code  TEXT NOT NULL,
  ready_id    TEXT NOT NULL,
  qty         INTEGER NOT NULL,
  released    INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ready_holds_order ON ready_holds(order_code);
