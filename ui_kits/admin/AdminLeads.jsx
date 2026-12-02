const { Button: LdButton, Icon: LdIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const LD_STATUS = { novo: ['Novo', 'var(--magenta-50)', 'var(--magenta-700)'], contatado: ['Contatado', 'var(--creme-200)', 'var(--text-strong)'], fechado: ['Fechado', 'var(--oliva-100)', 'var(--oliva-700)'], descartado: ['Descartado', 'var(--creme-200)', 'var(--text-muted)'] };
const ldApi = async (method, url, body) => {
  const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FDT': '1' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) { /* vazio */ }
  if (!r.ok) throw new Error((j && j.error) || 'Erro ' + r.status);
  return j;
};
const ldPhone = (p) => (/^55\d{10,11}$/.test(p) ? `(${p.slice(2, 4)}) ${p.slice(4, -4)}-${p.slice(-4)}` : p);
const ldWhen = (iso) => { const d = new Date(iso); return Number.isNaN(+d) ? '' : d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); };
const ldDate = (iso) => (iso ? iso.split('-').reverse().join('/') : '');

function ldMessage(l) {
  const first = l.name.split(' ')[0];
  if (l.kind === 'empresa') return `Oi, ${first}! Aqui é da Flor de Tangerina. Recebi o pedido de orçamento da ${l.data.company}: ${l.data.qty} × ${l.data.kit} para ${ldDate(l.data.date)}${(l.data.custom || []).length ? ' (' + l.data.custom.join(', ').toLowerCase() + ')' : ''}. O estimado ficou em ${window.FDT_brl(l.data.estimate)}. Posso confirmar os detalhes com você?`;
  if (l.kind === 'waitlist') return `Oi, ${first}! Aqui é da Flor de Tangerina. O ${l.data.product || 'produto'} que você pediu para avisar voltou. Quer garantir o seu? É só pedir pelo site ou me responder aqui.`;
  return `Oi, ${first}! Aqui é da Flor de Tangerina. Recebi seu pedido de orçamento para ${l.data.occasion ? l.data.occasion.toLowerCase() + ' ' : ''}no dia ${ldDate(l.data.date)}, para ${l.data.people} pessoas. `;
}

function LeadCard({ l, update, remove }) {
  const [note, setNote] = React.useState(l.note || '');
  const st = LD_STATUS[l.status] || LD_STATUS.novo;
  const wa = 'https://wa.me/' + l.phone + '?text=' + encodeURIComponent(ldMessage(l));
  return (
    <article style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
          <b style={{ fontSize: 16, color: 'var(--text-strong)' }}>{l.name}</b>
          <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>{ldPhone(l.phone)}{l.email ? ' · ' + l.email : ''} · {ldWhen(l.created_at)}</span>
        </div>
        <span style={{ fontSize: 12.5, fontWeight: 800, padding: '3px 10px', borderRadius: 999, background: st[1], color: st[2], whiteSpace: 'nowrap' }}>{st[0]}</span>
      </div>
      {l.kind === 'empresa' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14.5 }}>
          <span><b>{l.data.company}</b>{l.data.cnpj ? ' · CNPJ ' + l.data.cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5') : ''}</span>
          <span style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'baseline' }}><b style={{ fontSize: 16 }}>{l.data.qty} × {l.data.kit}</b><span>{window.FDT_brl(l.data.unit)} cada (faixa {l.data.tierMin}+)</span><b style={{ color: 'var(--magenta-700)' }}>Estimado {window.FDT_brl(l.data.estimate)}</b></span>
          <span>Entrega em {ldDate(l.data.date)}{l.data.address ? ' · ' + l.data.address : ''}</span>
          {(l.data.custom || []).length ? <span>Personalização: {l.data.custom.join(', ')}</span> : null}
          {l.data.details ? <span style={{ whiteSpace: 'pre-wrap', lineHeight: 1.5, background: 'var(--surface-page)', borderRadius: 10, padding: 12 }}>{l.data.details}</span> : null}
        </div>
      ) : l.kind === 'quote' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14.5 }}>
          <span><b>{l.data.occasion || 'Encomenda'}</b> · {ldDate(l.data.date)} · {l.data.people} pessoas · {l.data.delivery}{l.data.budget ? ' · ' + l.data.budget : ''}</span>
          <span style={{ whiteSpace: 'pre-wrap', lineHeight: 1.5, background: 'var(--surface-page)', borderRadius: 10, padding: 12 }}>{l.data.details}</span>
        </div>
      ) : <span style={{ fontSize: 14.5 }}>Quer ser avisada quando <b>{l.data.product}</b> voltar.</span>}
      <input style={ad.input} value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => note !== (l.note || '') && update(l, { note })} placeholder="Anotação da equipe (ex.: mandei orçamento de R$ 320)" aria-label="Anotação" maxLength={600} />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <a href={wa} target="_blank" rel="noopener" onClick={() => l.status === 'novo' && update(l, { status: 'contatado' })} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 40, padding: '0 16px', borderRadius: 999, background: 'var(--action-whatsapp)', color: '#fff', fontWeight: 800, fontSize: 14, textDecoration: 'none' }}><LdIcon name="brand-whatsapp" size={18} />Chamar no WhatsApp</a>
        <select value={l.status} onChange={(e) => update(l, { status: e.target.value })} aria-label="Situação" style={{ ...ad.input, width: 'auto', height: 40 }}>{Object.keys(LD_STATUS).map((k) => <option key={k} value={k}>{LD_STATUS[k][0]}</option>)}</select>
        <button type="button" onClick={() => remove(l)} style={{ marginLeft: 'auto', minHeight: 40, border: 0, background: 'none', color: 'var(--text-muted)', font: '700 13px var(--font-sans)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}><LdIcon name="trash-2" size={16} />Apagar</button>
      </div>
    </article>
  );
}

// sacolas de quem autorizou ser chamada e não concluiu o pedido (mais de 30 min parada)
function CartDrafts({ show }) {
  const [items, setItems] = React.useState(null);
  const load = () => ldApi('GET', '/api/admin/carts').then((r) => setItems(r.items)).catch((e) => window.FDT_SERVER.toast(e.message, true));
  React.useEffect(() => { load(); const t = setInterval(load, 60000); return () => clearInterval(t); }, []);
  if (items === null) return <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Carregando…</span>;
  const list = items.filter((x) => (show === 'abertos' ? x.status !== 'descartada' : x.status === 'descartada'));
  const set = (c, status) => ldApi('PATCH', '/api/admin/carts/' + c.session, { status }).then(load).catch((e) => window.FDT_SERVER.toast(e.message, true));
  const del = (c) => window.confirmSave({ title: 'Apagar a sacola de ' + c.name + '?', text: 'Os dados saem do sistema de vez (LGPD).', confirm: 'Apagar', tone: 'danger', saved: 'Apagada' }, () => ldApi('DELETE', '/api/admin/carts/' + c.session).then(load));
  const fmt = (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const phoneFmt = (p) => (/^55\d{10,11}$/.test(p) ? `(${p.slice(2, 4)}) ${p.slice(4, -4)}-${p.slice(-4)}` : p);
  const msg = (c) => 'Olá, ' + c.name.split(' ')[0] + '! Aqui é da Flor de Tangerina. Vi que você começou um pedido no site (' + c.items.map((i) => i.qty + '× ' + i.name).join(', ') + ') e não finalizou. Posso te ajudar com alguma dúvida?';
  if (!list.length) return <div style={{ ...ad.card, textAlign: 'center', padding: '36px 20px', display: 'flex', flexDirection: 'column', gap: 6 }}><b style={{ color: 'var(--text-strong)' }}>{show === 'abertos' ? 'Nenhuma sacola abandonada' : 'Nenhuma sacola descartada'}</b><span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Aparece aqui quem marcou no checkout "podem me chamar se eu não terminar" e parou há mais de 30 minutos. Quem conclui o pedido sai sozinho da lista.</span></div>;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 360px), 1fr))', gap: 14, alignItems: 'start' }}>
      {list.map((c) => (
        <div key={c.session} style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}><b style={{ fontSize: 16, color: 'var(--text-strong)' }}>{c.name}</b><b style={{ color: 'var(--text-strong)', whiteSpace: 'nowrap' }}>{c.total ? window.FDT_brl(c.total) : ''}</b></div>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{phoneFmt(c.phone)} · parou em {fmt(c.updatedAt)}{c.date ? ' · para ' + c.date : ''}{c.mode ? ' · ' + c.mode : ''}</span>
          <div style={{ fontSize: 14, lineHeight: 1.5 }}>{c.items.map((i, k) => <div key={k}>{i.qty}× {i.name}{i.size ? ' · ' + i.size : ''}{i.flavor ? ' · ' + i.flavor : ''}</div>)}</div>
          {c.status === 'contatada' ? <span style={{ alignSelf: 'flex-start', fontSize: 12, fontWeight: 800, padding: '2px 9px', borderRadius: 999, background: 'var(--oliva-100)', color: 'var(--oliva-700)' }}>Já chamei</span> : null}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a href={'https://wa.me/' + c.phone + '?text=' + encodeURIComponent(msg(c))} target="_blank" rel="noopener" onClick={() => c.status === 'aberta' && set(c, 'contatada')} style={{ display: 'inline-flex', alignItems: 'center', minHeight: 40, padding: '0 16px', borderRadius: 999, background: 'var(--action-whatsapp)', color: '#fff', fontWeight: 800, fontSize: 14, textDecoration: 'none' }}>Chamar no WhatsApp</a>
            {c.status !== 'descartada' ? <button type="button" onClick={() => set(c, 'descartada')} style={{ minHeight: 40, padding: '0 14px', borderRadius: 999, border: '1px solid var(--border-soft)', background: 'var(--surface-card)', font: '700 14px var(--font-sans)', color: 'var(--text-body)', cursor: 'pointer' }}>Descartar</button> : null}
            <button type="button" onClick={() => del(c)} style={{ minHeight: 40, padding: '0 14px', border: 0, background: 'none', font: '700 14px var(--font-sans)', color: 'var(--magenta-700)', cursor: 'pointer' }}>Apagar</button>
          </div>
        </div>
      ))}
    </div>
  );
}

// Kits para empresas: o que aparece na página /empresas e a tabela de preço por faixa
function CorporateKits() {
  const [cfg, setCfg] = React.useState(null); const [open, setOpen] = React.useState(false); const [dirty, setDirty] = React.useState(false); const [err, setErr] = React.useState('');
  React.useEffect(() => { fetch('/api/public/state', { credentials: 'same-origin' }).then((r) => r.json()).then((j) => setCfg(j.corporate || { enabled: true, intro: '', kits: [] })).catch((e) => setErr(e.message)); }, []);
  if (!cfg) return err ? <div role="alert" style={{ ...ad.card, color: 'var(--bad)' }}>{err}</div> : null;
  const upd = (patch) => { setCfg({ ...cfg, ...patch }); setDirty(true); };
  const updKit = (i, patch) => upd({ kits: cfg.kits.map((k, j) => (j === i ? { ...k, ...patch } : k)) });
  const save = () => window.confirmSave({ title: 'Salvar os kits para empresas?', text: 'A página /empresas do site muda na hora.', confirm: 'Salvar', saved: 'Kits salvos' },
    () => ldApi('PUT', '/api/admin/state/corporate', { value: cfg }).then(() => setDirty(false)));
  const num = (v) => v.replace(/[^\d.,]/g, '').replace(',', '.');
  return (
    <section style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} style={{ display: 'flex', alignItems: 'center', gap: 10, border: 0, background: 'none', padding: 0, cursor: 'pointer', font: '800 16px var(--font-sans)', color: 'var(--text-strong)', minHeight: 40 }}><AdIco name="chevron-down" size={18} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />Kits e preços por quantidade <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-muted)' }}>{cfg.kits.length} kit(s)</span></button>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><a href="../site/index.html#/empresas" target="_blank" rel="noopener" style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--magenta-700)' }}>Ver página</a><Toggle label="Mostrar a página Para empresas" on={cfg.enabled} onChange={() => upd({ enabled: !cfg.enabled })} /></span>
      </div>
      {open ? <>
        <AdField label="Texto de apresentação"><textarea value={cfg.intro} onChange={(e) => upd({ intro: e.target.value.slice(0, 400) })} rows={2} style={{ ...ad.input, height: 'auto', padding: 12, resize: 'vertical' }} /></AdField>
        {cfg.kits.map((k, i) => (
          <div key={i} style={{ border: '1px solid var(--border-soft)', borderRadius: 16, padding: 14, display: 'flex', flexDirection: 'column', gap: 10, background: 'var(--adm-soft)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: 10 }}>
              <AdField label="Nome do kit"><input value={k.name} onChange={(e) => updKit(i, { name: e.target.value.slice(0, 60) })} style={ad.input} /></AdField>
              <AdField label="Mínimo (un)"><input value={k.minQty} inputMode="numeric" onChange={(e) => updKit(i, { minQty: e.target.value.replace(/\D/g, '').slice(0, 5) })} style={ad.input} /></AdField>
              <AdField label="Antecedência (dias)"><input value={k.leadDays} inputMode="numeric" onChange={(e) => updKit(i, { leadDays: e.target.value.replace(/\D/g, '').slice(0, 2) })} style={ad.input} /></AdField>
            </div>
            <AdField label="O que vem no kit"><input value={k.includes} onChange={(e) => updKit(i, { includes: e.target.value.slice(0, 300) })} style={ad.input} /></AdField>
            <AdField label="Personalizações (separe por vírgula)"><input value={(k.options || []).join(', ')} onChange={(e) => updKit(i, { options: e.target.value.split(',').map((x) => x.trimStart()).slice(0, 6) })} style={ad.input} /></AdField>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={ad.label}>Preço por faixa de quantidade</span>
              {k.tiers.map((t, ti) => (
                <div key={ti} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 14 }}>A partir de</span><input aria-label="A partir de quantos kits" value={t.min} inputMode="numeric" onChange={(e) => updKit(i, { tiers: k.tiers.map((x, xi) => (xi === ti ? { ...x, min: e.target.value.replace(/\D/g, '').slice(0, 5) } : x)) })} style={{ ...ad.input, width: 90 }} />
                  <span style={{ fontSize: 14 }}>un: R$</span><input aria-label="Preço por kit" value={t.price} inputMode="decimal" onChange={(e) => updKit(i, { tiers: k.tiers.map((x, xi) => (xi === ti ? { ...x, price: num(e.target.value) } : x)) })} style={{ ...ad.input, width: 110 }} />
                  {k.tiers.length > 1 ? <button type="button" onClick={() => updKit(i, { tiers: k.tiers.filter((x, xi) => xi !== ti) })} style={{ border: 0, background: 'none', color: 'var(--text-muted)', font: '700 13px var(--font-sans)', cursor: 'pointer', minHeight: 40 }}>Tirar</button> : null}
                </div>
              ))}
              {k.tiers.length < 6 ? <div><AdButton size="sm" variant="ghost" icon="plus" onClick={() => updKit(i, { tiers: [...k.tiers, { min: (Number((k.tiers[k.tiers.length - 1] || {}).min) || 0) * 3 || 10, price: (k.tiers[k.tiers.length - 1] || {}).price || 30 }] })}>Faixa</AdButton></div> : null}
            </div>
            <div><button type="button" onClick={() => upd({ kits: cfg.kits.filter((x, j) => j !== i) })} style={{ border: 0, background: 'none', color: 'var(--bad)', font: '700 13px var(--font-sans)', cursor: 'pointer', minHeight: 40, padding: 0 }}>Remover este kit</button></div>
          </div>
        ))}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {cfg.kits.length < 12 ? <AdButton size="sm" variant="secondary" icon="plus" onClick={() => upd({ kits: [...cfg.kits, { name: 'Novo kit', includes: '', options: ['Cartão com a logo'], minQty: 10, leadDays: 7, tiers: [{ min: 10, price: 30 }] }] })}>Novo kit</AdButton> : null}
          <AdButton size="sm" disabled={!dirty} onClick={save}>Salvar kits</AdButton>
        </div>
      </> : null}
    </section>
  );
}

function AdminLeads() {
  const [items, setItems] = React.useState(null);
  const [kind, setKind] = React.useState('quote');
  const [show, setShow] = React.useState('abertos');
  const [err, setErr] = React.useState('');
  const load = React.useCallback(() => ldApi('GET', '/api/admin/leads').then((r) => { setItems(r.items); setErr(''); }).catch((e) => setErr(e.message)), []);
  React.useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, []);
  const update = (l, patch) => ldApi('PATCH', '/api/admin/leads/' + l.id, patch).then((r) => setItems((xs) => xs.map((x) => (x.id === l.id ? r : x)))).catch((e) => window.FDT_SERVER.toast(e.message, true));
  const remove = (l) => window.confirmSave({ title: 'Apagar o contato de ' + l.name + '?', text: 'Os dados saem do sistema de vez (LGPD).', confirm: 'Apagar', tone: 'danger', saved: 'Contato apagado' }, () => ldApi('DELETE', '/api/admin/leads/' + l.id).then(() => setItems((xs) => xs.filter((x) => x.id !== l.id))));
  const all = items || [];
  const open = (x) => x.status === 'novo' || x.status === 'contatado';
  const list = all.filter((x) => x.kind === kind && (show === 'abertos' ? open(x) : !open(x)));
  const count = (k) => all.filter((x) => x.kind === k && x.status === 'novo').length;
  const byProduct = kind === 'waitlist' ? Object.entries(all.filter((x) => x.kind === 'waitlist' && open(x)).reduce((m, x) => { m[x.data.product] = (m[x.data.product] || 0) + 1; return m; }, {})) : [];
  const tabBtn = (k, label) => <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => setKind(k)} style={{ flex: 'none', minHeight: 40, padding: '0 16px', borderRadius: 999, border: '1px solid ' + (kind === k ? 'var(--magenta-500)' : 'var(--border-soft)'), background: kind === k ? 'var(--magenta-50)' : 'var(--surface-card)', color: kind === k ? 'var(--magenta-800)' : 'var(--text-body)', font: '700 14px var(--font-sans)', cursor: 'pointer' }}>{label}{count(k) ? <span style={{ marginLeft: 6, color: 'var(--magenta-700)' }}>{count(k)}</span> : null}</button>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <AdPageHeader title="Orçamentos e avisos" subtitle="Pedidos de orçamento (encomenda especial e empresas) e clientes esperando um produto voltar. Responda pelo WhatsApp com a mensagem já escrita." />
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <div role="tablist" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{tabBtn('quote', 'Orçamentos')}{tabBtn('empresa', 'Empresas')}{tabBtn('waitlist', 'Lista de espera')}{tabBtn('carts', 'Sacolas abandonadas')}</div>
        <select value={show} onChange={(e) => setShow(e.target.value)} aria-label="Mostrar" style={{ ...ad.input, width: 'auto', height: 40 }}><option value="abertos">Em aberto</option><option value="encerrados">Encerrados</option></select>
      </div>
      {kind === 'carts' ? <CartDrafts show={show} /> : <>
      {err ? <div role="alert" style={{ ...ad.card, color: 'var(--magenta-700)', fontWeight: 700 }}>{err}</div> : null}
      {kind === 'empresa' ? <CorporateKits /> : null}
      {byProduct.length && show === 'abertos' ? <div style={{ ...ad.card, display: 'flex', gap: '6px 16px', flexWrap: 'wrap', fontSize: 14 }}><b>Esperando:</b>{byProduct.map(([p, n]) => <span key={p}>{p} · {n}</span>)}</div> : null}
      {items === null ? <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Carregando…</span> : list.length ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 380px), 1fr))', gap: 14, alignItems: 'start' }}>{list.map((l) => <LeadCard key={l.id + l.updated_at} l={l} update={update} remove={remove} />)}</div>
      ) : (
        <div style={{ ...ad.card, textAlign: 'center', padding: '36px 20px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <b style={{ color: 'var(--text-strong)' }}>{kind === 'quote' ? 'Nenhum pedido de orçamento' : kind === 'empresa' ? 'Nenhum orçamento de empresa' : 'Ninguém na lista de espera'}{show === 'abertos' ? ' em aberto' : ' encerrado'}</b>
          <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>{kind === 'quote' ? 'Eles chegam pela página "Encomenda especial" do site.' : kind === 'empresa' ? 'Eles chegam pela página "Para empresas" do site (flordetangerina.app.br/empresas).' : 'Quando um produto esgota, a cliente pode pedir para ser avisada na página dele.'}</span>
        </div>
      )}
      </>}
    </div>
  );
}

window.AdminLeads = AdminLeads;
