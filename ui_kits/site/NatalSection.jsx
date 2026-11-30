const { ProductCard: NsCard, Button: NsButton, Logo: NsLogo, Icon: NsIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const NATAL_CSS = `
.ns-wrap{position:relative;border-radius:28px;border:1px solid #C9A24A;isolation:isolate;overflow:hidden}
.ns-in{position:relative;border-radius:27px;overflow:hidden;background:#2F5A3A}
.ns-ghost-host>a,.ns-ghost-host>button{transition:background .2s}.ns-ghost-host>button:hover,.ns-ghost-host>a:hover{background:rgba(255,250,242,.16)!important}.ns-ghost{color:#FFFAF2!important;border:1.5px solid rgba(233,196,106,.75)!important;background:rgba(255,250,242,.06)!important}
.ns-ghost:hover{background:rgba(255,250,242,.16)!important}.ns-ghost:active{background:rgba(255,250,242,.24)!important;transform:scale(.98)}
.ns-chip{display:inline-flex;align-items:center;gap:8px;height:34px;padding:0 14px;border-radius:999px;font-size:13.5px;font-weight:700;color:#FFFAF2;background:rgba(255,250,242,.07);border:1.5px dashed rgba(233,196,106,.6)}
.ns-title{color:#C9A24A}
.ns-card{position:relative;border-radius:24px;transition:transform .6s cubic-bezier(.16,1,.3,1),box-shadow .6s ease}
.ns-card:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(0,0,0,.22),0 0 0 1px rgba(201,162,74,.7)}
.ns-digit{animation:nsTick .6s cubic-bezier(.16,1,.3,1)}
@keyframes nsTick{from{transform:translateY(-12%);opacity:.2}to{transform:none;opacity:1}}
`;

function useNatalCss() {
  React.useEffect(() => { if (document.getElementById('ns-css')) return; const s = document.createElement('style'); s.id = 'ns-css'; s.textContent = NATAL_CSS; document.head.appendChild(s); }, []);
}

function Countdown({ to }) {
  const [now, setNow] = React.useState(Date.now());
  React.useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const base = window.FDT_TODAY ? window.FDT_TODAY.getTime() + (now % 86400000) : now;
  let ms = Math.max(0, to - base);
  const d = Math.floor(ms / 864e5); ms -= d * 864e5; const h = Math.floor(ms / 36e5); ms -= h * 36e5; const m = Math.floor(ms / 6e4); const s = Math.floor((ms - m * 6e4) / 1000);
  const box = (v, l) => (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, minWidth: 58, padding: '10px 6px', borderRadius: 14, background: 'rgba(255,250,242,.08)', border: '1px solid rgba(233,196,106,.45)' }}>
      <span key={v} className="ns-digit" style={{ fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: 30, lineHeight: 1, color: '#FFFAF2', fontVariantNumeric: 'lining-nums tabular-nums', letterSpacing: '-.02em' }}>{String(v).padStart(2, '0')}</span>
      <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '.12em', color: '#E9C46A' }}>{l}</span>
    </div>
  );
  return <div style={{ display: 'flex', gap: 8 }}>{box(d, 'DIAS')}{box(h, 'HORAS')}{box(m, 'MIN')}{box(s, 'SEG')}</div>;
}

function NatalSection({ go, addToCart, showProducts = true, compact = false }) {
  useNatalCss();
  const items = (window.FDT_PRODUCTS || []).filter((p) => p.cat === 'Especial de Natal' || p.cat === 'Panetones').slice(0, 3);
  return (
    <section className="ns-wrap" aria-label="Especial de Natal">
      <div className="ns-in" style={{ padding: compact ? '40px 36px 36px' : '56px clamp(20px, 4vw, 48px) 48px' }}>
                <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 32, alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
            <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 12, letterSpacing: '.24em', color: '#E9C46A' }}>EDIÇÃO LIMITADA · NATAL 2026</span>
            <h2 style={{ margin: 0, lineHeight: .95 }}>
              <span className="ns-title" style={{ display: 'block', fontFamily: 'var(--font-script)', fontWeight: 400, fontSize: 'clamp(54px, 7vw, 84px)', paddingBottom: 6 }}>Especial de Natal</span>
              <span style={{ display: 'block', fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontWeight: 500, fontSize: 'clamp(22px, 2.4vw, 30px)', color: '#FFFAF2', marginTop: 6 }}>feito à mão, uma fornada por vez</span>
            </h2>
            <p style={{ margin: 0, maxWidth: 470, fontSize: 16.5, lineHeight: 1.65, color: '#E8EBD9' }}>Panetones, bolos e cestas feitos à mão, em pouca quantidade, para a sua mesa de Natal. Quando a agenda enche, as encomendas fecham.</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="ns-chip"><NsIcon name="heart" size={15} color="#E9C46A" />feito à mão</span>
              <span className="ns-chip"><NsIcon name="calendar" size={15} color="#E9C46A" />produção limitada</span>
              <span className="ns-chip"><NsIcon name="gift" size={15} color="#E9C46A" />pronto para presentear</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.1em', color: '#E9C46A' }}>ENCOMENDAS FECHAM EM</span>
              <Countdown to={window.FDT_NATAL_DEADLINE ? window.FDT_NATAL_DEADLINE.getTime() : Date.now()} />
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
              {go ? <NsButton size="lg" iconRight="arrow-right" onClick={() => go('catalog', 'Especial de Natal')}>Ver o cardápio de Natal</NsButton> : null}
              {go ? <span className="ns-ghost-host"><NsButton size="lg" variant="secondary" icon="gift" onClick={() => go('gift')} style={{ color: '#FFFAF2', border: '1.5px solid rgba(233,196,106,.75)', background: 'rgba(255,250,242,.06)' }}>Montar caixa de presente</NsButton></span> : null}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}><div className="ns-seal" style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,.28))' }}><NsLogo variant="selo-natal" height={compact ? 200 : 270} /></div></div>
        </div>
        {showProducts && items.length ? (
          <div style={{ position: 'relative', marginTop: 40, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 20 }}>
            {items.map((p, i) => <div key={p.id} className="ns-card fdt-stagger" style={{ animationDelay: i * 90 + 'ms', display: 'grid' }}><NsCard {...p} onOpen={() => go && go('product', p.id)} onAdd={(it) => addToCart && addToCart({ ...it, id: p.id })} /></div>)}
          </div>
        ) : null}
      </div>
    </section>
  );
}

window.NatalSection = NatalSection;
