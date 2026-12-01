const { Badge: ScBadge, Logo: ScLogo, Icon: ScIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const SHOP_CSS = `
.shop-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:32px 20px}
@media (max-width:560px){.shop-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 12px}}
.shop-card{display:flex;flex-direction:column;gap:12px;min-width:0;height:100%}
.shop-media{position:relative;display:block;width:100%;padding:0;border:0;background:var(--creme-200);border-radius:18px;overflow:hidden;cursor:pointer;aspect-ratio:4/5}
.shop-media img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .7s cubic-bezier(.16,1,.3,1)}
@media (hover:hover){.shop-card:hover .shop-media img{transform:scale(1.04)}}
.shop-media:focus-visible{outline:3px solid var(--magenta-500);outline-offset:3px}
.shop-name{margin:0;font-family:var(--font-serif);font-weight:600;font-size:clamp(18px,2.2vw,22px);line-height:1.15;color:var(--text-strong);cursor:pointer;text-wrap:balance}
.shop-desc{margin:4px 0 0;font-size:14px;line-height:1.45;color:var(--text-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.shop-foot{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.shop-price{font-weight:800;font-size:17px;color:var(--text-price);white-space:nowrap}
.shop-price small{display:block;font-weight:600;font-size:11.5px;color:var(--text-muted)}
.shop-add{min-height:44px;padding:0 16px;border-radius:999px;border:1.5px solid var(--magenta-500);background:transparent;color:var(--magenta-600, var(--magenta-500));font:800 14px var(--font-sans);display:inline-flex;align-items:center;gap:6px;cursor:pointer;transition:background .2s,color .2s}
.shop-add:hover:not(:disabled){background:var(--magenta-500);color:#fff}
.shop-add:active:not(:disabled){transform:scale(.97)}
.shop-add:disabled{border-color:var(--border-soft);color:var(--text-muted);cursor:default}
@media (max-width:560px){.shop-foot{flex-direction:column;align-items:stretch}.shop-add{justify-content:center;width:100%}}
`;

function useShopCss() {
  React.useEffect(() => { if (document.getElementById('shop-css')) return; const s = document.createElement('style'); s.id = 'shop-css'; s.textContent = SHOP_CSS; document.head.appendChild(s); }, []);
}

const shopBRL = (n) => 'R$ ' + Number(n).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

function ShopPhoto({ src, alt, ratio }) {
  if (src) return <img src={src} alt={alt || ''} loading="lazy" decoding="async" style={ratio ? { aspectRatio: ratio } : undefined} />;
  return <div aria-hidden="true" style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center' }}><ScLogo variant="simbolo" tone="marrom" height={44} style={{ opacity: .18 }} /></div>;
}

function ShopCard({ product: p, onOpen, onAdd }) {
  useShopCss();
  const sizes = p.sizes || [];
  const min = sizes.length ? Math.min(...sizes.map((s) => s.price)) : 0;
  const choose = sizes.length > 1 || (p.flavors || []).length > 1;
  const badge = p.soldOut ? { variant: 'esgotado' } : (p.badges || []).find((b) => b.variant !== 'prazo' && b.variant !== 'esgotado');
  const add = () => { if (choose) return onOpen(); const s = sizes[0]; onAdd({ id: p.id, name: p.name, size: s && s.label, flavor: (p.flavors || [])[0], price: s && s.price }); };
  return (
    <article className="shop-card">
      <button type="button" className="shop-media" onClick={onOpen} aria-label={'Ver ' + p.name} style={{ filter: p.soldOut ? 'grayscale(.6)' : 'none' }}>
        <ShopPhoto src={p.image} alt={p.name} />
        {badge ? <span style={{ position: 'absolute', top: 8, left: 8, maxWidth: 'calc(100% - 16px)', overflow: 'hidden', borderRadius: 999 }}><ScBadge size="sm" variant={badge.variant} date={badge.date}>{badge.label}</ScBadge></span> : null}
      </button>
      <div>
        <h3 className="shop-name" onClick={onOpen}>{p.name}</h3>
        {p.description ? <p className="shop-desc">{p.description}</p> : null}
      </div>
      <div className="shop-foot">
        <span className="shop-price">{sizes.length > 1 ? <small>a partir de</small> : null}{shopBRL(min)}</span>
        <button type="button" className="shop-add" disabled={p.soldOut} onClick={add}>{p.soldOut ? 'Esgotado' : choose ? 'Escolher' : <><ScIcon name="plus" size={16} />Adicionar</>}</button>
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
