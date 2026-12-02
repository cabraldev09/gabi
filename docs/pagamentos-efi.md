# Pagamentos reais pela Efí Bank

O site cobra de verdade pela Efí assim que as credenciais são colocadas no painel
(**Configurações → Integrações → Efí Bank**). Nada vai para a Vercel: Client ID, Client Secret, chave Pix,
identificador de conta e o certificado .p12 ficam **cifrados no banco** (chave `NFSE_KEY`) e nunca voltam ao navegador.

## Como funciona
- **Pix**: o pedido gera uma cobrança na Efí (`PUT /v2/cob/:txid`, vale 30 min) e a cliente vê o **QR Code real** e o
  copia-e-cola. O pedido vira "confirmado" sozinho quando o pagamento cai, por 3 caminhos — sempre conferindo na Efí
  (`GET /v2/cob/:txid`), nunca confiando só no aviso:
  1. a tela de confirmação consulta a cada 5 s;
  2. o webhook (`/api/efi/webhook?hmac=…&ignorar=`), registrado pelo botão **Registrar webhook**;
  3. uma varredura a cada 2 min dos Pix das últimas 2 h.
  Valor recebido menor que o devido não confirma. Se o Pix vence, a cliente toca em **Gerar novo Pix**.
- **Cartão**: o número do cartão vai **só para a Efí**, pela biblioteca oficial `payment-token-efi@3.5.0`
  (versão fixa, conferida por SRI). O servidor recebe só o token e cobra (`POST /v1/charge/one-step`).
  Recusado → a cliente vê o motivo e **nenhum pedido é criado**. Aprovado → pedido confirmado na hora.
- **Sem a Efí ligada**: o Pix fica manual (a confeitaria manda a chave pelo WhatsApp) e o cartão não aparece.
- **Parcelas**: limite e parcela mínima em **Pagamentos** (o servidor respeita).

## Passo a passo
1. Na conta Efí: **API → Aplicações → Criar aplicação**, ative **API Pix** (cobranças, leitura, webhook) e
   **API de Emissão de cobranças**. Copie Client ID e Client Secret.
2. **API → Meus certificados**: gere o certificado do ambiente e envie o .p12 no painel.
3. Informe a chave Pix da conta e o identificador de conta (**API → Introdução**).
4. **Homologação primeiro**: Pix de R$ 0,01 a R$ 10,00 confirma sozinho; cartão de teste com final 4–9 aprova,
   final 1–3 recusa. Toque em **Testar conexão** e **Registrar webhook**.
5. Troque para **Produção** com as credenciais e o certificado de produção, faça um Pix de R$ 1,00 de verdade e confira.

## Tarifas (referência)
Pix 1,19% · cartão à vista 3,49% · 2–6× 3,99% · 7–12× 4,39% (confirmar na conta).
