// Relatório do mês: vendas, campeões, clientes, cupons, sacolas recuperadas, notas, avaliações e assuntos do chat.
const RP_CSS = `
.rp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:14px}
@media (max-width:560px){.rp-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}
.rp-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:14px;align-items:start}
.rp-days{display:flex;align-items:flex-end;gap:3px;height:150px;padding-top:8px}
.rp-day{flex:1 1 0;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%;gap:4px}
.rp-bar{width:100%;max-width:22px;border-radius:5px 5px 2px 2px;background:var(--magenta-500);min-height:2px}
.rp-bar.is-zero{background:var(--border-soft)}
.rp-dl{font-size:10px;color:var(--text-muted);font-variant-numeric:tabular-nums}
.rp-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:center;font-size:14px}
.rp-track{grid-column:1/-1;height:8px;border-radius:999px;background:var(--surface-page);overflow:hidden}
.rp-fill{height:100%;border-radius:999px;background:var(--magenta-400,#e0679b)}
.rp-list{display:flex;flex-direction:column;gap:12px}
.rp-kv{display:flex;justify-content:space-between;gap:12px;font-size:14px;padding:8px 0;border-top:1px solid var(--border-soft)}
.rp-kv:first-child{border-top:0}
.rp-kv b{white-space:nowrap;text-align:right}
@media (max-width:560px){.rp-dl:not(.is-tick){visibility:hidden}}
@media print{
  body *{visibility:hidden}
  .rp-root,.rp-root *{visibility:visible}
  .rp-root{position:absolute;left:0;top:0;width:100%;padding:0 8px}
  .rp-noprint{display:none!important}
  .rp-root [style*="box-shadow"]{box-shadow:none!important}
  .rp-bar,.rp-fill{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`;
function useRpCss() { React.useEffect(() => { if (document.getElementById('rp-css')) return; const s = document.createElement('style'); s.id = 'rp-css'; s.textContent = RP_CSS; document.head.appendChild(s); }, []); }

const RP_MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const rpLabel = (ym) => { const [y, m] = ym.split('-').map(Number); return RP_MONTHS[m - 1] + ' de ' + y; };
const rpLast12 = () => { const d = new Date(Date.now() - 4 * 3600e3); const out = []; for (let i = 0; i < 12; i++) { const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1)); out.push(x.getUTCFullYear() + '-' + String(x.getUTCMonth() + 1).padStart(2, '0')); } return out; };
const rpBrl = (n) => window.FDT_brl(n);

function RpDelta({ v, vs }) {
  if (v == null) return <span style={{ color: 'var(--text-muted)' }}>sem mês anterior para comparar</span>;
  const up = v >= 0;
  return <span style={{ color: up ? '#2f7a3d' : 'var(--magenta-700)', fontWeight: 700 }}>{up ? '▲' : '▼'} {Math.abs(v)}% <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>vs. {vs}</span></span>;
}

function RpBars({ rows, value, label, fmt }) {
  const max = Math.max(1, ...rows.map(value));
  return (
    <div className="rp-list">
      {rows.map((r, i) => (
        <div key={i} className="rp-row">
          <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-strong)', fontWeight: 600 }}>{label(r)}</span>
          <span style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{fmt(r)}</span>
          <div className="rp-track" aria-hidden="true"><div className="rp-fill" style={{ width: Math.max(2, (value(r) / max) * 100) + '%' }} /></div>
        </div>
      ))}
    </div>
  );
}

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
        <div className="rp-grid">
          <AdStat label="Vendas pagas" value={rpBrl(S.total)} hint={<RpDelta v={S.deltaTotal} vs={d.compare} />} />
          <AdStat label="Pedidos" value={S.count} hint={<RpDelta v={S.deltaCount} vs={d.compare} />} />
          <AdStat label="Ticket médio" value={rpBrl(S.avg)} hint={<RpDelta v={S.deltaAvg} vs={d.compare} />} />
          <AdStat label="Clientes" value={d.customers.total} hint={d.customers.new + ' nova(s) · ' + d.customers.returning + ' voltaram'} tone="good" />
        </div>
        <AdCard title="Vendas por dia">
          {S.count ? (
            <div className="rp-days" role="img" aria-label={'Vendas por dia em ' + rpLabel(ym)}>
              {d.byDay.map((x) => (
                <div key={x.day} className="rp-day" title={x.day + ': ' + rpBrl(x.total) + ' (' + x.count + ' pedido' + (x.count === 1 ? '' : 's') + ')'}>
                  <div className={'rp-bar' + (x.total ? '' : ' is-zero')} style={{ height: (x.total / maxDay) * 100 + '%' }} />
                  <span className={'rp-dl' + (x.day === 1 || x.day % 5 === 0 ? ' is-tick' : '')}>{x.day}</span>
                </div>
              ))}
            </div>
          ) : <RpEmpty>Nenhum pedido pago neste mês.</RpEmpty>}
        </AdCard>
        <div className="rp-two">
          <AdCard title="Produtos campeões">
            {d.products.length ? <RpBars rows={d.products} value={(p) => p.revenue} label={(p) => p.name} fmt={(p) => p.qty + ' un · ' + rpBrl(p.revenue)} /> : <RpEmpty>Sem vendas no mês.</RpEmpty>}
          </AdCard>
          <AdCard title="Entrega × retirada">
            {d.modes.length ? <RpBars rows={d.modes} value={(m) => m.count} label={(m) => m.mode} fmt={(m) => m.count + ' pedido(s) · ' + rpBrl(m.total)} /> : <RpEmpty>Sem pedidos no mês.</RpEmpty>}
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
            <RpBars rows={d.chat.topics} value={(t) => t.count} label={(t) => t.name} fmt={(t) => t.count + ' mensagem(ns)'} />
            <span style={{ display: 'block', marginTop: 12, fontSize: 12.5, color: 'var(--text-muted)' }}>Contado por palavras-chave em {d.chat.messages} mensagem(ns) de clientes. Uma mensagem pode entrar em mais de um assunto.</span>
          </> : <RpEmpty>Nenhuma conversa com clientes neste mês.</RpEmpty>}
        </AdCard>
      </> : null}
    </div>
  );
}

window.AdminReport = AdminReport;
