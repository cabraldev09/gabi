const { Icon: RvIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

// Avaliações de clientes (reais, com aceite da cliente e aprovação da loja). Padrão de rolagem encaixada com setas,
// bolinhas de página e teclado, inspirado no catálogo do 21st.dev, redesenhado com os tokens da marca.
const RV_CSS = `
.rv-track{display:grid;grid-auto-flow:column;grid-auto-columns:100%;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:4px 2px 8px;scroll-behavior:smooth}
.rv-track::-webkit-scrollbar{display:none}
@media (min-width:640px){.rv-track{grid-auto-columns:calc((100% - 16px) / 2)}}
@media (min-width:980px){.rv-track{grid-auto-columns:calc((100% - 32px) / 3)}}
.rv-band{position:relative;width:100%;padding:clamp(52px,7vw,84px) 0;background:var(--texture-grain),#F3E4C6;box-sizing:border-box}
.rv-card{position:relative;scroll-snap-align:start;display:flex;flex-direction:column;gap:14px;padding:30px 24px 20px;background:var(--texture-paper),#FFFCF6;border-radius:4px 4px 14px 4px;box-shadow:0 1px 1px rgba(74,44,24,.08),0 10px 22px -8px rgba(74,44,24,.22);min-width:0;margin:14px 6px 10px;transform:rotate(-1.1deg)}
.rv-card:nth-child(2n){transform:rotate(.9deg)}.rv-card:nth-child(3n){transform:rotate(-.4deg)}
.rv-card::before{content:'';position:absolute;top:-11px;left:50%;width:84px;height:24px;margin-left:-42px;background:rgba(242,140,40,.32);border-left:2px dotted rgba(255,255,255,.5);border-right:2px dotted rgba(255,255,255,.5);transform:rotate(-3deg);box-shadow:0 1px 2px rgba(74,44,24,.08)}
.rv-card:nth-child(2n)::before{background:rgba(194,24,91,.22);transform:rotate(4deg)}
.rv-dot{width:8px;height:8px;border-radius:99px;border:0;padding:0;background:var(--creme-400,#d9c3a1);cursor:pointer;transition:width .3s,background-color .3s}
.rv-dot[aria-current="true"]{width:22px;background:var(--magenta-500)}
.rv-arrow{width:44px;height:44px;border-radius:999px;border:1px solid var(--border-strong);background:var(--surface-card);color:var(--marrom-900);display:grid;place-items:center;cursor:pointer}
.rv-arrow:hover{border-color:var(--magenta-500);color:var(--magenta-500)}
.rv-track:focus-visible{outline:2px solid var(--magenta-700);outline-offset:3px;border-radius:12px}
@media (prefers-reduced-motion:reduce){.rv-track{scroll-behavior:auto}.rv-dot{transition:none}}
`;

function RvStars({ n }) {
  return (
    <span role="img" aria-label={`${n} de 5 estrelas`} style={{ display: 'inline-flex', gap: 3 }}>
      {[0, 1, 2, 3, 4].map((i) => <svg key={i} width="16" height="16" viewBox="0 0 12 12" aria-hidden="true" style={{ color: i < n ? 'var(--tangerina-500)' : 'var(--creme-300, #EAD3B2)' }}><path d="M6 .8 7.6 4.2l3.6.4-2.7 2.5.8 3.6L6 8.9 2.7 10.7l.8-3.6L.8 4.6l3.6-.4z" fill="currentColor" /></svg>)}
    </span>
  );
}

function ReviewsSection() {
  const [items, setItems] = React.useState([]);
  const [page, setPage] = React.useState({ i: 0, n: 1 });
  const track = React.useRef(null);
  React.useEffect(() => {
    if (!document.getElementById('rv-css')) { const s = document.createElement('style'); s.id = 'rv-css'; s.textContent = RV_CSS; document.head.appendChild(s); }
    if (window.FDT_SERVER && window.FDT_SERVER.server) fetch('/api/public/reviews').then((r) => r.json()).then((j) => setItems(j.items || [])).catch(() => {});
  }, []);
  React.useEffect(() => {
    const el = track.current; if (!el) return;
    const read = () => { const card = el.firstElementChild; const per = Math.max(1, Math.round(el.clientWidth / Math.max(1, card ? card.offsetWidth : el.clientWidth))); const n = Math.max(1, Math.ceil(items.length / per)); setPage({ n, i: Math.min(n - 1, Math.round(el.scrollLeft / Math.max(1, el.clientWidth - 1))) }); };
    read(); el.addEventListener('scroll', read, { passive: true }); window.addEventListener('resize', read);
    return () => { el.removeEventListener('scroll', read); window.removeEventListener('resize', read); };
  }, [items.length]);
  if (!items.length) return null;            // sem avaliação aprovada, a seção nem aparece
  const turn = (d) => { const el = track.current; const max = el.scrollWidth - el.clientWidth; if (d > 0 && el.scrollLeft >= max - 4) el.scrollTo({ left: 0 }); else if (d < 0 && el.scrollLeft <= 4) el.scrollTo({ left: max }); else el.scrollBy({ left: d * el.clientWidth }); };
  const onKey = (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1); } };
  return (
    <div className="rv-band">
    <section aria-labelledby="rv-title" style={{ width: '100%', maxWidth: 'var(--container-max)', margin: '0 auto', padding: '0 var(--gutter)', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        
        <h2 id="rv-title" style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(28px,3.4vw,40px)', color: 'var(--text-strong)' }}>O que dizem da gente</h2>
      </div>
      <div className="rv-track" ref={track} tabIndex={0} role="region" aria-label="Avaliações de clientes" onKeyDown={onKey}>
        {items.map((r, i) => (
          <figure key={i} className="rv-card" style={{ margin: 0 }}>
            <RvStars n={r.stars} />
            <blockquote style={{ margin: 0, fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 20, lineHeight: 1.4, color: 'var(--text-strong)', overflowWrap: 'anywhere' }}>“{r.text}”</blockquote>
            <figcaption style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 'auto' }}>
              <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: 999, background: 'var(--magenta-50)', color: 'var(--magenta-700)', display: 'grid', placeItems: 'center', fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 19, flex: 'none' }}>{r.name[0]}</span>
              <span style={{ fontSize: 14, minWidth: 0 }}><b style={{ color: 'var(--text-strong)' }}>{r.name}</b>{r.item ? <span style={{ display: 'block', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>pediu {r.item}</span> : null}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {page.n > 1 ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <button type="button" className="rv-arrow" onClick={() => turn(-1)} aria-label="Avaliações anteriores"><RvIcon name="chevron-left" size={18} /></button>
          <div style={{ display: 'flex', gap: 8 }}>{Array.from({ length: page.n }, (_, i) => <button key={i} type="button" className="rv-dot" aria-label={`Página ${i + 1}`} aria-current={page.i === i ? 'true' : undefined} onClick={() => track.current.scrollTo({ left: i * track.current.clientWidth })} />)}</div>
          <button type="button" className="rv-arrow" onClick={() => turn(1)} aria-label="Próximas avaliações"><RvIcon name="chevron-right" size={18} /></button>
        </div>
      ) : null}
    </section>
    </div>
  );
}

window.ReviewsSection = ReviewsSection;
