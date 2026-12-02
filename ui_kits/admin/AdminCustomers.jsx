// Clientes (CRM): quem compra, quanto gastou, quando pediu por último, aniversário e consentimentos.
const crmApi = async (method, url, body) => {
  const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FDT': '1' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) { /* vazio */ }
  if (!r.ok) throw new Error((j && j.error) || 'Erro ' + r.status);
  return j;
};
const crmPhone = (p) => (/^55\d{10,11}$/.test(p) ? `(${p.slice(2, 4)}) ${p.slice(4, -4)}-${p.slice(-4)}` : p);
const crmDate = (s) => (s ? s.slice(0, 10).split('-').reverse().join('/') : '—');
const crmAgo = (d) => (d == null ? 'nunca pediu' : d === 0 ? 'hoje' : d === 1 ? 'ontem' : 'há ' + d + ' dias');
const CRM_FILTERS = [['todas', 'Todas'], ['fieis', 'Fiéis'], ['sumidas', 'Sumidas (60+ dias)'], ['novas', 'Novas'], ['aniversario', 'Aniversário no mês'], ['novidades', 'Aceitam novidades']];
const CRM_TAGS = ['VIP', 'Empresa', 'Bolos', 'Doces', 'Natal', 'Alergia'];
const CRM_STATUS = { recebido: 'Aguardando pagamento', confirmado: 'Confirmado', producao: 'Em produção', pronto: 'Pronto', a_caminho: 'A caminho', chegando: 'Chegando', entregue: 'Entregue' };
const CRM_CSS = `
.crm-row{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,.9fr) minmax(0,1fr) auto;gap:14px;align-items:center;padding:14px 16px;border-top:1px solid var(--border-soft);background:none;border-left:0;border-right:0;border-bottom:0;width:100%;text-align:left;font-family:var(--font-sans);color:var(--text-body);cursor:pointer}
.crm-row:hover{background:var(--adm-soft)}
.crm-show-m{display:none}
.crm-av{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none;font-weight:800;font-size:15px;background:var(--area-care-bg);color:var(--area-care-fg)}
.crm-badge{font-size:11.5px;font-weight:800;padding:3px 8px;border-radius:999px;white-space:nowrap}
.crm-drawer-bg{position:fixed;inset:0;z-index:60;background:rgba(43,25,14,.32);display:flex;justify-content:flex-end;animation:cfFade .2s ease both}
.crm-drawer{width:min(520px,100%);height:100%;overflow-y:auto;background:var(--surface-page);box-shadow:-12px 0 40px rgba(0,0,0,.18);padding:20px;box-sizing:border-box;display:flex;flex-direction:column;gap:14px;animation:crmIn .25s cubic-bezier(.22,.8,.32,1) both}
@keyframes crmIn{from{transform:translateX(24px);opacity:0}to{transform:none;opacity:1}}
@media (max-width:820px){.crm-row{grid-template-columns:minmax(0,1fr) auto;gap:8px 12px}.crm-row .crm-hide{display:none}.crm-show-m{display:inline}.crm-drawer{padding:16px 16px calc(96px + env(safe-area-inset-bottom))}}
`;
function useCrmCss() { React.useEffect(() => { if (document.getElementById('crm-css')) return; const s = document.createElement('style'); s.id = 'crm-css'; s.textContent = CRM_CSS; document.head.appendChild(s); }, []); }

function CrmBadges({ c }) {
  const b = [];
  if (c.loyal) b.push(['Fiel', 'var(--area-sales-bg)', 'var(--area-sales-fg)']);
  if (c.gone) b.push(['Sumida', 'var(--bad-bg)', 'var(--bad)']);
  if (c.isNew) b.push(['Nova', 'var(--area-menu-bg)', 'var(--area-menu-fg)']);
  if (c.birthdayMonth) b.push(['Aniversário', 'var(--magenta-50)', 'var(--magenta-800)']);
  return b.length ? <span style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>{b.map(([t, bg, fg]) => <span key={t} className="crm-badge" style={{ background: bg, color: fg }}>{t}</span>)}</span> : null;
}

function CrmDrawer({ phone, close, changed }) {
  const [d, setD] = React.useState(null); const [err, setErr] = React.useState(''); const [note, setNote] = React.useState(''); const [saved, setSaved] = React.useState('');
  React.useEffect(() => { crmApi('GET', '/api/admin/customers/' + phone).then((x) => { setD(x); setNote(x.note); }).catch((e) => setErr(e.message)); }, [phone]);
  React.useEffect(() => { const k = (e) => e.key === 'Escape' && close(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const patch = async (body, msg) => { try { const x = await crmApi('PATCH', '/api/admin/customers/' + phone, body); setD(x); setSaved(msg); setTimeout(() => setSaved(''), 1600); changed(); } catch (e) { setErr(e.message); } };
  const toggleTag = (t) => patch({ tags: d.tags.includes(t) ? d.tags.filter((x) => x !== t) : [...d.tags, t] }, 'Etiqueta salva');
  const first = d ? (d.name || '').split(' ')[0] : '';
  const kv = (k, v) => <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '9px 0', borderTop: '1px solid var(--border-soft)', fontSize: 14 }}><span style={{ color: 'var(--text-muted)' }}>{k}</span><b style={{ color: 'var(--text-strong)', textAlign: 'right' }}>{v}</b></div>;
  return (
    <div className="crm-drawer-bg" onClick={close}>
      <aside className="crm-drawer" role="dialog" aria-modal="true" aria-label={d ? 'Cliente ' + d.name : 'Cliente'} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span className="crm-av" aria-hidden="true">{(first[0] || '?').toUpperCase()}</span>
          <div style={{ flex: 1, minWidth: 0 }}><b style={{ display: 'block', fontSize: 18, color: 'var(--text-strong)' }}>{d ? d.name || 'Sem nome' : 'Carregando…'}</b>{d ? <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{crmPhone(d.phone)}{d.email ? ' · ' + d.email : ''}</span> : null}</div>
          <button type="button" onClick={close} aria-label="Fechar" style={{ width: 44, height: 44, borderRadius: 12, border: '1px solid var(--border-soft)', background: 'var(--surface-card)', cursor: 'pointer', display: 'grid', placeItems: 'center', color: 'var(--text-body)' }}><AdIco name="plus" size={20} style={{ transform: 'rotate(45deg)' }} /></button>
        </div>
        {err ? <div role="alert" style={{ color: 'var(--bad)', fontWeight: 700 }}>{err}</div> : null}
        {d ? <>
          <CrmBadges c={d} />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a href={'https://wa.me/' + d.phone + '?text=' + encodeURIComponent('Oi, ' + first + '! Aqui é da Flor de Tangerina. ')} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 40, padding: '0 16px', borderRadius: 999, background: 'var(--action-whatsapp, #1E7A4C)', color: '#fff', fontWeight: 700, fontSize: 14, textDecoration: 'none' }}><AdIco name="message" size={18} />WhatsApp</a>
            <AdButton size="sm" variant="secondary" onClick={() => { close(); location.hash = '#/rewards'; }}>Criar cupom para ela</AdButton>
          </div>
          <div className="ad-kpis" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>
            {[['Gasto', window.FDT_brl(d.spent)], ['Pedidos', d.orders], ['Ticket', window.FDT_brl(d.avg)]].map(([k, v]) => <div key={k} style={{ ...ad.card, padding: 14, display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-muted)' }}>{k}</span><b style={{ fontSize: 19, color: 'var(--text-strong)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{v}</b></div>)}
          </div>
          <section style={{ ...ad.card, padding: '6px 16px' }}>
            {kv('Último pedido', d.last ? crmDate(d.last) + ' (' + crmAgo(d.days) + ')' : 'nunca pediu')}
            {kv('Cliente desde', crmDate(d.since))}
            {kv('Aniversário', d.birthday || 'não informou')}
            {kv('Avisos do pedido', d.consent.stopped ? 'pediu para parar' : d.consent.updates ? 'aceita' : 'não aceitou')}
            {kv('Novidades e promoções', d.consent.marketing ? 'aceita' : 'não aceitou')}
            {d.consent.emailOut ? kv('E-mail', 'descadastrado') : null}
            {kv('Fidelidade acumulada', window.FDT_brl(d.loyaltySpent))}
            {d.referralCode ? kv('Código de amiga', d.referralCode) : null}
            {d.giftcards.count ? kv('Vales comprados', d.giftcards.count + ' · ' + window.FDT_brl(d.giftcards.value)) : null}
          </section>
          <section style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <b style={{ color: 'var(--text-strong)' }}>Etiquetas</b>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{[...new Set([...CRM_TAGS, ...d.tags])].map((t) => <button key={t} type="button" aria-pressed={d.tags.includes(t)} onClick={() => toggleTag(t)} style={{ minHeight: 36, padding: '0 12px', borderRadius: 999, border: '1px solid ' + (d.tags.includes(t) ? 'var(--magenta-500)' : 'var(--border-soft)'), background: d.tags.includes(t) ? 'var(--magenta-50)' : 'var(--surface-card)', color: d.tags.includes(t) ? 'var(--magenta-800)' : 'var(--text-body)', font: '700 13px var(--font-sans)', cursor: 'pointer' }}>{t}</button>)}</div>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ad.label}>Observação interna</span><textarea value={note} onChange={(e) => setNote(e.target.value.slice(0, 500))} rows={3} placeholder="Ex.: alérgica a castanha, prefere retirar no sábado" style={{ ...ad.input, height: 'auto', padding: 12, resize: 'vertical' }} /></label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><AdButton size="sm" disabled={note === d.note} onClick={() => patch({ note }, 'Observação salva')}>Salvar observação</AdButton>{saved ? <span role="status" style={{ fontSize: 13, fontWeight: 700, color: 'var(--good)' }}>{saved}</span> : null}</div>
          </section>
          {d.coupons.length ? <section style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 8 }}><b style={{ color: 'var(--text-strong)' }}>Cupons disponíveis</b>{d.coupons.map((c) => <div key={c.code} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 14 }}><b style={{ letterSpacing: '.03em' }}>{c.code}</b><span>{c.pct ? c.pct + '%' : window.FDT_brl(c.value)} · até {crmDate(c.until)}</span></div>)}</section> : null}
          <section style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <b style={{ color: 'var(--text-strong)', marginBottom: 6 }}>Pedidos</b>
            {d.orderList.length ? d.orderList.map((o) => <div key={o.code} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '8px 0', borderTop: '1px solid var(--border-soft)', fontSize: 14, flexWrap: 'wrap' }}><span><b>{o.code}</b> · {o.date || crmDate(o.created)}</span><span style={{ display: 'flex', gap: 10 }}><span style={{ color: 'var(--text-muted)' }}>{CRM_STATUS[o.status] || o.status}</span><b>{window.FDT_brl(o.total)}</b></span></div>) : <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Sem pedidos.</span>}
          </section>
          {d.reviews.length ? <section style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 8 }}><b style={{ color: 'var(--text-strong)' }}>Avaliações</b>{d.reviews.map((r) => <div key={r.order} style={{ fontSize: 14 }}><AdStars n={r.stars} /> <span style={{ color: 'var(--text-muted)' }}>{r.order}</span>{r.text ? <div style={{ marginTop: 2 }}>{r.text}</div> : null}</div>)}</section> : null}
        </> : null}
      </aside>
    </div>
  );
}

function AdminCustomers() {
  useCrmCss();
  const [f, setF] = React.useState({ q: '', filtro: 'todas', ordem: 'gasto', tag: '' });
  const [d, setD] = React.useState(null); const [err, setErr] = React.useState(''); const [open, setOpen] = React.useState(null);
  const load = React.useCallback(() => {
    const sp = new URLSearchParams({ filtro: f.filtro, ordem: f.ordem, ...(f.q ? { q: f.q } : {}), ...(f.tag ? { tag: f.tag } : {}) });
    crmApi('GET', '/api/admin/customers?' + sp).then((x) => { setD(x); setErr(''); }).catch((e) => setErr(e.message));
  }, [f]);
  React.useEffect(() => { const t = setTimeout(load, f.q ? 250 : 0); return () => clearTimeout(t); }, [load]);
  const S = d && d.stats;
  const chip = (k, l) => <button key={k} type="button" aria-pressed={f.filtro === k} onClick={() => setF({ ...f, filtro: k })} style={{ flex: 'none', minHeight: 40, padding: '0 14px', borderRadius: 999, border: '1px solid ' + (f.filtro === k ? 'var(--magenta-500)' : 'var(--border-soft)'), background: f.filtro === k ? 'var(--magenta-50)' : 'var(--surface-card)', color: f.filtro === k ? 'var(--magenta-800)' : 'var(--text-body)', font: '700 13.5px var(--font-sans)', cursor: 'pointer', whiteSpace: 'nowrap' }}>{l}</button>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <AdPageHeader title="Clientes" subtitle="Quem compra com você: quanto gastou, quando pediu por último e o que aceitou receber." />
      {S ? (
        <div className="ad-kpis">
          <AdKpi area="care" icon="users" label="Clientes" value={S.total} hint={S.buyers + ' já compraram'} />
          <AdKpi area="sales" icon="heart" label="Fiéis" value={S.loyal} hint={S.returning + ' compraram 2+ vezes'} />
          <AdKpi area="op" icon="clock" label="Sumidas" value={S.gone} hint="60+ dias sem pedir" />
          <AdKpi area="menu" icon="send" label="Aceitam novidades" value={S.marketing} hint="podem receber campanhas" />
        </div>
      ) : null}
      <div style={{ ...ad.card, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <label style={{ position: 'relative', flex: '1 1 240px' }}><span className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Buscar cliente</span>
            <span style={{ position: 'absolute', left: 12, top: 13, color: 'var(--text-muted)' }}><AdIco name="search" size={18} /></span>
            <input value={f.q} onChange={(e) => setF({ ...f, q: e.target.value.slice(0, 60) })} placeholder="Buscar por nome ou telefone" style={{ ...ad.input, paddingLeft: 38 }} /></label>
          <select aria-label="Ordenar" value={f.ordem} onChange={(e) => setF({ ...f, ordem: e.target.value })} style={{ ...ad.input, width: 'auto', flex: '0 1 190px' }}><option value="gasto">Mais gasto</option><option value="recente">Pedido mais recente</option><option value="nome">Nome (A–Z)</option></select>
          {d && d.tags.length ? <select aria-label="Etiqueta" value={f.tag} onChange={(e) => setF({ ...f, tag: e.target.value })} style={{ ...ad.input, width: 'auto', flex: '0 1 160px' }}><option value="">Todas as etiquetas</option>{d.tags.map((t) => <option key={t} value={t}>{t}</option>)}</select> : null}
        </div>
        <div role="group" aria-label="Filtrar clientes" style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none' }}>{CRM_FILTERS.map(([k, l]) => chip(k, l))}</div>
      </div>
      {err ? <div role="alert" style={{ ...ad.card, color: 'var(--bad)', fontWeight: 700 }}>{err}</div> : null}
      {d ? (
        <div style={{ ...ad.card, padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700, color: 'var(--text-muted)' }}>{d.count} cliente(s){d.count > d.items.length ? ' · mostrando ' + d.items.length : ''}</div>
          {d.items.length ? d.items.map((c) => (
            <button key={c.phone} type="button" className="crm-row" onClick={() => setOpen(c.phone)} aria-label={'Abrir ' + (c.name || 'cliente')}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <span className="crm-av" aria-hidden="true">{((c.name || '?')[0] || '?').toUpperCase()}</span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                  <b style={{ color: 'var(--text-strong)', fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name || 'Sem nome'}</b>
                  <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{c.masked}{c.tags.length ? ' · ' + c.tags.join(', ') : ''}</span>
                  <CrmBadges c={c} />
                </span>
              </span>
              <span className="crm-hide" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><b style={{ color: 'var(--text-strong)', fontVariantNumeric: 'tabular-nums' }}>{window.FDT_brl(c.spent)}</b><span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{c.orders} pedido(s)</span></span>
              <span className="crm-hide" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ fontSize: 13.5, color: 'var(--text-strong)', fontWeight: 600 }}>{crmAgo(c.days)}</span><span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{c.consent.marketing ? 'aceita novidades' : c.consent.stopped ? 'pediu para parar' : 'só avisos do pedido'}</span></span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-muted)' }}><span className="crm-show-m" style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-strong)' }}>{window.FDT_brl(c.spent)}</span><AdIco name="chevron-right" size={18} /></span>
            </button>
          )) : <div style={{ padding: '28px 16px', textAlign: 'center', fontSize: 14, color: 'var(--text-muted)' }}>{f.q || f.filtro !== 'todas' ? 'Nenhuma cliente com esse filtro.' : 'As clientes aparecem aqui depois do primeiro pedido.'}</div>}
        </div>
      ) : !err ? <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Carregando…</span> : null}
      {open ? <CrmDrawer phone={open} close={() => setOpen(null)} changed={load} /> : null}
    </div>
  );
}

window.AdminCustomers = AdminCustomers;
