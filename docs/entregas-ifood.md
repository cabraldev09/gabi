# Entregas com motoboy iFood (Entrega Fácil)

Pedidos feitos no site da Flor de Tangerina usam a logística do iFood pelo **módulo Shipping** da Merchant API (`https://merchant-api.ifood.com.br`). Para pedidos que nasceram no app iFood, o fluxo é o Sob Demanda (`POST /shipping/v1.0/orders/{orderId}/requestDriver`).

## Pré-requisitos
- Loja cadastrada no iFood (merchantId) e Entrega Fácil habilitado.
- Aplicativo no Portal do Desenvolvedor iFood (client_id / client_secret), autenticação OAuth.

## Fluxo usado no admin
1. **Cotar**: `GET /shipping/v1.0/merchants/{merchantId}/deliveryAvailabilities` com o endereço → disponibilidade, preço (original, desconto, final) e janela de tempo.
2. **Pedir motoboy**: `POST /shipping/v1.0/merchants/{merchantId}/order` com itens, endereço e cliente. Assíncrono: chegam eventos de confirmação e alocação do entregador.
3. **Eventos** (polling ou webhook): motoboy alocado, chegou na loja, saiu, chegou no destino, concluído. Cada um muda o status do pedido no site e dispara as mensagens automáticas.
4. **Rastreio**: liberado depois da alocação do entregador, consulta a cada 30 s → mapa da cliente.
5. **Entrega Segura**: `GET /shipping/v1.0/orders/{orderId}/safeDelivery` para o código de confirmação.
6. **Cancelar**: `POST /shipping/v1.0/orders/{orderId}/cancel` (antes do aceite).

Confirme nomes de campos e endpoints na documentação oficial ao credenciar o app: o protótipo simula as respostas.

## Como está integrado neste projeto

- **Sem tabela de bairros.** Na sacola a cliente informa CEP e endereço; o site pergunta ao iFood o preço e o tempo e cobra exatamente esse valor de entrega.
- `server/index.js`: servidor Node (sem dependências) que serve o site e a API `/api/delivery/*`. Guarda as chaves do iFood só em variáveis de ambiente (`.env.example`), nunca no navegador.
- `server/ifood.js`: cliente real (OAuth `client_credentials` com cache do token, cotação, pedido, Entrega Segura, cancelamento, webhook com assinatura HMAC). Todos os caminhos ficam no objeto `EP`; nomes de campos ficam nos mapeadores. **Confirme ambos na documentação oficial ao credenciar o app**: foram escritos a partir deste documento, sem acesso a uma conta iFood.
- `server/mock.js`: simulador com o mesmo contrato (usado quando as variáveis do iFood não existem). Preço sai do CEP; o ciclo da entrega avança com o tempo.
- `ui_kits/site/ifood.js` (`window.FDT_IFOOD`): usado pelo site, pelo admin e pelo app do entregador. Sem servidor, simula no navegador.

Rodar:

```bash
node server/index.js            # http://127.0.0.1:8080, entrega simulada
IFOOD_CLIENT_ID=… IFOOD_CLIENT_SECRET=… IFOOD_MERCHANT_ID=… node server/index.js   # iFood real
```

Fluxo: cotar na sacola → pedido pago → admin "Motoboy iFood" → *Pedir motoboy* → o servidor chama o iFood; eventos chegam em `POST /api/ifood/webhook` e o admin consulta `GET /api/delivery/:pedido` a cada 3 s para avançar o status (e disparar as mensagens). Pontos a calibrar em produção: coordenadas do ateliê (`ATELIE_LAT/LNG`), geocodificação (Nominatim por padrão, ou `GEOCODER_URL`), e trocar `server/data/deliveries.json` por banco de dados.
