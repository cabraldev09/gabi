-- 006 · endurecimento (revisão de segurança)
-- Quem pediu para parar de receber e-mail é por ENDEREÇO (o e-mail do pedido é de quem faz o pedido, não do cadastro de telefone).
CREATE TABLE email_optouts (
  email TEXT PRIMARY KEY,
  at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);
