# Segurança

Revisão feita por um segundo revisor independente (lendo o código sem o contexto de quem escreveu). Os 12 achados confirmados e os 6 prováveis foram corrigidos e cada um tem teste (`npm test`).

## O que está protegido
| Área | Proteção |
|---|---|
| Preço | O navegador só diz *o quê* e *quando*. O servidor calcula preço, entrega (cotação do iFood assinada com HMAC), cupom, estoque e data. Caixa/itens com chave estranha (`constructor`, `__proto__`), valores não finitos ou total ≤ 0 são recusados |
| Admin | Senha com scrypt, cookie `HttpOnly` + `SameSite=Strict` (+ `Secure` com HTTPS), cabeçalho `X-FDT` e checagem de `Origin` (CSRF), troca obrigatória da senha padrão, sessões encerradas ao trocar a senha |
| Força bruta | Limite **por IP** (10 erros → bloqueio) e espera crescente a cada erro. Não há trava por usuário: ninguém consegue bloquear a dona da loja de fora |
| IP real | Atrás de proxy só vale o IP anexado pelo **seu** proxy (último hop do `X-Forwarded-For`); o valor escrito pelo cliente não burla limites |
| Clientes | Pedido de outra pessoa com o mesmo telefone **não** muda nome, CPF, e-mail nem desfaz o PARAR. Reativar o WhatsApp só respondendo **SIM** (prova de que o celular é dela) |
| E-mail | Consentimento por pedido, para o e-mail daquele pedido. Descadastro por link assinado **por endereço** (`email_optouts`) |
| Novidades e promoções | Consentimento **separado**, desmarcado por padrão (checkout ou "Meus pedidos"). Só quem marcou entra nas campanhas. Descadastro de e-mail, PARAR no WhatsApp ou desligar em "Meus pedidos" tira da lista; um pedido novo nunca reativa |
| Mensagens | Nome nas mensagens só com letras (sem link/texto livre); só o primeiro nome é usado |
| Webhooks | iFood e Meta validados por HMAC sobre os **bytes** recebidos. iFood sem `IFOOD_WEBHOOK_SECRET` é **recusado** (nunca aceito aberto); o modo simulado não recebe webhook |
| Pagamento | Só é simulado com `PAYMENTS_MODE=simulated` (`npm run dev`). O padrão nunca aprova pedido sozinho |
| Agenda | Pedido não pago libera a vaga em 30 min; ninguém lota a agenda sem pagar |
| Cupom | O pedido confere de verdade; `/api/coupons/apply` não revela se um CPF/telefone já comprou |
| Erros | 5xx nunca devolve código interno; corpo grande responde 413; limites de tamanho e memória nos contadores |
| IA | Teto por conversa, por dia e **por hora (global)**; só consulta o pedido do próprio número; sem ferramenta que altere dinheiro |
| Arquivos | Lista de permissão de pastas; fotos só JPG/PNG/WebP validadas pelos bytes; CSP, `nosniff`, `X-Frame-Options: DENY` |

## O que ainda depende de você
- HTTPS na frente e `NODE_ENV=production` (veja `docs/lancamento.md`).
- Integração real de pagamento (Efí) e do webhook de confirmação.
- Política de privacidade e retenção de dados (LGPD) com orientação jurídica.
- Copiar os backups para fora do servidor.
- iFood, WhatsApp (Meta), Resend e Anthropic **não foram testados com contas reais** — só com simuladores.
