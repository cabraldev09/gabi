const { ProductCard: CatCard, OptionChips: CatChips } = window.FlorDeTangerinaDesignSystem_d2b2d4;

function CatalogScreen({ category, setCategory, go, addToCart, date, setDate }) {
  const cats = window.FDT_STORE.get().categories;
  const lead = window.FDT_LEAD[category] || 2;
  const fits = !date || daysFromToday(date) >= lead;
  const list = window.FDT_PRODUCTS.filter((p) => p.cat === category && p.active !== false);
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '40px var(--gutter) 80px', boxSizing: 'border-box' }}>
      {category === 'Especial de Natal' ? <div style={{ marginBottom: 24 }}><NatalSection go={go} showProducts={false} compact /></div> : null}
      <div style={{ display: category === 'Especial de Natal' ? 'none' : 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
        <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 12, letterSpacing: 'var(--tracking-eyebrow)', color: 'var(--text-gold)' }}>CARDÁPIO</span>
        <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 44, color: 'var(--text-strong)' }}>{category}</h1>
        <p style={{ margin: 0, fontSize: 16 }}>{category} pedem {lead === 1 ? '24 h' : lead * 24 + ' h'} de antecedência. Retirada no ateliê ou entrega em Porto Velho.</p>
      </div>
      <div style={{ marginBottom: 20 }}><OrderDateBar date={date} setDate={setDate} /></div>
      <div style={{ marginBottom: 28 }}><CatChips options={cats} value={category} onChange={setCategory} /></div>
      {!fits ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '18px 20px', borderRadius: 'var(--radius-md)', background: 'var(--magenta-50)', border: '1px solid var(--magenta-100)', marginBottom: 24 }}>
          <b style={{ color: 'var(--magenta-800)' }}>Para {fmtDay(date)} não dá tempo de fazer {category.toLowerCase()}.</b>
          <span style={{ fontSize: 15 }}>Escolha um dia a partir de {lead} dias de hoje, ou veja os brownies, que ficam prontos em 24 h.</span>
        </div>
      ) : null}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))', gap: 20, opacity: fits ? 1 : .45, pointerEvents: fits ? 'auto' : 'none' }}>
        {list.map((p, i) => <div key={category + p.id} className={category === 'Especial de Natal' ? 'fdt-stagger ns-card' : 'fdt-stagger'} style={{ animationDelay: i * 60 + 'ms', display: 'grid' }}><CatCard {...p} onOpen={() => go('product', p.id)} onAdd={(it) => addToCart({ ...it, id: p.id })} /></div>)}
      </div>
    </main>
  );
}

window.CatalogScreen = CatalogScreen;
