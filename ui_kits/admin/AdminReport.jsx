// Relatório do mês: vendas, campeões, clientes, cupons, sacolas recuperadas, notas, avaliações e assuntos do chat.
const RP_CSS = `
.rp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:14px}
@media (max-width:560px){.rp-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}
.rp-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:14px;align-items:start}
.rp-kv{display:flex;justify-content:space-between;gap:12px;font-size:14px;padding:10px 0;border-top:1px solid var(--border-soft)}
.rp-kv:first-child{border-top:0}
.rp-kv b{white-space:nowrap;text-align:right}
@media print{
  body *{visibility:hidden}
  .rp-root,.rp-root *{visibility:visible}
  .rp-root{position:absolute;left:0;top:0;width:100%;padding:0 8px}
  .rp-noprint{display:none!important}
  .rp-root [style*="box-shadow"]{box-shadow:none!important}
  .rp-root svg,.rp-root [data-area]{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`;
function useRpCss() { React.useEffect(() => { if (document.getElementById('rp-css')) return; const s = document.createElement('style'); s.id = 'rp-css'; s.textContent = RP_CSS; document.head.appendChild(s); }, []); }

const RP_MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const rpLabel = (ym) => { const [y, m] = ym.split('-').map(Number); return RP_MONTHS[m - 1] + ' de ' + y; };
const rpLast12 = () => { const d = new Date(Date.now() - 4 * 3600e3); const out = []; for (let i = 0; i < 12; i++) { const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1)); out.push(x.getUTCFullYear() + '-' + String(x.getUTCMonth() + 1).padStart(2, '0')); } return out; };
const rpBrl = (n) => window.FDT_brl(n);

const RpEmpty = ({ children }) => <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>{children}</span>;

function AdminReport() {
  useRpCss();
  const months = React.useMemo(rpLast12, []);
  const [ym, setYm] = React.useState(months[0]); const [d, setD] = React.useState(null); const [err, setErr] = React.useState('');
  React.useEffect(() => {
    let live = true; setD(null); setErr('');
    fetch('/api/admin/report?month=' + ym, { credentials: 'same-origin', headers: { 'X-FDT': '1' } })
      .then(async (r) => { const j = await r.json().catch(() => null); if (!r.ok) throw new Error((j && j.error) || 'Erro ' + r.status); if (live) setD(j); })
      .catch((e) => live && setErr(e.message));
    return () => { live = false; };
  }, [ym]);
  const S = d && d.sales; const maxDay = d ? Math.max(1, ...d.byDay.map((x) => x.total)) : 1;
  return (
    <div className="rp-root" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <AdPageHeader title={'Relatório de ' + rpLabel(ym)} subtitle={d && d.current ? 'Mês em andamento: os números mudam até o fim do mês.' : 'Pedidos pagos no mês, no horário de Porto Velho.'}
        actions={<div className="rp-noprint" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select aria-label="Mês do relatório" value={ym} onChange={(e) => setYm(e.target.value)} style={{ ...ad.input, minWidth: 180 }}>{months.map((m) => <option key={m} value={m}>{rpLabel(m)}</option>)}</select>
          <AdButton variant="secondary" disabled={!d} onClick={() => window.print()}>Imprimir / PDF</AdButton>
        </div>} />
      {err ? <div role="alert" style={{ ...ad.card, color: 'var(--magenta-700)', fontWeight: 700 }}>{err}</div> : null}
      {!d && !err ? <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Montando o relatório…</span> : null}
      {d ? <>
        <div className="ad-kpis">
          <AdKpi area="sales" icon="wallet" label="Vendas pagas" value={rpBrl(S.total)} delta={S.deltaTotal} vs={d.compare} spark={d.byDay.map((x) => x.total)} />
          <AdKpi area="op" icon="receipt" label="Pedidos" value={S.count} delta={S.deltaCount} vs={d.compare} spark={d.byDay.map((x) => x.count)} />
          <AdKpi area="menu" icon="bag" label="Ticket médio" value={rpBrl(S.avg)} delta={S.deltaAvg} vs={d.compare} />
          <AdKpi area="care" icon="users" label="Clientes" value={d.customers.total} hint={d.customers.new + ' nova(s) · ' + d.customers.returning + ' voltaram'} />
        </div>
        <AdCard title="Vendas por dia">
          {S.count ? (<AdBarChart data={d.byDay.map((x) => ({ label: String(x.day), title: 'Dia ' + x.day, value: x.total }))} prev={d.prevByDay} fmt={(v, axis) => (axis ? (v >= 1000 ? 'R$ ' + (v / 1000).toFixed(1).replace('.', ',') + ' mil' : 'R$ ' + Math.round(v)) : rpBrl(v))} label={'Vendas por dia em ' + rpLabel(ym)} tickEvery={5} height={210} />
          ) : <RpEmpty>Nenhum pedido pago neste mês.</RpEmpty>}
        </AdCard>
        <div className="rp-two">
          <AdCard title="Produtos campeões">
            {d.products.length ? <AdMeter rank rows={d.products} value={(p) => p.revenue} label={(p) => p.name} fmt={(p) => p.qty + ' un · ' + rpBrl(p.revenue)} /> : <RpEmpty>Sem vendas no mês.</RpEmpty>}
          </AdCard>
          <AdCard title="Entrega × retirada">
            {d.modes.length ? <AdMeter color="var(--chart-2)" rows={d.modes} value={(m) => m.count} label={(m) => m.mode} fmt={(m) => m.count + ' pedido(s) · ' + rpBrl(m.total)} /> : <RpEmpty>Sem pedidos no mês.</RpEmpty>}
          </AdCard>
        </div>
        <div className="rp-two">
          <AdCard title="Cupons, vales e recuperação">
            <div>
              <div className="rp-kv"><span>Descontos dados</span><b>{rpBrl(d.discounts.total)}</b></div>
              {d.discounts.kinds.map((k) => <div key={k.name} className="rp-kv"><span>{k.name}</span><b>{k.count} uso(s)</b></div>)}
              <div className="rp-kv"><span>Vales-presente vendidos</span><b>{d.discounts.giftcardsCount} · {rpBrl(d.discounts.giftcardsSold)}</b></div>
              <div className="rp-kv"><span>Sacolas abandonadas que viraram pedido</span><b>{d.carts.recovered} · {rpBrl(d.carts.value)}</b></div>
            </div>
          </AdCard>
          <AdCard title="Notas e avaliações">
            <div>
              <div className="rp-kv"><span>Notas fiscais emitidas</span><b>{d.nfse.count} · {rpBrl(d.nfse.value)}</b></div>
              <div className="rp-kv"><span>Avaliações recebidas</span><b>{d.reviews.count}</b></div>
              <div className="rp-kv"><span>Nota média</span><b>{d.reviews.avg == null ? '—' : String(d.reviews.avg).replace('.', ',') + ' de 5'}</b></div>
            </div>
          </AdCard>
        </div>
        <AdCard title="O que mais perguntaram no chat">
          {d.chat.topics.length ? <>
            <AdMeter color="var(--chart-3)" rows={d.chat.topics} value={(t) => t.count} label={(t) => t.name} fmt={(t) => t.count + ' mensagem(ns)'} />
            <span style={{ display: 'block', marginTop: 12, fontSize: 12.5, color: 'var(--text-muted)' }}>Contado por palavras-chave em {d.chat.messages} mensagem(ns) de clientes. Uma mensagem pode entrar em mais de um assunto.</span>
          </> : <RpEmpty>Nenhuma conversa com clientes neste mês.</RpEmpty>}
        </AdCard>
      </> : null}
    </div>
  );
}

window.AdminReport = AdminReport;
