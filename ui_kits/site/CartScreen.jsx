const { QuantityStepper: CtQty, Button: CtButton, Icon: CtIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const ctLabel = { fontSize: 14, fontWeight: 700, color: 'var(--text-strong)' };
const ctInput = { height: 46, padding: '0 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-strong)', background: 'var(--surface-page)', fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--text-strong)', width: '100%', boxSizing: 'border-box' };

const CT_CSS = `
.ct-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,400px);gap:28px;align-items:start}
@media (max-width:900px){.ct-grid{grid-template-columns:minmax(0,1fr);gap:16px}}
.ct-card{background:var(--surface-card);border-radius:24px;padding:18px;box-shadow:0 1px 2px rgba(74,44,24,.05),0 8px 24px rgba(74,44,24,.06)}
.ct-items{display:flex;flex-direction:column;gap:12px}
.ct-item{display:grid;grid-template-columns:92px minmax(0,1fr);gap:14px;align-items:stretch;background:var(--surface-card);border-radius:22px;padding:10px;box-shadow:0 1px 2px rgba(74,44,24,.05),0 8px 24px rgba(74,44,24,.06);animation:fdtUp .3s ease both}
.ct-ph{width:92px;height:92px;border-radius:16px;overflow:hidden;background:var(--creme-200);display:block;cursor:pointer;border:0;padding:0}
.ct-ph img{width:100%;height:100%;object-fit:cover;display:block}
.ct-info{display:flex;flex-direction:column;gap:4px;min-width:0;padding:2px 4px 0 0}
.ct-name{font-family:var(--font-serif);font-weight:600;font-size:18px;line-height:1.2;color:var(--text-strong);text-wrap:balance}
.ct-meta{font-size:13.5px;color:var(--text-muted);line-height:1.35}
.ct-act{margin-top:auto;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding-top:6px}
.ct-del{border:0;background:none;color:var(--text-muted);cursor:pointer;width:40px;height:40px;border-radius:999px;display:grid;place-items:center;transition:background .2s,color .2s}
.ct-del:hover{background:var(--magenta-50);color:var(--magenta-700)}
.ct-price{margin-left:auto;font-weight:800;font-size:17px;color:var(--text-strong);white-space:nowrap;font-variant-numeric:tabular-nums}
.ct-ready{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;padding:3px 9px;border-radius:999px;background:rgba(63,155,79,.12);color:#2f6b37;font-size:12px;font-weight:800}
.ct-ready i{width:7px;height:7px;border-radius:999px;background:#3f9b4f}
.ct-side{position:sticky;top:92px;display:flex;flex-direction:column;gap:18px}
@media (max-width:900px){.ct-side{position:static}}
.ct-seg{position:relative;display:grid;grid-template-columns:1fr 1fr;padding:4px;border-radius:16px;background:var(--creme-200)}
.ct-seg span.pill{position:absolute;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);border-radius:12px;background:var(--surface-card);box-shadow:0 2px 8px rgba(74,44,24,.12);transition:transform .35s cubic-bezier(.16,1,.3,1)}
.ct-seg button{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border:0;background:none;font:700 14.5px var(--font-sans);color:var(--text-muted);cursor:pointer;border-radius:12px;white-space:nowrap}
.ct-seg button[aria-checked=true]{color:var(--text-strong)}
.ct-seg button:focus-visible{outline:3px solid var(--magenta-500);outline-offset:-3px}
.ct-note{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:var(--surface-page);font-size:14px;line-height:1.45}
.ct-row{display:flex;justify-content:space-between;gap:12px;font-size:15px;color:var(--text-body)}
.ct-row span:last-child{font-variant-numeric:tabular-nums;white-space:nowrap}
.ct-link{border:0;background:none;padding:0;min-height:40px;display:inline-flex;align-items:center;gap:8px;font:700 14.5px var(--font-sans);color:var(--magenta-700);cursor:pointer}
.ct-chip{display:flex;align-items:center;gap:10px;justify-content:space-between;padding:10px 12px;border-radius:14px;background:rgba(63,155,79,.1);color:#2f6b37;font-weight:700;font-size:14px}
.ct-trust{display:flex;align-items:center;justify-content:center;gap:8px;font-size:12.5px;color:var(--text-muted);text-align:center}
.ct-bar{display:none}
@media (max-width:900px){.ct-bar{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;align-items:center;gap:12px;padding:10px var(--gutter) calc(10px + env(safe-area-inset-bottom));background:var(--surface-page);border-top:1px solid var(--border-soft);box-shadow:0 -6px 18px rgba(74,44,24,.08);animation:fdtUp .25s ease both}.ct-bar>button{flex:1;min-width:0}.ct-bar.is-hidden{display:none}}
@media (max-width:420px){.ct-item{grid-template-columns:76px minmax(0,1fr);gap:12px}.ct-ph{width:76px;height:76px;border-radius:14px}.ct-name{font-size:16.5px}.ct-card{padding:16px}}
`;
function useCtCss() { React.useEffect(() => { if (document.getElementById('ct-css')) return; const s = document.createElement('style'); s.id = 'ct-css'; s.textContent = CT_CSS; document.head.appendChild(s); }, []); }

const CT_LOCK = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;
const CT_TICKET = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9a3 3 0 0 0 0 6v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a3 3 0 0 0 0-6V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z" /><path d="M13 5v2M13 11v2M13 17v2" /></svg>;

function CartScreen({ cart, setQty, remove, go, date, setDate, checkout, setCheckout }) {
  useCtCss();
  const brl = window.FDT_brl;
  const [mode, setMode] = React.useState(checkout.mode || 'Entrega');
  const [address, setAddress] = React.useState(checkout.address || '');
  const [quote, setQuote] = React.useState(checkout.delivery || null);
  const [quoting, setQuoting] = React.useState(false);
  const [cep, setCep] = React.useState(checkout.cep || '');
  const [code, setCode] = React.useState(checkout.coupon || '');
  const [cp, setCp] = React.useState(null);
  const [couponOpen, setCouponOpen] = React.useState(!!checkout.coupon);
  const [applying, setApplying] = React.useState(false);
  const ctaRef = React.useRef(null); const [ctaSeen, setCtaSeen] = React.useState(true);
  const cepOk = cep.replace(/\D/g, '').length === 8;
  const addrOk = address.trim().length >= 5;
  React.useEffect(() => {
    if (mode !== 'Entrega' || !cepOk || !addrOk) { setQuote(null); setQuoting(false); return; }
    let alive = true; setQuoting(true);
    const t = setTimeout(() => window.FDT_IFOOD.quote({ cep, address }).then((q) => { if (alive) { setQuote(q); setQuoting(false); } }), 500);
    return () => { alive = false; clearTimeout(t); };
  }, [mode, cep, address]);
  React.useEffect(() => {
    const el = ctaRef.current; if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setCtaSeen(e.isIntersecting), { threshold: 0.2 }); io.observe(el);
    return () => io.disconnect();
  }, [cart.length]);
  // pronta entrega: se a sacola só tem itens prontos, "hoje" vale; com item de encomenda, vale o prazo do mais demorado
  const allReady = cart.length > 0 && cart.every((i) => i.ready);
  const P = window.FDT_PRODUCTS || [];
  const minLead = cart.filter((i) => !i.ready).reduce((m, i) => { const p = P.find((x) => x.id === i.id); const l = i.id === 'caixa' ? (window.FDT_LEAD.caixa || 2) : p ? (window.FDT_LEAD[p.cat] || 2) : 2; return Math.max(m, l); }, 0);
  const dateOk = !!date && (allReady ? true : daysFromToday(date) >= minLead);
  React.useEffect(() => { if (date && !dateOk) setDate(null); }, [allReady, minLead]);
  const baseFee = mode === 'Entrega' && quote && quote.available ? quote.final : 0;
  const sub = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const srv = !!(window.FDT_SERVER && window.FDT_SERVER.server);
  const res = cp && cp.ok ? (srv ? { ok: true, discount: cp.discount, coupon: { code: cp.code } } : window.FDT_STORE.applyCoupon(cp.coupon.code, sub, baseFee)) : null;
  const discount = res && res.ok ? res.discount : 0;
  const total = Math.max(0, sub + baseFee - discount);
  const ready = dateOk && (mode !== 'Entrega' || (quote && quote.available && !quoting));
  const next = () => { setCheckout({ mode, cep, address, delivery: mode === 'Entrega' ? quote : null, quoteToken: quote && quote.quoteToken, coupon: res && res.ok ? res.coupon.code : '', fee: baseFee, discount, subtotal: sub, total }); go('checkout'); };
  const apply = () => {
    if (!code.trim()) return;
    if (!srv) { setCp(window.FDT_STORE.applyCoupon(code, sub, baseFee)); return; }
    setApplying(true);
    window.FDT_SERVER.site.applyCoupon({ coupon: code, items: window.FDT_SERVER.site.items(cart), mode, cep, address, quoteToken: quote && quote.quoteToken })
      .then((r) => setCp(r.ok ? r : { ok: false, msg: r.msg })).catch((e) => setCp({ ok: false, msg: e.message })).finally(() => setApplying(false));
  };
  const ctaLabel = !date ? 'Escolha o dia' : !dateOk ? 'Escolha outro dia' : !ready ? 'Informe o endereço' : 'Continuar';

  if (!cart.length) return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <BackBar go={go} to="home" />
      <div className="ct-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 14, padding: 'clamp(28px, 6vw, 56px) 20px' }}>
        <span style={{ width: 72, height: 72, borderRadius: 999, background: 'var(--magenta-50)', color: 'var(--magenta-500)', display: 'grid', placeItems: 'center' }}><CtIcon name="shopping-bag" size={32} /></span>
        <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(30px, 4.6vw, 42px)', color: 'var(--text-strong)' }}>Sua sacola está vazia</h1>
        <p style={{ margin: 0, fontSize: 16, maxWidth: 420 }}>Que tal começar por um bolo? Ou veja o que já está pronto para hoje.</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <CtButton onClick={() => go('catalog', 'Bolos')}>Ver cardápio</CtButton>
          {window.fdtReady && window.fdtReady().length ? <CtButton variant="secondary" onClick={() => go('pronta')}>Pronta entrega</CtButton> : null}
        </div>
      </div>
    </main>
  );

  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '16px var(--gutter) 96px', boxSizing: 'border-box' }}>
      <BackBar go={go} to="home" />
      <CheckoutSteps step={1} />
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', margin: '0 0 20px' }}>
        <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(34px, 4.6vw, 48px)', color: 'var(--text-strong)' }}>Sua sacola</h1>
        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)' }}>{count} {count === 1 ? 'item' : 'itens'}</span>
      </div>
      <div className="ct-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
          <div className="ct-items">
            {cart.map((it, i) => {
              const src = it.id === 'caixa' ? null : fdtImg(it.id, it.name);
              const meta = [it.size, it.flavor].filter(Boolean).join(' · ');
              return (
                <article key={i} className="ct-item">
                  <button type="button" className="ct-ph" onClick={() => it.id !== 'caixa' && go('product', it.id)} aria-label={'Ver ' + it.name} tabIndex={it.id === 'caixa' ? -1 : 0}>{src ? <img src={src} alt="" /> : <ShopPhoto alt="" />}</button>
                  <div className="ct-info">
                    {it.ready ? <span className="ct-ready"><i aria-hidden="true"></i>Pronta entrega</span> : null}
                    <span className="ct-name">{it.name}</span>
                    {meta ? <span className="ct-meta">{meta}</span> : null}
                    {it.note ? <span className="ct-meta">Cartão: “{it.note}”</span> : null}
                    <div className="ct-act">
                      <CtQty value={it.qty} max={it.ready ? it.max || it.qty : 20} onChange={(q) => setQty(i, q)} />
                      <button type="button" className="ct-del" onClick={() => remove(i)} aria-label={'Remover ' + it.name}><CtIcon name="trash-2" size={18} /></button>
                      <b className="ct-price">{brl(it.price * it.qty)}</b>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <button type="button" className="ct-link" onClick={() => go('catalog', 'Bolos')} style={{ alignSelf: 'flex-start' }}><CtIcon name="plus" size={16} />Adicionar mais doces</button>
          <div className="ct-card">
            <OrderDateBar date={date} setDate={setDate} fromToday={allReady} minLead={minLead} />
            {date && !dateOk ? <div role="alert" style={{ marginTop: 10, fontSize: 13.5, fontWeight: 700, color: 'var(--magenta-700)' }}>Esse dia não dá tempo para todos os itens. Escolha a partir de {minLead} dias.</div> : null}
            {!allReady && cart.some((i) => i.ready) ? <div className="ct-note" style={{ marginTop: 12 }}><span style={{ width: 8, height: 8, borderRadius: 999, background: '#3f9b4f', marginTop: 7, flex: 'none' }}></span><span>Os itens de pronta entrega ficam guardados e vão junto com a encomenda. Quer levar hoje? Faça um pedido só com eles.</span></div> : null}
          </div>
        </div>

        <aside className="ct-side">
          <div className="ct-card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={ctLabel}>Como receber</span>
              <div className="ct-seg" role="radiogroup" aria-label="Como receber">
                <span className="pill" aria-hidden="true" style={{ transform: mode === 'Entrega' ? 'translateX(0)' : 'translateX(100%)' }}></span>
                <button type="button" role="radio" aria-checked={mode === 'Entrega'} onClick={() => setMode('Entrega')}><CtIcon name="truck" size={18} />Entrega</button>
                <button type="button" role="radio" aria-checked={mode !== 'Entrega'} onClick={() => setMode('Retirada no ateliê')}><CtIcon name="store" size={18} />Retirada</button>
              </div>
            </div>
            {mode === 'Entrega' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(104px, 120px) minmax(0, 1fr)', gap: 10 }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}><span style={ctLabel}>CEP</span><input value={cep} onChange={(e) => setCep(e.target.value.replace(/\D/g, '').slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2'))} inputMode="numeric" autoComplete="postal-code" placeholder="76800-000" style={ctInput} /></label>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}><span style={ctLabel}>Rua e número</span><input value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" placeholder="Av. Jorge Teixeira, 1200" style={ctInput} /></label>
                </div>
                <div className="ct-note" aria-live="polite">
                  <CtIcon name="truck" size={18} color={quote && quote.available ? 'var(--oliva-500)' : 'var(--text-muted)'} />
                  {quoting ? <span style={{ color: 'var(--text-muted)' }}>Consultando o motoboy do iFood…</span>
                    : quote && quote.available ? <span><b style={{ color: 'var(--text-strong)' }}>Motoboy do iFood · {brl(baseFee)}</b><br /><span style={{ color: 'var(--text-muted)' }}>Chega em {quote.eta[0]}–{quote.eta[1]} min depois de sair do ateliê</span></span>
                    : quote ? <span style={{ fontWeight: 700, color: 'var(--magenta-700)' }}>{quote.reason}</span>
                    : <span style={{ color: 'var(--text-muted)' }}>Informe CEP e endereço: o frete vem do iFood, na hora.</span>}
                </div>
              </div>
            ) : <div className="ct-note"><CtIcon name="map-pin" size={18} color="var(--magenta-500)" /><span><b style={{ color: 'var(--text-strong)' }}>Retirada grátis</b><br />{window.FDT_ATELIE.nome}, {window.FDT_ATELIE.endereco}</span></div>}

            {res && res.ok ? (
              <div className="ct-chip"><span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>{CT_TICKET}<span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{res.coupon.code} aplicado</span></span><button type="button" onClick={() => { setCp(null); setCode(''); }} aria-label="Tirar cupom" style={{ border: 0, background: 'none', color: 'inherit', cursor: 'pointer', width: 32, height: 32, display: 'grid', placeItems: 'center', flex: 'none' }}><CtIcon name="x" size={16} /></button></div>
            ) : couponOpen ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={ctLabel}>Cupom, vale-presente ou código de amiga</span>
                <form style={{ display: 'flex', gap: 8 }} onSubmit={(e) => { e.preventDefault(); apply(); }}>
                  <input value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setCp(null); }} placeholder="EX.: BEMVINDA" aria-label="Código do cupom" autoCapitalize="characters" style={{ ...ctInput, flex: '1 1 auto', minWidth: 0, letterSpacing: '.04em' }} />
                  <CtButton type="submit" variant="secondary" disabled={!code.trim() || applying}>{applying ? '…' : 'Aplicar'}</CtButton>
                </form>
                {cp ? <span role="status" style={{ fontSize: 13, fontWeight: 700, color: cp.ok ? 'var(--oliva-700)' : 'var(--magenta-700)' }}>{cp.msg}{cp.ok && cp.pendingFirst ? ' Válido na primeira compra: confirmamos com seu CPF no próximo passo.' : ''}{cp.ok && cp.pendingOwner ? ' Cupom pessoal: confirmamos com o seu WhatsApp no próximo passo.' : ''}</span> : null}
              </div>
            ) : <button type="button" className="ct-link" onClick={() => setCouponOpen(true)}>{CT_TICKET}Tem cupom ou vale-presente?</button>}
            {res && res.ok && (cp.pendingFirst || cp.pendingOwner) ? <span style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: -10 }}>{cp.pendingFirst ? 'Confirmamos com seu CPF no próximo passo.' : 'Confirmamos com o seu WhatsApp no próximo passo.'}</span> : null}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 16, margin: '0 -4px', borderRadius: 18, background: 'var(--surface-page)' }}>
              <div className="ct-row"><span>Subtotal</span><span>{brl(sub)}</span></div>
              <div className="ct-row"><span>{mode === 'Entrega' ? 'Entrega' : 'Retirada'}</span><span>{mode === 'Entrega' ? (quote && quote.available ? brl(baseFee) : quoting ? 'consultando…' : '—') : 'grátis'}</span></div>
              {discount ? <div className="ct-row" style={{ color: 'var(--oliva-700)', fontWeight: 700 }}><span>Desconto</span><span>− {brl(discount)}</span></div> : null}
              <div className="ct-row" style={{ alignItems: 'baseline', marginTop: 4, paddingTop: 10, borderTop: '1px dashed var(--border-soft)' }}><b style={{ fontSize: 16, color: 'var(--text-strong)' }}>Total</b><b style={{ fontSize: 24, color: 'var(--text-strong)', letterSpacing: '-.02em' }}>{brl(total)}</b></div>
              {date && dateOk ? <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{mode === 'Entrega' ? 'Entrega' : 'Retirada'} {daysFromToday(date) === 0 ? 'hoje' : 'em ' + fmtDay(date)}</span> : null}
            </div>
            <div ref={ctaRef} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <CtButton size="lg" fullWidth iconRight="arrow-right" disabled={!ready} onClick={next}>{ctaLabel}</CtButton>
              <span className="ct-trust">{CT_LOCK}Pagamento seguro com Pix ou cartão</span>
            </div>
          </div>
        </aside>
      </div>
      <div className={'ct-bar' + (ctaSeen ? ' is-hidden' : '')}>
        <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}><small style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 700 }}>Total</small><b style={{ fontSize: 19, color: 'var(--text-strong)', whiteSpace: 'nowrap' }}>{brl(total)}</b></span>
        <CtButton size="lg" iconRight="arrow-right" disabled={!ready} onClick={ready ? next : () => ctaRef.current && ctaRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })}>{ctaLabel}</CtButton>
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
