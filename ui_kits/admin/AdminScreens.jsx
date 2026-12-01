const { Button: AdButton, Icon: AdIcon, Badge: AdBadge, OptionChips: AdChips, Logo: AdLogo } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const ad = {
  h1: { margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(26px, 3vw, 32px)', lineHeight: 1.1, color: 'var(--text-strong)' },
  card: { background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 18, padding: 20, boxShadow: '0 1px 2px rgba(40,28,18,.04), 0 6px 20px rgba(40,28,18,.04)' },
  label: { fontSize: 13, fontWeight: 700, color: 'var(--text-strong)' },
  input: { height: 44, padding: '0 12px', borderRadius: 12, border: '1px solid var(--border-strong)', background: 'var(--adm-input)', transition: 'border-color .15s, box-shadow .15s', fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--text-strong)', width: '100%', boxSizing: 'border-box' },
  th: { textAlign: 'left', padding: '10px 12px', fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', borderBottom: '1px solid var(--border-soft)', background: 'var(--surface-page)', whiteSpace: 'nowrap' },
  td: { padding: '12px', fontSize: 14, borderBottom: '1px solid var(--border-soft)', verticalAlign: 'middle' },
};
const AdField = ({ label, children }) => <label style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>{label ? <span style={ad.label}>{label}</span> : null}{children}</label>;

function AdPageHeader({ title, subtitle, actions, logo }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
        {logo || null}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
          <h1 style={ad.h1}>{title}</h1>
          {subtitle ? <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)' }}>{subtitle}</p> : null}
        </div>
      </div>
      {actions ? <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{actions}</div> : null}
    </div>
  );
}

function AdCard({ title, action, children, pad = 20, style }) {
  return (
    <section style={{ ...ad.card, padding: 0, ...style }}>
      {title ? <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: `16px ${pad}px 4px` }}><h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--text-strong)', letterSpacing: '-.005em' }}>{title}</h2>{action || null}</div> : null}
      <div style={{ padding: pad }}>{children}</div>
    </section>
  );
}

// logos oficiais em /assets/brands; iFood usa a própria apresentação da marca: logo branca sobre o vermelho iFood
function BrandTile({ brand, size = 44 }) {
  const box = { width: size, height: size, borderRadius: Math.round(size * .27), display: 'grid', placeItems: 'center', flex: 'none', boxSizing: 'border-box', overflow: 'hidden' };
  if (brand === 'ifood') return <span style={{ ...box, background: '#EA1D2C' }}><img src="/assets/brands/ifood-white.svg" alt="iFood" style={{ width: '74%', height: 'auto', display: 'block' }} /></span>;
  if (brand === 'efi') return <span style={{ ...box, background: '#fff', border: '1px solid var(--border-soft)' }}><img src="/assets/brands/efi-color.svg" alt="Efí Bank" style={{ width: '80%', height: 'auto', display: 'block' }} /></span>;
  if (brand === 'whatsapp') return <span style={{ ...box, background: 'var(--action-whatsapp, #1E7A4C)', color: '#fff' }}><AdIcon name="brand-whatsapp" size={Math.round(size * .5)} /></span>;
  return <span style={{ ...box, background: 'var(--magenta-50)', color: 'var(--magenta-500)' }}><AdIcon name="mail" size={Math.round(size * .46)} /></span>;
}

function AdStat({ label, value, hint, tone }) {
  const color = tone === 'good' ? 'var(--whatsapp-700, #1E7A4C)' : tone === 'warn' ? 'var(--magenta-700)' : 'var(--text-muted)';
  return (
    <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontSize: 'clamp(22px, 2.4vw, 28px)', fontWeight: 800, color: 'var(--text-strong)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</span>
      {hint ? <span style={{ fontSize: 13, fontWeight: 600, color }}>{hint}</span> : null}
    </div>
  );
}

function Toggle({ on, onChange, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} style={{ width: 44, height: 26, borderRadius: 999, border: 'none', padding: 3, cursor: 'pointer', background: on ? 'var(--oliva-500)' : 'var(--marrom-300)', transition: 'background var(--dur-base)' }}>
      <span style={{ display: 'block', width: 20, height: 20, borderRadius: 999, background: '#fff', transform: on ? 'translateX(18px)' : 'none', transition: 'transform var(--dur-base) var(--ease-out)' }}></span>
    </button>
  );
}

const ORD_CSS = `
.ord-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(360px,440px);gap:20px;align-items:start}
.ord-panel{position:sticky;top:24px;max-height:calc(100vh - 48px);overflow-y:auto}
.ord-row{cursor:pointer;transition:background .15s}.ord-row:hover{background:var(--surface-page)}.ord-row.is-on{background:var(--magenta-50)}
.ord-cards{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.ord-card{width:100%;display:flex;flex-direction:column;gap:8px;padding:14px 16px;border-radius:16px;border:1px solid var(--border-soft);background:var(--surface-card);text-align:left;font-family:var(--font-sans);color:var(--text-body);cursor:pointer;transition:transform .12s}
.ord-card:active{transform:scale(.99)}
.ord-card:hover{border-color:var(--magenta-200)}.ord-card.is-on{border-color:var(--magenta-500);background:var(--magenta-50);box-shadow:0 0 0 3px rgba(194,24,91,.08)}
.ord-search{position:relative;flex:1 1 260px;max-width:420px}.ord-search svg{position:absolute;left:12px;top:50%;transform:translateY(-50%);color:var(--text-muted);pointer-events:none}
@media (max-width:1080px){.ord-grid{grid-template-columns:minmax(0,1fr)}.ord-panel{display:none}}
`;
const IFOOD_STATUS = { REQUESTED: 'solicitado', ASSIGN_DRIVER: 'motoboy a caminho do ateliê', ARRIVED_AT_ORIGIN: 'motoboy no ateliê', DISPATCHED: 'a caminho da cliente', ARRIVED_AT_DESTINATION: 'chegando', CONCLUDED: 'entregue', CANCELLED: 'cancelado' };
const ordNorm = (v) => String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function useWide(min) {
  const q = '(min-width: ' + min + 'px)';
  const [wide, setWide] = React.useState(() => window.matchMedia(q).matches);
  React.useEffect(() => { const m = window.matchMedia(q); const f = () => setWide(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, [q]);
  return wide;
}

function OrderStatus({ order }) {
  const st = window.FDT_STORE.statusesFor(order).find((s) => s.id === order.status);
  const done = order.status === 'entregue';
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px', borderRadius: 999, fontSize: 12.5, fontWeight: 800, whiteSpace: 'nowrap', background: done ? 'var(--oliva-100)' : 'var(--magenta-50)', color: done ? 'var(--oliva-700)' : 'var(--magenta-700)' }}><span style={{ width: 6, height: 6, borderRadius: 999, background: 'currentColor' }}></span>{st ? st.label : order.status}</span>;
}

function OrderDetail({ o, setStatus, onClose }) {
  const [showMsg, setShowMsg] = React.useState(false);
  React.useEffect(() => setShowMsg(false), [o.code]);
  const steps = window.FDT_STORE.statusesFor(o);
  const idx = steps.findIndex((s) => s.id === o.status);
  const msg = window.FDT_STORE.messages(o, o.status);
  const wa = String(o.customer.whatsapp || '').replace(/\D/g, '');
  const block = { display: 'flex', flexDirection: 'column', gap: 6, paddingTop: 14, borderTop: '1px solid var(--border-soft)', fontSize: 14 };
  const head = { fontSize: 13, fontWeight: 700, color: 'var(--text-muted)' };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
          <b style={{ fontSize: 22, color: 'var(--text-strong)' }}>{o.code}</b>
          <OrderStatus order={o} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <b style={{ fontSize: 22, color: 'var(--text-price)', whiteSpace: 'nowrap' }}>{window.FDT_brl(o.total)}</b>
          {onClose ? <button type="button" onClick={onClose} aria-label="Fechar" style={{ width: 44, height: 44, display: 'grid', placeItems: 'center', border: 0, background: 'none', color: 'var(--text-strong)', cursor: 'pointer' }}><AdIcon name="x" size={22} /></button> : null}
        </div>
      </div>
      <div style={block}>
        <span style={head}>Cliente</span>
        <b style={{ color: 'var(--text-strong)' }}>{o.customer.name}</b>
        <div style={{ display: 'flex', gap: '4px 14px', flexWrap: 'wrap' }}>
          {wa ? <a href={'https://wa.me/' + (wa.length <= 11 ? '55' + wa : wa)} target="_blank" rel="noopener" style={{ color: 'var(--magenta-700)', fontWeight: 700 }}>{o.customer.whatsapp}</a> : null}
          {o.customer.email ? <span style={{ wordBreak: 'break-all' }}>{o.customer.email}</span> : null}
          {o.customer.cpf ? <span style={{ color: 'var(--text-muted)' }}>CPF {o.customer.cpf}</span> : null}
        </div>
      </div>
      <div style={block}>
        <span style={head}>Itens</span>
        {o.items.map((i, k) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}><span>{i.qty}× {i.name}{i.size ? ' · ' + i.size : ''}{i.flavor ? ' · ' + i.flavor : ''}{i.ready ? <b style={{ color: 'var(--oliva-700)' }}> · pronta entrega</b> : null}</span>{i.price ? <span style={{ whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>{window.FDT_brl(i.price * i.qty)}</span> : null}</div>)}
        {o.mode === 'Entrega' && o.fee ? <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}><span>Entrega</span><span>{window.FDT_brl(o.fee)}</span></div> : null}
        {o.coupon ? <span style={{ color: 'var(--text-muted)' }}>Cupom {o.coupon}</span> : null}
        {o.gift ? <span style={{ color: 'var(--magenta-700)', fontWeight: 700 }}>Presente para {o.gift.to || '—'}{o.gift.msg ? ': “' + o.gift.msg + '”' : ' (sem cartão)'}</span> : null}
      </div>
      <div style={block}>
        <span style={head}>{o.mode === 'Entrega' ? 'Entrega' : o.mode === 'Digital' ? 'Vale-presente' : 'Retirada'} · {o.date}</span>
        <span>{o.mode === 'Entrega' ? (o.address || '—') : o.mode === 'Digital' ? 'Digital: o código sai sozinho quando o pagamento confirma' : 'Retirada no ateliê'}</span>
        {o.reward ? <span style={{ color: 'var(--oliva-700)', fontWeight: 700 }}>{{ vale: 'Vale-presente', fidelidade: 'Cupom de fidelidade', indicacao: 'Cupom de indicação', amiga: 'Código de amiga' }[o.reward.kind] || 'Benefício'} {o.reward.code}: − {window.FDT_brl(o.reward.value)}</span> : null}
        {o.ifood ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><BrandTile brand="ifood" size={22} />{IFOOD_STATUS[o.ifood.status] || o.ifood.status}</span> : null}
      </div>
      <div style={block}><StatusTimeline order={o} /></div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <AdButton disabled={idx >= steps.length - 1} iconRight="arrow-right" onClick={() => setStatus(o.code, steps[idx + 1].id)}>{idx < steps.length - 1 ? 'Avançar: ' + steps[idx + 1].label : 'Concluído'}</AdButton>
        {idx > 0 ? <AdButton variant="ghost" onClick={() => setStatus(o.code, steps[idx - 1].id)}>Voltar etapa</AdButton> : null}
        {window.EmitNfseButton && o.status !== 'recebido' && o.mode !== 'Digital' ? <window.EmitNfseButton order={o} /> : null}
      </div>
      {window.FDT_SERVER && window.FDT_SERVER.server && o.status === 'entregue' && window.AdminReviewBox ? <window.AdminReviewBox code={o.code} /> : null}
      <div style={block}>
        <button type="button" onClick={() => setShowMsg(!showMsg)} aria-expanded={showMsg} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, border: 0, background: 'none', padding: 0, cursor: 'pointer', font: '700 14px var(--font-sans)', color: 'var(--text-strong)' }}>
          Mensagem desta etapa{msg.channels && (msg.channels.wa || msg.channels.email) ? ' (' + [msg.channels.wa ? 'WhatsApp' : null, msg.channels.email ? 'e-mail' : null].filter(Boolean).join(' e ') + ')' : ''}
          <AdIcon name={showMsg ? 'minus' : 'plus'} size={18} />
        </button>
        {showMsg ? <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}><WhatsAppPreview text={msg.wa} /><EmailPreview subject={msg.subject} body={msg.email} to={o.customer.email} /></div> : null}
      </div>
    </div>
  );
}

function AdminOrders({ store }) {
  React.useEffect(() => { if (document.getElementById('ord-css')) return; const el = document.createElement('style'); el.id = 'ord-css'; el.textContent = ORD_CSS; document.head.appendChild(el); }, []);
  const wide = useWide(1081);
  const roomy = useWide(821);
  const spacious = useWide(1500);   // com o pedido aberto ao lado, a tabela só cabe em tela bem larga; antes disso, cartões
  const [sel, setSel] = React.useState(null);
  const [filter, setFilter] = React.useState('Todos');
  const [q, setQ] = React.useState('');
  const setStatus = (code, status) => { const ord = store.orders.find((x) => x.code === code); const st = window.FDT_STORE.statusesFor(ord).find((x) => x.id === status); const m = window.FDT_STORE.messages({ ...ord, status }, status); window.confirmSave({ title: 'Mudar ' + code + ' para "' + st.label + '"?', text: [m.channels.wa ? 'WhatsApp' : null, m.channels.email ? 'e-mail' : null].filter(Boolean).length ? 'A cliente recebe a mensagem desta etapa por ' + [m.channels.wa ? 'WhatsApp' : null, m.channels.email ? 'e-mail' : null].filter(Boolean).join(' e ') + '.' : 'Nenhuma mensagem é enviada nesta etapa.', confirm: 'Confirmar', saved: 'Pedido atualizado' }, () => { window.FDT_STORE.save((s) => ({ ...s, orders: s.orders.map((x) => x.code === code ? { ...x, status, stockDone: x.stockDone || (status === 'producao' && s.stockAuto) } : x) })); if (status === 'producao' && store.stockAuto && !ord.stockDone) window.FDT_STORE.consumeOrder(ord); if (status === 'pronto' && window.nfseAfterReady) setTimeout(() => window.nfseAfterReady({ ...ord, status }), 600); }); };
  const openN = store.orders.filter((x) => x.status !== 'entregue').length;
  const counts = { 'Todos': store.orders.length, 'Em aberto': openN, 'Entregues': store.orders.length - openN };
  const nq = ordNorm(q.trim()), dq = q.replace(/\D/g, '');
  const list = store.orders
    .filter((x) => filter === 'Todos' || (filter === 'Em aberto' ? x.status !== 'entregue' : x.status === 'entregue'))
    .filter((x) => !nq || ordNorm([x.code, x.customer.name, x.customer.email, x.address].join(' ')).includes(nq) || (dq.length >= 3 && String(x.customer.whatsapp || '').replace(/\D/g, '').includes(dq)));
  const shownSel = wide ? (list.find((x) => x.code === sel) || list[0]) : store.orders.find((x) => x.code === sel);
  const openOrder = (code) => { if (!wide && !(history.state && history.state.sheet === 'order')) history.pushState({ tab: 'orders', sheet: 'order' }, '', location.hash); setSel(code); };
  const closeOrder = () => { if (history.state && history.state.sheet === 'order') history.back(); else setSel(null); };
  React.useEffect(() => { const f = (e) => { if (!(e.state && e.state.sheet === 'order')) setSel((cur) => (wide ? cur : null)); }; window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f); }, [wide]);
  React.useEffect(() => { if (!sel) return; const f = (e) => { if (e.key === 'Escape') closeOrder(); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [sel]);
  const opts = ['Todos', 'Em aberto', 'Entregues'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <AdPageHeader title="Pedidos" subtitle={openN ? openN + (openN === 1 ? ' pedido em aberto' : ' pedidos em aberto') : 'Nenhum pedido em aberto'} />
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <label className="ord-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar pedido, nome ou telefone" aria-label="Buscar pedidos" style={{ ...ad.input, paddingLeft: 38 }} />
        </label>
        <div role="radiogroup" aria-label="Filtrar pedidos" style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {opts.map((k) => <button key={k} type="button" role="radio" aria-checked={filter === k} onClick={() => setFilter(k)} style={{ minHeight: 40, padding: '0 14px', borderRadius: 999, border: '1px solid ' + (filter === k ? 'var(--magenta-500)' : 'var(--border-soft)'), background: filter === k ? 'var(--magenta-50)' : 'var(--surface-card)', color: filter === k ? 'var(--magenta-800)' : 'var(--text-body)', font: '700 14px var(--font-sans)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>{k}<span style={{ fontSize: 12, color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>{counts[k]}</span></button>)}
        </div>
      </div>
      <div className="ord-grid">
        {list.length && (!roomy || (wide && !spacious)) ? (
          <ul className="ord-cards" aria-label="Lista de pedidos">
            {list.map((x) => (
              <li key={x.code}>
                <button type="button" className={'ord-card' + (wide && shownSel && x.code === shownSel.code ? ' is-on' : '')} aria-current={wide && shownSel && x.code === shownSel.code ? 'true' : undefined} onClick={() => openOrder(x.code)} aria-label={'Abrir ' + x.code + ', ' + x.customer.name}>
                  <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}><b style={{ fontSize: 16, color: 'var(--text-strong)' }}>{x.code}</b><b style={{ fontSize: 16, color: 'var(--text-price)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{window.FDT_brl(x.total)}</b></span>
                  <span style={{ fontSize: 15, color: 'var(--text-strong)' }}>{x.customer.name} · {x.date}</span>
                  <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}><span style={{ fontSize: 13, color: 'var(--text-muted)', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.mode === 'Entrega' ? window.FDT_WHERE(x) : x.mode === 'Digital' ? 'Vale-presente (digital)' : 'Retirada'}</span><OrderStatus order={x} /></span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
        <div style={{ ...ad.card, padding: 0, overflow: 'auto' }}>
          {list.length ? (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-sans)' }}>
              <thead><tr><th style={ad.th}>Pedido</th><th style={ad.th}>Cliente</th><th style={ad.th}>Dia</th><th style={{ ...ad.th, textAlign: 'right' }}>Total</th><th style={ad.th}>Status</th></tr></thead>
              <tbody>
                {list.map((x) => (
                  <tr key={x.code} className={'ord-row' + (shownSel && wide && x.code === shownSel.code ? ' is-on' : '')} onClick={() => openOrder(x.code)} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openOrder(x.code); } }} aria-label={'Abrir ' + x.code}>
                    <td style={ad.td}><b>{x.code}</b><div style={{ fontSize: 12, color: 'var(--text-muted)', maxWidth: 220, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{x.mode === 'Entrega' ? window.FDT_WHERE(x) : x.mode === 'Digital' ? 'Vale-presente (digital)' : 'Retirada'}</div></td>
                    <td style={{ ...ad.td, minWidth: 120 }}>{x.customer.name}</td>
                    <td style={{ ...ad.td, whiteSpace: 'nowrap' }}>{x.date}</td>
                    <td style={{ ...ad.td, textAlign: 'right', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{window.FDT_brl(x.total)}</td>
                    <td style={{ ...ad.td, whiteSpace: 'nowrap' }}><OrderStatus order={x} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ padding: '40px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center' }}>
              <b style={{ color: 'var(--text-strong)' }}>{q ? 'Nenhum pedido encontrado' : 'Nenhum pedido aqui'}</b>
              <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>{q ? 'Confira o que foi digitado ou limpe a busca.' : 'Os pedidos do site aparecem aqui assim que forem feitos.'}</span>
              {q ? <AdButton size="sm" variant="secondary" onClick={() => setQ('')}>Limpar busca</AdButton> : null}
            </div>
          )}
        </div>
        )}
        {wide && shownSel ? <aside className="ord-panel" style={ad.card} aria-label={'Detalhes do ' + shownSel.code}><OrderDetail o={shownSel} setStatus={setStatus} /></aside> : null}
      </div>
      {!wide && shownSel ? ReactDOM.createPortal(
        <div className="adm-sheet-bg" onClick={closeOrder}>
          <div className="adm-sheet" role="dialog" aria-modal="true" aria-label={'Pedido ' + shownSel.code} onClick={(e) => e.stopPropagation()} style={{ padding: '18px 16px calc(24px + env(safe-area-inset-bottom))', maxHeight: '88vh' }}>
            <OrderDetail o={shownSel} setStatus={setStatus} onClose={closeOrder} />
          </div>
        </div>, document.body
      ) : null}
    </div>
  );
}

function AdminMessages({ store }) {
  const S = window.FDT_STORE;
  const [sel, setSel] = React.useState('recebido');
  const [mode, setMode] = React.useState('Entrega');
  const sample = { code: 'FT-1050', customer: { name: 'Mariana Lopes', email: 'mari@email.com', whatsapp: '(69) 99231-4410' }, items: [{ name: 'Bolo Flor de Tangerina', size: 'M', qty: 1, price: 139 }, { name: 'Caixa de Brownies', size: '6 un', qty: 1, price: 54 }], total: 215.9, date: 'Sex, 19/12', mode, address: 'Rua das Flores, 120', track: { eta: 12 }, deliveryCode: '4821' };
  const T = { ...S.DEFAULT_TEMPLATES, ...(store.templates || {}) };
  const [drafts, setDrafts] = React.useState({});
  const saved = T[sel];
  const cur = drafts[sel] || saved;
  const dirty = !!drafts[sel] && (drafts[sel].wa !== saved.wa || drafts[sel].subject !== saved.subject);
  const ref = React.useRef(null);
  const edited = !!(store.templates || {})[sel];
  const setTpl = (patch) => setDrafts((d) => ({ ...d, [sel]: { ...(d[sel] || saved), ...patch } }));
  const discard = () => setDrafts((d) => { const n = { ...d }; delete n[sel]; return n; });
  const commit = () => window.confirmSave({ title: 'Salvar mensagem?', text: 'Vale para todos os próximos pedidos nesta etapa.', changes: ['Assunto: ' + cur.subject], saved: 'Mensagem salva' }, () => { S.save((s) => ({ ...s, templates: { ...(s.templates || {}), [sel]: { ...cur } } })); discard(); });
  const reset = () => window.confirmSave({ title: 'Voltar ao texto padrão?', text: 'O texto que você escreveu para esta etapa será apagado.', confirm: 'Voltar ao padrão', tone: 'danger', saved: 'Texto padrão restaurado' }, () => { S.save((s) => { const t = { ...(s.templates || {}) }; delete t[sel]; return { ...s, templates: t }; }); discard(); });
  const chOf = (id) => ({ wa: true, email: true, ...((store.notify || {})[id] || {}) });
  const ch = chOf(sel);
  const setCh = (k, v) => window.confirmSave({ title: (v ? 'Ligar' : 'Desligar') + ' envio por ' + (k === 'wa' ? 'WhatsApp' : 'e-mail') + '?', text: v ? 'A cliente passa a receber esta mensagem.' : 'A cliente deixa de receber esta mensagem nesta etapa.', confirm: v ? 'Ligar' : 'Desligar', saved: 'Envio ' + (v ? 'ligado' : 'desligado') }, () => S.save((s) => ({ ...s, notify: { ...(s.notify || {}), [sel]: { ...chOf(sel), [k]: v } } })));
  const insert = (v) => { const el = ref.current; const tok = '{' + v + '}'; if (!el) return setTpl({ wa: cur.wa + tok }); const a = el.selectionStart, b = el.selectionEnd; const next = cur.wa.slice(0, a) + tok + cur.wa.slice(b); setTpl({ wa: next }); requestAnimationFrame(() => { el.focus(); el.selectionStart = el.selectionEnd = a + tok.length; }); };
  const wrap = (ch) => { const el = ref.current; if (!el) return; const a = el.selectionStart, b = el.selectionEnd; if (a === b) return; setTpl({ wa: cur.wa.slice(0, a) + ch + cur.wa.slice(a, b) + ch + cur.wa.slice(b) }); };
  const msg = S.messages(sample, sel, T);
  const unknown = (cur.wa.match(/\{(\w+)\}/g) || []).filter((t) => !S.VARS.some(([k]) => '{' + k + '}' === t));
  const steps = mode === 'Entrega' ? S.STATUS : S.STATUS_RETIRADA;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <div><h1 style={ad.h1}>Mensagens automáticas</h1><span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Enviadas por WhatsApp e e-mail a cada mudança de etapa do pedido.</span></div>
        <AdChips options={['Entrega', 'Retirada']} value={mode} onChange={setMode} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 18, alignItems: 'start' }}>
        <div style={{ ...ad.card, padding: 8, display: 'flex', flexWrap: 'wrap', gap: 4, gridColumn: '1 / -1' }}>
          {steps.map((st) => (
            <button key={st.id} onClick={() => { if (dirty) { window.adminConfirm({ title: 'Sair sem salvar?', text: 'Você tem alterações não salvas nesta mensagem.', confirm: 'Sair sem salvar', tone: 'danger' }).then((ok) => { if (ok) { discard(); setSel(st.id); } }); } else setSel(st.id); }} style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44, padding: '0 12px', borderRadius: 12, border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: sel === st.id ? 800 : 600, background: sel === st.id ? 'var(--magenta-50)' : 'transparent', color: sel === st.id ? 'var(--magenta-800)' : 'var(--text-body)' }}>
              <AdIcon name={st.icon} size={16} /><span style={{ textDecoration: !chOf(st.id).wa && !chOf(st.id).email ? 'line-through' : 'none', opacity: !chOf(st.id).wa && !chOf(st.id).email ? .55 : 1 }}>{st.label}</span>{(store.templates || {})[st.id] ? <span style={{ marginLeft: 'auto', width: 7, height: 7, borderRadius: 999, background: 'var(--tangerina-500)' }} title="Editada"></span> : null}
            </button>
          ))}
        </div>
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', padding: '10px 12px', borderRadius: 12, background: 'var(--surface-page)', border: '1px solid var(--border-soft)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 700 }}><Toggle label="WhatsApp" on={ch.wa} onChange={(v) => setCh('wa', v)} />Enviar por WhatsApp</label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 700 }}><Toggle label="E-mail" on={ch.email} onChange={(v) => setCh('email', v)} />Enviar por e-mail</label>
            {!ch.wa && !ch.email ? <span style={{ fontSize: 13, color: 'var(--magenta-700)', fontWeight: 700 }}>Nenhuma mensagem será enviada nesta etapa.</span> : null}
          </div>
          <AdField label="Assunto do e-mail"><input style={ad.input} value={cur.subject} onChange={(e) => setTpl({ subject: e.target.value })} /></AdField>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={ad.label}>Mensagem</span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button type="button" onClick={() => wrap('*')} title="Negrito (selecione o texto)" style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border-soft)', background: 'var(--surface-page)', fontWeight: 900, cursor: 'pointer' }}>B</button>
                <button type="button" onClick={() => wrap('_')} title="Itálico (selecione o texto)" style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border-soft)', background: 'var(--surface-page)', fontStyle: 'italic', fontFamily: 'var(--font-serif)', fontSize: 16, cursor: 'pointer' }}>I</button>
              </div>
            </div>
            <textarea ref={ref} aria-label="Texto da mensagem" value={cur.wa} onChange={(e) => setTpl({ wa: e.target.value })} rows={9} style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical', fontSize: 14.5 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--text-muted)' }}><span>{cur.wa.length} caracteres</span>{unknown.length ? <span style={{ color: 'var(--magenta-700)', fontWeight: 700 }}>Campo desconhecido: {unknown.join(', ')}</span> : null}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={ad.label}>Inserir dado do pedido</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {S.VARS.map(([k, d]) => <button key={k} type="button" onClick={() => insert(k)} title={d} style={{ minHeight: 30, padding: '0 10px', borderRadius: 999, border: '1px dashed var(--magenta-200)', background: 'var(--magenta-50)', color: 'var(--magenta-800)', fontFamily: 'var(--font-sans)', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>{d}</button>)}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <AdButton icon="check" disabled={!dirty} onClick={commit}>Salvar mensagem</AdButton>
            {dirty ? <AdButton variant="ghost" onClick={discard}>Descartar</AdButton> : null}
            <span style={{ fontSize: 13, fontWeight: 700, color: dirty ? 'var(--tangerina-800)' : edited ? 'var(--oliva-700)' : 'var(--text-muted)' }}>{dirty ? 'Alterações não salvas' : edited ? '✓ Texto personalizado' : 'Usando o texto padrão'}</span>
            {edited && !dirty ? <AdButton size="sm" variant="ghost" onClick={reset}>Voltar ao padrão</AdButton> : null}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, position: 'sticky', top: 20, minWidth: 0 }}>
          <span style={ad.label}>Como a cliente recebe</span>
          {ch.wa ? <WhatsAppPreview text={msg.wa} /> : <div style={{ ...ad.card, fontSize: 14, color: 'var(--text-muted)' }}>WhatsApp desligado nesta etapa.</div>}
          {ch.email ? <EmailPreview subject={msg.subject} body={msg.email} to={sample.customer.email} /> : <div style={{ ...ad.card, fontSize: 14, color: 'var(--text-muted)' }}>E-mail desligado nesta etapa.</div>}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { AdminOrders, AdminMessages, ad, AdField, Toggle, AdChips, AdPageHeader, AdCard, AdStat, BrandTile });
