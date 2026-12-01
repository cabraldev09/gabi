const { OptionChips: CatChips } = window.FlorDeTangerinaDesignSystem_d2b2d4;

function CatalogScreen({ category, setCategory, go, addToCart, date, setDate }) {
  const cats = window.FDT_STORE.get().categories;
  const lead = window.FDT_LEAD[category] || 2;
  const fits = !date || daysFromToday(date) >= lead;
  const list = window.FDT_PRODUCTS.filter((p) => p.cat === category && p.active !== false)
    .sort((a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0) || (a.soldOut ? 1 : 0) - (b.soldOut ? 1 : 0));
  const natal = category === 'Especial de Natal';
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box' }}>
      <BackBar go={go} to="home" />
      {natal ? <div style={{ marginBottom: 28 }}><NatalSection go={go} /></div> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
          <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(34px, 4.6vw, 48px)', lineHeight: 1.05, color: 'var(--text-strong)' }}>{category}</h1>
          <p style={{ margin: 0, fontSize: 16, color: 'var(--text-body)' }}>Pedem {lead === 1 ? '24 h' : lead * 24 + ' h'} de antecedência. Retirada no ateliê ou entrega em Porto Velho.</p>
        </div>
      )}
      <div style={{ marginBottom: 16 }}><OrderDateCard date={date} setDate={setDate} /></div>
      <div style={{ marginBottom: 32 }}><CatChips options={cats} value={category} onChange={setCategory} /></div>
      {!fits ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '18px 20px', borderRadius: 16, background: 'var(--magenta-50)', marginBottom: 24 }}>
          <b style={{ color: 'var(--magenta-800)' }}>Para {fmtDay(date)} não dá tempo de fazer {category.toLowerCase()}.</b>
          <span style={{ fontSize: 15 }}>Escolha um dia a partir de {lead} dias de hoje, ou veja os brownies, que ficam prontos em 24 h.</span>
        </div>
      ) : null}
      {list.length
        ? <ShopGrid products={list} go={go} addToCart={addToCart} style={{ opacity: fits ? 1 : .45, pointerEvents: fits ? 'auto' : 'none' }} />
        : <p style={{ margin: '24px 0', fontSize: 16, color: 'var(--text-muted)' }}>Nada nesta categoria por enquanto.</p>}
    </main>
  );
}

window.CatalogScreen = CatalogScreen;
