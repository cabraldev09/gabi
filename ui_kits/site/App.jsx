// Tela principal (site): rotas, estado e montagem. Antes ficava dentro do index.html.
const { Header: AppHeader, Footer: AppFooter, Icon: WaIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;
function useReveal(dep) {
  React.useEffect(() => {
    const els = document.querySelectorAll('.fdt-reveal:not(.is-in)');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { threshold: .12 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [dep]);
}
const FDT_ROUTES = ['home', 'catalog', 'product', 'gift', 'cart', 'checkout', 'confirmed', 'tracking', 'info', 'custom', 'about', 'privacy', 'vale', 'checkout-vale', 'pronta', 'ocasiao', 'empresas'];
function routeFromHash() {
  const m = /^#\/([a-z]+)(?:\/([^?#]*))?/.exec(location.hash);
  if (!m || !FDT_ROUTES.includes(m[1])) return { name: 'home' };
  return { name: m[1], arg: m[2] ? decodeURIComponent(m[2]) : undefined };
}
const routeUrl = (r) => (r.name === 'home' ? location.pathname + location.search : '#/' + r.name + (r.arg ? '/' + encodeURIComponent(r.arg) : ''));
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
function App() {
  const store = useFdtStore();
  window.FDT_PRODUCTS = store.products.filter((p) => p.active !== false).map((p) => { const c = window.FDT_STORE.capacity(p.id, store); return store.stockAuto && c.linked && c.max === 0 ? { ...p, soldOut: true } : p; });
  const [route, setRoute] = React.useState(() => {
    if (/^#\/pedido\//.test(location.hash)) return { name: 'home' };
    const r = routeFromHash(); history.replaceState({ ...r, i: 0 }, '', routeUrl(r)); return r;
  });
  React.useEffect(() => { const f = (e) => setRoute(e.state && e.state.name ? { name: e.state.name, arg: e.state.arg } : routeFromHash()); window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f); }, []);
  const firstRoute = React.useRef(true);
  React.useLayoutEffect(() => {
    window.scrollTo(0, 0);
    if (firstRoute.current) { firstRoute.current = false; return; }
    const h = document.querySelector('.fdt-page h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }, [route.name, route.arg]);
  const [season, setSeason] = React.useState(document.documentElement.dataset.season || 'base');
  const [cart, setCart] = React.useState([]);
  const [date, setDate] = React.useState(null);
  const [checkout, setCheckout] = React.useState({});
  const [placed, setPlaced] = React.useState(null);
  const [voucher, setVoucher] = React.useState(null);   // vale-presente: sacola própria, separada dos doces
  const [toast, setToast] = React.useState(null);
  const [bump, setBump] = React.useState(0);
  const [mobile, setMobile] = React.useState(window.innerWidth < 720);
  React.useEffect(() => { if (window.FDT_SERVER.server) window.FDT_SERVER.site.consumeHash().then((r) => { if (r) go('tracking', r.code, { replace: true }); else if (/^#\/pedido\//.test(location.hash)) go('home', undefined, { replace: true }); }); }, []);
  React.useEffect(() => { const f = () => setMobile(window.innerWidth < 720); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  React.useEffect(() => { if (!bump) return; const el = document.querySelector('header button[aria-label^="Sacola"]'); if (el) { el.classList.remove('fdt-bump'); void el.offsetWidth; el.classList.add('fdt-bump'); } }, [bump]);
  useReveal(route.name + (route.arg || '') + season);
  const daysLeft = Math.max(0, Math.floor((window.FDT_NATAL_DEADLINE - window.FDT_TODAY) / 86400000));
  const go = (name, arg, opt = {}) => {
    const r = { name, arg }; const cur = history.state || { i: 0 };
    if (opt.replace) history.replaceState({ ...r, i: cur.i || 0 }, '', routeUrl(r)); else history.pushState({ ...r, i: (cur.i || 0) + 1 }, '', routeUrl(r));
    setRoute(r);
  };
  const addToCart = (it) => { setCart((c) => { const k = it.ready ? c.findIndex((x) => x.ready === it.ready) : -1; return k >= 0 ? c.map((x, j) => (j === k ? { ...x, max: it.max, qty: Math.min(it.max || 99, x.qty + (it.qty || 1)) } : x)) : [...c, { qty: 1, ...it }]; }); setBump((b) => b + 1); setToast(it.name); clearTimeout(window.__fdtT); window.__fdtT = setTimeout(() => setToast(null), 2600); };
  const reorder = (o) => { setCart(o.items.map((i) => ({ ...i }))); go('cart'); };
  const toggleSeason = () => { const s = season === 'natal' ? 'base' : 'natal'; document.documentElement.dataset.season = s; setSeason(s); };
  const count = cart.reduce((s, i) => s + i.qty, 0);
  let screen;
  if (route.name === 'catalog') screen = <CatalogScreen category={route.arg || 'Bolos'} setCategory={(c) => go('catalog', c, { replace: true })} go={go} addToCart={addToCart} date={date} setDate={setDate} />;
  else if (route.name === 'gift') screen = <GiftBoxScreen go={go} addToCart={addToCart} season={season} />;
  else if (route.name === 'product') screen = <ProductScreen id={route.arg} go={go} addToCart={addToCart} />;
  else if (route.name === 'cart') screen = <CartScreen cart={cart} setQty={(i, q) => setCart((c) => c.map((x, j) => j === i ? { ...x, qty: q } : x))} remove={(i) => setCart((c) => c.filter((_, j) => j !== i))} go={go} date={date} setDate={setDate} checkout={checkout} setCheckout={setCheckout} />;
  else if (route.name === 'checkout') screen = cart.length && date ? <CheckoutScreen cart={cart} date={date} checkout={checkout} go={go} onPlaced={(o) => { setPlaced(o); setCart([]); go('confirmed', undefined, { replace: true }); }} /> : <CartScreen cart={cart} setQty={() => {}} remove={() => {}} go={go} date={date} setDate={setDate} checkout={checkout} setCheckout={setCheckout} />;
  else if (route.name === 'confirmed' && placed) screen = <ConfirmationScreen order={placed} go={go} />;
  else if (route.name === 'tracking') screen = <TrackingScreen code={route.arg} go={go} reorder={reorder} />;
  else if (route.name === 'info') screen = <InfoScreen go={go} />;
  else if (route.name === 'custom') screen = <CustomScreen go={go} />;
  else if (route.name === 'empresas') screen = <CorporateScreen go={go} />;
  else if (route.name === 'ocasiao') screen = <OccasionScreen occasion={route.arg} go={go} addToCart={addToCart} />;
  else if (route.name === 'pronta') screen = <ReadyScreen go={go} addToCart={addToCart} />;
  else if (route.name === 'vale') screen = <GiftCardScreen go={go} onBuy={(it) => { setVoucher([it]); go('checkout-vale'); }} />;
  else if (route.name === 'checkout-vale') screen = voucher ? <CheckoutScreen cart={voucher} date={null} checkout={{ mode: 'Digital', fee: 0, discount: 0, coupon: '', subtotal: voucher[0].price * voucher[0].qty, total: voucher[0].price * voucher[0].qty }} go={go} onPlaced={(o) => { setPlaced(o); setVoucher(null); go('confirmed', undefined, { replace: true }); }} /> : <GiftCardScreen go={go} onBuy={(it) => { setVoucher([it]); go('checkout-vale'); }} />;
  else if (route.name === 'about') screen = <AboutScreen go={go} />;
  else if (route.name === 'privacy') screen = <PrivacyScreen go={go} />;
  else screen = <HomeScreen go={go} addToCart={addToCart} season={season} />;
  const btnChip = { height: 24, padding: '0 10px', borderRadius: 999, border: '1px solid currentColor', background: 'transparent', color: 'inherit', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 12, cursor: 'pointer' };
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--surface-page)' }}>
      <AppHeader nav={store.categories} sub={window.fdtSubcats()} active={route.name === 'catalog' && route.arg ? route.arg.split('|')[0] : undefined} activeSub={route.name === 'catalog' && route.arg ? route.arg.split('|')[1] : undefined} cartCount={count} cartTotal={count ? window.FDT_brl(cart.reduce((s, i) => s + i.price * i.qty, 0)) : undefined} onAccount={() => go('tracking')} onCart={() => go('cart')} onLogo={() => go('home')} onOrder={() => go('catalog', 'Bolos')} onNavigate={(n, x) => go('catalog', x ? n + '|' + x : n)}
        announcement={season === 'natal' ? (daysLeft > 0 ? `Faltam ${daysLeft} dias para encerrar as encomendas de Natal (20/12)` : 'Encomendas de Natal encerradas') : 'Encomendas com 48 h de antecedência · entregamos em toda Porto Velho'} />
      <div key={route.name + (route.arg || '')} className="fdt-page" style={{ flex: 1, paddingBottom: mobile ? 76 : 0 }}>{screen}</div>
      <div className="fdt-footer-edge" aria-hidden="true"></div>
      <AppFooter whatsapp={window.FDT_CONFIG.whatsapp} instagram={window.FDT_CONFIG.instagram} deliveryArea="Entrega em Porto Velho por motoboy do iFood" pickup={'Retirada grátis no ' + window.FDT_ATELIE.nome + ', ' + window.FDT_ATELIE.endereco}
        links={[{ label: 'Meus pedidos', onClick: () => go('tracking') }, { label: 'Pronta entrega', onClick: () => go('pronta') }, { label: 'Encomenda especial', onClick: () => go('custom') }, ...(window.FDT_CORPORATE && window.FDT_CORPORATE.enabled && (window.FDT_CORPORATE.kits || []).length ? [{ label: 'Para empresas', onClick: () => go('empresas') }] : []), ...(!window.FDT_REWARDS || window.FDT_REWARDS.giftcard ? [{ label: 'Vale-presente', onClick: () => go('vale') }] : []), { label: 'Monte sua caixa', onClick: () => go('gift') }, { label: 'Como pedir e entregas', onClick: () => go('info') }, { label: 'Sobre nós', onClick: () => go('about') }, { label: 'Privacidade e termos', onClick: () => go('privacy') }, { label: 'Área da confeitaria', onClick: () => { location.href = '../admin/index.html'; } }]} />
      {toast && route.name !== 'cart' ? (
        <div role="status" style={{ position: 'fixed', left: '50%', bottom: mobile ? 88 : 24, transform: 'translateX(-50%)', zIndex: 60, display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px 12px 18px', borderRadius: 999, background: 'var(--marrom-900)', color: '#fff', boxShadow: 'var(--shadow-lg)', animation: 'fdtToast .35s cubic-bezier(.22,.8,.32,1) both', fontFamily: 'var(--font-sans)', fontSize: 14, maxWidth: 'calc(100vw - 32px)' }}>
          <WaIcon name="check" size={18} color="var(--tangerina-300)" strokeWidth={2.4} /><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0, flex: '1 1 auto' }}>{toast} na sacola</span>
          <button onClick={() => { setToast(null); go('cart'); }} style={{ flex: 'none', minHeight: 36, padding: '0 14px', borderRadius: 999, border: 'none', background: 'var(--magenta-500)', color: '#fff', fontWeight: 800, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>Ver sacola</button>
        </div>
      ) : null}
      <ChatWidget hidden={mobile && (route.name === 'product' || route.name === 'checkout' || route.name === 'cart')} />
      {!window.FDT_CHAT && mobile && window.FDT_WA && route.name !== 'product' && route.name !== 'checkout' ? <a href={'https://wa.me/' + window.FDT_WA} target="_blank" aria-label="Pedir pelo WhatsApp" style={{ position: 'fixed', right: 16, bottom: 16, zIndex: 50, width: 56, height: 56, borderRadius: 999, background: 'var(--action-whatsapp)', color: '#fff', display: 'grid', placeItems: 'center', boxShadow: 'var(--shadow-lg)' }}><WaIcon name="brand-whatsapp" size={28} /></a> : null}
    </div>
  );
}
window.FDT_SERVER.boot.then(() => ReactDOM.createRoot(document.getElementById('root')).render(<App />));
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost')) { const reg = () => navigator.serviceWorker.register('sw.js').catch(() => {}); if (document.readyState === 'complete') reg(); else window.addEventListener('load', reg); }
