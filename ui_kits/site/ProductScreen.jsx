const { Badge: PdBadge, OptionChips: PdChips, QuantityStepper: PdQty, Button: PdButton, Icon: PdIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const PD_CSS = `
.pd-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(24px,5vw,64px);align-items:start}.pd-grid>*{min-width:0}.pd-buy>button{min-width:0}
.pd-photo{position:sticky;top:96px;border-radius:24px;overflow:hidden;background:var(--creme-200);aspect-ratio:1/1}
.pd-photo img{width:100%;height:100%;object-fit:cover;display:block}
.pd-buy{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
@media (max-width:820px){.pd-grid{grid-template-columns:minmax(0,1fr)}.pd-photo{position:relative;top:0;aspect-ratio:4/3;margin:0 calc(-1 * var(--gutter));border-radius:0}
.pd-buy{flex-wrap:nowrap}.pd-buy>button{flex:1}
.pd-fixed{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;gap:12px;align-items:center;padding:12px var(--gutter) calc(12px + env(safe-area-inset-bottom));background:var(--surface-page);border-top:1px solid var(--border-soft);box-shadow:0 -6px 18px rgba(74,44,24,.08);animation:fdtUp .25s ease both}.pd-fixed>button{flex:1;min-width:0}}
@media (min-width:821px){.pd-fixed{display:none}}
`;

function ProductScreen({ id, go, addToCart }) {
  React.useEffect(() => { if (document.getElementById('pd-css')) return; const s = document.createElement('style'); s.id = 'pd-css'; s.textContent = PD_CSS; document.head.appendChild(s); }, []);
  const p = window.FDT_PRODUCTS.find((x) => x.id === id) || window.FDT_PRODUCTS[0];
  const lead = (window.FDT_LEAD || {})[p.cat] || 2;
  const [size, setSize] = React.useState(p.sizes[0].label);
  const [flavor, setFlavor] = React.useState(p.flavors[0]);
  const [qty, setQty] = React.useState(1);
  const [note, setNote] = React.useState('');
  const cur = p.sizes.find((s) => s.label === size) || p.sizes[0];
  const badges = p.badges.filter((b) => b.variant !== 'esgotado');
  const label = { fontSize: 14, fontWeight: 700, color: 'var(--text-strong)' };
  const buyRef = React.useRef(null); const [pin, setPin] = React.useState(false);
  React.useEffect(() => {
    let raf = 0;
    const f = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const el = buyRef.current; if (el) setPin(el.getBoundingClientRect().bottom < 0); }); };
    window.addEventListener('scroll', f, { passive: true }); f();
    return () => { window.removeEventListener('scroll', f); cancelAnimationFrame(raf); };
  }, []);
  const add = () => { addToCart({ id: p.id, name: p.name, size, flavor, price: cur.price, qty, note }); go('cart'); };
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '12px var(--gutter) 40px', boxSizing: 'border-box' }}>
      <BackBar go={go} to="catalog" arg={p.cat} />
      <div className="pd-grid">
        <div className="pd-photo" style={p.image ? undefined : { aspectRatio: '16 / 9' }}><ShopPhoto src={p.image} alt={p.name} /></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {badges.length ? <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{badges.map((b, i) => <PdBadge key={i} size="sm" variant={b.variant} date={b.date} />)}</div> : null}
            <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(32px, 4.4vw, 48px)', lineHeight: 1.05, color: 'var(--text-strong)', textWrap: 'balance' }}>{p.name}</h1>
            <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: 'var(--text-body)' }}>{p.description}</p>
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: 28, color: 'var(--text-price)' }}>{shopBRL(cur.price * qty)}{cur.serves ? <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-muted)', marginLeft: 10 }}>{cur.serves}</span> : null}</div>
          {p.sizes.length > 1 ? <PdChips label="Tamanho" options={p.sizes.map((s) => s.label)} value={size} onChange={setSize} /> : null}
          {p.flavors.length > 1 ? <PdChips label="Sabor" options={p.flavors} value={flavor} onChange={setFlavor} /> : null}
          <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={label}>Mensagem no cartão <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>(opcional)</span></span>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex.: Feliz Natal, vó Lúcia!" style={{ height: 48, padding: '0 14px', borderRadius: 12, border: '1px solid var(--border-strong)', background: 'var(--surface-card)', fontFamily: 'var(--font-sans)', fontSize: 16, color: 'var(--text-strong)' }} />
          </label>
          <div className="pd-buy" ref={buyRef}>
            <PdQty value={qty} onChange={setQty} />
            <PdButton size="lg" icon="shopping-bag" disabled={p.soldOut} onClick={add}>{p.soldOut ? 'Esgotado' : 'Adicionar · ' + shopBRL(cur.price * qty)}</PdButton>
          </div>
          {pin && !p.soldOut ? <div className="pd-fixed"><PdQty value={qty} onChange={setQty} /><PdButton size="lg" icon="shopping-bag" onClick={add}>{'Adicionar · ' + shopBRL(cur.price * qty)}</PdButton></div> : null}
          <ul style={{ listStyle: 'none', margin: 0, padding: '18px 0 0', borderTop: '1px solid var(--border-soft)', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15, color: 'var(--text-body)' }}>
            <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><PdIcon name="clock" size={18} color="var(--magenta-500)" />Encomenda com {lead * 24} h de antecedência</li>
            <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><PdIcon name="truck" size={18} color="var(--magenta-500)" />Entrega em Porto Velho por motoboy do iFood, frete pelo CEP</li>
            <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><PdIcon name="gift" size={18} color="var(--magenta-500)" />Vai com etiqueta e tag de presente</li>
          </ul>
        </div>
      </div>
    </main>
  );
}

window.ProductScreen = ProductScreen;
