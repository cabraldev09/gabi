const { Button: PcButton, ProductPhoto: PcPhoto, Icon: PcIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const PROMO_CSS = `
.pc{position:relative;border-radius:28px;background:var(--surface-card);border:1px solid var(--border-soft);box-shadow:var(--shadow-xs);overflow:hidden;isolation:isolate}
.pc-stitch{position:absolute;inset:9px;width:calc(100% - 18px);height:calc(100% - 18px);pointer-events:none;overflow:visible}
.pc-stitch rect{stroke-dasharray:7 6;}
.pc h3{padding-right:92px}
.pc-tag{position:absolute;top:-4px;right:34px;transform-origin:50% 0;z-index:3}
.pc-photo{transition:transform .8s cubic-bezier(.16,1,.3,1)}
.pc:hover .pc-photo.a{transform:rotate(-5deg) translateX(-3px)}.pc:hover .pc-photo.b{transform:rotate(4.5deg) translateX(3px) translateY(14px)}
.pc-cta{position:relative}
.pc-price{font-family:var(--font-sans);font-weight:800;font-variant-numeric:lining-nums tabular-nums;letter-spacing:-.02em}
`;

function comboOf(promo) {
  const P = window.FDT_PRODUCTS || [];
  const items = (promo.productIds || []).map((id) => P.find((p) => p.id === id)).filter(Boolean).map((p) => ({ p, size: p.sizes[0] }));
  const full = items.reduce((s, i) => s + i.size.price, 0);
  const pct = Number(promo.pct) || 0;
  const price = Math.round(full * (100 - pct)) / 100;
  return { items, full, price, save: Math.round((full - price) * 100) / 100, pct };
}

function PromoCombo({ promo, go, addToCart }) {
  React.useEffect(() => { if (document.getElementById('pc-css')) return; const s = document.createElement('style'); s.id = 'pc-css'; s.textContent = PROMO_CSS; document.head.appendChild(s); }, []);
  const c = comboOf(promo);
  const brl = window.FDT_brl;
  if (!c.items.length) {
    return (
      <div className="pc" style={{ padding: '26px 30px' }}>
        <svg className="pc-stitch" aria-hidden="true"><rect x="0" y="0" width="100%" height="100%" rx="20" fill="none" stroke="var(--tangerina-300)" strokeWidth="1.6" /></svg>
        <b style={{ fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 600, color: 'var(--text-strong)' }}>{promo.title}</b>
        <p style={{ margin: '6px 0 0', fontSize: 16 }}>{promo.text}{promo.until ? ' Até ' + promo.until + '.' : ''}</p>
      </div>
    );
  }
  const add = () => { c.items.forEach(({ p, size }) => addToCart({ id: p.id, name: p.name, size: size.label, flavor: 'Combo · ' + promo.title, price: Math.round(size.price * (100 - c.pct)) / 100, promo: promo.id })); go && go('cart'); };
  const [a, b] = c.items;
  return (
    <article className="pc" aria-label={promo.title}>
      <svg className="pc-stitch" aria-hidden="true"><rect x="0" y="0" width="100%" height="100%" rx="20" fill="none" stroke="var(--tangerina-500)" strokeOpacity=".55" strokeWidth="1.6" /></svg>
      <div className="pc-tag" aria-hidden="true">
        <svg width="2" height="26" style={{ display: 'block', margin: '0 auto' }}><line x1="1" y1="0" x2="1" y2="26" stroke="var(--marrom-500)" strokeWidth="1.4" /></svg>
        <div style={{ width: 74, height: 86, background: '#D9B48A', backgroundImage: 'var(--texture-paper)', clipPath: 'polygon(50% 0, 100% 18%, 100% 100%, 0 100%, 0 18%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 14, boxSizing: 'border-box', color: 'var(--marrom-900)' }}>
          <span className="pc-price" style={{ fontSize: 26, lineHeight: 1 }}>−{c.pct}%</span>
          <span style={{ fontFamily: 'var(--font-script)', fontSize: 17, lineHeight: 1.1 }}>no combo</span>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 28, alignItems: 'center', padding: 'clamp(24px, 3.4vw, 40px)' }}>
        <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center', gap: 0, padding: '6px 10px' }}>
          <div className="pc-photo a" style={{ transform: 'rotate(-4deg)', padding: 8, background: '#fff', borderRadius: 14, boxShadow: 'var(--shadow-md)' }}><PcPhoto ratio="1 / 1" radius="8px" label={a.p.name} /></div>
          <div className="pc-photo b" style={{ transform: 'rotate(3deg) translateY(14px)', padding: 8, background: '#fff', borderRadius: 14, boxShadow: 'var(--shadow-md)', marginLeft: -16 }}>{b ? <PcPhoto ratio="1 / 1" radius="8px" label={b.p.name} /> : null}</div>
          {b ? <span className="pc-plus" style={{ position: 'absolute', left: '50%', top: '50%', marginLeft: -22, marginTop: -16, width: 44, height: 44, borderRadius: 999, background: 'var(--magenta-500)', color: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 0 0 5px var(--creme-50)' }}><PcIcon name="plus" size={22} strokeWidth={2.6} /></span> : null}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 12, letterSpacing: '.22em', color: 'var(--text-gold)' }}>COMBO DA ESTAÇÃO</span>
          <h3 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(28px, 3vw, 38px)', lineHeight: 1.08, color: 'var(--text-strong)', textWrap: 'balance' }}>{promo.title}</h3>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
            {c.items.map(({ p, size }) => (
              <li key={p.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 15, borderBottom: '1px dashed var(--border-strong)', paddingBottom: 6 }}>
                <span style={{ display: 'flex', gap: 8, alignItems: 'center', minWidth: 0 }}><PcIcon name="check" size={16} color="var(--oliva-500)" strokeWidth={2.4} />{p.name} · {size.label}</span>
                <span className="pc-price" style={{ color: 'var(--text-muted)', fontWeight: 700, whiteSpace: 'nowrap' }}>{brl(size.price)}</span>
              </li>
            ))}
          </ul>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="pc-price" style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-muted)', textDecoration: 'line-through' }}>{brl(c.full)}</span>
              <span className="pc-price" style={{ fontSize: 40, lineHeight: 1, color: 'var(--magenta-700)' }}>{brl(c.price)}</span>
            </div>
            <span style={{ padding: '6px 12px', borderRadius: 999, background: 'var(--oliva-100)', color: 'var(--oliva-700)', fontWeight: 800, fontSize: 13.5, whiteSpace: 'nowrap' }}>você economiza {brl(c.save)}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <PcButton size="lg" icon="shopping-bag" onClick={add}>Quero o combo</PcButton>
            {promo.until ? <span style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 14, fontWeight: 700, color: 'var(--text-body)' }}><PcIcon name="clock" size={16} color="var(--magenta-500)" />Só até {promo.until}</span> : null}
          </div>
          {promo.text ? <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>{promo.text}</span> : null}
        </div>
      </div>
    </article>
  );
}

Object.assign(window, { PromoCombo, comboOf });
