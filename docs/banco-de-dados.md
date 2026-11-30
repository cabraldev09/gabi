# Banco de dados

SQLite embutido no Node (`node:sqlite`, sem instalar nada), em `server/data/flor.db` (fora do git). Migrações em `server/db/migrations/NNN_nome.sql`, aplicadas sozinhas na ordem ao iniciar o servidor (tabela `migrations`). Nova mudança de estrutura = novo arquivo `003_...sql`, nunca editar um já aplicado.

| Grupo | Tabelas |
|---|---|
| Clientes | `customers` (telefone único com DDI, consentimento de WhatsApp, `opted_out_at`) |
| Pedidos | `orders`, `order_items`, `order_status_log` (quem mudou cada etapa: site, admin ou iFood) |
| Entrega iFood | `deliveries`, `delivery_events` |
| Catálogo | `products`, `coupons` |
| WhatsApp | `message_templates`, `message_outbox` (a fila), `message_events` (histórico), `message_inbound` (respostas) |
| Agenda | `agenda_weekly` (padrão da semana), `agenda_days` (exceções por data), `agenda_settings` (limite diário, horário) |
| Resto do admin | `app_state` (estoque, receitas, promoções, loja: JSON até ganhar tabelas próprias) |

## Como os dados chegam
O site e o admin ainda guardam o estado no navegador (localStorage). `ui_kits/site/sync.js` envia tudo para `POST /api/sync`: na abertura como **carga inicial** (grava o que falta, sem mandar mensagem) e depois a cada mudança. O banco já é a fonte para a automação de WhatsApp, a entrega iFood e a agenda pública (`GET /api/agenda`). O próximo passo natural é o site passar a **ler** do servidor em vez do navegador.

## Inspecionar
```bash
node -e "const {DatabaseSync}=require('node:sqlite');const d=new DatabaseSync('server/data/flor.db');console.table(d.prepare('SELECT code,status,total FROM orders').all())"
```

## Pontos de atenção
- Dinheiro está em `REAL` (como o site). Para contabilidade séria, migrar para centavos inteiros.
- Backup: copie `flor.db` (o modo WAL cria também `-wal` e `-shm`; copie com o servidor parado ou use `sqlite3 .backup`).
- Se o volume crescer ou houver mais de um servidor, migrar para Postgres (o esquema é simples e portável).
