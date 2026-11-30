const { Button: EnButton, Icon: EnIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

// Envios de WhatsApp: o que a automação mandou (ou deixou de mandar) a cada mudança de etapa.
const EN_STATE = {
  pending: ['Na fila', 'var(--creme-200)', 'var(--text-muted)'], sending: ['Enviando', 'var(--creme-200)', 'var(--text-muted)'],
  sent: ['Enviada', 'var(--oliva-100)', 'var(--oliva-700)'], delivered: ['Entregue', 'var(--oliva-100)', 'var(--oliva-700)'], read: ['Lida', 'var(--oliva-100)', 'var(--oliva-700)'],
  failed: ['Falhou', 'var(--magenta-50)', 'var(--magenta-700)'], skipped: ['Não enviada', 'var(--creme-200)', '#9A4A0B'],
};
const EN_STEP = { recebido: 'Pedido recebido', confirmado: 'Pagamento confirmado', producao: 'Em produção', pronto: 'Pronto e embalado', a_caminho: 'Saiu para entrega', chegando: 'Chegando', entregue: 'Entregue' };
// o banco guarda UTC; mostra no horário do navegador
const enWhen = (iso) => { const d = new Date(iso); return Number.isNaN(+d) ? ['', ''] : [d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })]; };
const enDest = (m) => { const p = m.to_address || ''; if (m.channel === 'email') return p === '-' ? 'sem e-mail' : p.replace(/^(.).*(@.*)$/, '$1•••$2'); return /^55\d{2}9?\d{8}$/.test(p) ? `(${p.slice(2, 4)}) ${p.slice(4, -4)}-${p.slice(-4)}` : p.startsWith('invalid') ? 'inválido' : p; };

function AdminEnvios() {
  const [data, setData] = React.useState(null);
  const [filter, setFilter] = React.useState('');
  const [channel, setChannel] = React.useState('');
  const [offline, setOffline] = React.useState(false);
  const load = React.useCallback(async () => {
    try { const r = await fetch('/api/outbox?limit=100' + (filter ? '&state=' + filter : '') + (channel ? '&channel=' + channel : '')); if (!r.ok) throw 0; setData(await r.json()); setOffline(false); } catch { setOffline(true); }
  }, [filter, channel]);
  React.useEffect(() => { load(); const t = setInterval(load, 3000); return () => clearInterval(t); }, [load]);
  const retry = (id) => fetch(`/api/outbox/${id}/retry`, { method: 'POST', headers: { 'X-FDT': '1' } }).then(load);
  const st = (data && data.stats) || {};
  const n = (...k) => k.reduce((s, x) => s + (st[x] || 0), 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <div><h1 style={ad.h1}>Envios de WhatsApp</h1><span style={{ fontSize: 14, color: 'var(--text-muted)' }}>O que a automação mandou a cada mudança de etapa do pedido. Edite os textos em Mensagens.</span></div>
        {data ? <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-muted)' }}>WhatsApp: {data.provider === 'meta' ? 'real (Meta)' : 'simulado'} · E-mail: {data.email === 'resend' ? 'real (Resend)' : 'simulado'}</span> : null}
      </div>
      {offline ? (
        <div style={{ ...ad.card, fontSize: 14 }}>Sem conexão com o servidor. A automação roda no servidor: abra o sistema com <code>node server/index.js</code> (ou <code>npm start</code>) e esta tela passa a mostrar a fila.</div>
      ) : (<>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 14 }}>
          {[['Na fila', n('pending', 'sending'), ''], ['Enviadas', n('sent', 'delivered', 'read'), 'sent,delivered,read'], ['Lidas', n('read'), 'read'], ['Falharam', n('failed'), 'failed'], ['Não enviadas', n('skipped'), 'skipped']].map(([l, v, f]) => (
            <button key={l} onClick={() => setFilter(f && filter !== f ? (f.includes(',') ? '' : f) : '')} style={{ ...ad.card, textAlign: 'left', cursor: 'pointer', fontFamily: 'var(--font-sans)', outline: filter && filter === f ? '2px solid var(--magenta-500)' : 'none' }}><span style={ad.label}>{l}</span><b style={{ display: 'block', fontSize: 26, color: l === 'Falharam' && v ? 'var(--magenta-700)' : 'var(--text-strong)' }}>{v}</b></button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>{[['', 'Todos'], ['whatsapp', 'WhatsApp'], ['email', 'E-mail']].map(([k, l]) => <button key={k} onClick={() => setChannel(k)} style={{ height: 34, padding: '0 14px', borderRadius: 999, cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 13, border: channel === k ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-strong)', background: channel === k ? 'var(--magenta-50)' : 'var(--surface-page)', color: channel === k ? 'var(--magenta-700)' : 'var(--text-body)' }}>{l}</button>)}</div>
        <div style={{ ...ad.card, padding: 0, overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 720 }}>
            <thead><tr>{['Quando', 'Pedido', 'Cliente', 'Etapa', 'Canal', 'Destino', 'Situação', ''].map((h) => <th key={h} style={ad.th}>{h}</th>)}</tr></thead>
            <tbody>
              {(data ? data.items : []).map((m) => { const s = EN_STATE[m.state] || EN_STATE.pending; return (
                <tr key={m.id}>
                  <td style={ad.td}>{enWhen(m.created_at)[0]}<div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{enWhen(m.created_at)[1]}</div></td>
                  <td style={ad.td}><b>{m.order_code}</b></td>
                  <td style={ad.td}>{m.customer_name || '—'}</td>
                  <td style={ad.td} title={m.body}>{EN_STEP[m.status_key] || m.status_key}</td>
                  <td style={ad.td}>{m.channel === 'email' ? 'E-mail' : 'WhatsApp'}</td>
                  <td style={{ ...ad.td, whiteSpace: 'nowrap' }}>{enDest(m)}</td>
                  <td style={ad.td}>
                    <span style={{ fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999, background: s[1], color: s[2], whiteSpace: 'nowrap' }}>{s[0]}</span>
                    {m.state === 'skipped' ? <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{m.skip_reason}</div> : null}
                    {m.error ? <div style={{ fontSize: 12, color: 'var(--magenta-700)', marginTop: 4, maxWidth: 220 }}>{m.error}{m.state === 'pending' ? ` · tentativa ${m.attempts} de 4` : ''}</div> : null}
                  </td>
                  <td style={ad.td}>{m.state === 'failed' ? <EnButton size="sm" variant="secondary" onClick={() => retry(m.id)}>Reenviar</EnButton> : null}</td>
                </tr>); })}
              {data && !data.items.length ? <tr><td colSpan={8} style={{ ...ad.td, color: 'var(--text-muted)' }}>Nenhum envio ainda. Faça um pedido no site ou avance a etapa de um pedido em Pedidos.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </>)}
    </div>
  );
}

// Avaliação do pedido (no detalhe de Pedidos): a cliente só aparece no site se aceitou E você aprovar
function AdminReviewBox({ code }) {
  const [r, setR] = React.useState(undefined);
  const load = React.useCallback(() => fetch('/api/admin/reviews/' + code, { credentials: 'same-origin' }).then((x) => (x.ok ? x.json() : { review: null })).then((j) => setR(j.review)).catch(() => setR(null)), [code]);
  React.useEffect(() => { setR(undefined); load(); }, [code]);
  if (!r) return null;
  const set = (v) => fetch('/api/admin/reviews/' + code, { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FDT': '1' }, body: JSON.stringify({ approved: v }) }).then(load);
  return (
    <div style={{ padding: 12, borderRadius: 12, background: 'var(--creme-200)', display: 'flex', flexDirection: 'column', gap: 6 }}>
      <b style={{ fontSize: 14, color: 'var(--text-strong)' }}>Avaliação da cliente: {'★'.repeat(r.stars)}{'☆'.repeat(5 - r.stars)}</b>
      {r.text ? <span style={{ fontSize: 14 }}>“{r.text}”</span> : null}
      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{r.public ? 'A cliente aceitou aparecer no site.' : 'A cliente NÃO quis aparecer no site.'}</span>
      {r.public && r.stars >= 4 ? <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14, fontWeight: 700 }}><input type="checkbox" checked={!!r.approved} onChange={(e) => set(e.target.checked)} style={{ width: 18, height: 18 }} />Mostrar no site (na home)</label> : null}
    </div>
  );
}

window.AdminEnvios = AdminEnvios;
window.AdminReviewBox = AdminReviewBox;
