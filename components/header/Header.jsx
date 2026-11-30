import React from 'react';
import { Logo } from '../brand/Logo.jsx';
import { Button } from '../core/Button.jsx';
import { Icon } from '../core/Icon.jsx';

const DEFAULT_NAV = ['Bolos', 'Doces', 'Sobremesas', 'Panetones', 'Brownies', 'Especial de Natal'];

const HEADER_CSS = `
.fdth-link{position:relative;font-family:var(--font-sans);font-size:15px;font-weight:600;color:var(--text-body);text-decoration:none;padding:8px 2px;white-space:nowrap;transition:color .2s}
.fdth-link::after{content:"";position:absolute;left:2px;right:2px;bottom:2px;height:2px;border-radius:2px;background:var(--magenta-500);transform:scaleX(0);transform-origin:left;transition:transform .5s cubic-bezier(.16,1,.3,1)}
.fdth-link:hover{color:var(--magenta-500)}.fdth-link:hover::after,.fdth-link[aria-current="page"]::after{transform:scaleX(1)}
.fdth-link[aria-current="page"]{color:var(--magenta-500);font-weight:800}
.fdth-natal{position:relative;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:999px;font-family:var(--font-sans);font-size:14px;font-weight:800;color:#FFFAF2;text-decoration:none;white-space:nowrap;background:var(--natal-pinho-500);isolation:isolate;overflow:hidden}
.fdth-natal::before{content:"";position:absolute;inset:-2px;z-index:-2;background:conic-gradient(from var(--fdth-a),#C9A24A,#E9D59A 20%,#C9A24A 40%,#A8853A 60%,#C9A24A 80%,#E9D59A,#C9A24A);animation:fdthSpin 10s linear infinite}
.fdth-natal::after{content:"";position:absolute;inset:1.5px;z-index:-1;border-radius:999px;background:linear-gradient(100deg,var(--natal-pinho-500) 42%,#356547 50%,var(--natal-pinho-500) 58%);background-size:250% 100%;animation:fdthSheen 6s ease-in-out infinite}
.fdth-natal[aria-current="page"]{box-shadow:0 0 0 3px rgba(201,162,74,.35)}
.fdth-star{display:inline-flex;color:#FFFAF2;animation:fdthTwinkle 8s ease-in-out infinite}
.fdth-ann{position:relative;overflow:hidden}
.fdth-ann::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,transparent 35%,rgba(255,255,255,.08) 50%,transparent 65%);background-size:300% 100%;animation:fdthSheen 9s ease-in-out infinite;pointer-events:none}
.fdth-cart{transition:transform .2s}.fdth-cart:hover{transform:translateY(-1px)}
.fdth-burger{display:none}
@media (max-width:980px){.fdth-nav{display:none!important}.fdth-burger{display:grid}.fdth-order{display:none}}
@property --fdth-a{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes fdthSpin{to{--fdth-a:360deg}}
@keyframes fdthSheen{0%{background-position:120% 0}60%,100%{background-position:-120% 0}}
@keyframes fdthTwinkle{0%,100%{transform:rotate(0)}50%{transform:rotate(72deg)}}
@keyframes fdthDrawer{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.fdth-natal::before,.fdth-natal::after,.fdth-star,.fdth-ann::after{animation:none}}
`;

function useHeaderCss() {
  React.useEffect(() => {
    if (document.getElementById('fdth-css')) return;
    const s = document.createElement('style'); s.id = 'fdth-css'; s.textContent = HEADER_CSS; document.head.appendChild(s);
  }, []);
}

export function Header({ nav = DEFAULT_NAV, active, onNavigate, cartCount = 0, cartTotal, onCart, onOrder, onLogo, onAccount, announcement, announcementAction, highlight = 'Especial de Natal' }) {
  useHeaderCss();
  const [small, setSmall] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const f = () => setSmall(window.scrollY > 40);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  const go = (n) => (e) => { e.preventDefault(); setOpen(false); onNavigate && onNavigate(n); };
  const scallop = 'radial-gradient(circle at 9px 0, var(--surface-card) 8.5px, transparent 9px) 0 0 / 18px 9px repeat-x';
  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 20 }}>
      {announcement ? (
        <div className="fdth-ann" style={{ background: 'var(--surface-campaign)', color: 'var(--text-on-campaign)', fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700, padding: small ? '5px 16px' : '8px 16px', letterSpacing: '.02em', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, flexWrap: 'wrap', textAlign: 'center', transition: 'padding .3s' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><span className="fdth-star"><svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true"><g fill="currentColor">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="10" cy="4.6" rx="2.6" ry="4.2" transform={'rotate(' + a + ' 10 10)'} />)}</g><circle cx="10" cy="10" r="2.2" fill="#F5B83D" /></svg></span>{announcement}</span>{announcementAction || null}
        </div>
      ) : null}
      <div style={{ background: 'var(--surface-card)', boxShadow: small ? 'var(--shadow-sm)' : 'none', transition: 'box-shadow .3s' }}>
        <div style={{ maxWidth: 'var(--container-max)', margin: '0 auto', height: small ? 62 : 'var(--header-h)', padding: '0 var(--gutter)', display: 'flex', alignItems: 'center', gap: 20, boxSizing: 'border-box', transition: 'height .3s cubic-bezier(.22,.8,.32,1)' }}>
          <button type="button" className="fdth-burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} style={{ width: 44, height: 44, placeItems: 'center', border: 'none', background: 'transparent', color: 'var(--marrom-900)', cursor: 'pointer', marginLeft: -8 }}><Icon name={open ? 'x' : 'menu'} size={22} /></button>
          <a href="#" onClick={(e) => { e.preventDefault(); setOpen(false); onLogo && onLogo(); }} aria-label="Flor de Tangerina — início" style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 'none' }}>
            <Logo variant="simbolo" height={small ? 30 : 36} style={{ transition: 'height .3s' }} />
            <Logo variant="logotipo" height={small ? 26 : 30} style={{ transition: 'height .3s' }} />
          </a>
          <nav className="fdth-nav" aria-label="Cardápio" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, flex: 1, minWidth: 0 }}>
            {nav.map((n) => n === highlight
              ? <a key={n} href="#" onClick={go(n)} className="fdth-natal" aria-current={n === active ? 'page' : undefined}><span className="fdth-star"><svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true"><g fill="currentColor">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="10" cy="4.6" rx="2.6" ry="4.2" transform={'rotate(' + a + ' 10 10)'} />)}</g><circle cx="10" cy="10" r="2.2" fill="#F5B83D" /></svg></span>{n}</a>
              : <a key={n} href="#" onClick={go(n)} className="fdth-link" aria-current={n === active ? 'page' : undefined}>{n}</a>)}
          </nav>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 'auto', flex: 'none' }}>
            {onAccount ? <button type="button" onClick={onAccount} aria-label="Meus pedidos" title="Meus pedidos" style={{ width: 44, height: 44, display: 'grid', placeItems: 'center', background: 'transparent', border: 'none', color: 'var(--marrom-900)', cursor: 'pointer' }}><Icon name="package" size={21} /></button> : null}
            <button type="button" className="fdth-cart" onClick={onCart} aria-label={`Sacola, ${cartCount} itens`} style={{ position: 'relative', height: 44, minWidth: 44, padding: cartCount && cartTotal ? '0 14px 0 10px' : 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 999, background: cartCount && cartTotal ? 'var(--magenta-50)' : 'transparent', border: cartCount && cartTotal ? '1px solid var(--magenta-100)' : 'none', color: 'var(--marrom-900)', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: 14 }}>
              <span style={{ position: 'relative', display: 'flex' }}><Icon name="shopping-bag" size={22} />
                {cartCount > 0 ? <span style={{ position: 'absolute', top: -6, right: -8, minWidth: 18, height: 18, padding: '0 4px', boxSizing: 'border-box', borderRadius: 999, background: 'var(--magenta-500)', color: '#fff', fontSize: 11, fontWeight: 800, display: 'grid', placeItems: 'center', boxShadow: '0 0 0 2px var(--surface-card)' }}>{cartCount}</span> : null}
              </span>
              {cartCount && cartTotal ? <span style={{ color: 'var(--magenta-800)' }}>{cartTotal}</span> : null}
            </button>
            <span className="fdth-order"><Button onClick={onOrder}>Encomendar</Button></span>
          </div>
        </div>
        {open ? (
          <nav aria-label="Cardápio" style={{ display: 'flex', flexDirection: 'column', padding: '4px var(--gutter) 18px', gap: 2, animation: 'fdthDrawer .3s cubic-bezier(.22,.8,.32,1) both' }}>
            {nav.map((n) => <a key={n} href="#" onClick={go(n)} style={{ minHeight: 48, display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid var(--border-soft)', fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600, color: n === highlight ? 'var(--natal-pinho-500)' : n === active ? 'var(--magenta-500)' : 'var(--text-strong)', textDecoration: 'none' }}>{n === highlight ? <span className="fdth-star" style={{ color: 'var(--natal-dourado-500)' }}><svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true"><g fill="currentColor">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="10" cy="4.6" rx="2.6" ry="4.2" transform={'rotate(' + a + ' 10 10)'} />)}</g><circle cx="10" cy="10" r="2.2" fill="#F5B83D" /></svg></span> : null}{n}</a>)}
            <div style={{ marginTop: 14 }}><Button fullWidth onClick={() => { setOpen(false); onOrder && onOrder(); }}>Encomendar</Button></div>
          </nav>
        ) : null}
      </div>
      <div aria-hidden="true" style={{ height: 9, background: scallop, filter: 'drop-shadow(0 1px 0 var(--border-soft))' }}></div>
    </header>
  );
}
