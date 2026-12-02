# Antes de colocar no ar

Estado atual: o sistema roda inteiro e está testado (testes automatizados + auditoria de layout), **mas nada abaixo que dependa de uma conta sua foi testado de verdade**: iFood, WhatsApp (Meta), Resend e a API da Anthropic só foram exercitados com simuladores.

## 1. Obrigatório
- [ ] **HTTPS** na frente (nginx, Caddy ou o painel da hospedagem) apontando para `127.0.0.1:8080`. Defina `NODE_ENV=production`, `TRUST_PROXY=1`, `COOKIE_SECURE=1` e `PUBLIC_URL=https://seu-dominio`.
- [ ] **Login do admin**: `ADMIN_USER` e `ADMIN_PASSWORD` (mín. 10 caracteres). Em produção o servidor **não sobe** sem eles. Em desenvolvimento o acesso padrão (`flor` / `tangerina`) obriga a trocar a senha no primeiro login.
- [ ] **Pagamento real.** O Pix/cartão do site ainda é simulado. Em produção (`NODE_ENV=production`) o servidor **nunca aprova** pedido sozinho: nasce "aguardando pagamento" e só você confirma em *Pedidos*. Fora de `npm run dev` o pagamento nunca é simulado. Para cobrar de verdade falta integrar a Efí (veja `docs/pagamentos-efi.md`) e um webhook que confirme o pagamento.
- [ ] **Banco**: `server/data/flor.db` fica fora do git. Backup automático diário em `server/data/backups/` (últimas 14), mas **copie para fora do servidor** (outro disco/nuvem).
- [ ] **WhatsApp**: criar o app na Meta, aprovar os 7 modelos (`docs/whatsapp.md`) e configurar o webhook. Sem isso as mensagens ficam em modo simulado.
- [ ] **Conteúdo real**: fotos dos produtos (Admin → Produtos → enviar foto), CEP/endereço do ateliê, número do WhatsApp da loja, textos de privacidade.

## 2. LGPD e consentimento (precisa de revisão jurídica)
- O checkout só envia mensagens a quem **marcou** o aceite, e informa como parar (responder PARAR). PARAR vale para WhatsApp e há link de descadastro no e-mail.
- Coletamos nome, CPF, WhatsApp, e-mail e endereço. O CPF é exigido pelo meio de pagamento; confirme com a Efí.
- Dados vão para: iFood (nome, telefone e endereço da entrega), Meta/WhatsApp (mensagens), Resend (e-mail), Anthropic (conversas atendidas pela IA, se ligada) e o gateway de pagamento.
- Definir e publicar: política de privacidade, prazo de guarda dos dados e como a cliente pede exclusão. Um rascunho de apoio **não é substituto** de orientação jurídica.

## 3. Recomendado
- [ ] Rodar o servidor como serviço (systemd/PM2) com reinício automático e logs.
- [ ] O site usa React e Babel direto no navegador (carrega ~3 MB e compila a cada visita). Para produção vale um passo de *build* (pré-compilar o JSX e usar React em modo produção).
- [ ] Trocar SQLite por Postgres se houver mais de um servidor ou volume alto.
- [ ] Segurança: veja `docs/seguranca.md` (o que está protegido e o que ainda depende de você).
- [ ] Monitorar a aba **Envios** (mensagens que falharam) e o limite diário da IA.
- [ ] Rodar `node scripts/layout-audit.js` a cada mudança de tela e `npm test` a cada mudança de servidor.

## 4. Rodar
```bash
npm run dev      # desenvolvimento: pagamentos SIMULADOS, admin padrão flor/tangerina (troca obrigatória)
npm install
cp .env.example .env   # preencha
set -a; . ./.env; set +a
npm start        # produção/real: pagamento nunca aprova sozinho
```


## E-mail (Resend) — ligado pelo painel

1. Domínio `flordetangerina.app.br` verificado no Resend (registros `resend._domainkey`, `send`, `rsend` e `_dmarc` no registro.br).
2. Remetente: `EMAIL_FROM = Flor de Tangerina <pedidos@flordetangerina.app.br>` (já definido na Vercel; é também o padrão do código).
3. Chave: em **Configurações → Integrações → E-mail (Resend)** cole a chave `re_…` (API Keys → Create API Key, permissão *Full access*). Ela fica cifrada no banco com a `NFSE_KEY` e não volta para o navegador. Se `RESEND_API_KEY` estiver na Vercel, ela tem prioridade.
4. No mesmo cartão: **Verificar domínio agora** e **Enviar teste**.

**Status (02/12/2026):** e-mail ligado em produção pela `RESEND_API_KEY` da Vercel (tem prioridade sobre a chave do painel), remetente `pedidos@flordetangerina.app.br`, domínio verificado e e-mail de teste recebido.
