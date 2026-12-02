const { Button: IfButton, Icon: IfIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

// Entrega Fácil iFood (módulo Shipping da Merchant API) para pedidos do site.
// Cotação, pedido, status e cancelamento passam por window.FDT_IFOOD (ui_kits/site/ifood.js -> server/). Ver docs/entregas-ifood.md.
const IF_STEPS = [
  { id: 'REQUESTED', label: 'Solicitado', hint: 'iFood procurando motoboy' },
  { id: 'ASSIGN_DRIVER', label: 'Motoboy aceitou', hint: 'a caminho do ateliê' },
  { id: 'ARRIVED_AT_ORIGIN', label: 'Chegou no ateliê', hint: 'confira o código de coleta' },
  { id: 'DISPATCHED', label: 'Saiu para entrega', hint: 'cliente avisada' },
  { id: 'ARRIVED_AT_DESTINATION', label: 'Chegou na cliente', hint: 'código de entrega' },
  { id: 'CONCLUDED', label: 'Entregue', hint: '' },
];
const IF_TO_ORDER = { DISPATCHED: 'a_caminho', ARRIVED_AT_DESTINATION: 'chegando', CONCLUDED: 'entregue' };
const ifKm = (o) => (o.delivery && o.delivery.km) || 6;
const ifLegacyQuote = (o) => { const km = ifKm(o); const original = Math.round((7.5 + km * 1.35) * 100) / 100; const discount = km <= 4 ? 2 : 0; return { original, discount, final: Math.round((original - discount) * 100) / 100, eta: [Math.round(km * 2.4 + 12), Math.round(km * 2.4 + 22)], km }; };
const ifUpdate = (code, fn) => window.FDT_STORE.save((s) => ({ ...s, orders: s.orders.map((o) => (o.code === code ? fn(o) : o)) }));
const ifEvent = (o, code, extra = {}) => ({ ...o, ifood: { ...o.ifood, status: code, events: [{ code, at: new Date().toTimeString().slice(0, 5) }, ...((o.ifood && o.ifood.events) || [])], ...extra } });

function IfoodTimeline({ status }) {
  const idx = IF_STEPS.findIndex((s) => s.id === status);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0,1fr))', gap: 4 }}>
      {IF_STEPS.map((s, i) => (
        <div key={s.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ height: 6, borderRadius: 999, background: i <= idx ? '#EA1D2C' : 'var(--creme-300)', transition: 'background .6s ease' }}></div>
          <span style={{ fontSize: 11, fontWeight: i === idx ? 800 : 600, color: i <= idx ? 'var(--text-strong)' : 'var(--text-muted)', lineHeight: 1.2 }}>{s.label}</span>
        </div>
      ))}
    </div>
  );
}

function IfoodOrder({ o }) {
  const [quote, setQuote] = React.useState(o.ifood && o.ifood.quote ? o.ifood.quote : (o.delivery && o.delivery.quote) || null);
  const [loading, setLoading] = React.useState(false);
  const st = o.ifood && o.ifood.status;
  const active = st && st !== 'CONCLUDED' && st !== 'CANCELLED';
  const doQuote = async () => { setLoading(true); const q = o.cep ? await window.FDT_IFOOD.quote({ cep: o.cep, address: o.address }) : { available: true, ...ifLegacyQuote(o) }; setLoading(false); if (q.available) setQuote(q); else window.alert(q.reason || 'O iFood não atende esse endereço.'); };
  const request = () => window.confirmSave({ title: 'Pedir motoboy iFood para ' + o.code + '?', changes: ['Coleta: ateliê (' + window.FDT_ATELIE.nome + ')', 'Entrega: ' + (window.FDT_WHERE(o) || ''), 'Custo do serviço: ' + window.FDT_brl(quote.final) + (quote.discount ? ' (com ' + window.FDT_brl(quote.discount) + ' de desconto)' : ''), 'Chega em ' + quote.eta[0] + '–' + quote.eta[1] + ' min'], confirm: 'Pedir motoboy', saved: 'Motoboy solicitado ao iFood' }, async () => { await window.FDT_IFOOD.request({ ...o, delivery: { ...(o.delivery || {}), quote, quoteId: quote.quoteId || (o.delivery && o.delivery.quoteId) } }); ifUpdate(o.code, (x) => ifEvent({ ...x, ifood: { quote, events: [] } }, 'REQUESTED', { requestedAt: Date.now() })); });
  const cancel = () => window.confirmSave({ title: 'Cancelar o pedido de motoboy?', text: 'Só é possível antes de um motoboy aceitar.', confirm: 'Cancelar solicitação', tone: 'danger', saved: 'Solicitação cancelada' }, async () => { await window.FDT_IFOOD.cancel(o.code).catch(() => null); ifUpdate(o.code, (x) => ifEvent(x, 'CANCELLED')); });
  React.useEffect(() => {
    if (!active) return;
    let alive = true;
    const tick = async () => {
      const d = await window.FDT_IFOOD.status(o.code).catch(() => null);
      if (!alive || !d || d.status === st) return;
      ifUpdate(o.code, (x) => {
        let y = ifEvent(x, d.status, { driver: d.driver || (x.ifood && x.ifood.driver), pickupCode: d.pickupCode || (x.ifood && x.ifood.pickupCode) });
        if (IF_TO_ORDER[d.status]) { const km = ifKm(o); y = { ...y, status: IF_TO_ORDER[d.status], track: d.status === 'DISPATCHED' ? { km, eta: Math.round(km * 2.4 + 4), progress: .1 } : d.status === 'ARRIVED_AT_DESTINATION' ? { km: .2, eta: 1, progress: .96 } : y.track }; }
        return y;
      });
    };
    tick();
    const t = setInterval(tick, 3000);
    return () => { alive = false; clearInterval(t); };
  }, [st, active, o.code]);
  const d = o.ifood && o.ifood.driver;
  return (
    <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12, borderLeft: active ? '4px solid #EA1D2C' : undefined }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, lineHeight: 1.4 }}><b style={{ fontSize: 16, color: 'var(--text-strong)' }}>{o.code} · {o.customer.name}</b><div style={{ fontSize: 13.5 }}>{window.FDT_WHERE(o) || 'Endereço na confirmação'} · <span style={{ whiteSpace: 'nowrap' }}>{ifKm(o)} km</span></div><div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{o.items.map((i) => i.qty + '× ' + i.name).join(', ')} · {o.date}</div></div>
        {st === 'CONCLUDED' ? <span style={{ alignSelf: 'flex-start', fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999, background: 'var(--oliva-100)', color: 'var(--oliva-700)' }}>Entregue pelo iFood</span> : st === 'CANCELLED' ? <span style={{ alignSelf: 'flex-start', fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999, background: 'var(--creme-200)', color: 'var(--text-muted)' }}>Cancelado</span> : null}
      </div>
      {active || st === 'CONCLUDED' ? (<>
        <IfoodTimeline status={st} />
        {d ? (
          <div className="fdt-pop" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 14, background: 'var(--surface-page)', border: '1px solid var(--border-soft)', flexWrap: 'wrap' }}>
            <span style={{ width: 42, height: 42, borderRadius: 999, background: '#EA1D2C', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900 }}>{d.name[0]}</span>
            <div style={{ flex: 1, minWidth: 140 }}><b style={{ color: 'var(--text-strong)' }}>{d.name}</b> <span style={{ fontSize: 12.5, color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 3 }}><AdIco name="star" size={13} fill style={{ color: 'var(--dourado-500, #C9A24A)' }} />{d.rating}</span><div style={{ fontSize: 13 }}>{d.vehicle} · placa {d.plate}</div></div>
            <div style={{ textAlign: 'center', padding: '6px 12px', borderRadius: 12, border: '1px solid #EA1D2C' }}><span style={{ ...ad.label, color: '#B3141F' }}>Código de coleta</span><b style={{ display: 'block', fontSize: 22, letterSpacing: '.16em', color: '#B3141F', fontVariantNumeric: 'tabular-nums' }}>{o.ifood.pickupCode}</b></div>
            <div style={{ textAlign: 'center', padding: '6px 12px', borderRadius: 12, border: '1.5px dashed var(--magenta-200)' }}><span style={ad.label}>Código de entrega</span><b style={{ display: 'block', fontSize: 22, letterSpacing: '.16em', color: 'var(--magenta-700)', fontVariantNumeric: 'tabular-nums' }}>{window.FDT_STORE.codeOf(o)}</b></div>
          </div>
        ) : <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>{IF_STEPS.find((s) => s.id === st).hint}…</span>}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Eventos: {(o.ifood.events || []).slice(0, 4).map((e) => e.at + ' ' + e.code).join(' · ')}</span>
          {st === 'REQUESTED' ? <IfButton size="sm" variant="ghost" onClick={cancel}>Cancelar solicitação</IfButton> : null}
        </div>
      </>) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {quote ? (
            <div className="fdt-pop" style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '8px 14px', borderRadius: 14, background: 'var(--surface-page)', border: '1px solid var(--border-soft)', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13.5 }}>Serviço {quote.discount ? <s style={{ color: 'var(--text-muted)' }}>{window.FDT_brl(quote.original)}</s> : null} <b style={{ fontSize: 17, color: 'var(--text-strong)' }}>{window.FDT_brl(quote.final)}</b></span>
              <span style={{ fontSize: 13.5 }}><IfIcon name="clock" size={14} /> {quote.eta[0]}–{quote.eta[1]} min</span>
              <span style={{ fontSize: 13, color: (o.fee || 0) >= quote.final ? 'var(--oliva-700)' : 'var(--magenta-700)', fontWeight: 700 }}>cliente pagou {window.FDT_brl(o.fee || 0)} de entrega</span>
            </div>
          ) : null}
          {!quote ? <IfButton variant="secondary" icon="search" onClick={doQuote}>{loading ? 'Cotando…' : 'Cotar entrega'}</IfButton> : <IfButton icon="truck" onClick={request} style={{ background: '#EA1D2C' }}>Pedir motoboy</IfButton>}
        </div>
      )}
    </div>
  );
}

function AdminIfood({ store }) {
  const [modeLabel, setModeLabel] = React.useState('…');
  React.useEffect(() => { window.FDT_SERVER.admin.health().then((h) => setModeLabel(h ? (h.ifood === 'ifood' ? 'iFood (produção)' : 'simulado pelo servidor') : 'simulado no navegador')); }, []);
  const [cep, setCep] = React.useState('');
  const [addr, setAddr] = React.useState('');
  const [cov, setCov] = React.useState(null);
  const list = store.orders.filter((o) => o.mode === 'Entrega' && (['confirmado', 'producao', 'pronto'].includes(o.status) || o.ifood));
  const live = list.filter((o) => o.ifood && !['CONCLUDED', 'CANCELLED'].includes(o.ifood.status));
  const spent = list.filter((o) => o.ifood && o.ifood.status === 'CONCLUDED').reduce((s, o) => s + o.ifood.quote.final, 0);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <BrandTile brand="ifood" size={46} />
          <div><h1 style={ad.h1}>Motoboy iFood</h1><span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Entrega Fácil: motoboy do iFood para os pedidos do seu site.</span></div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}><IntegStatus id="ifood" label="iFood" /><span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-muted)' }}>Modo: {modeLabel}</span></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 14 }}>
        {[['Para enviar', list.filter((o) => !o.ifood || o.ifood.status === 'CANCELLED').length], ['Em rota', live.length], ['Entregues pelo iFood', list.filter((o) => o.ifood && o.ifood.status === 'CONCLUDED').length], ['Custo com motoboy', window.FDT_brl(spent)]].map(([l, v]) => <div key={l} style={{ ...ad.card }}><span style={ad.label}>{l}</span><b style={{ display: 'block', fontSize: 26, fontWeight: 800, color: 'var(--text-strong)', fontVariantNumeric: 'tabular-nums' }}>{v}</b></div>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
          {list.length ? list.map((o) => <IfoodOrder key={o.code} o={o} />) : <div style={{ ...ad.card, fontSize: 14 }}>Nenhum pedido de entrega pronto para enviar.</div>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <b style={{ color: 'var(--text-strong)' }}>Cobertura</b>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Antes de pedir, o iFood confirma se atende o endereço e devolve preço e janela de tempo.</span>
            <input style={ad.input} value={cep} onChange={(e) => setCep(e.target.value.replace(/\D/g, '').slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2'))} placeholder="CEP" inputMode="numeric" />
            <input style={ad.input} value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="Rua e número" />
            <IfButton variant="secondary" icon="search" onClick={async () => setCov(await window.FDT_IFOOD.quote({ cep, address: addr }))}>Consultar cobertura</IfButton>
            {cov ? (cov.available
              ? <div className="fdt-pop" style={{ fontSize: 14, display: 'flex', flexDirection: 'column', gap: 4 }}><span style={{ color: 'var(--oliva-700)', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: 6 }}><AdIco name="check" size={16} />Atendido pelo iFood</span><span>Serviço {window.FDT_brl(cov.final)} · {cov.eta[0]}–{cov.eta[1]} min</span><span style={{ color: 'var(--text-muted)' }}>A cliente paga esse mesmo valor na sacola.</span></div>
              : <span style={{ fontSize: 14, color: 'var(--magenta-700)', fontWeight: 700 }}>{cov.reason}</span>) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

window.AdminIfood = AdminIfood;
