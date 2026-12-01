const { Icon: NsIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

function natalCountdownText(now) {
  const end = window.FDT_NATAL_DEADLINE ? window.FDT_NATAL_DEADLINE.getTime() : 0;
  const base = window.FDT_TODAY ? window.FDT_TODAY.getTime() + (now % 86400000) : now;
  const ms = Math.max(0, end - base);
  if (!ms) return 'Encomendas de Natal encerradas';
  const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5);
  return 'Encomendas fecham em ' + (d ? d + (d === 1 ? ' dia' : ' dias') + (h ? ' e ' + h + ' h' : '') : h + ' h');
}

const NS_CSS = '.ns-band{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:32px;align-items:center}.ns-band img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:16px;display:block}@media (max-width:760px){.ns-band{grid-template-columns:1fr}.ns-band img{display:none}}';

function NatalSection({ go }) {
  const [now, setNow] = React.useState(Date.now());
  React.useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t); }, []);
  React.useEffect(() => { if (document.getElementById('ns-css')) return; const s = document.createElement('style'); s.id = 'ns-css'; s.textContent = NS_CSS; document.head.appendChild(s); }, []);
  const photo = (window.FDT_PRODUCTS || []).find((p) => (p.cat === 'Especial de Natal' || p.cat === 'Panetones') && p.image);
  return (
    <section aria-label="Especial de Natal" className="ns-band" style={{ borderRadius: 24, background: 'var(--natal-pinho-500)', color: 'var(--creme-50)', padding: 'clamp(24px, 4vw, 44px)' }}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(34px, 4.6vw, 52px)', lineHeight: 1.05 }}>
        Especial de <span style={{ fontFamily: 'var(--font-script)', fontWeight: 400, color: 'var(--natal-dourado-500)', fontSize: '1.2em' }}>Natal</span>
      </h1>
      <p style={{ margin: 0, maxWidth: 560, fontSize: 16.5, lineHeight: 1.6, color: 'var(--creme-100)' }}>Panetones, bolos e cestas feitos à mão, em pouca quantidade, para a sua mesa de Natal. Quando a agenda enche, as encomendas fecham.</p>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700, color: 'var(--natal-dourado-500)' }}><NsIcon name="clock" size={16} />{natalCountdownText(now)}</span>
      {go ? <div><button type="button" onClick={() => go('gift')} style={{ minHeight: 44, border: 0, background: 'none', padding: 0, color: 'var(--creme-50)', font: '800 15px var(--font-sans)', textDecoration: 'underline', textUnderlineOffset: 5, cursor: 'pointer' }}>Montar caixa de presente</button></div> : null}
    </div>
    {photo ? <img src={photo.image} alt={photo.name} /> : null}
    </section>
  );
}

window.NatalSection = NatalSection;
