// Criação de pedido (público). Tudo que vale dinheiro é calculado AQUI: preço, taxa de entrega, cupom, estoque, data.
const { cents, reais, clean, priceItems, applyCoupon, dayState, todayISO, addDays, dayLabel, shared } = require('./catalog');
const { httpError } = require('./http');
const crypto = require('crypto');

const cpfValid = (v) => { const n = String(v).replace(/\D/g, ''); if (n.length !== 11 || /^(\d)\1+$/.test(n)) return false; const dv = (len) => { let s = 0; for (let i = 0; i < len; i++) s += +n[i] * (len + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; }; return dv(9) === +n[9] && dv(10) === +n[10]; };
const NAME = /^[\p{L}\p{M}][\p{L}\p{M} .'’-]{2,79}$/u;   // só letras: sem link, número, @ ou símbolo no nome (o nome vai nas mensagens)
const validDay = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;   // recusa 2027-02-30
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

function create({ db, orders, quote, simulated, rewards = null, ready = null, efi = null, payLimits = async () => ({}), now = () => Date.now() }) {
  async function nextCode() {
    const maxRow = await db.prepare("SELECT MAX(CAST(SUBSTRING(code FROM 4) AS INTEGER)) m FROM orders").get();
    const seq = Math.max(Number(await orders.getState('seq', 0)) || 0, (maxRow.m || 1000) + 1);
    await orders.putState('seq', seq + 1);
    return 'FT-' + seq;
  }

  async function createOrder(b) {
    b = b || {};
    const c = b.customer || {};
    const name = clean(c.name, 80), email = String(c.email || '').trim().toLowerCase().slice(0, 254), cpf = String(c.cpf || '').replace(/\D/g, '');
    if (!NAME.test(name)) throw httpError(400, 'Informe seu nome completo, só com letras.');
    if (!cpfValid(cpf)) throw httpError(400, 'CPF inválido. Confira os números.');
    if (!orders.normPhone(c.whatsapp).valid) throw httpError(400, 'WhatsApp inválido. Use DDD + número.');
    if (!EMAIL.test(email)) throw httpError(400, 'E-mail inválido.');
    const mode = b.mode === 'Entrega' ? 'Entrega' : b.mode === 'Retirada no ateliê' ? 'Retirada no ateliê' : b.mode === 'Digital' ? 'Digital' : null;
    if (!mode) throw httpError(400, 'Escolha entrega ou retirada.');
    const pay = b.pay === 'Cartão de crédito' ? 'Cartão de crédito' : 'Pix';

    return db.tx(async () => {
      const state = { products: await orders.getState('products', []), recipes: await orders.getState('recipes', {}), ingredients: await orders.getState('ingredients', []), stockAuto: await orders.getState('stockAuto', true) };
      if (ready) state.ready = await ready.available(state.products);
      const items = priceItems(b.items, state);
      const digital = items.every((i) => i.digital);
      if (!digital && items.some((i) => i.digital)) throw httpError(400, 'O vale-presente é comprado separado dos doces.');
      if (digital !== (mode === 'Digital')) throw httpError(400, digital ? 'Vale-presente é digital: não precisa de entrega.' : 'Escolha entrega ou retirada.');
      if (digital && rewards && !(await rewards.config()).giftcard) throw httpError(409, 'A venda de vale-presente está pausada no momento.');

      // data: precisa estar aberta, com vaga e respeitar o prazo de produção do item mais demorado (vale digital não tem data)
      const today = todayISO(now());
      const date = digital ? today : String(b.date || '');
      if (!digital) {
      if (!validDay(date)) throw httpError(400, 'Escolha o dia da entrega ou retirada.');
      const lead = Math.max(...items.map((i) => i.lead));
      if (date < addDays(today, lead)) throw httpError(409, `Esse dia não dá tempo: precisamos de ${lead} dias de antecedência.`, { code: 'DATE' });
      if (date > addDays(today, 120)) throw httpError(400, 'Data distante demais.');
      const agenda = await orders.getAgenda();
      const takenMap = await orders.takenByDate(date);
      const taken = takenMap[date] || 0;
      const ds = dayState(agenda, date, taken);
      if (!ds.open) throw httpError(409, ds.note ? `Não atendemos neste dia (${ds.note}).` : 'Não atendemos neste dia.', { code: 'DATE' });
      const allReady = items.every((i) => i.ready);
      if (ds.full && !allReady) throw httpError(409, 'Esse dia lotou. Escolha outro, por favor.', { code: 'DATE' });   // pronta entrega já está feita: não ocupa vaga de produção
      if (date === today) {   // para hoje: só pronta entrega, e com tempo de separar antes de fechar
        const [hh, mm] = String((agenda.hours && agenda.hours.close) || '18:00').split(':').map(Number);
        const limit = hh * 60 + (mm || 0) - 30, local = new Date(now() - 4 * 3600e3);
        const label = Math.floor(limit / 60) + 'h' + (limit % 60 ? String(limit % 60).padStart(2, '0') : '');
        if (local.getUTCHours() * 60 + local.getUTCMinutes() > limit) throw httpError(409, `Pedidos para hoje vão até as ${label}. Escolha amanhã.`, { code: 'DATE' });
      }
      const shop = await orders.getState('shop', {});
      if (items.some((i) => i.natal) && shop.cutoff) { const [d, m] = String(shop.cutoff).split('/').map(Number); if (d && m && today > `${today.slice(0, 4)}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`) throw httpError(409, `As encomendas de Natal fecharam em ${shop.cutoff}.`, { code: 'NATAL' }); }

      }

      // taxa de entrega: só vale o preço que o iFood cotou (selo assinado), para este CEP e endereço
      const address = clean(b.address, 200), cep = String(b.cep || '').replace(/\D/g, '').slice(0, 8);
      let feeCents = 0, delivery = null;
      if (mode === 'Entrega') {
        if (address.length < 5 || cep.length !== 8) throw httpError(400, 'Informe CEP e endereço da entrega.');
        const qv = quote.verify(b.quoteToken, { cep, address });
        if (!qv) throw httpError(409, 'A cotação da entrega expirou. Confirme o endereço de novo.', { code: 'QUOTE' });
        feeCents = qv.finalCents; delivery = { provider: 'iFood', quoteId: qv.quoteId, km: qv.eta ? qv.km : qv.km, eta: qv.eta, quote: { final: reais(qv.finalCents), eta: qv.eta, km: qv.km } };
      }

      const subtotalCents = items.reduce((s, i) => s + i.priceCents * i.qty, 0);
      let discountCents = 0, coupon = '', reward = null, rewardApply = null;
      const rw = b.coupon && rewards ? await rewards.resolve(b.coupon, { phone: orders.normPhone(c.whatsapp).digits, returning: await orders.returning({ cpf, phone: c.whatsapp }), subtotalCents, feeCents, digitalOnly: digital }) : null;
      if (rw) {   // vale-presente, cupom de fidelidade/indicação ou código de amiga
        if (!rw.ok) throw httpError(409, rw.msg, { code: 'COUPON' });
        discountCents = Math.min(rw.discountCents, subtotalCents + feeCents); reward = { kind: rw.kind, code: rw.code, value: reais(discountCents) }; rewardApply = rw.apply;
      } else if (b.coupon) {
        if (digital) throw httpError(409, 'Cupom não vale para vale-presente.', { code: 'COUPON' });
        const coupons = await orders.getState('coupons', []);
        const r = applyCoupon(b.coupon, { subtotalCents, feeCents, returning: await orders.returning({ cpf, phone: c.whatsapp }), coupons, today });
        if (!r.ok) throw httpError(409, r.msg, { code: 'COUPON' });
        discountCents = Math.min(r.discountCents, subtotalCents + feeCents); coupon = r.coupon.code;
        await orders.putState('coupons', coupons.map((x) => (x.code === coupon ? { ...x, used: (x.used || 0) + 1 } : x)));
      }
      const totalCents = Math.max(0, subtotalCents + feeCents - discountCents);
      const paidByVale = totalCents === 0 && reward && reward.kind === 'vale';   // o vale cobriu tudo: não há o que pagar
      if (!Number.isInteger(totalCents) || (totalCents <= 0 && !paidByVale)) throw httpError(400, 'Pedido inválido.');
      const split = !digital && !!b.split && totalCents >= 30000;
      const depositCents = split ? Math.round(totalCents / 2) : null;

      // pagamento: enquanto o gateway real (Efí) não estiver ligado, só o modo simulado aprova cartão
      const lim = (await payLimits()) || {};
      const inst = pay === 'Cartão de crédito' ? Math.min(Number(lim.maxInstallments) || 12, Math.max(1, Number(b.installments) | 0 || 1)) : 1;
      const isCard = pay === 'Cartão de crédito';
      let payFee = 0; try { payFee = shared.FDT_PAY.fee(reais(totalCents), isCard ? 'card' : 'pix', inst); } catch { /* sem taxa */ }
      // pagamento real (Efí): cartão exige a Efí ligada; Pix sem Efí fica manual (a confeitaria manda a chave)
      const live = !simulated && !paidByVale ? (efi ? await efi.state() : { pix: false, card: false }) : null;
      if (live && isCard && !live.card) throw httpError(409, 'O pagamento com cartão ainda não está disponível. Use o Pix.', { code: 'CARD_OFF' });
      const dueCents = depositCents != null ? depositCents : totalCents;
      const code = await nextCode();
      let cardRes = null;
      if (live && isCard) cardRes = await efi.payCard({ code, customer: { name, cpf: c.cpf, whatsapp: c.whatsapp, email } }, dueCents, { ...(b.card || {}), installments: inst });   // recusado → erro e nada é gravado
      const approved = paidByVale || (simulated && isCard) || !!(cardRes && cardRes.approved);
      if (ready && items.some((i) => i.ready)) await ready.reserve(code, items);   // baixa as unidades prontas (falha se alguém levou antes)
      if (rewardApply) await rewardApply(code);   // reserva o saldo do vale / marca o cupom pessoal / registra a indicação
      const order = {
        code, createdAt: new Date(now()).toISOString().slice(0, 16),
        customer: { name, cpf: c.cpf ? String(c.cpf).slice(0, 14) : '', whatsapp: String(c.whatsapp).slice(0, 20), email, optin: c.optin === true, ...(c.marketing === true ? { marketing: true } : {}) },
        items: items.map(({ id, name: n, size, flavor, price, qty, giftcard, ready: rd }) => ({ id, name: n, size, flavor, price, qty, ...(giftcard ? { giftcard } : {}), ...(rd ? { ready: rd } : {}) })),
        mode, addressBase: mode === 'Entrega' ? address : '', cep: mode === 'Entrega' ? cep : '', address: mode === 'Entrega' ? address + (clean(b.complement, 80) ? ' · ' + clean(b.complement, 80) : '') : '',
        delivery, subtotal: reais(subtotalCents), fee: reais(feeCents), discount: reais(discountCents), coupon, total: reais(totalCents), deposit: depositCents == null ? null : reais(depositCents),
        date: digital ? 'Vale digital' : dayLabel(date), dateISO: digital ? null : date, pay: paidByVale ? 'Vale-presente' : pay, reward,
        payment: { gateway: paidByVale ? 'vale' : simulated ? 'simulado' : live && (isCard || live.pix) ? 'efi' : 'manual', ...(cardRes ? { chargeId: cardRes.chargeId } : {}), method: paidByVale ? 'VALE' : isCard ? 'CREDIT_CARD' : 'PIX', installments: inst, brand: isCard ? clean(b.card && b.card.brand, 20) : '', last4: isCard ? String((b.card && b.card.last4) || '').replace(/\D/g, '').slice(-4) : '', fee: payFee, status: approved ? 'CONFIRMED' : 'PENDING' },
        notes: clean(b.notes, 300), status: approved ? 'confirmado' : 'recebido',
        gift: (items.find((i) => i.gift) || {}).gift || null, deliveryCode: String(crypto.randomInt(1000, 10000)),
      };
      if (rewards && c.birthday) await rewards.saveBirthday(c.whatsapp, c.birthday);   // opcional: dia/mês para o cupom de aniversário
      const r = await orders.syncOrder(order, { source: 'site' });
      if (cardRes) await efi.recordCard(code, dueCents, cardRes);
      let pix = null;
      if (live && !isCard && live.pix) pix = await efi.createPix(order, dueCents);   // QR Code e copia-e-cola reais; se falhar, nada é gravado
      return { order, trackToken: r.trackToken, pix, payMode: live ? (isCard ? 'efi' : live.pix ? 'efi' : 'manual') : simulated ? 'simulado' : null };
    });
  }
  return { createOrder, cpfValid };
}

module.exports = { create, cpfValid };
