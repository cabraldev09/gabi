# Automação de WhatsApp

A cada mudança de etapa do pedido, o **servidor** (não o navegador) monta a mensagem e a envia pelo **WhatsApp e por e-mail**, mesmo com o admin fechado. Quem escreve de volta é atendido pelo **agente de IA** (`docs/agente-ia.md`).

```
site/admin (navegador) ──/api/sync──▶ servidor ──▶ banco (SQLite)
                                          │            │
                          muda a etapa?   ▼            ▼
iFood (webhook) ─────────────────▶ orders.js ──▶ message_outbox (fila)
                                                       │  worker a cada 3 s
                                                       ▼
                                   whatsapp.js (Meta Cloud API | simulado)
                                                       │
                       /api/whatsapp/webhook ◀─ entregue · lida · falhou · "PARAR"
```

## Regras que o sistema aplica

| Regra | Como funciona |
|---|---|
| **Consentimento** | Só envia a quem marcou "Quero receber o andamento…" no checkout (vale para WhatsApp e e-mail). Sem marcar: a mensagem fica como *Não enviada* (motivo visível na aba Envios). |
| **PARAR** | Se a cliente responder `PARAR`, `SAIR` ou `STOP`, nunca mais recebe. Só um pedido novo, com o aceite marcado de novo, reativa. |
| **Uma vez só** | Chave `pedido\|etapa\|canal` é única: reenviar a mesma etapa, "voltar etapa" ou sincronizar de novo não duplica. |
| **Telefone** | Normaliza para o padrão internacional (`55` + DDD + número). Inválido: não envia. |
| **Tentativas** | Erro temporário (rede, 429, 5xx): tenta de novo após 1 min, 5 min e 30 min; a 4ª falha é definitiva. Erro 4xx (número inválido etc.) falha na hora. Botão **Reenviar** na aba Envios. |
| **Status** | `Na fila → Enviada → Entregue → Lida` (ou `Falhou`). Nunca volta atrás. |
| **Canal desligado** | Desligar o WhatsApp de uma etapa em *Mensagens* impede a geração da mensagem. |
| **Link do pedido** | A mensagem leva `/pedido/FT-1046?t=<token>`: abre o acompanhamento direto. O token é aleatório e impede adivinhar pedidos pelo código. |
| **E-mail** | Mesmo texto da etapa, sem emoji, com botão "Acompanhar pedido" e link de descadastro assinado. Provedor: Resend (`RESEND_API_KEY` + `EMAIL_FROM`); sem isso, simulado. |
| **Carga inicial** | Ao abrir o admin/site, os pedidos existentes são gravados **sem** mandar mensagem. |

## Etapas que geram mensagem

`recebido → confirmado → producao → pronto → a_caminho → chegando → entregue`.
As etapas `a_caminho`, `chegando` e `entregue` são movidas pelo **iFood** (webhook), sem ninguém abrir o admin.

## Conectar o WhatsApp de verdade (Meta Cloud API)

1. Em [Meta for Developers](https://developers.facebook.com/), crie um app e adicione o produto **WhatsApp**; registre e verifique o número da loja.
2. Gere um **token permanente** (usuário do sistema) e anote o *Phone number ID* e o *App secret*.
3. Cadastre os **7 modelos** abaixo (categoria **Utilidade**, idioma **Português (BR)**) e espere a aprovação.
4. Defina no servidor (veja `.env.example`):
   `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`.
5. No app da Meta, configure o webhook para `https://SEU-DOMINIO/api/whatsapp/webhook` com o mesmo `WHATSAPP_VERIFY_TOKEN` e assine o campo `messages`.
6. Reinicie. Em *Configurações* o cartão do WhatsApp passa a mostrar "Conectado".

### Por que modelos aprovados?
Mensagem que a **empresa** inicia fora da janela de 24 h exige modelo aprovado. Por isso, no modo padrão (`WHATSAPP_SEND_MODE=template`) o servidor envia o modelo com as variáveis. **Consequência importante:** o texto que você edita em *Mensagens* vale para o e-mail e para a prévia, mas o WhatsApp usa o texto aprovado na Meta. Mudou o texto? Cadastre um modelo novo e informe o nome na tabela `message_templates.meta_template`. (`WHATSAPP_SEND_MODE=text` envia o texto editado, mas só chega se a cliente tiver falado com a loja nas últimas 24 h.)

### Modelos para cadastrar
A Meta não aceita variável no começo nem no fim do texto: por isso cada modelo abre e fecha com texto fixo. Nome · variáveis (`{{1}}`, `{{2}}`…).

| Nome | Texto |
|---|---|
| `ft_pedido_recebido` | `Oi, {{1}}! Recebemos seu pedido {{2}}: {{3}}. Total: {{4}}. Dia: {{5}}. Assim que o pagamento for confirmado, ele entra na nossa agenda. Acompanhe aqui: {{6}} Qualquer dúvida, é só responder.` |
| `ft_pagamento_confirmado` | `Oi, {{1}}! Pagamento confirmado: seu pedido {{2}} já está na nossa agenda para {{3}}. Obrigada!` |
| `ft_em_producao` | `Oi, {{1}}! Seu pedido {{2}} já está sendo preparado. Feito à mão, com calma, do jeito que tem que ser.` |
| `ft_pedido_pronto` | `Oi, {{1}}! Seu pedido {{2}} está pronto e embalado. {{3}} Qualquer dúvida, é só responder.` |
| `ft_saiu_para_entrega` | `Saiu para entrega! Seu pedido {{1}} está indo para {{2}} e chega em cerca de {{3}}. Acompanhe: {{4}} Qualquer dúvida, é só responder.` |
| `ft_chegando` | `Oi, {{1}}! Estamos chegando: faltam {{2}}. Seu código de entrega é {{3}}. É só dizer ao motoboy.` |
| `ft_entregue` | `Entregue! Obrigada, {{1}}. Conta pra gente o que achou: {{2}} Sua avaliação ajuda muito.` |

Variáveis: `nome` = primeiro nome, `pedido` = código (FT-1046), `itens` = lista em uma linha, `total`, `data` (dia da entrega/retirada), `endereco`, `tempo`, `codigo` = código de entrega, `link`, `proximo` = frase de entrega/retirada. Mudar a ordem exige alterar `META` em `server/messages.js`.

## Testar sem a Meta
Sem as variáveis, o servidor usa o **modo simulado**: grava e "envia" no log, e simula entregue → lida. A aba **Envios** mostra tudo igual ao real. Testes automatizados: `npm test`.

## Antes de ir ao ar
- O admin de hoje tem login só no navegador (`flor` / `tangerina`) e a API não exige autenticação. **Não exponha o servidor na internet assim**: coloque autenticação (sessão) nas rotas `/api/sync`, `/api/outbox`, `/api/agenda` (POST) e `/api/delivery/*`, e deixe públicos só os webhooks (que já validam assinatura) e a cotação.
- Faça backup do arquivo do banco (`server/data/flor.db`) ou migre para um banco gerenciado.
- Peça orientação jurídica sobre LGPD e o texto do aceite no checkout.
