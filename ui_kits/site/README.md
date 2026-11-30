# UI kit — Site de vendas

Protótipo click-through do site de encomendas. Compõe só componentes do design system.

Rotas
- Início (`HomeScreen.jsx`): banner de campanha, promoções ativas (vindas do admin), mais pedidos, como encomendar, "Monte sua caixa", fornada da semana.
- Cardápio (`CatalogScreen.jsx`): categorias + calendário (`OrderDateBar.jsx`); avisa quando não dá tempo.
- Produto (`ProductScreen.jsx`).
- Monte sua caixa (`GiftBoxScreen.jsx`): "Para presentear" (tag, cartão opcional) ou "Para mim" (sem tag/cartão).
- Sacola (`CartScreen.jsx`): entrega/retirada, CEP + bairro com taxa, cupom, dia.
- Seus dados (`CheckoutScreen.jsx`): nome, WhatsApp, e-mail, endereço, pagamento.
- Confirmação: Pix copia e cola + prévia da mensagem de WhatsApp e do e-mail enviados.
- Acompanhar / Meus pedidos (`TrackingScreen.jsx`): linha do tempo, mapa do entregador "a caminho"/"chegando", avaliação, cupom de retorno, pedir de novo.
- Como pedir (`InfoScreen.jsx`): tabela de taxa por bairro + FAQ.

Dados
- `store.js`: produtos, promoções, cupons e pedidos em localStorage, compartilhado com `ui_kits/admin`. Templates das mensagens por status.
- `delivery.js`: ateliê no Total Ville 2 (Aeroclube); entrega em todos os bairros: R$ 7,00 + R$ 1,90/km, mínimo R$ 12,90. Distâncias estimadas.
- `Notifications.jsx`: prévias de WhatsApp, e-mail e linha do tempo.

Movimento: transição entre rotas, revelar ao rolar, cards em cascata, toast "na sacola", pulso no botão de WhatsApp (celular), acordeão no FAQ. Tudo desligado com `prefers-reduced-motion`.

Para produção: envio real de WhatsApp (API oficial do WhatsApp Business ou serviço como Z-API/Twilio) e e-mail (Resend, SendGrid), Pix com webhook de confirmação e rastreio por GPS do celular do entregador precisam de backend.
