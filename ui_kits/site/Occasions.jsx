// Ocasiões: a cliente procura por "para quê" (aniversário, presente...) e não só por categoria.
// A confeiteira marca no cadastro do produto; sem marcação, vale uma sugestão pela categoria.
const { Icon: OcIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const FDT_OCCASIONS = [
  { id: 'Aniversário', hint: 'bolos para cantar parabéns', icon: '<path d="M12 3c1 1.2 1 2.4 0 3.2-1-.8-1-2 0-3.2Z"/><path d="M12 6.5V9M5 13a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7H5Z"/><path d="M5 16c1.2 0 1.2-1 2.3-1s1.2 1 2.3 1 1.2-1 2.4-1 1.2 1 2.3 1 1.2-1 2.4-1 1.1 1 2.3 1M3 20h18"/>' },
  { id: 'Natal', hint: 'panetones e especiais', icon: '<path d="m12 3 4 6h-2.5l3.5 5h-3l3 4H7l3-4H7l3.5-5H8Z"/><path d="M12 18v3"/>' },
  { id: 'Presente', hint: 'caixas e mimos', icon: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3-5-3.5-5-1.5S10 8 12 8Zm0 0c1.5-3 5-3.5 5-1.5S14 8 12 8Z"/>' },
  { id: 'Café da tarde', hint: 'para dividir na mesa', icon: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3"/>' },
  { id: 'Festa', hint: 'para muita gente', icon: '<path d="m4 20 5-14 9 9Z"/><path d="M14 4c.5 1 .5 2 0 3M19 9c-1 .5-2 .5-3 0M17 3l.5 1.5M20.5 6.5 19 7"/>' },
];
const OC_BY_CAT = { Bolos: ['Aniversário', 'Festa', 'Café da tarde'], Sobremesas: ['Festa', 'Aniversário'], Doces: ['Presente', 'Festa'], Brownies: ['Presente', 'Café da tarde'], Panetones: ['Natal', 'Presente'], 'Especial de Natal': ['Natal', 'Presente'] };
// ocasiões de um produto: as marcadas no painel ou, sem marcação, a sugestão pela categoria e pelo selo de Natal
function fdtOccasionsOf(p) {
  if (Array.isArray(p.occasions) && p.occasions.length) return p.occasions;
  const out = [...(OC_BY_CAT[p.cat] || [])];
  if ((p.badges || []).some((b) => b.variant === 'natal') && !out.includes('Natal')) out.unshift('Natal');
  return out;
}
const ocSvg = (d, size = 22) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d }} />;

const OC_CSS = `
.oc-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.oc-card{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:16px;border-radius:20px;border:1px solid transparent;background:var(--surface-card);cursor:pointer;text-align:left;font-family:var(--font-sans);box-shadow:0 1px 2px rgba(74,44,24,.05),0 6px 18px rgba(74,44,24,.06);transition:transform .25s cubic-bezier(.16,1,.3,1),box-shadow .25s,border-color .2s}
.oc-card:hover{transform:translateY(-2px);box-shadow:0 2px 4px rgba(74,44,24,.06),0 14px 30px rgba(74,44,24,.1)}
.oc-card:focus-visible{outline:3px solid var(--magenta-500);outline-offset:2px}
.oc-card.is-on{border-color:var(--magenta-500);background:var(--magenta-50)}
.oc-ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--magenta-50);color:var(--magenta-500)}
.oc-card.is-on .oc-ic{background:var(--magenta-500);color:#fff}
.oc-card b{font-size:15.5px;color:var(--text-strong);line-height:1.2}
.oc-card small{font-size:12.5px;color:var(--text-muted);line-height:1.35}
@media (max-width:1024px){.oc-row{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:640px){.oc-row{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.oc-card{padding:14px;gap:8px;border-radius:18px}.oc-card:last-child:nth-child(odd){grid-column:1/-1;flex-direction:row;align-items:center;gap:12px}}
`;
function useOcCss() { React.useEffect(() => { if (document.getElementById('oc-css')) return; const s = document.createElement('style'); s.id = 'oc-css'; s.textContent = OC_CSS; document.head.appendChild(s); }, []); }

function OccasionCards({ go, current }) {
  useOcCss();
  const P = window.FDT_PRODUCTS || [];
  const list = FDT_OCCASIONS.filter((o) => P.some((p) => fdtOccasionsOf(p).includes(o.id)));
  return (
    <div className="oc-row" role="list">
      {list.map((o) => (
        <button key={o.id} type="button" role="listitem" className={'oc-card' + (current === o.id ? ' is-on' : '')} aria-current={current === o.id ? 'page' : undefined} onClick={() => go('ocasiao', o.id, current ? { replace: true } : undefined)}>
          <span className="oc-ic">{ocSvg(o.icon)}</span>
          <span><b>{o.id}</b><br /><small>{o.hint}</small></span>
        </button>
      ))}
    </div>
  );
}

// seção da home
function OccasionSection({ go }) {
  return (
    <div className="hm-sec">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20, maxWidth: 560 }}>
        <h2 className="hm-h2">Para qual ocasião?</h2>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.55, color: 'var(--text-body)' }}>Escolha o momento e a gente mostra o que combina.</p>
      </div>
      <OccasionCards go={go} />
    </div>
  );
}

function OccasionScreen({ occasion, go, addToCart }) {
  const o = FDT_OCCASIONS.find((x) => x.id === occasion) || FDT_OCCASIONS[0];
  const list = (window.FDT_PRODUCTS || []).filter((p) => p.active !== false && fdtOccasionsOf(p).includes(o.id))
    .sort((a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0) || (a.soldOut ? 1 : 0) - (b.soldOut ? 1 : 0));
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 22 }}>
      <BackBar go={go} to="home" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(34px, 4.6vw, 48px)', lineHeight: 1.05, color: 'var(--text-strong)' }}>{o.id}</h1>
        <p style={{ margin: 0, fontSize: 16, color: 'var(--text-body)' }}>{list.length} {list.length === 1 ? 'opção' : 'opções'} {o.hint}.</p>
      </div>
      <OccasionCards go={go} current={o.id} />
      {list.length ? <ShopGrid products={list} go={go} addToCart={addToCart} /> : <p style={{ fontSize: 16, color: 'var(--text-muted)' }}>Nada marcado para esta ocasião por enquanto.</p>}
      {o.id === 'Aniversário' || o.id === 'Festa' ? <button type="button" className="hm-link" style={{ color: 'var(--magenta-700)', alignSelf: 'flex-start', border: 0, background: 'none', font: '700 15px var(--font-sans)', cursor: 'pointer', minHeight: 44, display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => go('custom')}>Quer um bolo com tema? Peça um orçamento<OcIcon name="arrow-right" size={16} /></button> : null}
    </main>
  );
}

Object.assign(window, { FDT_OCCASIONS, fdtOccasionsOf, OccasionSection, OccasionScreen, OccasionCards });
