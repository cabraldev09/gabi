# Pagamentos — Efí Bank (Pix + cartão)

Tarifas públicas padrão (nov/2026): Pix via API 1,19% · cartão à vista 3,49% · 2–6× 3,99% · 7–12× 4,39% · cartão cai em até 31 dias. Antifraude incluso, sem mensalidade.

## APIs
- Pix: `https://pix.api.efipay.com.br` (homologação `https://pix-h.api.efipay.com.br`) — exige certificado .p12 (mTLS) + OAuth (Client ID/Secret).
- Cobranças (cartão): `https://cobrancas.api.efipay.com.br` (homologação `https://cobrancas-h.api.efipay.com.br`).
- SDK oficial Node: `npm i sdk-node-apis-efi`.

## Fluxo
1. Site envia o pedido ao servidor (credenciais nunca no navegador).
2. Pix: `POST /v2/cob` (valor, CPF, expiração 1800 s) → `GET /v2/loc/{id}/qrcode` → QR + copia e cola.
3. Cartão: no navegador, a lib JS da Efí gera o `payment_token` a partir dos dados do cartão; o servidor faz `POST /v1/charge/one-step` com o token, parcelas e dados do pagador (nome, CPF, e-mail, telefone, endereço).
4. Webhook `/api/efi/webhook` recebe Pix pago e mudanças da cobrança → pedido vai para "confirmado" → mensagens automáticas.

## Checklist
- [ ] Abrir conta PJ Efí e gerar aplicação com escopos API Pix e API Cobranças
- [ ] Baixar certificado .p12 de homologação e testar
- [ ] Cadastrar chave Pix e webhook
- [ ] Trocar para produção
