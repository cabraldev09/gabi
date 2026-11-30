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
