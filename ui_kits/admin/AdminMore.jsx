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
  const [maxInst, setMaxInst] = React.useState(P.maxInstallments);
  const [pixMin, setPixMin] = React.useState(30);
  const [cert, setCert] = React.useState('');
  const paid = store.orders.filter((o) => o.payment || o.status !== 'recebido');
  const tx = paid.map((o) => { const m = o.payment ? o.payment.method : 'PIX'; const n = o.payment ? o.payment.installments : 1; const fee = P.fee(o.total, m === 'PIX' ? 'pix' : 'card', n); return { o, m, n, fee, net: o.total - fee, ok: o.status !== 'recebido' }; });
  const gross = tx.filter((t) => t.ok).reduce((s, t) => s + t.o.total, 0);
  const fees = tx.filter((t) => t.ok).reduce((s, t) => s + t.fee, 0);
  const cardPending = tx.filter((t) => t.ok && t.m !== 'PIX').reduce((s, t) => s + t.net, 0);
  const rows = [['Pix', 'pix', 1], ['Cartão à vista', 'card', 1], ['Cartão 2–6×', 'card', 3], ['Cartão 7–12×', 'card', 10]];
  const kpi = (l, v, sub, tone) => <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 4 }}><span style={ad.label}>{l}</span><b style={{ fontSize: 'clamp(19px, 2.2vw, 26px)', fontWeight: 800, whiteSpace: 'nowrap', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', color: tone || 'var(--text-strong)', fontVariantNumeric: 'tabular-nums' }}>{v}</b>{sub ? <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{sub}</span> : null}</div>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <AdPageHeader title="Pagamentos" subtitle={'Pix e cartão de crédito processados pelo ' + P.provider} logo={<BrandTile brand="efi" size={48} />} actions={<IntegStatus id="efi" label="Efí Bank" />} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 14 }}>
        {kpi('Recebido', window.FDT_brl(gross), tx.filter((t) => t.ok).length + ' pagamentos')}
        {kpi('Taxas', window.FDT_brl(fees), gross ? ((fees / gross) * 100).toFixed(2).replace('.', ',') + '% do total' : '')}
        {kpi('Líquido', window.FDT_brl(gross - fees), 'já descontadas as taxas', 'var(--oliva-700)')}
        {kpi('Cartão a receber', window.FDT_brl(cardPending), 'cai em até 31 dias')}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 16, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <b style={{ color: 'var(--text-strong)' }}>Regras do checkout</b>
            <AdField label="Parcelar em até"><select style={ad.input} value={maxInst} onChange={(e) => { setMaxInst(Number(e.target.value)); P.maxInstallments = Number(e.target.value); }}>{[1, 2, 3, 4, 6, 10, 12].map((n) => <option key={n} value={n}>{n === 1 ? 'Só à vista' : n + '× sem juros'}</option>)}</select></AdField>
            <AdField label="Parcela mínima"><input style={ad.input} defaultValue={'R$ ' + P.minInstallmentValue + ',00'} /></AdField>
            <AdField label="Pix expira em"><select style={ad.input} value={pixMin} onChange={(e) => setPixMin(Number(e.target.value))}>{[15, 30, 60, 120].map((n) => <option key={n} value={n}>{n} minutos</option>)}</select></AdField>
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
  const total = paidO.reduce((s, o) => s + o.total, 0);
  const dayList = Array.from({ length: 7 }, (_, i) => { const d = new Date(window.FDT_TODAY); d.setDate(d.getDate() - (6 - i)); return d; });
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const days = dayList.map((d) => ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][d.getDay()]);
  const vals = dayList.map((d) => paidO.filter((o) => (o.createdAt || '').slice(0, 10) === iso(d)).reduce((s2, o) => s2 + o.total, 0));
  const max = Math.max(...vals, 1);
  const byStatus = S.STATUS.map((st) => ({ ...st, n: orders.filter((o) => o.status === st.id).length }));
  const top = Object.entries(orders.flatMap((o) => o.items).reduce((m, i) => ({ ...m, [i.name]: (m[i.name] || 0) + i.qty }), {})).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const soldOut = store.products.filter((p) => p.soldOut);
  const noDesc = store.products.filter((p) => !p.description);
  const daysNatal = Math.max(0, Math.floor((window.FDT_NATAL_DEADLINE - window.FDT_TODAY) / 864e5));
  const alerts = [
    daysNatal <= 25 && ['calendar', `Encomendas de Natal fecham em ${daysNatal} dias`, 'promos', 'Ver promoções'],
    soldOut.length && ['info', `${soldOut.length} produto(s) esgotado(s)`, 'products', 'Revisar'],
    noDesc.length && ['info', `${noDesc.length} produto(s) sem descrição`, 'products', 'Completar'],
    store.ingredients && store.ingredients.filter((i) => i.qty <= i.min).length && ['package', `${store.ingredients.filter((i) => i.qty <= i.min).length} insumo(s) abaixo do mínimo`, 'stock', 'Ver estoque'],
    orders.filter((o) => o.status === 'recebido').length && ['clock', `${orders.filter((o) => o.status === 'recebido').length} pedido(s) aguardando pagamento`, 'orders', 'Ver'],
  ].filter(Boolean);
  const kpi = (l, v, d) => <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 4 }}><span style={ad.label}>{l}</span><b style={{ fontSize: 'clamp(19px, 2.2vw, 26px)', fontWeight: 800, whiteSpace: 'nowrap', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-strong)', fontVariantNumeric: 'tabular-nums' }}>{v}</b>{d ? <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--oliva-700)' }}>{d}</span> : null}</div>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <div><span style={ad.label}>{['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][window.FDT_TODAY.getDay()]}, {String(window.FDT_TODAY.getDate()).padStart(2, '0')}/{String(window.FDT_TODAY.getMonth() + 1).padStart(2, '0')}</span><h1 style={ad.h1}>{(() => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; })()}! Vamos ver a semana.</h1></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <PyButton size="sm" icon="plus" onClick={() => go('products')}>Produto</PyButton>
          <PyButton size="sm" variant="secondary" icon="star" onClick={() => go('promos')}>Promoção</PyButton>
          <PyButton size="sm" variant="secondary" icon="truck" onClick={() => go('ifood')}>Entregas</PyButton>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 14 }}>
        {kpi('Faturamento', window.FDT_brl(total), paidO.length + ' pedido(s) pagos')}
        {kpi('Pedidos', orders.length, orders.filter((o) => o.status !== 'entregue').length + ' em aberto')}
        {kpi('Ticket médio', window.FDT_brl(paidO.length ? total / paidO.length : 0))}
        {kpi('Entregas em andamento', orders.filter((o) => o.mode === 'Entrega' && ['pronto', 'a_caminho', 'chegando'].includes(o.status)).length)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 16, alignItems: 'start' }}>
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <b style={{ color: 'var(--text-strong)' }}>Vendas dos últimos 7 dias</b>
          {!vals.some(Boolean) && <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Ainda sem vendas nesta semana. Os pedidos pagos aparecem aqui.</span>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, alignItems: 'end', height: 150 }}>
            {vals.map((v, i) => <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}><span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)' }}>{v ? Math.round(v) : ''}</span><div title={window.FDT_brl(v)} style={{ width: '100%', height: Math.max(4, (v / max) * 110), borderRadius: '8px 8px 3px 3px', background: i === 6 ? 'var(--magenta-500)' : v ? 'var(--magenta-200)' : 'var(--creme-300)', transition: 'height .8s cubic-bezier(.16,1,.3,1)' }}></div><span style={{ fontSize: 12, fontWeight: 700 }}>{days[i]}</span></div>)}
          </div>
        </div>
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <b style={{ color: 'var(--text-strong)' }}>Precisa da sua atenção</b>
          {alerts.length ? alerts.map(([ic, t, tab, cta]) => <div key={t} style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px 10px', padding: '10px 12px', borderRadius: 12, background: 'var(--surface-page)', border: '1px solid var(--border-soft)' }}><PyIcon name={ic} size={18} color="var(--magenta-500)" /><span style={{ flex: 1, fontSize: 14 }}>{t}</span><PyButton size="sm" variant="ghost" onClick={() => go(tab)}>{cta}</PyButton></div>) : <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Tudo em dia.</span>}
        </div>
      </div>
      <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b style={{ color: 'var(--text-strong)' }}>Pedidos por etapa</b><PyButton size="sm" variant="ghost" iconRight="arrow-right" onClick={() => go('orders')}>Abrir pedidos</PyButton></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 132px), 1fr))', gap: 8 }}>
          {byStatus.map((s) => <button key={s.id} onClick={() => go('orders')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6, padding: 12, borderRadius: 14, border: '1px solid var(--border-soft)', background: s.n ? 'var(--magenta-50)' : 'var(--surface-page)', cursor: 'pointer', fontFamily: 'var(--font-sans)', textAlign: 'left' }}><PyIcon name={s.icon} size={16} color={s.n ? 'var(--magenta-500)' : 'var(--text-muted)'} /><b style={{ fontSize: 22, color: 'var(--text-strong)' }}>{s.n}</b><span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', lineHeight: 1.2 }}>{s.label}</span></button>)}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 16, alignItems: 'start' }}>
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <b style={{ color: 'var(--text-strong)', marginBottom: 6 }}>Próximas entregas e retiradas</b>
          {orders.filter((o) => !['entregue', 'recebido'].includes(o.status)).slice(0, 5).map((o) => <div key={o.code} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderTop: '1px solid var(--border-soft)', fontSize: 14, flexWrap: 'wrap' }}><span><b>{o.date}</b> · {o.customer.name} · {o.mode === 'Entrega' ? window.FDT_WHERE(o) : 'Retirada'}</span><span style={{ color: 'var(--magenta-700)', fontWeight: 700 }}>{S.statusesFor(o).find((s) => s.id === o.status).label}</span></div>)}
        </div>
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <b style={{ color: 'var(--text-strong)', marginBottom: 4 }}>Mais vendidos</b>
          {top.map(([n, q], i) => <div key={n} style={{ display: 'grid', gridTemplateColumns: '22px 1fr auto', gap: 10, alignItems: 'center', fontSize: 14 }}><b style={{ color: 'var(--text-gold)' }}>{i + 1}</b><span>{n}</span><span style={{ fontWeight: 800 }}>{q}</span></div>)}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { AdminPayments, AdminOverview });
