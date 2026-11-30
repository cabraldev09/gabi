const { ProductPhoto: PdPhoto, Badge: PdBadge, OptionChips: PdChips, QuantityStepper: PdQty, Button: PdButton, Icon: PdIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

function ProductScreen({ id, go, addToCart }) {
  const p = window.FDT_PRODUCTS.find((x) => x.id === id) || window.FDT_PRODUCTS[0];
  const lead = (window.FDT_LEAD || {})[p.cat] || 2;
  const [size, setSize] = React.useState(p.sizes[0].label);
  const [flavor, setFlavor] = React.useState(p.flavors[0]);
  const [qty, setQty] = React.useState(1);
  const [note, setNote] = React.useState('');
  const cur = p.sizes.find((s) => s.label === size);
  const brl = (n) => 'R$ ' + n.toFixed(2).replace('.', ',');
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '28px var(--gutter) 80px', boxSizing: 'border-box' }}>
      <button onClick={() => go('catalog', p.cat)} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, border: 'none', background: 'none', color: 'var(--magenta-500)', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 14, cursor: 'pointer', padding: 0, minHeight: 44, marginBottom: 8 }}><PdIcon name="chevron-left" size={16} />{p.cat}</button>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 48, alignItems: 'start' }}>
        <PdPhoto alt={p.name} ratio="1 / 1" radius="var(--radius-lg)" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {p.badges.length ? <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{p.badges.map((b, i) => <PdBadge key={i} variant={b.variant} date={b.date} />)}</div> : null}
          <div>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 44, lineHeight: 1.1, color: 'var(--text-strong)' }}>{p.name}</h1>
            <p style={{ margin: '10px 0 0', fontSize: 17, lineHeight: 1.6 }}>{p.description}</p>
          </div>
          <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: 30, color: 'var(--text-price)' }}>{brl(cur.price * qty)}{cur.serves ? <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-muted)', marginLeft: 10 }}>{cur.serves}</span> : null}</div>
          {p.sizes.length > 1 ? <PdChips label="Tamanho" options={p.sizes.map((s) => s.label)} value={size} onChange={setSize} /> : null}
          {p.flavors.length > 1 ? <PdChips label="Sabor" options={p.flavors} value={flavor} onChange={setFlavor} /> : null}
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Mensagem no cartão (opcional)</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex.: Feliz Natal, vó Lúcia!" style={{ height: 46, padding: '0 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-strong)', background: 'var(--surface-card)', fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--text-strong)' }} />
          </label>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <PdQty value={qty} onChange={setQty} />
            <PdButton size="lg" icon="shopping-bag" disabled={p.soldOut} onClick={() => { addToCart({ id: p.id, name: p.name, size, flavor, price: cur.price, qty, note }); go('cart'); }}>{p.soldOut ? 'Esgotado' : 'Adicionar à sacola'}</PdButton>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 16, borderTop: '1px solid var(--border-soft)', fontSize: 14 }}>
            <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><PdIcon name="clock" size={18} color="var(--magenta-500)" />Encomenda com {lead * 24} h de antecedência</span>
            <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><PdIcon name="truck" size={18} color="var(--magenta-500)" />Entrega em toda Porto Velho, a partir de R$ 12,90</span>
            <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><PdIcon name="gift" size={18} color="var(--magenta-500)" />Vai com etiqueta e tag de presente</span>
          </div>
        </div>
      </div>
    </main>
  );
}

window.ProductScreen = ProductScreen;
