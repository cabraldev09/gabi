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
.fdth-natal::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:999px;border:1.5px solid #C9A24A}
.fdth-natal[aria-current="page"]{box-shadow:0 0 0 3px rgba(201,162,74,.35)}
.fdth-star{display:inline-flex;color:#FFFAF2}
.fdth-ann{position:relative;overflow:hidden}
.fdth-cart{transition:transform .2s}.fdth-cart:hover{transform:translateY(-1px)}
.fdth-burger{display:none}
@media (max-width:980px){.fdth-nav{display:none!important}.fdth-burger{display:grid}.fdth-order{display:none}}
@media (max-width:1180px){.fdth-cart>span:nth-child(2){display:none!important}.fdth-cart{padding:0!important}}
@media (max-width:520px){header [style*="--container-max"]{gap:4px!important;padding:0 12px!important}header a[aria-label^="Flor"]>span:first-child{display:none!important}.fdth-cart>span:nth-child(2){display:none!important}.fdth-cart{padding:0!important}}
@media (max-width:360px){header a[aria-label^="Flor"]>span:last-child{zoom:.82}}
.fdth-dd{position:relative;display:inline-flex;align-items:center}
.fdth-caret{margin-left:4px;transition:transform .25s;vertical-align:middle}
.fdth-dd:hover .fdth-caret,.fdth-dd:focus-within .fdth-caret{transform:rotate(180deg)}
.fdth-menu{position:absolute;top:100%;left:50%;transform:translate(-50%,4px);min-width:230px;padding:8px;box-sizing:border-box;border-radius:18px;background:var(--surface-card);border:1px solid var(--border-soft);box-shadow:0 18px 40px rgba(74,44,24,.16);display:flex;flex-direction:column;gap:2px;opacity:0;visibility:hidden;transition:opacity .18s,transform .22s cubic-bezier(.16,1,.3,1),visibility .18s;z-index:40}
.fdth-menu::before{content:"";position:absolute;left:0;right:0;top:-14px;height:14px}
.fdth-dd:hover .fdth-menu,.fdth-dd:focus-within .fdth-menu{opacity:1;visibility:visible;transform:translate(-50%,10px)}
.fdth-menu a{display:flex;align-items:center;min-height:42px;padding:0 12px;border-radius:12px;font-family:var(--font-sans);font-size:14.5px;font-weight:600;color:var(--text-body);text-decoration:none;white-space:nowrap}
.fdth-menu a:hover,.fdth-menu a:focus-visible{background:var(--magenta-50);color:var(--magenta-800);outline:none}
.fdth-menu a[aria-current="page"]{color:var(--magenta-700);font-weight:800}
.fdth-menu .fdth-all{margin-top:4px;padding-top:2px;border-top:1px solid var(--border-soft);border-radius:0 0 12px 12px;color:var(--magenta-700);font-weight:800}
.fdth-drawer{display:flex;flex-direction:column;padding:6px var(--gutter) 18px;max-height:calc(100dvh - 150px);overflow-y:auto;overscroll-behavior:contain;animation:fdthDrawer .3s cubic-bezier(.22,.8,.32,1) both}
.fdth-mi{border-bottom:1px solid var(--border-soft)}
.fdth-mrow{display:flex;align-items:center;gap:8px;min-height:56px}
.fdth-mrow>a{flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:52px;font-family:var(--font-serif);font-size:22px;font-weight:600;color:var(--text-strong);text-decoration:none}
.fdth-mrow>a[aria-current="page"]{color:var(--magenta-500)}
.fdth-tg{flex:none;width:44px;height:44px;border-radius:999px;border:1px solid var(--border-soft);background:var(--surface-card);color:var(--text-body);display:grid;place-items:center;cursor:pointer;transition:background .2s,color .2s,border-color .2s}
.fdth-tg svg{transition:transform .3s cubic-bezier(.16,1,.3,1)}
.fdth-tg[aria-expanded="true"]{background:var(--magenta-50);border-color:var(--magenta-100);color:var(--magenta-700)}
.fdth-tg[aria-expanded="true"] svg{transform:rotate(180deg)}
.fdth-tg:focus-visible,.fdth-subs a:focus-visible{outline:3px solid var(--magenta-500);outline-offset:2px}
.fdth-subs{display:grid;grid-template-rows:0fr;transition:grid-template-rows .32s cubic-bezier(.16,1,.3,1)}
.fdth-subs.is-open{grid-template-rows:1fr}
.fdth-subs>div{overflow:hidden;display:flex;flex-direction:column}
.fdth-subs>div>span{display:flex;flex-direction:column;gap:2px;margin:0 0 12px;padding:6px;border-radius:16px;background:var(--surface-page)}
.fdth-subs a{display:flex;align-items:center;gap:10px;min-height:46px;padding:0 12px;border-radius:12px;font-family:var(--font-sans);font-size:16px;font-weight:600;color:var(--text-body);text-decoration:none}
.fdth-subs a::before{content:"";width:6px;height:6px;border-radius:999px;background:var(--magenta-200);flex:none}
.fdth-subs a[aria-current="page"]{background:var(--surface-card);color:var(--magenta-700);font-weight:800}
.fdth-subs a[aria-current="page"]::before{background:var(--magenta-500)}
.fdth-subs a.fdth-all{color:var(--magenta-700);font-weight:800}
.fdth-subs a.fdth-all::before{display:none}
@media (prefers-reduced-motion:reduce){.fdth-subs,.fdth-tg svg{transition:none}}
@keyframes fdthDrawer{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
`;

function useHeaderCss() {
  React.useEffect(() => {
    if (document.getElementById('fdth-css')) return;
    const s = document.createElement('style'); s.id = 'fdth-css'; s.textContent = HEADER_CSS; document.head.appendChild(s);
  }, []);
}

const CHEV = <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
// item do menu do celular: o nome leva à categoria; a seta abre e fecha as subcategorias
function DrawerItem({ n, subs, active, activeSub, highlight, go, open, onToggle }) {
  const id = 'fdth-sub-' + n.replace(/\W+/g, '-');
  return (
    <div className="fdth-mi">
      <div className="fdth-mrow">
        <a href="#" onClick={go(n)} aria-current={n === active && !activeSub ? 'page' : undefined} style={n === highlight ? { color: 'var(--natal-pinho-500)' } : undefined}>{n === highlight ? <span className="fdth-star" style={{ color: 'var(--natal-dourado-500)' }}><svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true"><g fill="currentColor">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="10" cy="4.6" rx="2.6" ry="4.2" transform={'rotate(' + a + ' 10 10)'} />)}</g><circle cx="10" cy="10" r="2.2" fill="#F5B83D" /></svg></span> : null}{n}</a>
        {subs.length ? <button type="button" className="fdth-tg" aria-expanded={open} aria-controls={id} aria-label={(open ? 'Fechar ' : 'Abrir ') + n} onClick={onToggle}>{CHEV}</button> : null}
      </div>
      {subs.length ? (
        <div id={id} className={'fdth-subs' + (open ? ' is-open' : '')} inert={open ? undefined : ''}>
          <div><span>
            {subs.map((x) => <a key={x} href="#" onClick={go(n, x)} aria-current={n === active && x === activeSub ? 'page' : undefined}>{x}</a>)}
            <a href="#" className="fdth-all" onClick={go(n)}>Ver tudo em {n}</a>
          </span></div>
        </div>
      ) : null}
    </div>
  );
}

export function Header({ nav = DEFAULT_NAV, sub = {}, activeSub, active, onNavigate, cartCount = 0, cartTotal, onCart, onOrder, onLogo, onAccount, announcement, announcementAction, highlight = 'Especial de Natal' }) {
  useHeaderCss();
  const [small, setSmall] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [openCat, setOpenCat] = React.useState(null);
  React.useEffect(() => { if (open) setOpenCat(active && sub[active] && sub[active].length ? active : null); }, [open]);
  React.useEffect(() => {
    const f = () => setSmall(window.scrollY > 40);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  const go = (n, x) => (e) => { e.preventDefault(); setOpen(false); onNavigate && onNavigate(n, x); };
  const scallop = 'linear-gradient(var(--border-soft), var(--border-soft)) 0 0 / 100% 1px no-repeat';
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
              : sub[n] && sub[n].length
                ? <span key={n} className="fdth-dd"><a href="#" onClick={go(n)} className="fdth-link" aria-haspopup="true" aria-current={n === active ? 'page' : undefined}>{n}<svg className="fdth-caret" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
                    <span className="fdth-menu">{sub[n].map((x) => <a key={x} href="#" onClick={go(n, x)} aria-current={n === active && x === activeSub ? 'page' : undefined}>{x}</a>)}<a href="#" className="fdth-all" onClick={go(n)}>Ver tudo em {n}</a></span></span>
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
          <nav aria-label="Cardápio" className="fdth-drawer">
            {nav.map((n) => <DrawerItem key={n} n={n} subs={sub[n] || []} active={active} activeSub={activeSub} highlight={highlight} go={go} open={openCat === n} onToggle={() => setOpenCat(openCat === n ? null : n)} />)}
            <div style={{ marginTop: 14 }}><Button fullWidth onClick={() => { setOpen(false); onOrder && onOrder(); }}>Encomendar</Button></div>
          </nav>
        ) : null}
      </div>
      <div aria-hidden="true" style={{ height: 9, background: scallop, filter: 'drop-shadow(0 1px 0 var(--border-soft))' }}></div>
    </header>
  );
}
