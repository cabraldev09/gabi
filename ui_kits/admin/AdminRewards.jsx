const { Icon: RwaIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const rwaApi = async (method, url, body) => {
  const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FDT': '1' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) { /* vazio */ }
  if (!r.ok) throw new Error((j && j.error) || 'Erro ' + r.status);
  return j;
};
const rwaPhone = (p) => (/^55\d{10,11}$/.test(p) ? `(${p.slice(2, 4)}) ${p.slice(4, -4)}-${p.slice(-4)}` : p);
const rwaDate = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '');

function AdminRewards() {
  const [d, setD] = React.useState(null); const [err, setErr] = React.useState(''); const [view, setView] = React.useState('vales');
  const load = React.useCallback(() => rwaApi('GET', '/api/admin/rewards').then(setD).catch((e) => setErr(e.message)), []);
  React.useEffect(() => { load(); }, []);
  if (err) return <div role="alert" style={{ ...ad.card, color: 'var(--magenta-700)', fontWeight: 700 }}>{err}</div>;
  if (!d) return <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Carregando…</span>;
  const R = d.rules, cfg = d.config;
  const toggle = (k) => window.confirmSave({ title: (cfg[k] ? 'Desligar ' : 'Ligar ') + { loyalty: 'o cartão fidelidade', referral: 'o indique uma amiga', giftcard: 'a venda de vale-presente' }[k] + '?', text: cfg[k] ? 'Quem já tem cupom ou vale continua podendo usar.' : undefined, confirm: cfg[k] ? 'Desligar' : 'Ligar', saved: 'Salvo' },
    () => rwaApi('PUT', '/api/admin/state/rewards', { value: { loyalty: cfg.loyalty, referral: cfg.referral, giftcard: cfg.giftcard, [k]: !cfg[k] } }).then(load));
  const sold = d.giftcards.reduce((s, g) => s + g.value, 0), open = d.giftcards.reduce((s, g) => s + g.balance, 0);
  const used = d.coupons.filter((c) => c.used).length;
  const prog = [
    ['loyalty', 'Cartão fidelidade', `A cada ${window.FDT_brl(R.loyalty.blockCents / 100)} em pedidos pagos, a cliente ganha um cupom de ${window.FDT_brl(R.loyalty.rewardCents / 100)} (vale ${R.loyalty.days} dias, só no WhatsApp dela).`],
    ['referral', 'Indique uma amiga', `A amiga ganha ${R.referral.friendPct}% na primeira compra com o código AMIGA-…; quem indicou ganha ${window.FDT_brl(R.referral.rewardCents / 100)} quando o pedido for pago.`],
    ['giftcard', 'Vale-presente', `Vendido no site em ${R.giftcard.values.map((v) => 'R$ ' + v).join(', ')}. Vale ${Math.round(R.giftcard.days / 30)} meses e pode ser usado em mais de um pedido.`],
  ];
  const tab = (k, l, n) => <button key={k} type="button" role="tab" aria-selected={view === k} onClick={() => setView(k)} style={{ flex: 'none', whiteSpace: 'nowrap', minHeight: 40, padding: '0 16px', borderRadius: 999, border: '1px solid ' + (view === k ? 'var(--magenta-500)' : 'var(--border-soft)'), background: view === k ? 'var(--magenta-50)' : 'var(--surface-card)', color: view === k ? 'var(--magenta-800)' : 'var(--text-body)', font: '700 14px var(--font-sans)', cursor: 'pointer' }}>{l} <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{n}</span></button>;
  const table = (cols, rows, empty) => rows.length ? (
    <div style={{ ...ad.card, padding: 0, overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-sans)' }}>
        <thead><tr>{cols.map((c) => <th key={c} style={ad.th}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} style={{ ...ad.td, whiteSpace: j === 0 ? 'nowrap' : undefined }}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  ) : <div style={{ ...ad.card, textAlign: 'center', padding: '28px 16px', fontSize: 14, color: 'var(--text-muted)' }}>{empty}</div>;
  const wa = (p) => <a href={'https://wa.me/' + p} target="_blank" rel="noopener" style={{ color: 'var(--magenta-700)', fontWeight: 700, whiteSpace: 'nowrap' }}>{rwaPhone(p)}</a>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <AdPageHeader title="Fidelidade e vales" subtitle="Programas que trazem a cliente de volta. Tudo é calculado no servidor quando o pagamento confirma." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 14 }}>
        {prog.map(([k, t, desc]) => (
          <div key={k} style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}><b style={{ color: 'var(--text-strong)', fontSize: 16 }}>{t}</b><Toggle label={'Ligar ' + t} on={!!cfg[k]} onChange={() => toggle(k)} /></div>
            <span style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--text-body)' }}>{desc}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 14 }}>
        <AdStat label="Vales vendidos" value={window.FDT_brl(sold)} hint={d.giftcards.length + ' vale(s)'} />
        <AdStat label="Saldo de vales em aberto" value={window.FDT_brl(open)} hint="ainda pode ser usado" />
        <AdStat label="Cupons gerados" value={d.coupons.length} hint={used + ' já usado(s)'} />
        <AdStat label="Indicações" value={d.referrals.length} hint={d.referrals.filter((r) => r.rewarded).length + ' viraram compra paga'} tone="good" />
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none' }}>{tab('vales', 'Vales', d.giftcards.length)}{tab('cupons', 'Cupons', d.coupons.length)}{tab('indicacoes', 'Indicações', d.referrals.length)}{tab('fieis', 'Clientes fiéis', d.top.length)}</div>
      {view === 'vales' ? table(['Código', 'Valor', 'Saldo', 'Para', 'Comprado por', 'Vale até', 'Pedido'], d.giftcards.map((g) => [<b>{g.code}</b>, window.FDT_brl(g.value), <b style={{ color: g.balance ? 'var(--text-strong)' : 'var(--text-muted)' }}>{window.FDT_brl(g.balance)}</b>, g.to || '—', wa(g.buyer), rwaDate(g.until), g.order]), 'Nenhum vale vendido ainda. Ele é vendido na página "Vale-presente" do site.') : null}
      {view === 'cupons' ? table(['Código', 'Tipo', 'Valor', 'Cliente', 'Situação', 'Vale até'], d.coupons.map((c) => [<b>{c.code}</b>, c.kind === 'fidelidade' ? 'Fidelidade' : 'Indicação', window.FDT_brl(c.value), wa(c.phone), c.used ? 'Usado em ' + c.used : 'Disponível', rwaDate(c.until)]), 'Os cupons aparecem aqui assim que alguém completa R$ 300 ou indica uma amiga que compra.') : null}
      {view === 'indicacoes' ? table(['Pedido da amiga', 'Quem indicou', 'Amiga', 'Recompensa'], d.referrals.map((r) => [r.order_code, wa(r.referrer_phone), wa(r.friend_phone), r.rewarded ? 'Cupom gerado' : 'Aguardando pagamento']), 'Nenhuma indicação ainda. Cada cliente vê o código dela em "Meus pedidos".') : null}
      {view === 'fieis' ? table(['Cliente', 'Gasto acumulado', 'Cupons ganhos'], d.top.map((t) => [wa(t.phone), window.FDT_brl(t.spent), t.rewards]), 'As clientes aparecem aqui depois do primeiro pedido pago.') : null}
    </div>
  );
}

window.AdminRewards = AdminRewards;
