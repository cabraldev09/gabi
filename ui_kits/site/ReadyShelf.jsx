// Pronta entrega: unidades já feitas (cadastradas no painel). Saem hoje, sem esperar o prazo de produção.
const { Icon: RdIcon, Button: RdButton } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const RD_CSS = `
.rd-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:24px 20px}
@media (max-width:560px){.rd-row.is-scroll{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;margin:0 calc(-1 * var(--gutter));padding:4px var(--gutter) 12px;scrollbar-width:none}.rd-row.is-scroll::-webkit-scrollbar{display:none}.rd-row.is-scroll>*{flex:0 0 66%;scroll-snap-align:start}.rd-row:not(.is-scroll){grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}}
.rd-tag{position:absolute;top:10px;left:10px;display:inline-flex;align-items:center;gap:6px;padding:5px 10px 5px 8px;border-radius:999px;background:rgba(255,255,255,.94);color:var(--oliva-700,#4a5a26);font:800 12px/1 var(--font-sans);box-shadow:0 2px 8px rgba(74,44,24,.12)}
.rd-dot{width:8px;height:8px;border-radius:999px;background:#3f9b4f;box-shadow:0 0 0 3px rgba(63,155,79,.2);animation:rdPulse 2s ease-in-out infinite}
@keyframes rdPulse{50%{box-shadow:0 0 0 6px rgba(63,155,79,0)}}
@media (prefers-reduced-motion:reduce){.rd-dot{animation:none}}
.rd-left{font-size:12px;font-weight:800;color:var(--magenta-700)}
.rd-banner{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 16px;border-radius:18px;background:linear-gradient(135deg,rgba(63,155,79,.10),rgba(63,155,79,.03));border:1px solid rgba(63,155,79,.25)}
.rd-pick{display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:18px;background:linear-gradient(135deg,rgba(63,155,79,.10),rgba(63,155,79,.03));border:1px solid rgba(63,155,79,.25)}
.rd-opt{display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap;padding:10px 12px;border-radius:14px;background:var(--surface-card)}
`;
function useRdCss() { React.useEffect(() => { if (document.getElementById('rd-css')) return; const s = document.createElement('style'); s.id = 'rd-css'; s.textContent = RD_CSS; document.head.appendChild(s); }, []); }

// lista de unidades prontas com o produto junto (só o que existe no cardápio)
function fdtReady(productId) {
  const st = window.FDT_STORE.get(); const P = window.FDT_PRODUCTS || [];
  return (st.ready || []).filter((r) => r.qty > 0 && (!productId || r.productId === productId)).map((r) => {
    const p = P.find((x) => x.id === r.productId); if (!p) return null;
    const size = (p.sizes || []).find((z) => z.label === r.size) || (p.sizes || [])[0] || { price: p.price };
    return { ...r, product: p, price: size.price };
  }).filter(Boolean);
}
// até que horas dá para pedir para hoje (meia hora antes de fechar), no horário de Porto Velho
function fdtReadyWhen() {
  const A = window.FDT_AGENDA; const a = A.get(); const [hh, mm] = String(a.hours.close || '18:00').split(':').map(Number);
  const limit = hh * 60 + (mm || 0) - 30; const label = Math.floor(limit / 60) + 'h' + (limit % 60 ? String(limit % 60).padStart(2, '0') : '');
  const local = new Date(Date.now() - 4 * 3600e3); const mins = local.getUTCHours() * 60 + local.getUTCMinutes();
  const today = A.state(window.FDT_TODAY);
  return today.open && mins <= limit ? { today: true, text: 'Peça até as ' + label + ' e leve hoje' } : { today: false, text: 'Sai no próximo dia de atendimento, sem esperar a produção' };
}
const readyItem = (r) => ({ id: r.productId, ready: r.id, max: r.qty, name: r.product.name, size: r.size, flavor: r.flavor, price: r.price, qty: 1 });

function ReadyCard({ r, go, addToCart }) {
  const [done, setDone] = React.useState(false); const t = React.useRef(0);
  React.useEffect(() => () => clearTimeout(t.current), []);
  const add = () => { addToCart(readyItem(r)); setDone(true); clearTimeout(t.current); t.current = setTimeout(() => setDone(false), 1400); };
  const open = () => go('product', r.productId);
  const opts = [r.size && (r.product.sizes || []).length > 1 ? r.size : '', r.flavor && (r.product.flavors || []).length > 1 ? r.flavor : ''].filter(Boolean).join(' · ');
  return (
    <article className="shop-card">
      <button type="button" className="shop-media" onClick={open} aria-label={'Ver ' + r.product.name}>
        <ShopPhoto src={r.product.thumb || r.product.image} alt={r.product.name} />
        <span className="rd-tag"><span className="rd-dot" aria-hidden="true"></span>Pronta entrega</span>
      </button>
      <div className="shop-body">
        <h3 className="shop-name" onClick={open}>{r.product.name}</h3>
        {opts ? <p className="shop-desc" style={{ WebkitLineClamp: 1 }}>{opts}</p> : null}
      </div>
      <div className="shop-foot">
        <span className="shop-price"><small className="rd-left">{r.qty <= 3 ? (r.qty === 1 ? 'Última unidade' : 'Últimas ' + r.qty) : r.qty + ' prontas'}</small><b>{shopBRL(r.price)}</b></span>
        <button type="button" className={'shop-fab' + (done ? ' is-done' : '')} onClick={add} aria-label={done ? r.product.name + ' adicionado' : 'Adicionar ' + r.product.name + ' pronta entrega à sacola'} title="Adicionar">
          {done ? <RdIcon name="check" size={22} /> : <RdIcon name="plus" size={22} />}
        </button>
      </div>
    </article>
  );
}

function ReadyBanner() {
  const w = fdtReadyWhen();
  return (
    <div className="rd-banner">
      <span style={{ width: 40, height: 40, borderRadius: 12, background: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}><RdIcon name="clock" size={20} color="#3f9b4f" /></span>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0, flex: '1 1 220px' }}>
        <b style={{ color: 'var(--text-strong)', fontSize: 15 }}>{w.text}</b>
        <span style={{ fontSize: 13.5, color: 'var(--text-body)' }}>Retirada no ateliê ou entrega por motoboy do iFood.</span>
      </span>
    </div>
  );
}

// seção da home: some sozinha quando não tem nada pronto
function ReadyShelf({ go, addToCart, limit = 4 }) {
  useShopCss(); useRdCss();
  const list = fdtReady();
  if (!list.length) return null;
  return (
    <div className="hm-sec">
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 560 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 800, color: '#3f7f46', letterSpacing: '.04em', textTransform: 'uppercase' }}><span className="rd-dot" aria-hidden="true"></span>Feito hoje</span>
          <h2 className="hm-h2">Pronta entrega</h2>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.55, color: 'var(--text-body)' }}>{fdtReadyWhen().text}. Poucas unidades: quando acaba, acaba.</p>
        </div>
        {list.length > limit ? <button type="button" className="hm-link" style={{ color: 'var(--magenta-500)' }} onClick={() => go('pronta')}>Ver tudo ({list.length})<RdIcon name="arrow-right" size={16} /></button> : null}
      </div>
      <div className="rd-row is-scroll">{list.slice(0, limit).map((r) => <ReadyCard key={r.id} r={r} go={go} addToCart={addToCart} />)}</div>
    </div>
  );
}

function ReadyScreen({ go, addToCart }) {
  useShopCss(); useRdCss();
  const list = fdtReady();
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <BackBar go={go} to="home" />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(34px, 4.6vw, 48px)', lineHeight: 1.05, color: 'var(--text-strong)' }}>Pronta entrega</h1>
        <p style={{ margin: 0, fontSize: 16, color: 'var(--text-body)', maxWidth: 620 }}>Doces que já saíram do forno. Não precisa esperar o prazo de encomenda.</p>
      </div>
      <ReadyBanner />
      {list.length ? <div className="rd-row">{list.map((r) => <ReadyCard key={r.id} r={r} go={go} addToCart={addToCart} />)}</div> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start', padding: 24, borderRadius: 20, background: 'var(--surface-card)' }}>
          <b style={{ fontSize: 17, color: 'var(--text-strong)' }}>Hoje não sobrou nada pronto.</b>
          <span style={{ fontSize: 15 }}>Encomende para os próximos dias: brownies ficam prontos em 24 h, bolos em 48 h.</span>
          <RdButton onClick={() => go('catalog', 'Bolos')}>Ver cardápio</RdButton>
        </div>
      )}
    </main>
  );
}

// na página do produto: "tem pronto hoje"
function ReadyPick({ productId, go, addToCart }) {
  useRdCss();
  const list = fdtReady(productId);
  if (!list.length) return null;
  const w = fdtReadyWhen();
  return (
    <div className="rd-pick">
      <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: 'var(--text-strong)' }}><span className="rd-dot" aria-hidden="true"></span>Tem pronto {w.today ? 'hoje' : 'para o próximo dia'}</span>
      {list.map((r) => (
        <div key={r.id} className="rd-opt">
          <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <b style={{ fontSize: 14.5, color: 'var(--text-strong)' }}>{[r.size, r.flavor].filter(Boolean).join(' · ') || r.product.name}</b>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{shopBRL(r.price)} · {r.qty === 1 ? 'última unidade' : r.qty + ' unidades'}</span>
          </span>
          <RdButton size="sm" variant="secondary" icon="shopping-bag" onClick={() => { addToCart(readyItem(r)); go('cart'); }}>Levar esta</RdButton>
        </div>
      ))}
    </div>
  );
}

Object.assign(window, { fdtReady, fdtReadyWhen, ReadyShelf, ReadyScreen, ReadyPick, ReadyCard });
