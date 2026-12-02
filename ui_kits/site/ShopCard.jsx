const { Badge: ScBadge, Logo: ScLogo, Icon: ScIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const SHOP_CSS = `
.shop-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:24px 20px}
@media (max-width:560px){.shop-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}}
.shop-card{display:flex;flex-direction:column;min-width:0;height:100%;padding:8px;box-sizing:border-box;background:var(--texture-paper),#FFFBF4;border:1px solid rgba(122,74,42,.12);border-radius:24px;box-shadow:0 1px 0 rgba(255,255,255,.7) inset,0 10px 24px -14px rgba(92,50,22,.35);transition:transform .35s cubic-bezier(.16,1,.3,1),box-shadow .35s}
@media (hover:hover){.shop-card:hover{transform:translateY(-3px);box-shadow:0 2px 4px rgba(74,44,24,.06),0 16px 36px rgba(74,44,24,.12)}.shop-card:hover .shop-media img{transform:scale(1.05)}}
.shop-media{position:relative;display:block;width:100%;padding:0;border:0;background:var(--creme-200);border-radius:18px;overflow:hidden;cursor:pointer;aspect-ratio:1/1}
.shop-media img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .8s cubic-bezier(.16,1,.3,1)}
.shop-media:focus-visible,.shop-fab:focus-visible{outline:3px solid var(--magenta-500);outline-offset:3px}
.shop-body{display:flex;flex-direction:column;gap:6px;padding:14px 8px 0;flex:1}
.shop-name{margin:0;font-family:var(--font-serif);font-weight:600;font-size:clamp(18px,2vw,21px);line-height:1.15;color:var(--text-strong);cursor:pointer;text-wrap:balance}
.shop-rate{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:700;color:var(--text-body)}.shop-rate svg{color:#E0A526}.shop-rate small{font-weight:600;color:var(--text-muted)}
.shop-desc{margin:0;font-size:13.5px;line-height:1.45;color:var(--text-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.shop-foot{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 4px 4px 8px}
.shop-price{display:flex;flex-direction:column;gap:2px;min-width:0}
.shop-price small{font-size:11.5px;font-weight:700;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:15px;line-height:15px}
.shop-price b{font-size:20px;font-weight:800;color:var(--text-strong);white-space:nowrap;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.1}
.shop-fab{flex:none;width:46px;height:46px;border-radius:999px;border:0;background:var(--magenta-500);color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 16px rgba(194,24,91,.28);transition:transform .2s cubic-bezier(.16,1,.3,1),background .2s,box-shadow .2s}
.shop-fab:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 10px 22px rgba(194,24,91,.34)}
.shop-fab:active{transform:scale(.94)}
.shop-fab.is-soft{background:var(--magenta-50);color:var(--magenta-700);box-shadow:none}
.shop-fab.is-done{background:var(--oliva-700,#4a5a26);box-shadow:none}
@media (max-width:560px){.shop-x{display:none}.shop-card{padding:6px;border-radius:20px}.shop-media{border-radius:15px}.shop-body{padding:10px 6px 0;gap:4px}.shop-desc{font-size:12.5px}.shop-foot{padding:12px 2px 2px 6px;gap:6px}.shop-price b{font-size:16.5px}.shop-fab{width:42px;height:42px}}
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
  const lead = p.soldOut ? 'esgotado' : sizes.length > 1 ? 'a partir de' : '';
  const extra = !p.soldOut && meta ? meta : '';
  return (
    <article className="shop-card">
      <button type="button" className="shop-media" onClick={onOpen} aria-label={'Ver ' + p.name} style={{ filter: p.soldOut ? 'grayscale(.6)' : 'none' }}>
        <ShopPhoto src={p.thumb || p.image} alt={p.name} />
        {badge ? <span style={{ position: 'absolute', top: 10, left: 10, maxWidth: 'calc(100% - 20px)', overflow: 'hidden', borderRadius: 999 }}><ScBadge size="sm" variant={badge.variant} date={badge.date}>{badge.label}</ScBadge></span> : null}
      </button>
      <div className="shop-body">
        <h3 className="shop-name" onClick={onOpen}>{p.name}</h3>
        <ShopRating id={p.id} />
        {p.description ? <p className="shop-desc">{p.description}</p> : null}
      </div>
      <div className="shop-foot">
        <span className="shop-price"><small>{lead}{lead && extra ? <span className="shop-x"> · {extra}</span> : extra ? <span className="shop-x">{extra}</span> : null}{!lead && !extra ? '\u00a0' : null}</small><b>{shopBRL(min)}</b></span>
        <button type="button" className={'shop-fab' + (done ? ' is-done' : p.soldOut ? ' is-soft' : '')} onClick={add} aria-label={done ? p.name + ' adicionado' : label} title={p.soldOut ? 'Avise-me' : choose ? 'Escolher' : 'Adicionar'}>
          {done ? <ScIcon name="check" size={22} /> : p.soldOut ? SC_BELL : choose ? <ScIcon name="arrow-right" size={20} /> : <ScIcon name="plus" size={22} />}
        </button>
      </div>
    </article>
  );
}

const SC_STAR = (fill) => <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8Z" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>;
// nota média do produto (pedidos entregues e avaliados)
function ShopRating({ id, big }) {
  const r = (window.FDT_RATINGS || {})[id]; if (!r || !r[1]) return null;
  const [avg, n] = r;
  return <span className="shop-rate" style={big ? { fontSize: 15 } : undefined} aria-label={'Nota ' + String(avg).replace('.', ',') + ' de 5, ' + n + (n === 1 ? ' avaliação' : ' avaliações')}>{SC_STAR(true)}{String(avg.toFixed(1)).replace('.', ',')} <small>({n})</small></span>;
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
  return p ? (p.thumb || p.image) : null;   // versão pequena (cards, sacola, checkout)
}

function ItemLine({ item, size = 56 }) {
  const src = item.id === 'caixa' ? null : fdtImg(item.id, item.name);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: size + 'px minmax(0,1fr) auto', gap: 12, alignItems: 'center' }}>
      <span style={{ width: size, height: size, borderRadius: 12, overflow: 'hidden', background: 'var(--creme-200)', display: 'block' }}>{src ? <img src={src} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <ShopPhoto alt="" />}</span>
      <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{ fontWeight: 700, color: 'var(--text-strong)', fontSize: 15, lineHeight: 1.3 }}>{item.qty}× {item.name}</span>
        {item.size || item.flavor || item.ready ? <span style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.35 }}>{item.ready ? <b style={{ color: '#3f7f46' }}>Pronta entrega{item.size || item.flavor ? ' · ' : ''}</b> : null}{[item.size, item.flavor].filter(Boolean).join(' · ')}</span> : null}
      </span>
      <b style={{ whiteSpace: 'nowrap', color: 'var(--text-strong)', fontSize: 15 }}>{shopBRL(item.price * item.qty)}</b>
    </div>
  );
}

Object.assign(window, { ShopRating, ShopCard, ShopGrid, ShopPhoto, shopBRL, fdtImg, ItemLine });
