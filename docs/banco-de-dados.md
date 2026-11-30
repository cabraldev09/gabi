# Banco de dados

SQLite embutido no Node (`node:sqlite`, sem instalar nada), em `server/data/flor.db` (fora do git). Migrações em `server/db/migrations/NNN_nome.sql`, aplicadas sozinhas na ordem ao iniciar o servidor (tabela `migrations`). Nova mudança de estrutura = novo arquivo `003_...sql`, nunca editar um já aplicado.

| Grupo | Tabelas |
|---|---|
| Admin | `admin_users` (senha com scrypt), `sessions` (só o hash do cookie fica no banco) |
| Clientes | `customers` (telefone único com DDI; aceite e PARAR separados para WhatsApp e e-mail) |
| Pedidos | `orders` (dinheiro em **centavos inteiros**, `track_token` do link de acompanhamento, `delivery_date` em ISO), `order_items`, `order_status_log` (quem mudou cada etapa: site, admin ou iFood), `reviews` (aceite da cliente + aprovação da loja) |
| Entrega iFood | `deliveries` (custo estimado e final), `delivery_events` |
| Catálogo | `products`, `coupons` (o estado vivo está em `app_state`; estas são projeções) |
| Mensagens | `message_templates`, `message_outbox` (fila de WhatsApp **e e-mail**), `message_events` (histórico), `message_inbound` |
| Agente de IA | `conversations`, `chat_messages` (com a avaliação da equipe), `agent_examples`, `agent_config_history` |
| Agenda | `agenda_weekly`, `agenda_days`, `agenda_settings` |
| Resto | `app_state` (JSON com **versão** por chave: estoque, receitas, promoções, loja, configuração da IA), `uploads` (fotos) |

## Como os dados chegam
O **servidor é a fonte de verdade**.
- **Site (cliente):** lê vitrine, agenda e estoque de `GET /api/public/state`. O navegador manda só "o quê" (produto, tamanho, sabor, quantidade, dia); o **servidor calcula** preço, taxa de entrega (cotação do iFood assinada), cupom, estoque e disponibilidade da data em `POST /api/orders`. A cliente guarda no aparelho apenas código + token dos próprios pedidos.
- **Admin:** entra com usuário e senha (cookie `HttpOnly`), lê `GET /api/admin/state` e envia só o que mudou (`PUT /api/admin/state/:chave` com número de versão; `PUT /api/admin/orders/:código`). Se outra aba alterou a mesma coisa antes, o servidor responde 409 e a tela se atualiza. A tela consulta o servidor a cada 4 s.
- Nenhum dado de cliente fica no `localStorage` do admin.

## Inspecionar
```bash
node -e "const {DatabaseSync}=require('node:sqlite');const d=new DatabaseSync('server/data/flor.db');console.table(d.prepare('SELECT code,status,total_cents/100.0 AS total FROM orders').all())"
```

## Pontos de atenção
- Dinheiro no banco é **centavos inteiros** (`*_cents`); o JSON do pedido segue em reais, como o site.
- Backup: o servidor grava uma cópia consistente por dia em `server/data/backups/` (últimas 14) e há o botão/rota de backup imediato no admin. **Copie para fora do servidor.** Para restaurar, pare o servidor e substitua `flor.db` pela cópia.
- Se o volume crescer ou houver mais de um servidor, migrar para Postgres (o esquema é simples e portável).
