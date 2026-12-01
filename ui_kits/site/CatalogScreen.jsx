const { OptionChips: CatChips } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const CAT_CSS = `
.cat-subs{display:flex;gap:8px;flex-wrap:wrap}
.cat-sub{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--border-soft);background:var(--surface-card);font:700 14px var(--font-sans);color:var(--text-body);cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s,color .15s}
.cat-sub:hover{border-color:var(--magenta-200);color:var(--magenta-700)}
.cat-sub[aria-pressed=true]{background:var(--magenta-500);border-color:var(--magenta-500);color:#fff;box-shadow:0 6px 14px rgba(194,24,91,.22)}
.cat-sub small{font-size:12px;font-weight:800;opacity:.7}
@media (max-width:560px){.cat-subs{flex-wrap:nowrap;overflow-x:auto;margin:0 calc(-1 * var(--gutter));padding:2px var(--gutter) 6px;scrollbar-width:none}.cat-subs::-webkit-scrollbar{display:none}}
`;

// category chega como "Doces" ou "Doces|Brigadeiros tradicionais"
function CatalogScreen({ category: arg, setCategory, go, addToCart, date, setDate }) {
  React.useEffect(() => { if (document.getElementById('cat-css')) return; const s = document.createElement('style'); s.id = 'cat-css'; s.textContent = CAT_CSS; document.head.appendChild(s); }, []);
  const [category, subArg] = String(arg || 'Bolos').split('|');
  const cats = window.FDT_STORE.get().categories;
  const subs = window.fdtSubcats()[category] || [];
  const sub = subs.includes(subArg) ? subArg : '';
  const lead = window.FDT_LEAD[category] || 2;
  const fits = !date || daysFromToday(date) >= lead;
  const inCat = window.FDT_PRODUCTS.filter((p) => p.cat === category && p.active !== false);
  const count = (x) => inCat.filter((p) => window.fdtSubOf(p) === x).length;
  const list = inCat.filter((p) => !sub || window.fdtSubOf(p) === sub)
    .sort((a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0) || (a.soldOut ? 1 : 0) - (b.soldOut ? 1 : 0));
  const natal = category === 'Especial de Natal';
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box' }}>
      <BackBar go={go} to="home" />
      {natal ? <div style={{ marginBottom: 28 }}><NatalSection go={go} /></div> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
          <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(34px, 4.6vw, 48px)', lineHeight: 1.05, color: 'var(--text-strong)' }}>{sub || category}</h1>
          <p style={{ margin: 0, fontSize: 16, color: 'var(--text-body)' }}>{sub ? category + ' · ' : ''}Pedem {lead === 1 ? '24 h' : lead * 24 + ' h'} de antecedência. Retirada no ateliê ou entrega em Porto Velho.</p>
        </div>
      )}
      <div style={{ marginBottom: 16 }}><OrderDateCard date={date} setDate={setDate} /></div>
      <div style={{ marginBottom: subs.length ? 14 : 32 }}><CatChips options={cats} value={category} onChange={setCategory} /></div>
      {subs.length ? (
        <div className="cat-subs" role="group" aria-label={'Tipos de ' + category} style={{ marginBottom: 28 }}>
          <button type="button" className="cat-sub" aria-pressed={!sub} onClick={() => setCategory(category)}>Todos <small>{inCat.length}</small></button>
          {subs.map((x) => <button key={x} type="button" className="cat-sub" aria-pressed={sub === x} onClick={() => setCategory(category + '|' + x)}>{x} <small>{count(x)}</small></button>)}
        </div>
      ) : null}
      {!fits ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '18px 20px', borderRadius: 16, background: 'var(--magenta-50)', marginBottom: 24 }}>
          <b style={{ color: 'var(--magenta-800)' }}>Para {fmtDay(date)} não dá tempo de fazer {category.toLowerCase()}.</b>
          <span style={{ fontSize: 15 }}>Escolha um dia a partir de {lead} dias de hoje, ou veja os brownies, que ficam prontos em 24 h.</span>
        </div>
      ) : null}
      {list.length
        ? <ShopGrid products={list} go={go} addToCart={addToCart} style={{ opacity: fits ? 1 : .45, pointerEvents: fits ? 'auto' : 'none' }} />
        : <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start', margin: '8px 0', padding: 24, borderRadius: 20, background: 'var(--surface-card)' }}>
            <b style={{ fontSize: 17, color: 'var(--text-strong)' }}>{sub ? sub + ': em breve no cardápio.' : 'Nada nesta categoria por enquanto.'}</b>
            <span style={{ fontSize: 15 }}>Quer encomendar assim mesmo? Peça um orçamento que a gente responde no WhatsApp.</span>
            <button type="button" onClick={() => go('custom')} style={{ border: 0, background: 'none', padding: 0, minHeight: 44, font: '800 15px var(--font-sans)', color: 'var(--magenta-700)', cursor: 'pointer' }}>Pedir orçamento →</button>
          </div>}
    </main>
  );
}

window.CatalogScreen = CatalogScreen;
