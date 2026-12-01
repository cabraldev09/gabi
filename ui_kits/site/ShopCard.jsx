const { Badge: ScBadge, Logo: ScLogo, Icon: ScIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const SHOP_CSS = `
.shop-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:36px 22px}
@media (max-width:560px){.shop-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 12px}}
.shop-card{display:flex;flex-direction:column;gap:12px;min-width:0;height:100%}
.shop-frame{position:relative}
.shop-media{position:relative;display:block;width:100%;padding:0;border:0;background:var(--creme-200);border-radius:20px;overflow:hidden;cursor:pointer;aspect-ratio:4/5}
.shop-media img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .8s cubic-bezier(.16,1,.3,1)}
@media (hover:hover){.shop-card:hover .shop-media img{transform:scale(1.05)}}
.shop-media:focus-visible,.shop-fab:focus-visible{outline:3px solid var(--magenta-500);outline-offset:3px}
.shop-fab{position:absolute;right:10px;bottom:10px;width:48px;height:48px;border-radius:999px;border:0;background:var(--surface-card);color:var(--magenta-600,var(--magenta-500));display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 18px rgba(74,44,24,.18);transition:transform .2s cubic-bezier(.16,1,.3,1),background .2s,color .2s}
.shop-fab:hover{background:var(--magenta-500);color:#fff;transform:translateY(-2px)}
.shop-fab:active{transform:scale(.94)}
.shop-fab.is-done{background:var(--oliva-700,#4a5a26);color:#fff}
.shop-name{margin:0;font-family:var(--font-serif);font-weight:600;font-size:clamp(18px,2.1vw,22px);line-height:1.15;color:var(--text-strong);cursor:pointer;text-wrap:balance}
.shop-desc{margin:6px 0 0;font-size:14px;line-height:1.45;color:var(--text-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.shop-foot{margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between;gap:8px;padding-top:12px;border-top:1px solid var(--border-soft)}
.shop-price{display:flex;flex-direction:column;gap:1px;min-width:0}
.shop-price small{font-size:11.5px;font-weight:600;color:var(--text-muted);min-height:15px;line-height:15px}
.shop-price b{font-size:19px;font-weight:800;color:var(--text-price);white-space:nowrap;letter-spacing:-.01em;font-variant-numeric:tabular-nums}
.shop-meta{font-size:12.5px;font-weight:700;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-bottom:3px;min-width:0}
@media (max-width:560px){.shop-fab{width:44px;height:44px;right:8px;bottom:8px}.shop-price b{font-size:17px}.shop-meta{display:none}}
`;

function useShopCss() {
  React.useEffect(() => { if (document.getElementById('shop-css')) return; const s = document.createElement('style'); s.id = 'shop-css'; s.textContent = SHOP_CSS; document.head.appendChild(s); }, []);
}

const shopBRL = (n) => 'R$ ' + Number(n).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

function ShopPhoto({ src, alt, ratio }) {
  if (src) return <img src={src} alt={alt || ''} loading="lazy" decoding="async" style={ratio ? { aspectRatio: ratio } : undefined} />;
  return <div aria-hidden="true" style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center' }}><ScLogo variant="simbolo" tone="marrom" height={44} style={{ opacity: .18 }} /></div>;
}

const SC_BELL = <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>;

function ShopCard({ product: p, onOpen, onAdd }) {
  useShopCss();
  const [done, setDone] = React.useState(false); const timer = React.useRef(0);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const sizes = p.sizes || [];
  const min = sizes.length ? Math.min(...sizes.map((s) => s.price)) : 0;
  const choose = sizes.length > 1 || (p.flavors || []).length > 1;
  const badge = p.soldOut ? { variant: 'esgotado' } : (p.badges || []).find((b) => b.variant !== 'prazo' && b.variant !== 'esgotado');
  const serves = (sizes.find((s) => s.price === min) || {}).serves;
  const meta = serves || (sizes.length > 1 ? sizes.length + ' tamanhos' : (p.flavors || []).length > 1 ? p.flavors.length + ' sabores' : '');
  const add = () => {
    if (choose || p.soldOut) return onOpen();
    const s = sizes[0]; onAdd({ id: p.id, name: p.name, size: s && s.label, flavor: (p.flavors || [])[0], price: s && s.price });
    setDone(true); clearTimeout(timer.current); timer.current = setTimeout(() => setDone(false), 1400);
  };
  const label = p.soldOut ? 'Avise-me quando ' + p.name + ' voltar' : choose ? 'Escolher tamanho e sabor de ' + p.name : 'Adicionar ' + p.name + ' à sacola';
  return (
    <article className="shop-card">
      <div className="shop-frame">
        <button type="button" className="shop-media" onClick={onOpen} aria-label={'Ver ' + p.name} style={{ filter: p.soldOut ? 'grayscale(.6)' : 'none' }}>
          <ShopPhoto src={p.image} alt={p.name} />
          {badge ? <span style={{ position: 'absolute', top: 10, left: 10, maxWidth: 'calc(100% - 20px)', overflow: 'hidden', borderRadius: 999 }}><ScBadge size="sm" variant={badge.variant} date={badge.date}>{badge.label}</ScBadge></span> : null}
        </button>
        <button type="button" className={'shop-fab' + (done ? ' is-done' : '')} onClick={add} aria-label={done ? p.name + ' adicionado' : label} title={p.soldOut ? 'Avise-me' : choose ? 'Escolher' : 'Adicionar'}>
          {done ? <ScIcon name="check" size={22} /> : p.soldOut ? SC_BELL : choose ? <ScIcon name="arrow-right" size={20} /> : <ScIcon name="plus" size={22} />}
        </button>
      </div>
      <div>
        <h3 className="shop-name" onClick={onOpen}>{p.name}</h3>
        {p.description ? <p className="shop-desc">{p.description}</p> : null}
      </div>
      <div className="shop-foot">
        <span className="shop-price"><small>{p.soldOut ? 'esgotado' : sizes.length > 1 ? 'a partir de' : '\u00a0'}</small><b>{shopBRL(min)}</b></span>
        {meta ? <span className="shop-meta">{meta}</span> : null}
      </div>
    </article>
  );
}

function ShopGrid({ products, go, addToCart, style }) {
  useShopCss();
  return (
    <div className="shop-grid" style={style}>
      {products.map((p) => <ShopCard key={p.id} product={p} onOpen={() => go('product', p.id)} onAdd={addToCart} />)}
    </div>
  );
}

// foto do item de um pedido/sacola: pelo id; pedidos antigos sem id caem pelo nome
function fdtImg(id, name) {
  const P = window.FDT_PRODUCTS || [];
  const p = (id && P.find((x) => x.id === id)) || (name && P.find((x) => x.name === name));
  return p ? p.image : null;
}

function ItemLine({ item, size = 56 }) {
  const src = item.id === 'caixa' ? null : fdtImg(item.id, item.name);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: size + 'px minmax(0,1fr) auto', gap: 12, alignItems: 'center' }}>
      <span style={{ width: size, height: size, borderRadius: 12, overflow: 'hidden', background: 'var(--creme-200)', display: 'block' }}>{src ? <img src={src} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <ShopPhoto alt="" />}</span>
      <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontWeight: 700, color: 'var(--text-strong)', fontSize: 15, lineHeight: 1.3 }}>{item.qty}× {item.name}</span>
        {item.size || item.flavor ? <span style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.35 }}>{[item.size, item.flavor].filter(Boolean).join(' · ')}</span> : null}
      </span>
      <b style={{ whiteSpace: 'nowrap', color: 'var(--text-strong)', fontSize: 15 }}>{shopBRL(item.price * item.qty)}</b>
    </div>
  );
}

Object.assign(window, { ShopCard, ShopGrid, ShopPhoto, shopBRL, fdtImg, ItemLine });
