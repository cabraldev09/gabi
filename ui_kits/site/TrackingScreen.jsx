const { Button: TkButton, Icon: TkIcon, ProductPhoto: TkPhoto } = window.FlorDeTangerinaDesignSystem_d2b2d4;

function RouteMap({ progress = 0 }) {
  const d = 'M40 190 C 120 180, 120 90, 210 100 S 330 160, 380 70 S 470 40, 520 50';
  const ref = React.useRef(null);
  const [pt, setPt] = React.useState({ x: 40, y: 190 });
  React.useEffect(() => { const p = ref.current; if (!p) return; const L = p.getTotalLength(); const q = p.getPointAtLength(L * Math.min(1, Math.max(0, progress))); setPt({ x: q.x, y: q.y }); }, [progress]);
  return (
    <svg viewBox="0 0 560 240" style={{ display: 'block', width: '100%', height: 'auto', background: 'var(--creme-200)', backgroundImage: 'var(--texture-paper)' }} aria-label="Mapa do trajeto">
      <g stroke="#E4D3BA" strokeWidth="10" fill="none" strokeLinecap="round"><path d="M0 60 H560" /><path d="M0 150 H560" /><path d="M90 0 V240" /><path d="M300 0 V240" /><path d="M450 0 V240" /></g>
      <path ref={ref} d={d} fill="none" stroke="var(--magenta-200)" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 9" />
      <path d={d} fill="none" stroke="var(--magenta-500)" strokeWidth="5" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - progress} style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(.22,.8,.32,1)' }} />
      <g transform="translate(40 190)"><circle r="9" fill="var(--oliva-500)" /><circle r="3.5" fill="#fff" /></g>
      <g transform="translate(520 50)"><circle r="14" fill="var(--magenta-500)" opacity=".18"><animate attributeName="r" values="10;18;10" dur="2.6s" repeatCount="indefinite" /></circle><circle r="8" fill="var(--magenta-500)" /></g>
      <g style={{ transform: 'translate(' + pt.x + 'px,' + pt.y + 'px)', transition: 'transform 1.2s cubic-bezier(.22,.8,.32,1)' }}><circle r="13" fill="#fff" stroke="var(--magenta-500)" strokeWidth="3" /><circle r="5" fill="var(--magenta-500)" /></g>
    </svg>
  );
}

function TrackingScreen({ code, go, reorder }) {
  const store = window.useFdtStore();
  const order = store.orders.find((o) => o.code === code);
  const [q, setQ] = React.useState('');
  const [stars, setStars] = React.useState(0);
  const [sent, setSent] = React.useState(!!(order && order.review));
  const [coupon, setCoupon] = React.useState(null); const [copied, setCopied] = React.useState(false);
  const reviewRef = React.useRef(null);
  // veio pelo link "avaliar" da mensagem de entregue: rola até o formulário
  React.useEffect(() => { let want = null; try { want = sessionStorage.getItem('fdt-review'); } catch (e) { /* ok */ } if (order && want === order.code) { try { sessionStorage.removeItem('fdt-review'); } catch (e) { /* ok */ } setTimeout(() => reviewRef.current && reviewRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' }), 400); } }, [order && order.code]);
  const [text, setText] = React.useState('');
  const [revErr, setRevErr] = React.useState('');
  const [show, setShow] = React.useState(false);
  const srv = !!(window.FDT_SERVER && window.FDT_SERVER.server);
  if (!order) {
    const found = srv ? store.orders : q.replace(/\D/g, '').length >= 8 ? store.orders.filter((o) => o.customer.whatsapp.replace(/\D/g, '').endsWith(q.replace(/\D/g, '').slice(-8))) : [];
    return (
      <main style={{ maxWidth: 640, margin: '0 auto', padding: '16px var(--gutter) 80px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div><BackBar go={go} to="home" /></div>
        <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(34px, 4.6vw, 44px)', color: 'var(--text-strong)' }}>Meus pedidos</h1>
        {srv ? (
          <p style={{ margin: 0, fontSize: 16 }}>{store.orders.length ? 'Os pedidos feitos neste aparelho ficam aqui.' : 'Você ainda não tem pedidos neste aparelho.'} Para ver um pedido feito em outro aparelho, abra o link que a gente mandou no seu WhatsApp ou e-mail.</p>
        ) : (<>
        <p style={{ margin: 0, fontSize: 16 }}>Digite o WhatsApp usado no pedido ou o código (ex.: FT-1041).</p>
        <div style={{ display: 'flex', gap: 8 }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="(69) 99999-0000 ou FT-1041" style={ctInput} />
          <TkButton onClick={() => { const o = store.orders.find((x) => x.code === q.trim().toUpperCase()); if (o) go('tracking', o.code); }}>Buscar</TkButton>
        </div></>)}
        {found.map((o) => (
          <button key={o.code} onClick={() => go('tracking', o.code)} style={{ textAlign: 'left', display: 'flex', justifyContent: 'space-between', gap: 12, padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-soft)', background: 'var(--surface-card)', cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
            <span><b style={{ color: 'var(--text-strong)' }}>{o.code}</b> · {o.date}</span><span style={{ color: 'var(--magenta-700)', fontWeight: 700 }}>{window.FDT_STORE.statusesFor(o).find((s) => s.id === o.status).label}</span>
          </button>
        ))}
        {srv && store.orders.length ? <BenefitsPanel /> : null}
      </main>
    );
  }
  const steps = window.FDT_STORE.statusesFor(order);
  const idx = steps.findIndex((s) => s.id === order.status);
  const st = steps[idx];
  const onRoute = order.status === 'a_caminho' || order.status === 'chegando';
  const done = order.status === 'entregue';
  const advance = () => idx < steps.length - 1 && window.FDT_STORE.save((s) => ({ ...s, orders: s.orders.map((o) => o.code === code ? { ...o, status: steps[idx + 1].id } : o) }));
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box' }}>
      <BackBar go={go} to="tracking" label="Meus pedidos" />
      <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-muted)' }}>Pedido {order.code}</span>
      <h1 style={{ margin: '8px 0 24px', fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 42, color: 'var(--text-strong)' }}>{st.label}</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 40, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {onRoute ? (
            <div style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-soft)' }}>
              <RouteMap progress={order.track ? order.track.progress || 0 : 0} />
              <div style={{ position: 'absolute', left: 14, bottom: 14, right: 14, background: 'var(--surface-card)', borderRadius: 14, padding: '12px 14px', display: 'flex', gap: 12, alignItems: 'center', boxShadow: 'var(--shadow-md)' }}>
                <span style={{ width: 40, height: 40, borderRadius: 999, background: 'var(--magenta-50)', display: 'grid', placeItems: 'center', color: 'var(--magenta-500)' }}><TkIcon name="truck" size={20} /></span>
                <div style={{ flex: 1 }}><b style={{ color: 'var(--text-strong)' }}>{order.track ? (order.status === 'chegando' ? 'Chegando · ' : 'A caminho · ') + order.track.eta + ' min · ' + String(order.track.km).replace('.', ',') + ' km' : order.status === 'chegando' ? 'Chegando' : 'A caminho'}</b><div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Saindo do ateliê para {order.bairro}</div></div>
              </div>
            </div>
          ) : null}
          {onRoute ? <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 'var(--radius-md)', background: 'var(--surface-card)', border: '1px solid var(--magenta-100)' }}><span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)' }}>Código de entrega</span><b style={{ fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: 26, letterSpacing: '.18em', color: 'var(--magenta-700)', fontVariantNumeric: 'tabular-nums' }}>{window.FDT_STORE.codeOf(order)}</b><span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Diga ao motoboy na hora de receber.</span></div> : null}
          <StatusTimeline order={order} />
          {window.FDT_DEMO ? <TkButton variant="ghost" icon="arrow-right" onClick={advance} disabled={done}>Simular próximo status (protótipo)</TkButton> : null}
          {done ? (
            <div ref={reviewRef} style={{ background: 'var(--surface-brand-soft)', border: '1px solid var(--magenta-100)', borderRadius: 'var(--radius-lg)', padding: 22, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <b style={{ fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 600, color: 'var(--text-strong)' }}>{sent ? 'Obrigada pela avaliação!' : 'Como foi?'}</b>
              {!sent && window.FDT_REWARDS && window.FDT_REWARDS.review ? <span style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--magenta-700)' }}>Avalie e ganhe um cupom para o próximo pedido.</span> : null}
              {!sent ? (<>
                <div style={{ display: 'flex', gap: 6 }}>{[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => setStars(n)} aria-label={n + ' estrelas'} style={{ border: 'none', background: 'none', cursor: 'pointer', width: 44, height: 44, display: 'grid', placeItems: 'center', color: n <= stars ? 'var(--tangerina-500)' : 'var(--marrom-300)' }}><TkIcon name="star" size={28} /></button>)}</div>
                <textarea value={text} onChange={(e) => setText(e.target.value.slice(0, 500))} placeholder="Conta pra gente (opcional)" style={{ ...ctInput, height: 80, padding: 12, resize: 'vertical' }}></textarea>
                {srv ? <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14 }}><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} style={{ marginTop: 3, width: 18, height: 18 }} /><span>Pode mostrar minha avaliação no site da Flor de Tangerina (só com meu primeiro nome).</span></label> : null}
                {revErr ? <span role="alert" style={{ fontSize: 13, fontWeight: 700, color: 'var(--magenta-700)' }}>{revErr}</span> : null}
                <div><TkButton disabled={!stars} onClick={() => (srv ? window.FDT_SERVER.site.review(order.code, stars, text, show).then((r) => { setCoupon(r && r.coupon); setSent(true); }).catch((e) => setRevErr(e.message)) : setSent(true))}>Enviar avaliação</TkButton></div>
              </>) : coupon ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span style={{ fontSize: 15 }}>Como agradecimento, um cupom de <b>{coupon.label}</b> para o próximo pedido, válido até {String(coupon.until).split('-').reverse().join('/')}. Ele só funciona com o seu WhatsApp.</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}><b style={{ fontSize: 20, letterSpacing: '.06em', padding: '8px 14px', borderRadius: 12, background: 'var(--surface-card)', border: '1px dashed var(--magenta-500)', color: 'var(--magenta-800)' }}>{coupon.code}</b><TkButton size="sm" variant="secondary" onClick={() => { try { navigator.clipboard.writeText(coupon.code); setCopied(true); } catch (e) { /* ok */ } }}>{copied ? 'Copiado' : 'Copiar cupom'}</TkButton></div>
                </div>
              ) : <span style={{ fontSize: 15 }}>Sua opinião ajuda muito a confeitaria a crescer.</span>}
<div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{order.mode === 'Digital' ? null : <TkButton variant="secondary" icon="shopping-bag" onClick={() => reorder(order)}>Pedir de novo</TkButton>}{window.FDT_CONFIG.instagram ? <TkButton variant="ghost" icon="brand-instagram">Marcar no Instagram</TkButton> : null}</div>
            </div>
          ) : null}
        </div>
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 14, background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-lg)', padding: 22 }}>
          <GiftCodes order={order} />
          <span style={ctLabel}>Resumo do pedido</span>
          {order.items.map((it, i) => <ItemLine key={i} item={it} size={52} />)}
          {order.fee ? <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15 }}><span>Entrega{order.bairro ? ' · ' + order.bairro : ''}</span><b style={{ color: 'var(--text-strong)' }}>{window.FDT_brl(order.fee)}</b></div> : null}
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid var(--border-soft)', fontSize: 17 }}><b style={{ color: 'var(--text-strong)' }}>Total</b><b style={{ color: 'var(--text-price)' }}>{window.FDT_brl(order.total)}</b></div>
          <div style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.5 }}>{order.mode === 'Digital' ? 'Vale-presente digital' : (order.mode === 'Entrega' ? 'Entrega' : 'Retirada no ateliê') + ' em ' + order.date}{order.mode === 'Entrega' && order.address ? ' · ' + order.address : ''}</div>
          {window.FDT_WA ? <TkButton variant="whatsapp" href={'https://wa.me/' + window.FDT_WA}>Falar com a gente</TkButton> : null}
        </aside>
      </div>
    </main>
  );
}

window.TrackingScreen = TrackingScreen;
