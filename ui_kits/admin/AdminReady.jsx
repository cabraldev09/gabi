// Pronta entrega no painel: o que já saiu do forno, quantas unidades, até quando está bom.
const { Button: RyButton, Icon: RyIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const ryApi = async (method, url, body) => {
  const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FDT': '1' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) { /* vazio */ }
  if (!r.ok) throw new Error((j && j.error) || 'Erro ' + r.status);
  return j;
};
const ryAdd = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const ryDate = (iso) => (iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : '');

function AdminReady({ store }) {
  const [d, setD] = React.useState(null); const [err, setErr] = React.useState(''); const [busy, setBusy] = React.useState('');
  const products = (store.products || []).filter((p) => p.active !== false);
  const [f, setF] = React.useState({ productId: '', size: '', flavor: '', qty: 1, bestUntil: '', note: '' });
  const load = React.useCallback(() => ryApi('GET', '/api/admin/ready').then((r) => { setD(r); setF((x) => (x.bestUntil ? x : { ...x, bestUntil: ryAdd(r.today, 2) })); }).catch((e) => setErr(e.message)), []);
  React.useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, []);
  if (!window.FDT_SERVER.server) return <div style={{ ...ad.card }}>A pronta entrega precisa do servidor ligado.</div>;
  if (err) return <div role="alert" style={{ ...ad.card, color: 'var(--magenta-700)', fontWeight: 700 }}>{err}</div>;
  if (!d) return <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Carregando…</span>;
  const prod = products.find((p) => p.id === f.productId);
  const sizes = prod ? prod.sizes || [] : [], flavors = prod ? prod.flavors || [] : [];
  const pick = (id) => { const p = products.find((x) => x.id === id); setF({ ...f, productId: id, size: p && p.sizes.length ? p.sizes[0].label : '', flavor: p && p.flavors.length ? p.flavors[0] : '' }); };
  const act = (key, p) => { setBusy(key); return p.then(setD).catch((e) => window.FDT_SERVER.toast(e.message, true)).finally(() => setBusy('')); };
  const add = () => act('add', ryApi('POST', '/api/admin/ready', { ...f, qty: Number(f.qty) }).then((r) => { window.FDT_SERVER.toast('Na vitrine! Já aparece no site como pronta entrega.'); setF({ ...f, qty: 1, note: '' }); return r; }));
  const items = d.items.map((r) => ({ ...r, p: products.find((x) => x.id === r.productId) || (store.products || []).find((x) => x.id === r.productId) }));
  const live = items.filter((r) => r.qty > 0 && (!r.bestUntil || r.bestUntil >= d.today));
  const units = live.reduce((s, r) => s + r.qty, 0);
  const priceOf = (r) => { const p = r.p; if (!p) return 0; const z = (p.sizes || []).find((x) => x.label === r.size) || (p.sizes || [])[0]; return z ? z.price : 0; };
  const value = live.reduce((s, r) => s + r.qty * priceOf(r), 0);
  const waiting = items.reduce((s, r) => s + r.waitingPay, 0), sold = items.reduce((s, r) => s + r.soldToday, 0);
  const stepBtn = { width: 40, height: 40, borderRadius: 999, border: '1px solid var(--border-soft)', background: 'var(--surface-card)', display: 'grid', placeItems: 'center', cursor: 'pointer', color: 'var(--text-strong)' };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <AdPageHeader title="Pronta entrega" subtitle="O que já está pronto aparece no site para levar hoje, sem prazo de encomenda. Cada venda baixa a quantidade na hora; Pix não pago em 2 h devolve a unidade." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 14 }}>
        <AdStat label="Na vitrine agora" value={units} hint={live.length + ' variação(ões)'} tone="good" />
        <AdStat label="Valor na vitrine" value={window.FDT_brl(value)} hint="se vender tudo" />
        <AdStat label="Vendidos hoje" value={sold} hint="pedidos pagos" />
        <AdStat label="Aguardando pagamento" value={waiting} hint="reservados por 2 h" />
      </div>
      <AdCard title="Colocar na vitrine">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 12, alignItems: 'end' }}>
          <AdField label="Produto"><select style={ad.input} value={f.productId} onChange={(e) => pick(e.target.value)}><option value="">Escolha…</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></AdField>
          {sizes.length > 1 ? <AdField label="Tamanho"><select style={ad.input} value={f.size} onChange={(e) => setF({ ...f, size: e.target.value })}>{sizes.map((s) => <option key={s.label} value={s.label}>{s.label} · {window.FDT_brl(s.price)}</option>)}</select></AdField> : null}
          {flavors.length > 1 ? <AdField label="Sabor"><select style={ad.input} value={f.flavor} onChange={(e) => setF({ ...f, flavor: e.target.value })}>{flavors.map((s) => <option key={s} value={s}>{s}</option>)}</select></AdField> : null}
          <AdField label="Quantas unidades"><input type="number" min="1" max="500" inputMode="numeric" style={ad.input} value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value.replace(/\D/g, '').slice(0, 3) })} /></AdField>
          <AdField label="Bom até"><input type="date" style={ad.input} value={f.bestUntil} min={d.today} onChange={(e) => setF({ ...f, bestUntil: e.target.value })} /></AdField>
          <AdField label="Observação (opcional)"><input style={ad.input} value={f.note} maxLength={80} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="Ex.: sem lactose" /></AdField>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginTop: 14 }}>
          <RyButton icon="plus" disabled={!f.productId || !(Number(f.qty) >= 1) || busy === 'add'} onClick={add}>Colocar na vitrine</RyButton>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Se já existir a mesma variação, a quantidade soma. Depois da data “bom até”, sai do site sozinho.</span>
        </div>
      </AdCard>
      {items.length ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))', gap: 14 }}>
          {items.map((r) => {
            const expired = r.bestUntil && r.bestUntil < d.today, out = r.qty === 0;
            return (
              <div key={r.id} style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12, opacity: expired ? 0.7 : 1 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '64px minmax(0,1fr)', gap: 12, alignItems: 'center' }}>
                  <span style={{ width: 64, height: 64, borderRadius: 14, overflow: 'hidden', background: 'var(--creme-200)', display: 'block' }}>{r.p && r.p.image ? <img src={r.p.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}</span>
                  <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <b style={{ color: 'var(--text-strong)', fontSize: 15.5, lineHeight: 1.25 }}>{r.p ? r.p.name : 'Produto removido'}</b>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{[r.size, r.flavor].filter(Boolean).join(' · ') || 'Único'}{r.note ? ' · ' + r.note : ''}</span>
                    <span style={{ fontSize: 12.5, fontWeight: 800, color: expired ? 'var(--magenta-700)' : out ? 'var(--text-muted)' : 'var(--oliva-700)' }}>{expired ? 'Venceu em ' + ryDate(r.bestUntil) + ' · fora do site' : out ? 'Esgotado · fora do site' : 'No site' + (r.bestUntil ? ' até ' + ryDate(r.bestUntil) : '')}</span>
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button type="button" style={stepBtn} aria-label="Tirar uma unidade" disabled={!r.qty || busy === r.id} onClick={() => act(r.id, ryApi('PATCH', '/api/admin/ready/' + r.id, { delta: -1 }))}><RyIcon name="minus" size={18} /></button>
                  <b style={{ minWidth: 44, textAlign: 'center', fontSize: 24, color: 'var(--text-strong)', fontVariantNumeric: 'tabular-nums' }} aria-live="polite">{r.qty}</b>
                  <button type="button" style={stepBtn} aria-label="Pôr mais uma unidade" disabled={busy === r.id} onClick={() => act(r.id, ryApi('PATCH', '/api/admin/ready/' + r.id, { delta: 1 }))}><RyIcon name="plus" size={18} /></button>
                  <span style={{ fontSize: 12.5, color: 'var(--text-muted)', flex: '1 1 120px' }}>{r.waitingPay ? r.waitingPay + ' aguardando Pix · ' : ''}{r.soldToday ? r.soldToday + ' vendido(s) hoje' : 'unidades'}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {expired ? <RyButton size="sm" variant="secondary" onClick={() => act(r.id, ryApi('PATCH', '/api/admin/ready/' + r.id, { bestUntil: ryAdd(d.today, 1) }))}>Ainda está bom (+1 dia)</RyButton> : null}
                  <RyButton size="sm" variant="ghost" onClick={() => window.confirmSave({ title: 'Tirar da pronta entrega?', text: 'Some do site. Pedidos já feitos continuam valendo.', confirm: 'Tirar', tone: 'danger', saved: 'Removido' }, () => act(r.id, ryApi('DELETE', '/api/admin/ready/' + r.id)))}>Remover</RyButton>
                </div>
              </div>
            );
          })}
        </div>
      ) : <div style={{ ...ad.card, textAlign: 'center', padding: '28px 16px', fontSize: 14, color: 'var(--text-muted)' }}>Nada na vitrine. Quando sobrar bolo, brownie ou doce do dia, coloque aqui: aparece no site como “Pronta entrega”.</div>}
    </div>
  );
}

window.AdminReady = AdminReady;
