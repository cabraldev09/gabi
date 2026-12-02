const { Badge: PdBadge, OptionChips: PdChips, QuantityStepper: PdQty, Button: PdButton, Icon: PdIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const PD_CSS = `
.pd-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(24px,5vw,64px);align-items:start}.pd-grid>*{min-width:0}.pd-buy>button{min-width:0}
.pd-photo{position:sticky;top:96px;border-radius:24px;overflow:hidden;background:var(--creme-200);aspect-ratio:1/1}
.pd-photo img{width:100%;height:100%;object-fit:cover;display:block}
.pd-buy{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
@media (max-width:820px){.pd-grid{grid-template-columns:minmax(0,1fr)}.pd-photo{position:relative;top:0;aspect-ratio:4/3;margin:0 calc(-1 * var(--gutter));border-radius:0}
.pd-buy{flex-wrap:nowrap}.pd-buy>button{flex:1}
.pd-fixed{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;gap:12px;align-items:center;padding:12px var(--gutter) calc(12px + env(safe-area-inset-bottom));background:var(--surface-page);border-top:1px solid var(--border-soft);box-shadow:0 -6px 18px rgba(74,44,24,.08);animation:fdtUp .25s ease both}.pd-fixed>button{flex:1;min-width:0}}
@media (min-width:821px){.pd-fixed{display:none}}
.pd-gal{position:sticky;top:96px;display:flex;flex-direction:column;gap:12px}
.pd-gal .pd-photo{position:relative;top:0}
.pd-thumbs{display:flex;gap:10px;flex-wrap:wrap}
.pd-thumb{width:72px;height:72px;padding:0;border-radius:14px;overflow:hidden;border:2px solid transparent;background:var(--creme-200);cursor:pointer}
.pd-thumb[aria-current=true]{border-color:var(--magenta-500)}
.pd-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.pd-swipe{display:none}
@media (max-width:820px){.pd-gal{position:relative;top:0}.pd-gal.has-many .pd-photo,.pd-gal.has-many .pd-thumbs{display:none}.pd-gal.has-many .pd-swipe{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 calc(-1 * var(--gutter));scrollbar-width:none}.pd-swipe::-webkit-scrollbar{display:none}.pd-swipe>div{flex:0 0 100%;aspect-ratio:4/3;scroll-snap-align:start;background:var(--creme-200)}.pd-swipe img{width:100%;height:100%;object-fit:cover;display:block}}
.pd-dots{display:none;justify-content:center;gap:6px}
@media (max-width:820px){.pd-gal.has-many .pd-dots{display:flex}}
.pd-dot{width:7px;height:7px;border-radius:99px;background:var(--creme-300,#EAD3B2);transition:width .25s,background .25s}.pd-dot.is-on{width:20px;background:var(--magenta-500)}
.pd-more{border-top:1px solid var(--border-soft);padding:4px 0}
.pd-more summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;min-height:48px;font:700 16px var(--font-sans);color:var(--text-strong)}
.pd-more summary::-webkit-details-marker{display:none}
.pd-more summary::after{content:'+';font:400 24px var(--font-sans);color:var(--magenta-500);transition:transform .2s}
.pd-more[open] summary::after{transform:rotate(45deg)}
.pd-more p{margin:0 0 14px;font-size:15.5px;line-height:1.65;white-space:pre-line}
.pd-allergens{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:13.5px;color:var(--text-body)}
.pd-allergens span{padding:4px 10px;border-radius:999px;background:var(--tangerina-100,#FDE6CF);color:var(--tangerina-800,#9A4A0B);font-weight:700}
`;

function Waitlist({ p, go }) {
  const [f, setF] = React.useState({ name: '', phone: '', consent: false });
  const [st, setSt] = React.useState(''); const [err, setErr] = React.useState('');
  const inp = { height: 48, padding: '0 14px', borderRadius: 12, border: '1px solid var(--border-strong)', background: 'var(--surface-card)', fontFamily: 'var(--font-sans)', fontSize: 16, color: 'var(--text-strong)', width: '100%', boxSizing: 'border-box' };
  const ok = f.name.trim().length >= 2 && f.phone.replace(/\D/g, '').length >= 10 && f.consent;
  if (st === 'ok') return <div role="status" style={{ padding: 16, borderRadius: 16, background: 'var(--oliva-100)', color: 'var(--oliva-700)', fontWeight: 700, lineHeight: 1.5 }}>Pronto! Assim que o {p.name} voltar, a gente te chama no WhatsApp.</div>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!ok || st === 'busy') return; setSt('busy'); setErr(''); window.FDT_SERVER.site.lead({ kind: 'waitlist', productId: p.id, ...f }).then(() => setSt('ok')).catch((x) => { setErr(x.message || 'Não deu para enviar.'); setSt(''); }); }}
      style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16, borderRadius: 16, background: 'var(--surface-card)', border: '1px solid var(--border-soft)' }}>
      <b style={{ color: 'var(--text-strong)', fontSize: 16 }}>Esgotado por enquanto. Quer ser avisada quando voltar?</b>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 10 }}>
        <input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Seu nome" aria-label="Seu nome" autoComplete="name" maxLength={80} style={inp} />
        <input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="WhatsApp com DDD" aria-label="WhatsApp" inputMode="tel" autoComplete="tel" maxLength={20} style={inp} />
      </div>
      <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13.5, lineHeight: 1.45 }}><input type="checkbox" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} style={{ width: 20, height: 20, accentColor: 'var(--magenta-500)', flex: 'none' }} /><span>Autorizo o aviso pelo WhatsApp (<a href="#" onClick={(e) => { e.preventDefault(); go('privacy'); }} style={{ color: 'var(--magenta-700)' }}>privacidade</a>).</span></label>
      {err ? <span role="alert" style={{ fontSize: 14, fontWeight: 700, color: 'var(--magenta-700)' }}>{err}</span> : null}
      <div><PdButton type="submit" disabled={!ok || st === 'busy'}>{st === 'busy' ? 'Enviando…' : 'Avise-me quando tiver'}</PdButton></div>
    </form>
  );
}

// comentários do produto (só os que a cliente aceitou mostrar e a loja aprovou)
function ProductReviews({ id }) {
  const [items, setItems] = React.useState([]);
  React.useEffect(() => { setItems([]); if (window.FDT_SERVER && window.FDT_SERVER.server) fetch('/api/public/reviews?product=' + encodeURIComponent(id)).then((r) => r.json()).then((j) => setItems(j.items || [])).catch(() => {}); }, [id]);
  const r = (window.FDT_RATINGS || {})[id];
  if (!items.length) return null;
  return (
    <section style={{ marginTop: 'clamp(32px, 6vw, 56px)', display: 'flex', flexDirection: 'column', gap: 16 }} aria-label="Avaliações do produto">
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(26px, 3.4vw, 34px)', color: 'var(--text-strong)' }}>Quem provou</h2>
        {r ? <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>nota {String(r[0].toFixed(1)).replace('.', ',')} em {r[1]} {r[1] === 1 ? 'avaliação' : 'avaliações'} de pedidos entregues</span> : null}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: 14 }}>
        {items.map((v, i) => (
          <figure key={i} style={{ margin: 0, padding: 18, borderRadius: 20, background: 'var(--surface-card)', boxShadow: '0 1px 2px rgba(74,44,24,.05), 0 6px 18px rgba(74,44,24,.06)', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ color: '#E0A526', letterSpacing: 2, fontSize: 15 }} aria-label={v.stars + ' de 5 estrelas'}>{'★'.repeat(v.stars)}<span style={{ color: 'var(--border-strong)' }}>{'★'.repeat(5 - v.stars)}</span></span>
            <blockquote style={{ margin: 0, fontSize: 15.5, lineHeight: 1.55, color: 'var(--text-body)' }}>“{v.text}”</blockquote>
            <figcaption style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-strong)' }}>{v.name} <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>· compra verificada</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

// galeria: capa + fotos extras. Computador: foto grande com miniaturas; celular: deslizar com bolinhas.
function PdGallery({ p }) {
  const photos = [p.image ? { url: p.image, thumb: p.thumb || p.image } : null, ...(p.images || [])].filter(Boolean);
  const [i, setI] = React.useState(0); const sw = React.useRef(null); const [si, setSi] = React.useState(0);
  React.useEffect(() => { setI(0); setSi(0); if (sw.current) sw.current.scrollLeft = 0; }, [p.id]);
  const onSwipe = () => { const el = sw.current; if (el) setSi(Math.round(el.scrollLeft / Math.max(1, el.clientWidth))); };
  if (photos.length <= 1) return <div className="pd-photo" style={p.image ? undefined : { aspectRatio: '16 / 9' }}><ShopPhoto src={p.image} alt={p.name} /></div>;
  const cur = photos[Math.min(i, photos.length - 1)];
  return (
    <div className="pd-gal has-many">
      <div className="pd-photo"><img src={cur.url} alt={p.name + (i ? ' (foto ' + (i + 1) + ')' : '')} fetchpriority={i ? undefined : 'high'} /></div>
      <div className="pd-thumbs" role="group" aria-label="Fotos do produto">{photos.map((ph, k) => <button key={ph.url} type="button" className="pd-thumb" aria-current={k === i} aria-label={'Ver foto ' + (k + 1)} onClick={() => setI(k)}><img src={ph.thumb || ph.url} alt="" loading="lazy" /></button>)}</div>
      <div className="pd-swipe" ref={sw} onScroll={onSwipe} role="region" aria-label="Fotos do produto, deslize para ver">{photos.map((ph, k) => <div key={ph.url}><img src={ph.url} alt={p.name + ' (foto ' + (k + 1) + ')'} loading={k ? 'lazy' : undefined} /></div>)}</div>
      <div className="pd-dots" aria-hidden="true">{photos.map((ph, k) => <span key={ph.url} className={'pd-dot' + (k === si ? ' is-on' : '')} />)}</div>
    </div>
  );
}

// "combina com": os escolhidos no painel ou, sem escolha, da mesma ocasião/categoria
function PdPairs({ p, go, addToCart }) {
  const all = (window.FDT_PRODUCTS || []).filter((x) => x.id !== p.id && x.active !== false && !x.soldOut);
  let list = (p.pairs || []).map((id) => all.find((x) => x.id === id)).filter(Boolean);
  if (!list.length) {
    const occ = window.fdtOccasionsOf ? window.fdtOccasionsOf(p) : [];
    list = all.filter((x) => x.cat !== p.cat && window.fdtOccasionsOf && window.fdtOccasionsOf(x).some((o) => occ.includes(o))).concat(all.filter((x) => x.cat === p.cat));
    list = list.filter((x, k, a) => a.findIndex((y) => y.id === x.id) === k).sort((a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0));
  }
  list = list.slice(0, 4);
  if (!list.length) return null;
  return (
    <section aria-labelledby="pd-pairs" style={{ marginTop: 'clamp(40px, 6vw, 72px)', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h2 id="pd-pairs" style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(26px, 3.2vw, 36px)', color: 'var(--text-strong)' }}>Combina com</h2>
      <ShopGrid products={list} go={go} addToCart={addToCart} />
    </section>
  );
}

function ProductScreen({ id, go, addToCart }) {
  React.useEffect(() => { if (document.getElementById('pd-css')) return; const s = document.createElement('style'); s.id = 'pd-css'; s.textContent = PD_CSS; document.head.appendChild(s); }, []);
  const p = window.FDT_PRODUCTS.find((x) => x.id === id) || window.FDT_PRODUCTS[0];
  const lead = (window.FDT_LEAD || {})[p.cat] || 2;
  const [size, setSize] = React.useState(p.sizes[0].label);
  const [flavor, setFlavor] = React.useState(p.flavors[0]);
  const [qty, setQty] = React.useState(1);
  const [note, setNote] = React.useState('');
  const cur = p.sizes.find((s) => s.label === size) || p.sizes[0];
  const badges = p.badges.filter((b) => b.variant !== 'esgotado');
  const label = { fontSize: 14, fontWeight: 700, color: 'var(--text-strong)' };
  const buyRef = React.useRef(null); const [pin, setPin] = React.useState(false);
  React.useEffect(() => {
    let raf = 0;
    const f = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const el = buyRef.current; if (el) setPin(el.getBoundingClientRect().bottom < 0); }); };
    window.addEventListener('scroll', f, { passive: true }); f();
    return () => { window.removeEventListener('scroll', f); cancelAnimationFrame(raf); };
  }, []);
  const add = () => { addToCart({ id: p.id, name: p.name, size, flavor, price: cur.price, qty, note }); go('cart'); };
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '12px var(--gutter) 40px', boxSizing: 'border-box' }}>
      <BackBar go={go} to="catalog" arg={p.cat} />
      <div className="pd-grid">
        <PdGallery p={p} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {badges.length ? <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{badges.map((b, i) => <PdBadge key={i} size="sm" variant={b.variant} date={b.date} />)}</div> : null}
            <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(32px, 4.4vw, 48px)', lineHeight: 1.05, color: 'var(--text-strong)', textWrap: 'balance' }}>{p.name}</h1>
            <ShopRating id={p.id} big />
            <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: 'var(--text-body)' }}>{p.description}</p>
          </div>
          {(p.allergens || []).length ? <div className="pd-allergens"><b style={{ color: 'var(--text-strong)' }}>Contém:</b>{p.allergens.map((a) => <span key={a}>{a}</span>)}</div> : null}
          <div style={{ fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: 28, color: 'var(--text-price)' }}>{shopBRL(cur.price * qty)}{cur.serves ? <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-muted)', marginLeft: 10 }}>{cur.serves}</span> : null}</div>
          {p.sizes.length > 1 ? <PdChips label="Tamanho" options={p.sizes.map((s) => s.label)} value={size} onChange={setSize} /> : null}
          {p.flavors.length > 1 ? <PdChips label="Sabor" options={p.flavors} value={flavor} onChange={setFlavor} /> : null}
          <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={label}>Mensagem no cartão <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>(opcional)</span></span>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex.: Feliz Natal, vó Lúcia!" style={{ height: 48, padding: '0 14px', borderRadius: 12, border: '1px solid var(--border-strong)', background: 'var(--surface-card)', fontFamily: 'var(--font-sans)', fontSize: 16, color: 'var(--text-strong)' }} />
          </label>
          <ReadyPick productId={p.id} go={go} addToCart={addToCart} />
          {p.soldOut ? <Waitlist p={p} go={go} /> : (
            <div className="pd-buy" ref={buyRef}>
              <PdQty value={qty} onChange={setQty} />
              <PdButton size="lg" icon="shopping-bag" onClick={add}>{'Adicionar · ' + shopBRL(cur.price * qty)}</PdButton>
            </div>
          )}
          {!p.soldOut && window.FDT_WA ? <a href={'https://wa.me/' + window.FDT_WA + '?text=' + encodeURIComponent('Olá! Quero encomendar: ' + qty + '× ' + p.name + (p.sizes.length > 1 ? ' · ' + size : '') + (p.flavors.length > 1 ? ' · ' + flavor : '') + (note.trim() ? '\nMensagem no cartão: ' + note.trim() : '') + '\nPara qual dia vocês têm vaga?')} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, alignSelf: 'flex-start', minHeight: 44, color: 'var(--action-whatsapp)', fontWeight: 800, fontSize: 15, textDecoration: 'none' }}><PdIcon name="brand-whatsapp" size={20} />Prefere pedir pelo WhatsApp?</a> : null}
          <button type="button" onClick={() => { const url = location.origin + '/p/' + encodeURIComponent(p.id); const data = { title: p.name + ' · Flor de Tangerina', text: p.name + ' da Flor de Tangerina', url }; if (navigator.share) navigator.share(data).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => window.FDT_SERVER && window.FDT_SERVER.toast ? window.FDT_SERVER.toast('Link copiado.') : alert('Link copiado.')).catch(() => prompt('Copie o link:', url)); else prompt('Copie o link:', url); }} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, alignSelf: 'flex-start', minHeight: 44, padding: 0, border: 0, background: 'none', color: 'var(--magenta-700)', fontWeight: 800, fontSize: 15, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" /></svg>Compartilhar</button>
          {pin && !p.soldOut ? <div className="pd-fixed"><PdQty value={qty} onChange={setQty} /><PdButton size="lg" icon="shopping-bag" onClick={add}>{'Adicionar · ' + shopBRL(cur.price * qty)}</PdButton></div> : null}
          <ul style={{ listStyle: 'none', margin: 0, padding: '18px 0 0', borderTop: '1px solid var(--border-soft)', display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15, color: 'var(--text-body)' }}>
            <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><PdIcon name="clock" size={18} color="var(--magenta-500)" />Encomenda com {lead * 24} h de antecedência</li>
            <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><PdIcon name="truck" size={18} color="var(--magenta-500)" />Entrega em Porto Velho por motoboy do iFood</li>
            <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><PdIcon name="gift" size={18} color="var(--magenta-500)" />Vai com etiqueta e tag de presente</li>
          </ul>
          {p.details ? <details className="pd-more" open><summary>Sobre este doce</summary><p>{p.details}</p></details> : null}
          {p.ingredients ? <details className="pd-more"><summary>Ingredientes</summary><p>{p.ingredients}{(p.allergens || []).length ? '\n\nContém ' + p.allergens.join(', ') + '.' : ''}</p></details> : null}
        </div>
      </div>
      <PdPairs p={p} go={go} addToCart={addToCart} />
      <ProductReviews id={p.id} />
    </main>
  );
}

window.ProductScreen = ProductScreen;
