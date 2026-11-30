// Gateway de pagamento: Efí Bank (Pix + cartão). Tarifas públicas padrão (nov/2026) — confirmar no painel ao abrir a conta.
window.FDT_PAY = {
  provider: 'Efí Bank',
  env: 'sandbox', // 'sandbox' | 'producao'
  maxInstallments: 3, // parcelas sem juros oferecidas à cliente
  minInstallmentValue: 50,
  fees: {
    pix: { fixed: 0, pct: 1.19 },
    card1: { fixed: 0, pct: 3.49 },
    card2to6: { fixed: 0, pct: 3.99 },
    card7to12: { fixed: 0, pct: 4.39 },
  },
  compare: [
    { name: 'Efí Bank', pix: '1,19%', card: '3,49% à vista · 3,99% 2–6× · 4,39% 7–12×', note: 'Escolhido: conta PJ + API Pix e Cobranças, antifraude incluso, cartão cai em até 31 dias' },
    { name: 'Asaas', pix: 'R$ 1,99 fixo', card: '2,99% + R$ 0,49', note: 'Cartão mais barato; Pix fixo pesa em pedidos pequenos' },
    { name: 'Mercado Pago', pix: '0,99%', card: '3,98% (30 dias) a 4,98% (na hora)', note: 'Pix mais barato em pedidos abaixo de ~R$ 200' },
    { name: 'Stripe', pix: '1,19% (por convite)', card: '3,99% + R$ 0,39', note: 'Ótima API, Pix restrito' },
    { name: 'PagBank', pix: 'até 1,89%', card: '3,19% a 4,99% + R$ 0,40', note: 'Taxas variam por prazo' },
  ],
  fee(amount, method, installments = 1) {
    const f = method === 'pix' ? this.fees.pix : installments > 6 ? this.fees.card7to12 : installments > 1 ? this.fees.card2to6 : this.fees.card1;
    return Math.round((f.fixed + amount * f.pct / 100) * 100) / 100;
  },
  installmentsFor(total) {
    const n = Math.max(1, Math.min(this.maxInstallments, Math.floor(total / this.minInstallmentValue)));
    return Array.from({ length: n }, (_, i) => i + 1);
  },
  brand(num) {
    const n = num.replace(/\D/g, '');
    if (/^4/.test(n)) return 'Visa';
    if (/^(5[1-5]|2[2-7])/.test(n)) return 'Mastercard';
    if (/^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/.test(n)) return 'Elo';
    if (/^3[47]/.test(n)) return 'Amex';
    if (/^(606282|3841)/.test(n)) return 'Hipercard';
    return '';
  },
};
