const { QuantityStepper: CtQty, Button: CtButton, OptionChips: CtChips, ProductPhoto: CtPhoto, Icon: CtIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const ctLabel = { fontSize: 14, fontWeight: 700, color: 'var(--text-strong)' };
const ctInput = { height: 46, padding: '0 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-strong)', background: 'var(--surface-page)', fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--text-strong)', width: '100%', boxSizing: 'border-box' };

function CartScreen({ cart, setQty, remove, go, date, setDate, checkout, setCheckout }) {
  const brl = window.FDT_brl;
  const [mode, setMode] = React.useState(checkout.mode || 'Entrega');
  const [address, setAddress] = React.useState(checkout.address || '');
  const [quote, setQuote] = React.useState(checkout.delivery || null);
  const [quoting, setQuoting] = React.useState(false);
  const [cep, setCep] = React.useState(checkout.cep || '');
  const [code, setCode] = React.useState(checkout.coupon || '');
  const [cp, setCp] = React.useState(null);
  const cepOk = cep.replace(/\D/g, '').length === 8;
  const addrOk = address.trim().length >= 5;
  React.useEffect(() => {
    if (mode !== 'Entrega' || !cepOk || !addrOk) { setQuote(null); setQuoting(false); return; }
    let alive = true; setQuoting(true);
    const t = setTimeout(() => window.FDT_IFOOD.quote({ cep, address }).then((q) => { if (alive) { setQuote(q); setQuoting(false); } }), 500);
    return () => { alive = false; clearTimeout(t); };
  }, [mode, cep, address]);
  const baseFee = mode === 'Entrega' && quote && quote.available ? quote.final : 0;
  const sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const srv = !!(window.FDT_SERVER && window.FDT_SERVER.server);
  const res = cp && cp.ok ? (srv ? { ok: true, discount: cp.discount, coupon: { code: cp.code } } : window.FDT_STORE.applyCoupon(cp.coupon.code, sub, baseFee)) : null;
  const discount = res && res.ok ? res.discount : 0;
  const total = Math.max(0, sub + baseFee - discount);
  const ready = date && (mode !== 'Entrega' || (quote && quote.available && !quoting));
  const next = () => { setCheckout({ mode, cep, address, delivery: mode === 'Entrega' ? quote : null, quoteToken: quote && quote.quoteToken, coupon: res && res.ok ? res.coupon.code : '', fee: baseFee, discount, subtotal: sub, total }); go('checkout'); };
  if (!cart.length) return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
      <BackBar go={go} to="home" />
      <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(34px, 4.6vw, 48px)', color: 'var(--text-strong)' }}>Sua sacola</h1>
      <p style={{ margin: 0, fontSize: 17 }}>Sua sacola está vazia. Que tal começar por um bolo?</p>
      <CtButton onClick={() => go('catalog', 'Bolos')}>Ver cardápio</CtButton>
    </main>
  );
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box' }}>
      <BackBar go={go} to="home" />
      <CheckoutSteps step={1} />
      <h1 style={{ margin: '0 0 24px', fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(34px, 4.6vw, 48px)', color: 'var(--text-strong)' }}>Sua sacola</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 40, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div>
            {cart.map((it, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: 'clamp(64px, 18vw, 88px) minmax(0,1fr)', gap: 14, alignItems: 'start', padding: '14px 0', borderBottom: '1px solid var(--border-soft)' }}>
                <CtPhoto ratio="1 / 1" label="" src={((window.FDT_PRODUCTS || []).find((x) => x.id === it.id) || {}).image} alt={it.name} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 19, lineHeight: 1.2, color: 'var(--text-strong)' }}>{it.name}</div>
                  <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>{[it.size, it.flavor].filter(Boolean).join(' · ')}</div>
                  <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: '4px 8px', alignItems: 'center' }}>
                    <CtQty value={it.qty} onChange={(q) => setQty(i, q)} />
                    <button onClick={() => remove(i)} aria-label={'Remover ' + it.name} style={{ border: 'none', background: 'none', color: 'var(--text-muted)', cursor: 'pointer', width: 44, height: 44, display: 'grid', placeItems: 'center' }}><CtIcon name="trash-2" size={18} /></button>
                    <b style={{ marginLeft: 'auto', fontWeight: 800, fontSize: 17, color: 'var(--text-price)', whiteSpace: 'nowrap' }}>{brl(it.price * it.qty)}</b>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <OrderDateBar date={date} setDate={setDate} />
        </div>
        <aside style={{ background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-lg)', padding: 24, display: 'flex', flexDirection: 'column', gap: 18, boxShadow: 'var(--shadow-sm)' }}>
          <CtChips label="Como receber" options={['Entrega', 'Retirada no ateliê']} value={mode} onChange={setMode} />
          {mode === 'Entrega' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 10 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>CEP</span><input value={cep} onChange={(e) => setCep(e.target.value.replace(/\D/g, '').slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2'))} inputMode="numeric" placeholder="76800-000" style={ctInput} /></label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>Rua e número</span><input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Ex.: Av. Jorge Teixeira, 1200" style={ctInput} /></label>
              </div>
              {quoting ? <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Consultando o iFood…</span>
                : quote && quote.available ? <span style={{ display: 'flex', gap: 8, fontSize: 14, alignItems: 'center', flexWrap: 'wrap' }}><CtIcon name="truck" size={18} color="var(--oliva-500)" />Motoboy do iFood · {quote.eta[0]}–{quote.eta[1]} min · {brl(baseFee)}</span>
                : quote ? <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--magenta-700)' }}>{quote.reason}</span>
                : <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Informe CEP e endereço: o valor da entrega vem do iFood, na hora.</span>}
            </div>
          ) : <span style={{ display: 'flex', gap: 8, fontSize: 14 }}><CtIcon name="map-pin" size={18} color="var(--magenta-500)" />Retirada grátis no {window.FDT_ATELIE.nome}, {window.FDT_ATELIE.endereco}.</span>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={ctLabel}>Cupom</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <input value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setCp(null); }} placeholder="Cupom, vale ou código de amiga" style={{ ...ctInput, flex: '1 1 auto', minWidth: 0 }} />
              <CtButton variant="secondary" onClick={() => (srv ? window.FDT_SERVER.site.applyCoupon({ coupon: code, items: window.FDT_SERVER.site.items(cart), mode, cep, address, quoteToken: quote && quote.quoteToken }).then((r) => setCp(r.ok ? r : { ok: false, msg: r.msg })).catch((e) => setCp({ ok: false, msg: e.message })) : setCp(window.FDT_STORE.applyCoupon(code, sub, baseFee)))}>Aplicar</CtButton>
            </div>
            {cp ? <span style={{ fontSize: 13, fontWeight: 700, color: cp.ok ? 'var(--oliva-700)' : 'var(--magenta-700)' }}>{cp.msg}{cp.ok && cp.pendingFirst ? ' Válido na primeira compra: confirmamos com seu CPF no próximo passo.' : ''}{cp.ok && cp.pendingOwner ? ' Cupom pessoal: confirmamos com o seu WhatsApp no próximo passo.' : ''}</span> : null}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 15, paddingTop: 12, borderTop: '1px solid var(--border-soft)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>{brl(sub)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{mode === 'Entrega' ? 'Entrega' : 'Retirada'}</span><span>{mode === 'Entrega' ? (quote && quote.available ? brl(baseFee) : quoting ? 'consultando…' : 'informe o endereço') : 'grátis'}</span></div>
            {discount ? <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--oliva-700)', fontWeight: 700 }}><span>Cupom {res.coupon.code}</span><span>− {brl(discount)}</span></div> : null}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 20, color: 'var(--text-price)', marginTop: 4 }}><span>Total</span><span>{brl(total)}</span></div>
          </div>
          <CtButton size="lg" fullWidth iconRight="arrow-right" disabled={!ready} onClick={next}>{!date ? 'Escolha o dia' : !ready ? 'Informe o endereço' : 'Continuar'}</CtButton>
        </aside>
      </div>
    </main>
  );
}

function CheckoutSteps({ step }) {
  const s = ['Sacola', 'Seus dados', 'Confirmação'];
  return (
    <div style={{ display: 'flex', gap: 'clamp(6px, 2vw, 10px)', alignItems: 'center', marginBottom: 18 }}>
      {s.map((t, i) => (
        <React.Fragment key={t}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 800, whiteSpace: 'nowrap', color: i + 1 <= step ? 'var(--magenta-500)' : 'var(--text-muted)' }}>
            <span style={{ width: 22, height: 22, borderRadius: 999, display: 'grid', placeItems: 'center', fontSize: 12, flex: 'none', background: i + 1 <= step ? 'var(--magenta-500)' : 'var(--creme-200)', color: i + 1 <= step ? '#fff' : 'var(--text-muted)' }}>{i + 1}</span><span className={i + 1 === step ? '' : 'ck-step-other'}>{t}</span>
          </span>
          {i < s.length - 1 ? <span style={{ flex: '1 1 0', minWidth: 8, maxWidth: 40, height: 1, background: 'var(--border-strong)' }}></span> : null}
        </React.Fragment>
      ))}
    </div>
  );
}

Object.assign(window, { CartScreen, CheckoutSteps, ctLabel, ctInput });
