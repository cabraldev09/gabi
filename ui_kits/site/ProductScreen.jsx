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
        <div className="pd-photo" style={p.image ? undefined : { aspectRatio: '16 / 9' }}><ShopPhoto src={p.image} alt={p.name} /></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {badges.length ? <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{badges.map((b, i) => <PdBadge key={i} size="sm" variant={b.variant} date={b.date} />)}</div> : null}
            <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(32px, 4.4vw, 48px)', lineHeight: 1.05, color: 'var(--text-strong)', textWrap: 'balance' }}>{p.name}</h1>
            <ShopRating id={p.id} big />
            <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: 'var(--text-body)' }}>{p.description}</p>
          </div>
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
            <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><PdIcon name="truck" size={18} color="var(--magenta-500)" />Entrega em Porto Velho por motoboy do iFood, frete pelo CEP</li>
            <li style={{ display: 'flex', gap: 10, alignItems: 'center' }}><PdIcon name="gift" size={18} color="var(--magenta-500)" />Vai com etiqueta e tag de presente</li>
          </ul>
        </div>
      </div>
      <ProductReviews id={p.id} />
    </main>
  );
}

window.ProductScreen = ProductScreen;
