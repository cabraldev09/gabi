const { Button: PdButton, Icon: PdIcon, Logo: PdLogo } = window.FlorDeTangerinaDesignSystem_d2b2d4;

// Custo real do pedido: insumos (receitas) + motoboy iFood + taxa do pagamento.
function orderCost(o, store) {
  const S = window.FDT_STORE, P = window.FDT_PAY;
  const use = S.consumption([o], store);
  const ing = Object.entries(use).reduce((s, [id, q]) => { const i = store.ingredients.find((x) => x.id === id); return s + (i ? q * (i.cost || 0) : 0); }, 0);
  const linked = o.items.every((it) => { const p = S.productOfItem(it, store); return p && (store.recipes || {})[p.id]; });
  // custo do motoboy: o valor real do iFood se já foi pedido; senão a estimativa (a cliente paga a cotação do iFood como taxa de entrega)
  const reqd = o.ifood && o.ifood.quote && o.ifood.status !== 'CANCELLED';
  const moto = o.mode !== 'Entrega' ? 0 : reqd ? o.ifood.quote.final : ((o.delivery && o.delivery.quote && o.delivery.quote.final) || o.fee || 0);
  const motoEst = o.mode === 'Entrega' && !reqd && moto > 0;
  const pay = o.payment ? P.fee(o.total, o.payment.method === 'PIX' ? 'pix' : 'card', o.payment.installments || 1) : P.fee(o.total, 'pix', 1);
  const cost = ing + moto + pay;
  return { ing, moto, motoEst, pay, cost, profit: o.total - cost, margin: o.total ? (o.total - cost) / o.total : 0, linked };
}
window.FDT_orderCost = orderCost;

const pdNum = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const PD_WEEK = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const pdDate = (s) => { const [d, m] = String(s || '').split('/').map(Number); return d && m ? new Date(2026, m - 1, d) : null; };
const pdKey = (d) => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');

function ProductionSheet({ o, store, onClose }) {
  const S = window.FDT_STORE;
  const use = S.consumption([o], store);
  return (
    <div role="dialog" aria-modal="true" onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 70, background: 'rgba(74,44,24,.32)', display: 'grid', placeItems: 'center', padding: 16, overflow: 'auto' }}>
      <div id="pd-sheet" onClick={(e) => e.stopPropagation()} style={{ width: 'min(620px, 100%)', background: 'var(--surface-card)', borderRadius: 16, padding: 28, display: 'flex', flexDirection: 'column', gap: 16, boxShadow: 'var(--shadow-lg)', fontFamily: 'var(--font-sans)', color: 'var(--text-body)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, borderBottom: '2px solid var(--text-strong)', paddingBottom: 12 }}>
          <div><span style={ad.label}>Ficha de produção</span><b style={{ display: 'block', fontSize: 28, color: 'var(--text-strong)' }}>{o.code}</b><span style={{ fontSize: 14 }}>{o.customer.name} · {o.mode === 'Entrega' ? 'Entrega · ' + window.FDT_WHERE(o) : 'Retirada'} · <b>{o.date}</b></span></div>
          <PdLogo variant="symbol" height={44} />
        </div>
        <div><span style={ad.label}>Itens</span>{o.items.map((i, k) => <div key={k} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 0', borderBottom: '1px dashed var(--border-soft)', fontSize: 15 }}><span style={{ width: 18, height: 18, border: '2px solid var(--text-strong)', borderRadius: 4, flex: 'none', marginTop: 2 }}></span><span><b>{i.qty}× {i.name}</b>{i.size ? ' · ' + i.size : ''}{i.flavor ? ' · ' + i.flavor : ''}{i.ready ? <b style={{ color: 'var(--oliva-700)' }}> · já pronto (separar da vitrine)</b> : null}</span></div>)}</div>
        {Object.keys(use).length ? <div><span style={ad.label}>Separar do estoque</span><div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 180px), 1fr))', gap: '4px 16px', marginTop: 6 }}>{Object.entries(use).map(([id, q]) => { const i = store.ingredients.find((x) => x.id === id); if (!i) return null; const g = i.unit === 'kg' ? [q * 1000, 'g'] : i.unit === 'L' ? [q * 1000, 'ml'] : [q, i.unit]; return <span key={id} style={{ fontSize: 14 }}>{i.name}: <b>{pdNum(g[0])} {g[1]}</b></span>; })}</div></div> : null}
        {o.gift ? <div style={{ padding: 12, borderRadius: 10, border: '1.5px dashed var(--magenta-200)' }}><span style={ad.label}>Tag de presente</span><div style={{ fontSize: 14 }}>Para <b>{o.gift.to}</b> · De <b>{o.gift.from}</b></div>{o.gift.msg ? <div style={{ fontFamily: 'var(--font-script)', fontSize: 22, color: 'var(--magenta-700)' }}>{o.gift.msg}</div> : null}</div> : null}
        {o.notes ? <div><span style={ad.label}>Observações</span><div style={{ fontSize: 15, fontWeight: 700 }}>{o.notes}</div></div> : null}
        <div style={{ display: 'flex', gap: 10 }} className="no-print"><PdButton icon="check" onClick={() => window.print()}>Imprimir</PdButton><PdButton variant="ghost" onClick={onClose}>Fechar</PdButton></div>
      </div>
    </div>
  );
}

// janela de impressão com o estilo da marca (etiquetas e agenda)
function pdPrintWindow(title, css, body) {
  const w = window.open('', '_blank', 'width=900,height=1000'); if (!w) { window.FDT_SERVER.toast('Libere as janelas pop-up do navegador para imprimir.', true); return; }
  w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${title}</title><style>*{box-sizing:border-box}body{font:13px/1.35 system-ui,-apple-system,sans-serif;color:#2b1b12;margin:12mm}h1{font-size:18px;margin:0 0 8px}.tb{display:flex;gap:8px;margin-bottom:10px}.tb button{font:700 14px system-ui;padding:8px 14px;border-radius:999px;border:0;background:#c2185b;color:#fff;cursor:pointer}@media print{.tb{display:none}body{margin:6mm}}${css}</style></head><body><div class="tb"><button onclick="print()">Imprimir</button></div>${body}</body></html>`);
  w.document.close();
}
const pdEsc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// etiquetas da embalagem: código, cliente, itens, entrega/retirada, código de entrega e QR do acompanhamento
async function printLabels(orders, dayLabel) {
  if (!orders.length) return window.FDT_SERVER.toast('Nenhum pedido neste dia.', true);
  let links = {};
  if (window.FDT_SERVER.server) { try { const r = await fetch('/api/admin/order-links?codes=' + orders.map((o) => o.code).join(','), { credentials: 'same-origin' }); links = (await r.json()).links || {}; } catch (e) { /* sem QR */ } }
  let qr = null; try { qr = await loadQr(); } catch (e) { /* sem QR */ }
  const qrOf = (url) => { if (!qr || !url) return ''; const g = qr(0, 'M'); g.addData(url); g.make(); return `<img class="qr" src="${g.createDataURL(3, 2)}" alt="">`; };
  const body = '<div class="grid">' + orders.map((o) => `<div class="lbl"><div class="top"><div><div class="brand">Flor de Tangerina</div><div class="code">${pdEsc(o.code)}</div><div class="who">${pdEsc(o.customer.name)}</div></div>${qrOf(links[o.code])}</div>
    <div class="items">${o.items.map((i) => `${i.qty}× ${pdEsc(i.name)}${i.size ? ' · ' + pdEsc(i.size) : ''}${i.flavor ? ' · ' + pdEsc(i.flavor) : ''}`).join('<br>')}</div>
    <div class="foot"><span>${o.mode === 'Entrega' ? '<b>Entrega</b> · ' + pdEsc(window.FDT_WHERE ? window.FDT_WHERE(o) : o.address) : '<b>Retirada</b> no ateliê'} · ${pdEsc(o.date)}</span>${o.mode === 'Entrega' && o.deliveryCode ? `<span class="dc">Código ${pdEsc(o.deliveryCode)}</span>` : ''}</div>
    ${o.gift ? `<div class="gift">Presente para <b>${pdEsc(o.gift.to)}</b>${o.gift.from ? ' · de ' + pdEsc(o.gift.from) : ''}</div>` : ''}</div>`).join('') + '</div>';
  const css = '.grid{display:grid;grid-template-columns:repeat(2,90mm);gap:5mm}.lbl{width:90mm;min-height:60mm;border:1px dashed #b9a99a;border-radius:4mm;padding:4mm;display:flex;flex-direction:column;gap:2.5mm;break-inside:avoid}.top{display:flex;justify-content:space-between;gap:3mm}.brand{font:italic 600 13px Georgia,serif;color:#c2185b}.code{font-size:22px;font-weight:800;letter-spacing:.02em}.who{font-size:14px;font-weight:700}.qr{width:24mm;height:24mm;image-rendering:pixelated}.items{font-size:12.5px;flex:1}.foot{display:flex;justify-content:space-between;gap:3mm;font-size:11.5px;border-top:1px solid #e8dccf;padding-top:2mm}.dc{font-weight:800;white-space:nowrap}.gift{font-size:11.5px;color:#c2185b}';
  pdPrintWindow('Etiquetas ' + dayLabel, css, `<h1>Etiquetas · ${pdEsc(dayLabel)} · ${orders.length} pedido(s)</h1><p style="margin:0 0 8px;color:#7a5a48">O QR abre o acompanhamento do pedido (a cliente pode ler com a câmera).</p>` + body);
}

// agenda da semana para imprimir e deixar na cozinha
function printWeek(days, byDay, store) {
  const cols = days.slice(0, 7).map((d) => { const k = pdKey(d); const os = byDay(k); const tot = {}; os.forEach((o) => o.items.forEach((i) => { if (i.ready) return; const n = i.name + (i.size ? ' · ' + i.size : ''); tot[n] = (tot[n] || 0) + (i.qty || 1); }));
    const closed = !window.FDT_AGENDA.state(d).open;
    return `<div class="day${closed ? ' off' : ''}"><div class="dh">${PD_WEEK[d.getDay()]} <b>${k}</b></div>${closed && !os.length ? '<div class="mut">fechado</div>' : ''}${Object.entries(tot).map(([n, q]) => `<div class="mk"><b>${q}×</b> ${pdEsc(n)}</div>`).join('')}${os.length ? '<div class="sep"></div>' + os.map((o) => `<div class="od"><b>${pdEsc(o.code)}</b> ${pdEsc(o.customer.name.split(' ')[0])} · ${o.mode === 'Entrega' ? 'entrega' : 'retirada'}</div>`).join('') : (closed ? '' : '<div class="mut">sem pedidos</div>')}</div>`; }).join('');
  const css = '@page{size:A4 landscape}.wk{display:grid;grid-template-columns:repeat(7,1fr);gap:3mm}.day{border:1px solid #d9cdbf;border-radius:3mm;padding:3mm;min-height:120mm;break-inside:avoid}.day.off{background:#f6f3ef}.dh{font-size:12px;color:#7a5a48;margin-bottom:2mm}.dh b{font-size:15px;color:#2b1b12}.mk{font-size:12.5px;padding:1mm 0;border-bottom:1px dotted #e2d6c9}.sep{height:2mm}.od{font-size:11px;color:#5a4636;padding:.6mm 0}.mut{color:#a8988a;font-size:11.5px}';
  pdPrintWindow('Agenda da semana', css, `<h1>Produção · semana de ${pdKey(days[0])} a ${pdKey(days[6])}</h1><div class="wk">${cols}</div>`);
}

function AdminProduction({ store }) {
  const S = window.FDT_STORE;
  const today = window.FDT_TODAY;
  // abre no primeiro dia (a partir de hoje) que tem pedido em aberto; sem pedido, abre hoje
  const firstBusy = React.useMemo(() => { for (let i = 0; i < 30; i++) { const d = new Date(today); d.setDate(d.getDate() + i); const k = pdKey(d); if (store.orders.some((o) => o.mode !== 'Digital' && o.status !== 'entregue' && (o.date || '').includes(k))) return d; } return today; }, []);
  const [start, setStart] = React.useState(() => { const d = new Date(firstBusy); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; });
  const [sel, setSel] = React.useState(pdKey(firstBusy));
  const [sheet, setSheet] = React.useState(null);
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return d; });
  const open = store.orders.filter((o) => o.status !== 'entregue' && o.mode !== 'Digital');
  const byDay = (k) => open.filter((o) => o.date === k || (o.date || '').includes(k));
  const dayOrders = byDay(sel);
  const totals = {};
  dayOrders.forEach((o) => o.items.forEach((i) => { if (i.ready) return; const k = i.name + (i.size ? ' · ' + i.size : ''); totals[k] = (totals[k] || 0) + (i.qty || 1); }));
  const use = S.consumption(dayOrders, store);
  const short = Object.entries(use).map(([id, q]) => ({ i: store.ingredients.find((x) => x.id === id), q })).filter((x) => x.i && x.q > x.i.qty);
  const dayRev = dayOrders.reduce((s, o) => s + o.total, 0);
  const dayProfit = dayOrders.reduce((s, o) => s + orderCost(o, store).profit, 0);
  const shift = (n) => setStart((d) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <div><h1 style={ad.h1}>Produção</h1><span style={{ fontSize: 14, color: 'var(--text-muted)' }}>O que fazer em cada dia, com insumos e custo.</span></div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><PdButton size="sm" variant="secondary" onClick={() => shift(-7)}>← Semana</PdButton><PdButton size="sm" variant="secondary" onClick={() => shift(7)}>Semana →</PdButton><PdButton size="sm" variant="ghost" icon="calendar" onClick={() => printWeek(days, byDay, store)}>Imprimir semana</PdButton><PdButton size="sm" icon="gift" onClick={() => printLabels(dayOrders, sel)}>Etiquetas do dia</PdButton></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(76px, 1fr))', gap: 6, overflowX: 'auto', scrollSnapType: 'x mandatory', paddingBottom: 4 }}>
        {days.map((d) => { const k = pdKey(d); const n = byDay(k).length; const on = k === sel; const closed = !window.FDT_AGENDA.state(d).open; const isToday = k === pdKey(today); return (
          <button key={k} onClick={() => setSel(k)} style={{ scrollSnapAlign: 'start', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, minHeight: 74, padding: 10, borderRadius: 14, cursor: 'pointer', fontFamily: 'var(--font-sans)', textAlign: 'left', border: on ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-soft)', background: on ? 'var(--magenta-50)' : closed ? 'transparent' : 'var(--surface-card)', opacity: closed ? .55 : 1 }}>
            <span style={{ fontSize: 12, fontWeight: 800, whiteSpace: 'nowrap', color: isToday ? 'var(--magenta-700)' : 'var(--text-muted)' }}>{isToday ? 'Hoje' : PD_WEEK[d.getDay()]}</span>
            <b style={{ fontSize: 18, color: 'var(--text-strong)' }}>{d.getDate()}</b>
            {n ? <span style={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>{Array.from({ length: Math.min(n, 6) }).map((_, j) => <span key={j} style={{ width: 7, height: 7, borderRadius: 999, background: 'var(--magenta-500)' }}></span>)}</span> : closed ? <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>fechado</span> : null}
          </button>
        ); })}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><b style={{ fontSize: 18, color: 'var(--text-strong)', whiteSpace: 'nowrap' }}>{sel} · {dayOrders.length} pedido(s)</b>{dayOrders.length ? <span style={{ fontSize: 14, whiteSpace: 'nowrap' }}>{window.FDT_brl(dayRev)} · lucro <b style={{ color: 'var(--oliva-700)' }}>{window.FDT_brl(dayProfit)}</b></span> : null}</div>
          {dayOrders.length ? dayOrders.map((o) => { const c = orderCost(o, store); return (
            <div key={o.code} style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><div><b style={{ color: 'var(--text-strong)' }}>{o.code} · {o.customer.name}</b><div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{o.mode === 'Entrega' ? 'Entrega · ' + window.FDT_WHERE(o) : 'Retirada'} · {S.statusesFor(o).find((s) => s.id === o.status).label}</div></div><PdButton size="sm" variant="secondary" icon="package" onClick={() => setSheet(o)}>Ficha</PdButton></div>
              <div style={{ fontSize: 14 }}>{o.items.map((i) => i.qty + '× ' + i.name + (i.size ? ' ' + i.size : '') + (i.ready ? ' (pronto)' : '')).join(' · ')}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(88px, 1fr))', gap: 8, padding: 10, borderRadius: 12, background: 'var(--surface-page)', fontSize: 12.5 }}>
                {[['Venda', o.total], ['Insumos', -c.ing], [c.motoEst ? 'Motoboy (est.)' : 'Motoboy', -c.moto], ['Taxa', -c.pay], ['Lucro', c.profit]].map(([l, v], j) => <div key={l}><span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>{l}</span><b style={{ display: 'block', fontSize: 13.5, color: j === 4 ? (v >= 0 ? 'var(--oliva-700)' : 'var(--magenta-700)') : 'var(--text-strong)', fontVariantNumeric: 'tabular-nums' }}>{window.FDT_brl(Math.abs(v))}</b></div>)}
              </div>
              {!c.linked ? <span style={{ fontSize: 12.5, color: 'var(--tangerina-800)', fontWeight: 700 }}>Algum item sem receita: o custo de insumos está incompleto.</span> : null}
            </div>
          ); }) : <div style={{ ...ad.card, fontSize: 14, color: 'var(--text-muted)' }}>Nada agendado para este dia.</div>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, position: 'sticky', top: 20 }}>
          <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <b style={{ color: 'var(--text-strong)' }}>Fazer no dia</b>
            {Object.keys(totals).length ? Object.entries(totals).map(([k, n]) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 14, padding: '6px 0', borderTop: '1px solid var(--border-soft)' }}><span>{k}</span><b>{n}×</b></div>) : <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>—</span>}
          </div>
          <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <b style={{ color: 'var(--text-strong)' }}>Insumos do dia</b>
            {short.length ? <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--magenta-800)', background: 'var(--magenta-50)', padding: '8px 10px', borderRadius: 10 }}>Falta: {short.map((x) => x.i.name).join(', ')}</div> : Object.keys(use).length ? <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--oliva-700)' }}>Estoque cobre o dia todo.</span> : null}
            {Object.entries(use).map(([id, q]) => { const i = store.ingredients.find((x) => x.id === id); if (!i) return null; const g = i.unit === 'kg' ? [q * 1000, 'g'] : i.unit === 'L' ? [q * 1000, 'ml'] : [q, i.unit]; return <div key={id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, padding: '4px 0' }}><span>{i.name}</span><b style={{ color: q > i.qty ? 'var(--magenta-700)' : 'var(--text-strong)' }}>{pdNum(g[0])} {g[1]}</b></div>; })}
          </div>
        </div>
      </div>
      {sheet ? <ProductionSheet o={sheet} store={store} onClose={() => setSheet(null)} /> : null}
    </div>
  );
}

const ADMIN_PASS_KEY = 'fdt-admin-session';
function AdminLogin({ onOk }) {
  const S = window.FDT_SERVER;
  const [u, setU] = React.useState('');
  const [p, setP] = React.useState('');
  const [err, setErr] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [step, setStep] = React.useState(S.server && S.user && S.mustChange ? 'change' : 'login');
  const [n1, setN1] = React.useState('');
  const [n2, setN2] = React.useState('');
  const [code, setCode] = React.useState(''); const [needCode, setNeedCode] = React.useState(false);
  const go = async (e) => {
    e.preventDefault(); setErr('');
    if (!S.server) { if (u.trim().toLowerCase() === 'flor' && p === 'tangerina') { sessionStorage.setItem(ADMIN_PASS_KEY, '1'); onOk(); } else setErr('Usuário ou senha incorretos.'); return; }
    setBusy(true);
    try { const r = await S.admin.login(u.trim(), p, needCode ? code : undefined); if (r.mustChange) setStep('change'); else onOk(); }
    catch (x) { if (x.code === 'TOTP') { if (needCode) setErr(x.message); setNeedCode(true); setCode(''); } else setErr(x.message); } finally { setBusy(false); }
  };
  const change = async (e) => {
    e.preventDefault(); setErr('');
    if (n1 !== n2) { setErr('As duas senhas novas precisam ser iguais.'); return; }
    setBusy(true);
    try { await S.admin.changePassword(p, n1); onOk(); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16, background: 'var(--surface-page)', backgroundImage: 'var(--texture-paper)', fontFamily: 'var(--font-sans)' }}>
      <form onSubmit={step === 'login' ? go : change} className="fdt-pop" style={{ width: 'min(380px, 100%)', boxSizing: 'border-box', background: 'var(--creme-50)', borderRadius: 24, padding: 28, boxShadow: 'var(--shadow-lg)', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, marginBottom: 6 }}><PdLogo variant="wordmark" height={40} /><span style={ad.label}>Área da confeitaria</span></div>
        {step === 'login' ? (<>
          <AdField label="Usuário"><input style={ad.input} value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" autoFocus /></AdField>
          <AdField label="Senha"><input style={ad.input} type="password" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" /></AdField>
          {needCode ? <AdField label="Código do aplicativo autenticador"><input style={{ ...ad.input, letterSpacing: '.3em', fontSize: 20, textAlign: 'center' }} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="000000" autoFocus aria-describedby="totp-hint" /><span id="totp-hint" style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Abra o Google Authenticator (ou Authy) e digite os 6 números de Flor de Tangerina.</span></AdField> : null}
        </>) : (<>
          <span style={{ fontSize: 14 }}><b>Crie a sua senha.</b> A senha padrão só vale para o primeiro acesso.</span>
          <AdField label="Nova senha (mín. 10 caracteres)"><input style={ad.input} type="password" value={n1} onChange={(e) => setN1(e.target.value)} autoComplete="new-password" autoFocus /></AdField>
          <AdField label="Repita a nova senha"><input style={ad.input} type="password" value={n2} onChange={(e) => setN2(e.target.value)} autoComplete="new-password" /></AdField>
        </>)}
        {err ? <span role="alert" style={{ fontSize: 13, fontWeight: 700, color: 'var(--magenta-700)' }}>{err}</span> : null}
        <PdButton type="submit" fullWidth disabled={busy}>{busy ? 'Aguarde…' : step === 'login' ? 'Entrar' : 'Salvar senha e entrar'}</PdButton>
        {!S.server ? <span style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>Modo sem servidor (protótipo): usuário <b>flor</b>, senha <b>tangerina</b></span> : null}
      </form>
    </div>
  );
}
window.adminLogout = () => { if (window.FDT_SERVER.server) window.FDT_SERVER.admin.logout(); else { sessionStorage.removeItem(ADMIN_PASS_KEY); location.reload(); } };

Object.assign(window, { AdminProduction, AdminLogin, orderCost, ADMIN_PASS_KEY });
