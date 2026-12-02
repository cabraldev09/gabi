const { Button: CkButton, OptionChips: CkChips, Icon: CkIcon, Logo: CkLogo, PaymentBrands: CkBrands } = window.FlorDeTangerinaDesignSystem_d2b2d4;

// cartão real: o número do cartão vai só para a Efí (biblioteca oficial, versão fixa e conferida por SRI)
const EFI_LIB = { src: 'https://cdn.jsdelivr.net/npm/payment-token-efi@3.5.0/dist/payment-token-efi-umd.min.js', sri: 'sha384-GQKHIxjxtj1krOaJgm1KW5YlVHD0SEHP71lKggvYu6kJA1wIUSiKwGc4Dxauucvw' };
let ckEfiLoading = null;
const ckLoadEfi = () => ckEfiLoading || (ckEfiLoading = new Promise((ok, fail) => {
  if (window.EfiPay) return ok(window.EfiPay);
  const s = document.createElement('script'); s.src = EFI_LIB.src; s.integrity = EFI_LIB.sri; s.crossOrigin = 'anonymous'; s.async = true;
  s.onload = () => (window.EfiPay ? ok(window.EfiPay) : fail(new Error('Não conseguimos carregar o pagamento com cartão.')));
  s.onerror = () => { ckEfiLoading = null; fail(new Error('Não conseguimos carregar o pagamento com cartão. Confira a internet ou use o Pix.')); };
  document.head.appendChild(s);
}));
async function ckCardToken({ number, name, exp, cvv, brand, cpf }) {
  const C = window.FDT_PAYCFG || {}; const Efi = await ckLoadEfi();
  const [mm, yy] = exp.split('/');
  try {
    const r = await Efi.CreditCard.setAccount(C.payee).setEnvironment(C.cardEnv === 'production' ? 'production' : 'sandbox')
      .setCreditCardData({ brand: String(brand || '').toLowerCase(), number: number.replace(/\D/g, ''), cvv, expirationMonth: mm, expirationYear: '20' + yy, holderName: name, holderDocument: cpf.replace(/\D/g, ''), reuse: false })
      .getPaymentToken();
    if (!r || !r.payment_token) throw new Error();
    return r.payment_token;
  } catch (e) { throw new Error((e && e.error_description) || (e && e.message) || 'Confira os dados do cartão.'); }
}

// aniversário opcional: só dia/mês
const ckBdMask = (v) => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; };
const ckBdOk = (v) => { const m = /^(\d{2})\/(\d{2})$/.exec(v || ''); if (!m) return false; const dt = new Date(Date.UTC(2000, +m[2] - 1, +m[1])); return dt.getUTCMonth() === +m[2] - 1 && dt.getUTCDate() === +m[1]; };

function CheckoutScreen({ cart, date, checkout, go, onPlaced }) {
  const brl = window.FDT_brl;
  const [f, setF] = React.useState({ name: '', cpf: '', whatsapp: '', email: '', complement: '', notes: '', pay: 'Pix', split: false, optin: true, marketing: false, help: false, birthday: '', bCep: checkout.cep || '', bStreet: '', bNumber: '', bNeigh: '', bCity: 'Porto Velho', bState: 'RO', cc: '', ccName: '', ccExp: '', ccCvv: '', inst: 1 });
  const [paying, setPaying] = React.useState(false);
  const P = window.FDT_PAY;
  const PC = window.FDT_PAYCFG || { mode: 'simulado', card: true };
  const isCard = f.pay === 'Cartão de crédito' && PC.card;
  const realCard = isCard && PC.mode !== 'simulado';
  const ccBrand = P.brand(f.cc);
  const billOk = !realCard || (f.bCep.replace(/\D/g, '').length === 8 && f.bStreet.trim().length > 2 && f.bNumber.trim() && f.bNeigh.trim().length > 1);
  const ccOk = !isCard || (f.cc.replace(/\D/g, '').length >= 15 && f.ccName.trim().length > 3 && /^\d{2}\/\d{2}$/.test(f.ccExp) && f.ccCvv.length >= 3 && billOk);
  const fmtCc = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
  const fmtExp = (v) => v.replace(/\D/g, '').slice(0, 4).replace(/^(\d{2})(\d)/, '$1/$2');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const cpfMask = (v) => v.replace(/\D/g, '').slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  const cpfValid = (v) => { const n = v.replace(/\D/g, ''); if (n.length !== 11 || /^(\d)\1+$/.test(n)) return false; const dv = (len) => { let s = 0; for (let i = 0; i < len; i++) s += +n[i] * (len + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; }; return dv(9) === +n[9] && dv(10) === +n[10]; };
  const cpfOk = cpfValid(f.cpf);
  const phone = (v) => v.replace(/\D/g, '').slice(0, 11).replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d{1,4})$/, '$1-$2');
  // sacola abandonada: só com a caixa marcada; desmarcar apaga
  const cartSid = React.useMemo(() => { try { let x = sessionStorage.getItem('fdt-cart-sid'); if (!/^[a-f0-9]{32}$/.test(x || '')) { x = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(''); sessionStorage.setItem('fdt-cart-sid', x); } return x; } catch (e) { return null; } }, []);
  const sentHelp = React.useRef(false);
  React.useEffect(() => {
    if (!srv || !cartSid || digital) return;
    const ok = f.help && f.name.trim().length > 2 && f.whatsapp.replace(/\D/g, '').length >= 10;
    if (!ok && !sentHelp.current) return;
    const t = setTimeout(() => {
      fetch('/api/public/cart-draft', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session: cartSid, consent: !!ok, name: f.name, phone: f.whatsapp, items: window.FDT_SERVER.site.items(cart), mode: checkout.mode, date: date ? fmtDay(date) : '' }) }).catch(() => {});
      sentHelp.current = !!ok;
    }, 1200);
    return () => clearTimeout(t);
  }, [f.help, f.name, f.whatsapp]);
  const bdBad = !!f.birthday && f.birthday.length >= 5 && !ckBdOk(f.birthday);
  const valid = (!f.birthday || ckBdOk(f.birthday)) && f.name.trim().length > 2 && cpfOk && f.whatsapp.replace(/\D/g, '').length >= 10 && /.+@.+\..+/.test(f.email) && ccOk;
  const srv = !!(window.FDT_SERVER && window.FDT_SERVER.server);
  const [err, setErr] = React.useState(null);
  const recheck = checkout.coupon && !srv ? window.FDT_STORE.applyCoupon(checkout.coupon, checkout.subtotal, checkout.fee, { cpf: f.cpf, whatsapp: f.whatsapp }) : null;
  const lost = recheck && !recheck.ok;
  const discount = lost ? 0 : checkout.discount;
  const total = lost ? Math.round((checkout.subtotal + checkout.fee) * 100) / 100 : checkout.total;
  const digital = checkout.mode === 'Digital';
  const BIG = 300;
  const canSplit = !digital && total >= BIG;
  const split = canSplit && f.split;
  const dueNow = split ? Math.round(total * 50) / 100 : total;
  const place = () => { setErr(null); setPaying(true); setTimeout(srv ? placeOnServer : placeNow, 1400); };
  // modo servidor: o servidor confere preço, taxa, data, estoque e cupom e devolve o pedido pronto
  const placeOnServer = async () => {
    try {
      let card;
      if (realCard) card = { paymentToken: await ckCardToken({ number: f.cc, name: f.ccName, exp: f.ccExp, cvv: f.ccCvv, brand: ccBrand, cpf: f.cpf }), billing: { zipcode: f.bCep, street: f.bStreet, number: f.bNumber, neighborhood: f.bNeigh, city: f.bCity, state: f.bState } };
      else if (isCard) card = { brand: ccBrand, last4: f.cc.replace(/\D/g, '').slice(-4) };
      const order = await window.FDT_SERVER.site.placeOrder({
        customer: { name: f.name, cpf: f.cpf, whatsapp: f.whatsapp, email: f.email, optin: !!f.optin, marketing: !!f.marketing, ...(ckBdOk(f.birthday) ? { birthday: f.birthday } : {}) },
        items: window.FDT_SERVER.site.items(cart), mode: checkout.mode, date: digital ? undefined : window.FDT_AGENDA.iso(date),
        cep: checkout.cep, address: checkout.address, complement: f.complement, quoteToken: checkout.quoteToken || (checkout.delivery && checkout.delivery.quoteToken),
        coupon: checkout.coupon || '', pay: f.pay, split: !!f.split, installments: f.inst, card, notes: f.notes,
      });
      try { sessionStorage.removeItem('fdt-cart-sid'); } catch (e) { /* ok */ } onPlaced(order);
    } catch (e) { setPaying(false); setErr({ msg: e.message, back: ['QUOTE', 'DATE', 'COUPON', 'NATAL'].includes(e.code) || e.status === 409 }); }
  };
  const placeNow = () => {
    const code = window.FDT_STORE.newCode();
    const gift = cart.find((i) => i.gift) ? cart.find((i) => i.gift).gift : null;
    const order = { code, createdAt: new Date().toISOString().slice(0, 16), customer: { name: f.name, cpf: f.cpf, whatsapp: f.whatsapp, email: f.email, optin: !!f.optin }, items: cart.map(({ id, name, size, flavor, price, qty, note }) => ({ id, name, size, flavor, price, qty, note })), mode: checkout.mode, cep: checkout.cep, address: checkout.mode === 'Entrega' ? checkout.address + (f.complement.trim() ? ' · ' + f.complement.trim() : '') : '', delivery: checkout.mode === 'Entrega' && checkout.delivery ? { provider: 'iFood', quoteId: checkout.delivery.quoteId, km: checkout.delivery.km, eta: checkout.delivery.eta, quote: { original: checkout.delivery.original, discount: checkout.delivery.discount, final: checkout.delivery.final, eta: checkout.delivery.eta, km: checkout.delivery.km } } : null, fee: checkout.fee, discount, coupon: lost ? '' : checkout.coupon, total, deposit: split ? dueNow : null, date: fmtDay(date), pay: f.pay, payment: { gateway: P.provider, method: isCard ? 'CREDIT_CARD' : 'PIX', installments: isCard ? f.inst : 1, brand: isCard ? ccBrand : '', last4: isCard ? f.cc.replace(/\D/g, '').slice(-4) : '', fee: P.fee(total, isCard ? 'card' : 'pix', f.inst), status: isCard ? 'CONFIRMED' : 'PENDING' }, notes: f.notes, status: isCard ? 'confirmado' : 'recebido', gift, deliveryCode: String(Math.floor(1000 + Math.random() * 9000)) };
    window.FDT_STORE.save((s) => ({ ...s, orders: [order, ...s.orders], coupons: order.coupon ? s.coupons.map((x) => x.code === order.coupon ? { ...x, used: (x.used || 0) + 1 } : x) : s.coupons }));
    onPlaced(order);
  };
  const RW = window.FDT_REWARDS || {}; const NV = RW.niver || {};
  const niver = RW.birthday ? (NV.type === 'pct' ? NV.value + '% de desconto' : 'R$ ' + NV.value + ' de desconto') : '';
  const field = (k, label, props = {}) => (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>{label}</span><input value={f[k]} onChange={k === 'whatsapp' ? (e) => setF({ ...f, whatsapp: phone(e.target.value) }) : set(k)} style={ctInput} {...props} /></label>
  );
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box' }}>
      <BackBar go={go} to={digital ? 'vale' : 'cart'} label={digital ? 'Voltar para o vale' : 'Voltar para a sacola'} />
      <CheckoutSteps step={2} />
      <h1 style={{ margin: '0 0 24px', fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(34px, 4.6vw, 48px)', lineHeight: 1.05, color: 'var(--text-strong)' }}>Seus dados</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 40, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 12 }}>
            {field('name', 'Nome completo', { placeholder: 'Como está no documento', autoComplete: 'name' })}
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>CPF de quem paga</span><input value={f.cpf} onChange={(e) => setF({ ...f, cpf: cpfMask(e.target.value) })} placeholder="000.000.000-00" inputMode="numeric" style={{ ...ctInput, borderColor: f.cpf.length === 14 && !cpfOk ? 'var(--magenta-700)' : undefined }} />{f.cpf.length === 14 && !cpfOk ? <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--magenta-700)' }}>CPF inválido. Confira os números.</span> : <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Exigido pelo banco para Pix e cartão.</span>}</label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 12 }}>
            {field('whatsapp', 'WhatsApp', { placeholder: '(69) 99999-0000', inputMode: 'tel' })}
            {field('email', 'E-mail', { placeholder: 'voce@email.com', type: 'email' })}
          </div>
          {srv && !digital && niver ? (
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 360 }}>
              <span style={ctLabel}>Seu aniversário <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>(opcional)</span></span>
              <input value={f.birthday} onChange={(e) => setF({ ...f, birthday: ckBdMask(e.target.value) })} placeholder="dia/mês, ex.: 25/08" inputMode="numeric" aria-describedby="ck-bd-hint" style={{ ...ctInput, borderColor: bdBad ? 'var(--magenta-500)' : undefined }} />
              <span id="ck-bd-hint" style={{ fontSize: 12.5, lineHeight: 1.4, color: bdBad ? 'var(--magenta-700)' : 'var(--text-muted)' }}>{bdBad ? 'Use dia/mês, por exemplo 25/08.' : 'No mês do seu aniversário você ganha ' + niver + '. Só dia e mês, sem o ano.'}</span>
            </label>
          ) : null}
          {srv && !digital ? <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13.5, lineHeight: 1.45, color: 'var(--text-body)' }}><input type="checkbox" checked={f.help} onChange={(e) => setF({ ...f, help: e.target.checked })} style={{ width: 20, height: 20, accentColor: 'var(--magenta-500)', flex: 'none' }} /><span>Se eu não terminar o pedido, podem me chamar no WhatsApp para ajudar. <span style={{ color: 'var(--text-muted)' }}>(opcional; guardamos só nome, WhatsApp e a sacola, por até 30 dias)</span></span></label> : null}
          {checkout.mode === 'Entrega' ? <><div style={{ fontSize: 15, padding: '12px 14px', borderRadius: 'var(--radius-md)', background: 'var(--surface-card)', border: '1px solid var(--border-soft)' }}><b style={{ color: 'var(--text-strong)' }}>Entrega em</b><br />{checkout.address} · CEP {checkout.cep}<br /><button type="button" onClick={() => go('cart')} style={{ border: 'none', background: 'none', padding: 0, color: 'var(--magenta-500)', fontWeight: 700, fontSize: 13, textDecoration: 'underline', cursor: 'pointer' }}>Mudar endereço</button></div>{field('complement', 'Complemento ou ponto de referência (opcional)', { placeholder: 'Ex.: casa azul, portão preto' })}</> : null}
          {canSplit ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={ctLabel}>Encomenda grande</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 8 }}>
                {[[false, 'Pagar tudo agora', brl(total)], [true, 'Sinal de 50% agora', brl(Math.round(total * 50) / 100) + ' agora + ' + brl(total - Math.round(total * 50) / 100) + ' até a véspera']].map(([v, t, d]) => <button key={t} type="button" onClick={() => setF({ ...f, split: v })} style={{ textAlign: 'left', padding: 14, borderRadius: 14, cursor: 'pointer', fontFamily: 'var(--font-sans)', border: f.split === v ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-soft)', background: f.split === v ? 'var(--magenta-50)' : 'var(--surface-card)', display: 'flex', flexDirection: 'column', gap: 4 }}><b style={{ fontSize: 15, color: 'var(--text-strong)' }}>{t}</b><span style={{ fontSize: 13 }}>{d}</span></button>)}
              </div>
              {split ? <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>O sinal garante a data na agenda. O restante vai por Pix no WhatsApp 2 dias antes.</span> : null}
            </div>
          ) : null}
          <CkChips label="Pagamento" options={PC.card ? ['Pix', 'Cartão de crédito'] : ['Pix']} value={PC.card ? f.pay : 'Pix'} onChange={(v) => setF({ ...f, pay: v })} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}><span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Aceitamos</span>{CkBrands ? <CkBrands tone="color" marks={['pix', 'visa', 'mastercard', 'elo']} height={24} /> : null}</div>
          {isCard ? (
            <div className="fdt-pop" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-soft)', background: 'var(--surface-card)' }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>Número do cartão</span>
                <div style={{ position: 'relative' }}><input value={f.cc} onChange={(e) => setF({ ...f, cc: fmtCc(e.target.value) })} placeholder="0000 0000 0000 0000" inputMode="numeric" autoComplete="cc-number" style={ctInput} />{ccBrand ? <span className="fdt-pop" style={{ position: 'absolute', right: 10, top: 11, fontSize: 12, fontWeight: 800, color: 'var(--magenta-700)', background: 'var(--magenta-50)', padding: '3px 8px', borderRadius: 999 }}>{ccBrand}</span> : null}</div>
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>Nome impresso</span><input value={f.ccName} onChange={(e) => setF({ ...f, ccName: e.target.value.toUpperCase() })} autoComplete="cc-name" style={ctInput} /></label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.4fr', gap: 10 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>Validade</span><input value={f.ccExp} onChange={(e) => setF({ ...f, ccExp: fmtExp(e.target.value) })} placeholder="MM/AA" inputMode="numeric" autoComplete="cc-exp" style={ctInput} /></label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>CVV</span><input value={f.ccCvv} onChange={(e) => setF({ ...f, ccCvv: e.target.value.replace(/\D/g, '').slice(0, 4) })} inputMode="numeric" autoComplete="cc-csc" style={ctInput} /></label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>Parcelas</span><select value={f.inst} onChange={(e) => setF({ ...f, inst: Number(e.target.value) })} style={ctInput}>{P.installmentsFor(total).map((n) => <option key={n} value={n}>{n}× de {brl(total / n)}{n > 1 ? ' sem juros' : ''}</option>)}</select></label>
              </div>
              {realCard ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 10, borderTop: '1px solid var(--border-soft)' }}>
                  <span style={ctLabel}>Endereço de cobrança do cartão</span>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 10 }}>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>CEP</span><input value={f.bCep} onChange={(e) => setF({ ...f, bCep: e.target.value.replace(/\D/g, '').slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2') })} inputMode="numeric" autoComplete="billing postal-code" style={ctInput} /></label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6, gridColumn: 'span 2' }}><span style={ctLabel}>Rua</span><input value={f.bStreet} onChange={set('bStreet')} autoComplete="billing address-line1" style={ctInput} /></label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>Número</span><input value={f.bNumber} onChange={set('bNumber')} style={ctInput} /></label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>Bairro</span><input value={f.bNeigh} onChange={set('bNeigh')} style={ctInput} /></label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>Cidade</span><input value={f.bCity} onChange={set('bCity')} autoComplete="billing address-level2" style={ctInput} /></label>
                  </div>
                </div>
              ) : null}
              <span style={{ display: 'grid', gap: 4, fontSize: 12.5, color: 'var(--text-muted)' }}><span style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><CkIcon name="check" size={14} />Pagamento processado com segurança pelo {CkBrands ? <CkBrands marks={['efi']} height={18} label="Processador de pagamento" /> : P.provider}</span><span style={{ paddingLeft: 22 }}>Os dados do cartão não ficam com a gente.</span></span>
            </div>
          ) : <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{PC.mode === 'manual' ? 'Depois do pedido, a confeitaria manda a chave Pix no seu WhatsApp para você pagar.' : 'O QR Code e o Pix copia e cola aparecem na próxima tela. Aprovação automática.'}</span>}
          {field('notes', 'Observações (opcional)', { placeholder: 'Ex.: sem castanhas, portão azul' })}
          <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}><input type="checkbox" checked={f.optin} onChange={set('optin')} style={{ width: 20, height: 20, accentColor: 'var(--magenta-500)' }} />Quero receber o andamento do pedido no WhatsApp e no e-mail. Posso parar quando quiser (é só responder PARAR)</label>
          {srv ? <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}><input type="checkbox" checked={f.marketing} onChange={set('marketing')} style={{ width: 20, height: 20, accentColor: 'var(--magenta-500)', flex: 'none' }} />Quero receber novidades e promoções por e-mail e WhatsApp (opcional; posso sair quando quiser)</label> : null}
        </div>
        <aside style={{ background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-lg)', padding: 24, display: 'flex', flexDirection: 'column', gap: 12, boxShadow: 'var(--shadow-sm)' }}>
          <span style={ctLabel}>Resumo</span>
          {cart.map((i, k) => <ItemLine key={k} item={i} size={52} />)}
          {digital ? null : <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span>{checkout.mode === 'Entrega' ? 'Entrega (motoboy iFood)' : 'Retirada'}</span><span>{checkout.fee ? brl(checkout.fee) : 'grátis'}</span></div>}
          {lost ? <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--magenta-700)', background: 'var(--magenta-50)', padding: '8px 10px', borderRadius: 10 }}>Cupom {checkout.coupon} removido: {recheck.msg.toLowerCase()}</div> : null}
          {discount ? <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, color: 'var(--oliva-700)', fontWeight: 700 }}><span>Cupom {checkout.coupon}</span><span>− {brl(discount)}</span></div> : null}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 20, color: 'var(--text-price)', paddingTop: 10, borderTop: '1px solid var(--border-soft)' }}><span>Total</span><span>{brl(total)}</span></div>
          {digital ? <span style={{ display: 'flex', gap: 8, fontSize: 14 }}><CkIcon name="gift" size={18} color="var(--magenta-500)" />Vale digital: o código aparece assim que o pagamento confirmar</span> : <span style={{ display: 'flex', gap: 8, fontSize: 14 }}><CkIcon name="calendar" size={18} color="var(--magenta-500)" />{checkout.mode === 'Entrega' ? 'Entrega' : 'Retirada'} {daysFromToday(date) === 0 ? 'hoje, ' + fmtDay(date) + ' (pronta entrega)' : 'em ' + fmtDay(date)}</span>}
          {err ? <div role="alert" style={{ fontSize: 14, fontWeight: 700, color: 'var(--magenta-700)', background: 'var(--magenta-50)', padding: '10px 12px', borderRadius: 12 }}>{err.msg}{err.back ? <> <button type="button" onClick={() => go('cart')} style={{ border: 'none', background: 'none', padding: 0, color: 'var(--magenta-700)', textDecoration: 'underline', fontWeight: 800, cursor: 'pointer', fontSize: 14 }}>Voltar para a sacola</button></> : null}</div> : null}
          <CkButton size="lg" fullWidth disabled={!valid || paying} onClick={place}>{paying ? (isCard ? 'Processando pagamento…' : 'Gerando Pix…') : isCard ? 'Pagar ' + brl(dueNow) + (split ? ' de sinal' : '') : 'Fazer pedido e pagar com Pix'}</CkButton>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)', textAlign: 'center' }}>Você recebe a confirmação no WhatsApp e no e-mail na hora.</span>
          {digital ? null : <button onClick={() => go('cart')} style={{ border: 'none', background: 'none', color: 'var(--magenta-500)', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>Voltar para a sacola</button>}
        </aside>
      </div>
    </main>
  );
}

function ConfirmationScreen({ order, go }) {
  const store = window.useFdtStore();
  const live = store.orders.find((o) => o.code === order.code) || order;
  const paid = live.status !== 'recebido';
  const simulatePix = () => window.FDT_STORE.save((s) => ({ ...s, orders: s.orders.map((o) => o.code === order.code ? { ...o, status: 'confirmado', payment: { ...o.payment, status: 'RECEIVED' } } : o) }));
  const [copied, setCopied] = React.useState(false);
  // Pix real (Efí): QR e copia-e-cola do servidor; a tela consulta a cada 5 s até confirmar
  const srv = !!(window.FDT_SERVER && window.FDT_SERVER.server);
  const PC = window.FDT_PAYCFG || { mode: 'simulado' };
  const [pix, setPix] = React.useState(() => (srv ? window.FDT_SERVER.site.loadPix(order.code) : null));
  const [paidNow, setPaidNow] = React.useState(false); const [tick, setTick] = React.useState(0); const [pixErr, setPixErr] = React.useState('');
  const isPaid = paid || paidNow;
  const waitServer = srv && !isPaid && (pix || order.pay === 'Cartão de crédito') && PC.mode !== 'simulado';
  React.useEffect(() => {
    if (!waitServer) return;
    let stop = false;
    const look = async () => { try { const r = await window.FDT_SERVER.site.payment(order.code); if (stop) return; if (r.paid) { setPaidNow(true); window.FDT_SERVER.site.refreshMine().catch(() => {}); } else if (r.payment && r.payment.kind === 'pix') setPix((x) => ({ ...(x || {}), ...r.payment })); } catch (e) { /* tenta de novo */ } };
    const t = setInterval(look, 5000); look();
    return () => { stop = true; clearInterval(t); };
  }, [waitServer]);
  React.useEffect(() => { const t = setInterval(() => setTick((x) => x + 1), 1000); return () => clearInterval(t); }, []);
  const left = pix && pix.expiresAt ? Math.max(0, Math.floor((Date.parse(pix.expiresAt) - Date.now()) / 1000)) : null;
  const expired = left === 0;
  const copy = (txt) => { try { navigator.clipboard.writeText(txt); } catch (e) { /* sem área de transferência */ } setCopied(true); setTimeout(() => setCopied(false), 1800); };
  const regen = async () => { setPixErr(''); try { setPix(await window.FDT_SERVER.site.newPix(order.code)); } catch (e) { setPixErr(e.message); } };
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '40px var(--gutter) 80px', boxSizing: 'border-box' }}>
      <CheckoutSteps step={3} />
      <div style={{ display: 'grid', maxWidth: 640, margin: '0 auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
          <CkLogo variant="selo-mini" height={84} />
          <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(32px, 4.6vw, 42px)', lineHeight: 1.1, color: 'var(--text-strong)' }}>{order.mode === 'Digital' ? 'Vale-presente comprado!' : <>Pedido <span style={{ whiteSpace: 'nowrap' }}>{order.code}</span> recebido!</>}</h1>
          <p style={{ margin: 0, fontSize: 17 }}>Mandamos a confirmação para o seu WhatsApp {order.customer.whatsapp} e para {order.customer.email}.</p>
          {order.pay === 'Cartão de crédito' ? (isPaid ? (
            <div className="fdt-pop" style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'var(--oliva-100)', color: 'var(--oliva-700)', fontWeight: 800 }}><CkIcon name="check" size={18} strokeWidth={2.4} />Pagamento aprovado{order.payment && order.payment.installments > 1 ? ' em ' + order.payment.installments + '×' : ''}</div>
          ) : <div style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'var(--creme-200)', color: 'var(--text-strong)', fontWeight: 700 }}><CkIcon name="clock" size={18} />Aguardando a confirmação do cartão. Esta tela atualiza sozinha.</div>
          ) : isPaid ? (
            <div className="fdt-pop" style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'var(--oliva-100)', color: 'var(--oliva-700)', fontWeight: 800 }}><CkIcon name="check" size={18} strokeWidth={2.4} />Pix recebido. Pedido confirmado!</div>
          ) : order.pay === 'Pix' && pix ? (
            <div style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-lg)', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span style={ctLabel}>Pague com Pix · {window.FDT_brl(pix.amount || order.deposit || order.total)}{order.deposit ? ' (sinal de 50%)' : ''}</span>
              {expired ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span style={{ fontSize: 15 }}>Este Pix venceu. Gere um novo para pagar.</span>
                  <div><CkButton onClick={regen}>Gerar novo Pix</CkButton></div>
                </div>
              ) : <>
                <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
                  {pix.qr ? <img src={pix.qr} alt="QR Code do Pix" width="180" height="180" style={{ borderRadius: 12, background: '#fff', padding: 8, boxShadow: 'var(--shadow-sm)' }} /> : null}
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, flex: '1 1 200px' }}>
                    <b style={{ color: 'var(--text-strong)' }}>Abra o app do banco e leia o QR Code, ou copie o código.</b>
                    {left != null ? <span style={{ color: 'var(--text-muted)' }}>Vale por mais {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')} min</span> : null}
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--magenta-700)', fontWeight: 700 }}><span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 99, background: 'var(--magenta-500)', boxShadow: '0 0 0 4px var(--magenta-50)' }}></span>Esperando o pagamento…</span>
                  </span>
                </div>
                {pix.copia ? <code style={{ fontSize: 12, background: 'var(--creme-200)', padding: 10, borderRadius: 8, wordBreak: 'break-all', color: 'var(--text-strong)', maxHeight: 84, overflow: 'auto' }}>{pix.copia}</code> : null}
                {pix.copia ? <CkButton variant="secondary" icon={copied ? 'check' : null} onClick={() => copy(pix.copia)}>{copied ? 'Copiado' : 'Copiar código Pix'}</CkButton> : null}
                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Assim que o pagamento cair, o pedido é confirmado sozinho, e você recebe o aviso.</span>
              </>}
              {pixErr ? <span role="alert" style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--magenta-700)' }}>{pixErr}</span> : null}
            </div>
          ) : order.pay === 'Pix' && srv && PC.mode === 'manual' ? (
            <div style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-lg)', padding: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={ctLabel}>Pagamento por Pix · {window.FDT_brl(order.deposit || order.total)}{order.deposit ? ' (sinal de 50%)' : ''}</span>
              <span style={{ fontSize: 15, lineHeight: 1.5 }}>A confeitaria vai te mandar a chave Pix pelo WhatsApp {order.customer.whatsapp}. Assim que o pagamento for confirmado, o pedido entra na produção.</span>
              {window.FDT_WA ? <a href={'https://wa.me/' + window.FDT_WA + '?text=' + encodeURIComponent('Oi! Fiz o pedido ' + order.code + ' no site e quero pagar por Pix.')} target="_blank" rel="noopener" style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, padding: '0 18px', borderRadius: 999, background: 'var(--action-whatsapp, #1E7A4C)', color: '#fff', fontWeight: 700, textDecoration: 'none' }}>Pedir a chave Pix no WhatsApp</a> : null}
            </div>
          ) : order.pay === 'Pix' ? (
            <div style={{ width: '100%', boxSizing: 'border-box', background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-lg)', padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={ctLabel}>Pague com Pix · {window.FDT_brl(order.deposit || order.total)}{order.deposit ? ' (sinal de 50%)' : ''}</span>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}><div aria-label="QR Code Pix" style={{ width: 132, height: 132, borderRadius: 12, background: 'repeating-conic-gradient(var(--marrom-900) 0 25%, #fff 0 50%) 0 0/12px 12px', border: '8px solid #fff', boxShadow: 'var(--shadow-sm)' }}></div><span style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: 220 }}>Abra o app do banco, escolha Pix e aponte a câmera. O QR vale por 30 minutos.</span></div>
              <code style={{ fontSize: 12, background: 'var(--creme-200)', padding: 10, borderRadius: 8, wordBreak: 'break-all', color: 'var(--text-strong)' }}>00020126580014br.gov.bcb.pix0136flordetangerina-chave-exemplo520400005303986</code>
              <CkButton variant="secondary" icon={copied ? 'check' : null} onClick={() => setCopied(true)}>{copied ? 'Copiado' : 'Copiar código Pix'}</CkButton>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Assim que o pagamento cair, o pedido é confirmado automaticamente.</span>
              {window.FDT_DEMO && (!window.FDT_SERVER.server || window.FDT_PAYMENTS_SIMULATED) ? <button onClick={() => (window.FDT_SERVER.server ? window.FDT_SERVER.site.demoPay(order.code).catch((e) => window.FDT_SERVER.toast(e.message, true)) : simulatePix())} style={{ alignSelf: 'flex-start', border: 'none', background: 'none', color: 'var(--magenta-500)', fontWeight: 700, fontSize: 13, cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>Simular Pix recebido (protótipo)</button> : null}
            </div>
          ) : null}
          <GiftCodes order={live} />
          {order.items && order.items.length ? <div style={{ width: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 12, padding: 16, borderRadius: 16, background: 'var(--surface-card)', border: '1px solid var(--border-soft)' }}>{order.items.map((it, k) => <ItemLine key={k} item={it} size={48} />)}</div> : null}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <CkButton icon="package" onClick={() => go('tracking', order.code)}>Acompanhar pedido</CkButton>
            <CkButton variant="ghost" onClick={() => go('home')}>Voltar ao início</CkButton>
          </div>
        </div>
      </div>
    </main>
  );
}

Object.assign(window, { CheckoutScreen, ConfirmationScreen });
