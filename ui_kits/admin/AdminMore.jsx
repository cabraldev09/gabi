const { Button: PyButton, Icon: PyIcon, PaymentBrands: PyBrands } = window.FlorDeTangerinaDesignSystem_d2b2d4;

function PayMethod({ t }) {
  const key = t.m === 'PIX' ? 'pix' : String((t.o.payment && t.o.payment.brand) || '').toLowerCase();
  const logo = ['pix', 'visa', 'mastercard', 'elo'].includes(key) && PyBrands ? <PyBrands marks={[key]} height={18} label={key} /> : null;
  return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>{logo}{t.m === 'PIX' ? (logo ? '' : 'Pix') : (logo ? '' : 'Cartão ') + t.n + '×'}</span>;
}

function AdminPayments({ store }) {
  const P = window.FDT_PAY;
  const [env, setEnv] = React.useState(P.env === 'producao' ? 'Produção' : 'Homologação');
  const [test, setTest] = React.useState(null);
  const [amt, setAmt] = React.useState(150);
  const [maxInst, setMaxInst] = React.useState((store.payments && store.payments.maxInstallments) || P.maxInstallments);
  const [minInst, setMinInst] = React.useState(String((store.payments && store.payments.minInstallment) || P.minInstallmentValue));
  const savedRules = store.payments || {};
  const rulesDirty = Number(maxInst) !== Number(savedRules.maxInstallments || P.maxInstallments) || Number(minInst) !== Number(savedRules.minInstallment || P.minInstallmentValue);
  const saveRules = () => window.confirmSave({ title: 'Salvar as regras de parcelamento?', changes: [maxInst === 1 ? 'Só à vista' : 'Até ' + maxInst + '× sem juros', 'Parcela mínima R$ ' + minInst], saved: 'Regras salvas' }, () => window.FDT_STORE.save((x) => ({ ...x, payments: { ...(x.payments || {}), maxInstallments: Number(maxInst), minInstallment: Number(minInst) || 50 } })));
  const [pixMin, setPixMin] = React.useState(30);
  const [cert, setCert] = React.useState('');
  const paid = store.orders.filter((o) => o.payment || o.status !== 'recebido');
  const tx = paid.map((o) => { const m = o.payment ? o.payment.method : 'PIX'; const n = o.payment ? o.payment.installments : 1; const fee = P.fee(o.total, m === 'PIX' ? 'pix' : 'card', n); return { o, m, n, fee, net: o.total - fee, ok: o.status !== 'recebido' }; });
  const gross = tx.filter((t) => t.ok).reduce((s, t) => s + t.o.total, 0);
  const fees = tx.filter((t) => t.ok).reduce((s, t) => s + t.fee, 0);
  const cardPending = tx.filter((t) => t.ok && t.m !== 'PIX').reduce((s, t) => s + t.net, 0);
  const rows = [['Pix', 'pix', 1], ['Cartão à vista', 'card', 1], ['Cartão 2–6×', 'card', 3], ['Cartão 7–12×', 'card', 10]];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <AdPageHeader title="Pagamentos" subtitle={'Pix e cartão de crédito processados pelo ' + P.provider} logo={<BrandTile brand="efi" size={48} />} actions={<IntegStatus id="efi" label="Efí Bank" />} />
      </div>
      <div className="ad-kpis">
        <AdKpi area="sales" icon="wallet" label="Recebido" value={window.FDT_brl(gross)} hint={tx.filter((t) => t.ok).length + ' pagamentos'} />
        <AdKpi area="sys" icon="card" label="Taxas" value={window.FDT_brl(fees)} hint={gross ? ((fees / gross) * 100).toFixed(2).replace('.', ',') + '% do total' : ''} />
        <AdKpi area="menu" icon="check" label="Líquido" value={window.FDT_brl(gross - fees)} hint="já descontadas as taxas" />
        <AdKpi area="op" icon="clock" label="Cartão a receber" value={window.FDT_brl(cardPending)} hint="cai em até 31 dias" />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <b style={{ color: 'var(--text-strong)' }}>Regras do checkout</b>
            <AdField label="Parcelar em até"><select style={ad.input} value={maxInst} onChange={(e) => setMaxInst(Number(e.target.value))}>{[1, 2, 3, 4, 6, 10, 12].map((n) => <option key={n} value={n}>{n === 1 ? 'Só à vista' : n + '× sem juros'}</option>)}</select></AdField>
            <AdField label="Parcela mínima (R$)"><input style={ad.input} value={minInst} onChange={(e) => setMinInst(e.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" /></AdField>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>O Pix vale 30 minutos (o mesmo tempo que o dia fica reservado).</span>
            {rulesDirty ? <div><AdButton size="sm" onClick={saveRules}>Salvar regras</AdButton></div> : null}
          </div>
          <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <b style={{ color: 'var(--text-strong)' }}>Quanto custa cada venda</b>
            <AdField label="Valor do pedido (R$)"><input style={ad.input} value={amt} onChange={(e) => setAmt(Number(e.target.value.replace(',', '.')) || 0)} inputMode="decimal" /></AdField>
            {rows.map(([l, m, n]) => { const f = P.fee(amt, m, n); const pct = amt ? f / amt : 0; return (
              <div key={l} style={{ display: 'grid', gridTemplateColumns: '110px 1fr auto', gap: 10, alignItems: 'center', fontSize: 14 }}>
                <span>{l}</span>
                <div style={{ height: 8, borderRadius: 999, background: 'var(--creme-200)', overflow: 'hidden' }}><div style={{ width: Math.min(100, pct * 1500) + '%', height: '100%', background: m === 'pix' ? 'var(--oliva-500)' : 'var(--magenta-500)' }}></div></div>
                <span style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}><b>{window.FDT_brl(f)}</b> <span style={{ color: 'var(--text-muted)' }}>· fica {window.FDT_brl(amt - f)}</span></span>
              </div>
            ); })}
          </div>
        </div>
      </div>
      <div style={{ ...ad.card, padding: 0, overflow: 'auto' }}>
        <div style={{ padding: '14px 16px 4px' }}><b style={{ color: 'var(--text-strong)' }}>Últimos pagamentos</b></div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-sans)' }}>
          <thead><tr><th style={ad.th}>Pedido</th><th style={ad.th}>Cliente</th><th style={ad.th}>Forma</th><th style={ad.th}>Valor</th><th style={ad.th}>Taxa</th><th style={ad.th}>Líquido</th><th style={ad.th}>Status</th></tr></thead>
          <tbody>{tx.map((t) => <tr key={t.o.code}><td style={ad.td}><b>{t.o.code}</b></td><td style={ad.td}>{t.o.customer.name}</td><td style={ad.td}><PayMethod t={t} /></td><td style={ad.td}>{window.FDT_brl(t.o.total)}</td><td style={ad.td}>{window.FDT_brl(t.fee)}</td><td style={ad.td}><b>{window.FDT_brl(t.net)}</b></td><td style={ad.td}><span style={{ fontSize: 12, fontWeight: 800, padding: '3px 10px', borderRadius: 999, background: t.ok ? 'var(--oliva-100)' : 'var(--tangerina-100)', color: t.ok ? 'var(--oliva-700)' : 'var(--tangerina-800)' }}>{t.ok ? 'Pago' : 'Aguardando'}</span></td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

function AdminOverview({ store, go }) {
  const S = window.FDT_STORE;
  const orders = store.orders;
  const paidO = orders.filter((o) => o.status !== 'recebido');
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const dayAt = (back) => { const d = new Date(window.FDT_TODAY); d.setDate(d.getDate() - back); return d; };
  const WD = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  const sumDay = (d) => paidO.filter((o) => (o.createdAt || '').slice(0, 10) === iso(d));
  const week = Array.from({ length: 7 }, (_, i) => dayAt(6 - i)), prevWeek = Array.from({ length: 7 }, (_, i) => dayAt(13 - i));
  const vals = week.map((d) => sumDay(d).reduce((s2, o) => s2 + o.total, 0)), prevVals = prevWeek.map((d) => sumDay(d).reduce((s2, o) => s2 + o.total, 0));
  const cnt = week.map((d) => sumDay(d).length), prevCnt = prevWeek.map((d) => sumDay(d).length);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const pct = (a, b) => (b ? ((a - b) / b) * 100 : null);
  const wTotal = sum(vals), pTotal = sum(prevVals), wCnt = sum(cnt), pCnt = sum(prevCnt);
  const avgT = wCnt ? wTotal / wCnt : 0, avgP = pCnt ? pTotal / pCnt : 0;
  const open = orders.filter((o) => !['entregue', 'recebido'].includes(o.status));
  const todayISO = iso(window.FDT_TODAY);
  const forToday = open.filter((o) => o.dateISO === todayISO || o.date === 'Hoje');
  const waiting = orders.filter((o) => o.status === 'recebido').length;
  const moving = orders.filter((o) => o.mode === 'Entrega' && ['pronto', 'a_caminho', 'chegando'].includes(o.status)).length;
  const byStatus = S.STATUS.map((st) => ({ ...st, n: orders.filter((o) => o.status === st.id).length }));
  const top = Object.entries(orders.flatMap((o) => o.items).reduce((m, i) => ({ ...m, [i.name]: (m[i.name] || 0) + i.qty }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const soldOut = store.products.filter((p) => p.soldOut);
  const noDesc = store.products.filter((p) => !p.description);
  const lowStock = store.ingredients ? store.ingredients.filter((i) => i.qty <= i.min).length : 0;
  const daysNatal = Math.max(0, Math.floor((window.FDT_NATAL_DEADLINE - window.FDT_TODAY) / 864e5));
  // gravidade: 'alta' (dinheiro parado / falta de insumo), 'media' (prazo), 'baixa' (cadastro)
  const alerts = [
    waiting && ['alta', 'clock', `${waiting} pedido(s) aguardando pagamento`, 'orders', 'Ver pedidos'],
    lowStock && ['alta', 'package', `${lowStock} insumo(s) abaixo do mínimo`, 'stock', 'Ver estoque'],
    daysNatal <= 25 && ['media', 'calendar', `Encomendas de Natal fecham em ${daysNatal} dia(s)`, 'promos', 'Promoções'],
    soldOut.length && ['media', 'alert', `${soldOut.length} produto(s) esgotado(s)`, 'products', 'Revisar'],
    noDesc.length && ['baixa', 'nota', `${noDesc.length} produto(s) sem descrição`, 'products', 'Completar'],
  ].filter(Boolean);
  const tone = { alta: ['var(--bad)', 'var(--bad-bg)', 'Urgente'], media: ['var(--area-sales-fg)', 'var(--area-sales-bg)', 'Atenção'], baixa: ['var(--text-muted)', 'var(--adm-hover)', 'Quando der'] };
  const hello = (() => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; })();
  const brl = window.FDT_brl, short = (v) => (v >= 1000 ? 'R$ ' + (v / 1000).toFixed(1).replace('.', ',') + ' mil' : 'R$ ' + Math.round(v));
  const card = { ...ad.card, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 };
  const h2 = (t, action) => <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}><h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--text-strong)' }}>{t}</h2>{action || null}</div>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="ad-hero" aria-label="Resumo do dia">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0, maxWidth: 640 }}>
            <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--magenta-700)' }}>{WD[window.FDT_TODAY.getDay()]}, {String(window.FDT_TODAY.getDate()).padStart(2, '0')}/{String(window.FDT_TODAY.getMonth() + 1).padStart(2, '0')}</span>
            <h1 style={{ ...ad.h1, fontSize: 'clamp(28px, 3.4vw, 38px)' }}>{hello}!</h1>
            <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.5, color: 'var(--text-body)' }}>
              {forToday.length ? <><b style={{ color: 'var(--text-strong)' }}>{forToday.length} pedido(s) para hoje</b>, </> : 'Nenhum pedido marcado para hoje, '}
              {open.length} em produção ou a caminho{waiting ? <>, <b style={{ color: 'var(--bad)' }}>{waiting} aguardando pagamento</b></> : ''}.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <PyButton size="sm" icon="plus" onClick={() => go('products')}>Produto</PyButton>
            <PyButton size="sm" variant="secondary" icon="star" onClick={() => go('promos')}>Promoção</PyButton>
            <PyButton size="sm" variant="secondary" icon="truck" onClick={() => go('ifood')}>Entregas</PyButton>
          </div>
        </div>
      </section>
      <div className="ad-kpis">
        <AdKpi area="sales" icon="wallet" label="Vendas (7 dias)" value={brl(wTotal)} delta={pct(wTotal, pTotal)} vs="semana anterior" spark={vals} />
        <AdKpi area="op" icon="receipt" label="Pedidos (7 dias)" value={wCnt} delta={pct(wCnt, pCnt)} vs="semana anterior" spark={cnt} />
        <AdKpi area="menu" icon="bag" label="Ticket médio" value={brl(avgT)} delta={pct(avgT, avgP)} vs="semana anterior" />
        <AdKpi area="care" icon="truck" label="Em aberto" value={open.length} hint={moving + ' entrega(s) a caminho · ' + forToday.length + ' para hoje'} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: 16, alignItems: 'start' }}>
        <section style={{ ...card, gridColumn: 'span 1' }}>
          {h2('Vendas dos últimos 7 dias', <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)' }}>{brl(wTotal)}</span>)}
          {vals.some(Boolean) || prevVals.some(Boolean)
            ? <AdBarChart data={week.map((d, i) => ({ label: i === 6 ? 'Hoje' : WD[d.getDay()], title: WD[d.getDay()] + ' ' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'), value: vals[i] }))} prev={prevVals} highlight={6} fmt={(v, axis) => (axis ? short(v) : brl(v))} label="Vendas dos últimos 7 dias comparadas com a semana anterior" height={190} />
            : <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Ainda sem vendas nesta semana. Os pedidos pagos aparecem aqui.</span>}
        </section>
        <section style={card}>
          {h2('Precisa da sua atenção', alerts.length ? <span className="ad-delta" style={{ background: 'var(--bad-bg)', color: 'var(--bad)' }}>{alerts.length}</span> : null)}
          {alerts.length ? alerts.map(([lv, ic, t, tab, cta]) => (
            <div key={t} style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px 12px', padding: '10px 12px', borderRadius: 14, background: 'var(--adm-soft)', border: '1px solid var(--border-soft)', borderLeft: '4px solid ' + tone[lv][0] }}>
              <span style={{ width: 32, height: 32, borderRadius: 10, display: 'grid', placeItems: 'center', background: tone[lv][1], color: tone[lv][0], flex: 'none' }}><AdIco name={ic} size={17} /></span>
              <span style={{ flex: '1 1 160px', display: 'flex', flexDirection: 'column', gap: 1, minWidth: 0 }}><b style={{ fontSize: 14, color: 'var(--text-strong)' }}>{t}</b><span style={{ fontSize: 12, fontWeight: 700, color: tone[lv][0] }}>{tone[lv][2]}</span></span>
              <PyButton size="sm" variant="ghost" iconRight="arrow-right" onClick={() => go(tab)}>{cta}</PyButton>
            </div>
          )) : <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700, color: 'var(--good)' }}><AdIco name="check" size={18} />Tudo em dia.</span>}
        </section>
      </div>
      <section style={card}>
        {h2('Pedidos por etapa', <PyButton size="sm" variant="ghost" iconRight="arrow-right" onClick={() => go('orders')}>Abrir pedidos</PyButton>)}
        <ol className="ad-steps">
          {byStatus.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => go('orders')} className={s.n ? 'is-on' : ''} aria-label={s.label + ': ' + s.n + ' pedido(s)'}>
                <span className="ad-step-ic"><PyIcon name={s.icon} size={16} /></span>
                <b>{s.n}</b><span>{s.label}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: 16, alignItems: 'start' }}>
        <section style={{ ...card, gap: 4 }}>
          {h2('Próximas entregas e retiradas')}
          <div style={{ height: 8 }} />
          {open.length ? open.slice(0, 5).map((o) => (
            <button type="button" key={o.code} onClick={() => go('orders')} className="ad-row">
              <span className="ad-date">{(() => { const m = /(\w+),?\s*(\d{2})\/(\d{2})/.exec(o.date || ''); return m ? <><small>{m[1]}</small><b>{m[2]}</b></> : <b>{(o.date || '—').slice(0, 5)}</b>; })()}</span>
              <span style={{ flex: '1 1 160px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, textAlign: 'left' }}><b style={{ color: 'var(--text-strong)', fontSize: 14 }}>{o.customer.name}</b><span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{o.date} · {o.mode === 'Entrega' ? window.FDT_WHERE(o) : 'Retirada'}</span></span>
              <span className="ad-pill">{S.statusesFor(o).find((s) => s.id === o.status).label}</span>
            </button>
          )) : <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Nada em aberto agora.</span>}
        </section>
        <section style={card}>
          {h2('Mais vendidos')}
          {top.length ? <AdMeter rows={top} rank value={(r) => r[1]} label={(r) => r[0]} fmt={(r) => r[1] + ' un'} color="var(--chart-2)" /> : <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Sem vendas ainda.</span>}
        </section>
      </div>
    </div>
  );
}

Object.assign(window, { AdminPayments, AdminOverview });
