// Campanhas: e-mail para quem aceitou receber novidades + lista pronta para a transmissão do WhatsApp Business.
const cpApi = async (method, url, body) => {
  const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FDT': '1' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) { /* vazio */ }
  if (!r.ok) throw new Error((j && j.error) || 'Erro ' + r.status);
  return j;
};
const CP_SEGMENTS = [['todas', 'Todas que aceitaram'], ['fieis', 'Fiéis'], ['sumidas', 'Sumidas (60+ dias)'], ['aniversario', 'Aniversário no mês'], ['tag', 'Por etiqueta']];
const CP_IDEAS = [
  ['Cardápio de Natal', 'O cardápio de Natal chegou', 'Oi, {nome}! O cardápio de Natal da Flor de Tangerina chegou: panetones, chocotones trufados e o bolo Guirlanda.\n\nAs encomendas vão até 20/12 e as vagas são limitadas. Garanta o seu pelo site.'],
  ['Saudade de você', 'Faz tempo que você não adoça o dia', 'Oi, {nome}! Faz um tempinho que você não pede um docinho com a gente.\n\nEsta semana tem novidade no cardápio e pronta entrega no ateliê. Vem ver?'],
  ['Pronta entrega', 'Tem doce pronto hoje', 'Oi, {nome}! Saiu do forno agora e está na pronta entrega: é só pedir e levar hoje.\n\nPoucas unidades, quando acaba, acaba.'],
];
const cpDate = (s) => (s ? s.slice(0, 10).split('-').reverse().join('/') : '');

function CpEditor({ initial, tags, mode, back }) {
  const [v, setV] = React.useState(initial || { title: '', subject: '', body: '', audience: { segment: 'todas', tag: '' } });
  const [id, setId] = React.useState(initial ? initial.id : null); const sent = initial && initial.status === 'enviada';
  const [count, setCount] = React.useState(null); const [prev, setPrev] = React.useState(null); const [view, setView] = React.useState('cel');
  const [err, setErr] = React.useState(''); const [msg, setMsg] = React.useState(''); const [busy, setBusy] = React.useState(false);
  const [testTo, setTestTo] = React.useState(''); const [wa, setWa] = React.useState(null); const [stats, setStats] = React.useState(null);
  const aud = v.audience || { segment: 'todas' };
  React.useEffect(() => { const sp = new URLSearchParams({ segment: aud.segment, ...(aud.tag ? { tag: aud.tag } : {}) }); cpApi('GET', '/api/admin/campaigns/audience?' + sp).then(setCount).catch(() => setCount(null)); }, [aud.segment, aud.tag]);
  React.useEffect(() => { if (sent && id) cpApi('GET', '/api/admin/campaigns/' + id + '/stats').then(setStats).catch(() => {}); }, [id]);
  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(''), 2200); };
  const save = async () => {
    setErr(''); setBusy(true);
    try { const body = { title: v.title, subject: v.subject, body: v.body, audience: aud }; const r = id ? await cpApi('PUT', '/api/admin/campaigns/' + id, body) : await cpApi('POST', '/api/admin/campaigns', body); setId(r.id); flash('Rascunho salvo'); const p = await cpApi('GET', '/api/admin/campaigns/' + r.id + '/preview'); setPrev(p); return r.id; }
    catch (e) { setErr(e.message); return null; } finally { setBusy(false); }
  };
  const test = async () => { const cid = sent ? id : await save(); if (!cid) return; try { await cpApi('POST', '/api/admin/campaigns/' + cid + '/test', { to: testTo }); flash(mode === 'real' ? 'Teste enviado para ' + testTo : 'Teste registrado (e-mail ainda em modo de teste)'); } catch (e) { setErr(e.message); } };
  const sendAll = async () => {
    const cid = sent ? id : await save(); if (!cid) return;
    window.confirmSave({ title: 'Enviar para ' + (count ? count.email : 0) + ' cliente(s) por e-mail?', text: 'Só quem aceitou novidades e tem e-mail. Quem já recebeu esta campanha não recebe de novo.' + (mode === 'real' ? '' : ' O e-mail ainda está em modo de teste: nada sai de verdade até o Resend ser ligado.'), confirm: 'Enviar', saved: 'Campanha enviada' },
      async () => { const r = await cpApi('POST', '/api/admin/campaigns/' + cid + '/send', {}); setStats(await cpApi('GET', '/api/admin/campaigns/' + cid + '/stats')); flash(r.newNow + ' e-mail(s) na fila'); });
  };
  const openWa = async () => { const cid = sent ? id : await save(); if (!cid) return; try { setWa(await cpApi('GET', '/api/admin/campaigns/' + cid + '/whatsapp')); } catch (e) { setErr(e.message); } };
  const copy = (t, ok) => { try { navigator.clipboard.writeText(t); flash(ok); } catch (e) { /* sem área de transferência */ } };
  const csv = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([wa.csv], { type: 'text/csv;charset=utf-8' })); a.download = 'lista-transmissao.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  React.useEffect(() => { if (id) cpApi('GET', '/api/admin/campaigns/' + id + '/preview').then(setPrev).catch(() => {}); }, []);
  const ro = sent;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div><button type="button" onClick={back} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 40, border: 0, background: 'none', color: 'var(--magenta-700)', font: '700 14px var(--font-sans)', cursor: 'pointer', padding: 0 }}><AdIco name="chevron-right" size={18} style={{ transform: 'rotate(180deg)' }} />Campanhas</button></div>
      <AdPageHeader title={id ? v.title || 'Campanha' : 'Nova campanha'} subtitle={sent ? 'Enviada em ' + cpDate(initial.sent) + '. Para outra mensagem, crie uma nova campanha.' : 'Escreva como você fala no WhatsApp. Use {nome} para o primeiro nome da cliente.'} />
      {!id && !v.body ? <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', alignSelf: 'center' }}>Começar de um modelo:</span>{CP_IDEAS.map(([t, s, b]) => <button key={t} type="button" onClick={() => setV({ ...v, title: t, subject: s, body: b })} style={{ minHeight: 36, padding: '0 14px', borderRadius: 999, border: '1px solid var(--border-soft)', background: 'var(--surface-card)', color: 'var(--text-body)', font: '700 13px var(--font-sans)', cursor: 'pointer' }}>{t}</button>)}</div> : null}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', gap: 16, alignItems: 'start' }}>
        <section style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <AdField label="Nome da campanha (só você vê)"><input value={v.title} disabled={ro} onChange={(e) => setV({ ...v, title: e.target.value.slice(0, 80) })} placeholder="Ex.: Cardápio de Natal" style={ad.input} /></AdField>
          <AdField label="Assunto do e-mail"><input value={v.subject} disabled={ro} onChange={(e) => setV({ ...v, subject: e.target.value.slice(0, 120) })} placeholder="Ex.: {nome}, o cardápio de Natal chegou" style={ad.input} /></AdField>
          <AdField label="Mensagem"><textarea value={v.body} disabled={ro} onChange={(e) => setV({ ...v, body: e.target.value.slice(0, 4000) })} rows={8} placeholder="Oi, {nome}! …" style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical' }} /></AdField>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 10 }}>
            <AdField label="Para quem"><select value={aud.segment} disabled={ro} onChange={(e) => setV({ ...v, audience: { segment: e.target.value, tag: aud.tag || (tags[0] || '') } })} style={ad.input}>{CP_SEGMENTS.map(([k, l]) => <option key={k} value={k} disabled={k === 'tag' && !tags.length}>{l}</option>)}</select></AdField>
            {aud.segment === 'tag' ? <AdField label="Etiqueta"><select value={aud.tag} disabled={ro} onChange={(e) => setV({ ...v, audience: { ...aud, tag: e.target.value } })} style={ad.input}>{tags.map((t) => <option key={t} value={t}>{t}</option>)}</select></AdField> : null}
          </div>
          <div role="status" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {count ? [['users', count.total + ' cliente(s)'], ['send', count.email + ' por e-mail'], ['message', count.whatsapp + ' no WhatsApp']].map(([ic, t]) => <span key={t} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 999, background: 'var(--adm-hover)', fontSize: 13, fontWeight: 700, color: 'var(--text-strong)' }}><AdIco name={ic} size={15} />{t}</span>) : null}
          </div>
          {err ? <span role="alert" style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--bad)' }}>{err}</span> : null}
          {msg ? <span role="status" style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--good)' }}>{msg}</span> : null}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {!ro ? <AdButton size="sm" variant="secondary" disabled={busy} onClick={save}>Salvar rascunho</AdButton> : null}
            <AdButton size="sm" disabled={busy || !count || !count.email} onClick={sendAll}>{sent ? 'Enviar para quem entrou depois' : 'Enviar por e-mail'}</AdButton>
            <AdButton size="sm" variant="secondary" disabled={busy || !count || !count.whatsapp} onClick={openWa}>Lista para WhatsApp</AdButton>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap', paddingTop: 10, borderTop: '1px solid var(--border-soft)' }}>
            <div style={{ flex: '1 1 200px' }}><AdField label="Enviar um teste para"><input type="email" value={testTo} onChange={(e) => setTestTo(e.target.value.slice(0, 120))} placeholder="seu@email.com" style={ad.input} /></AdField></div>
            <AdButton size="sm" variant="ghost" disabled={!/.+@.+\..+/.test(testTo)} onClick={test}>Enviar teste</AdButton>
          </div>
          {stats ? <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 13, fontWeight: 700 }}>{[['Enviados', stats.enviado, 'var(--good)'], ['Na fila', stats.pendente, 'var(--text-muted)'], ['Falharam', stats.falhou, 'var(--bad)']].map(([k, n, c]) => <span key={k} style={{ color: c }}>{k}: {n}</span>)}</div> : null}
        </section>
        <section style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <b style={{ color: 'var(--text-strong)' }}>Prévia do e-mail</b>
            <div role="group" aria-label="Tamanho da prévia" style={{ display: 'flex', gap: 4 }}>{[['cel', 'Celular'], ['pc', 'Computador']].map(([k, l]) => <button key={k} type="button" aria-pressed={view === k} onClick={() => setView(k)} style={{ minHeight: 34, padding: '0 12px', borderRadius: 999, border: '1px solid ' + (view === k ? 'var(--magenta-500)' : 'var(--border-soft)'), background: view === k ? 'var(--magenta-50)' : 'transparent', color: view === k ? 'var(--magenta-800)' : 'var(--text-body)', font: '700 12.5px var(--font-sans)', cursor: 'pointer' }}>{l}</button>)}</div>
          </div>
          {prev ? <>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Assunto: <b style={{ color: 'var(--text-strong)' }}>{prev.subject}</b></span>
            <div style={{ display: 'flex', justifyContent: 'center', background: 'var(--adm-hover)', borderRadius: 14, padding: 10 }}><iframe title="Prévia do e-mail" sandbox="" srcDoc={prev.html} style={{ width: view === 'cel' ? 360 : '100%', maxWidth: '100%', height: 460, border: 0, borderRadius: 10, background: '#fff' }} /></div>
          </> : <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Salve o rascunho para ver como o e-mail fica.</span>}
        </section>
      </div>
      {wa ? (
        <section style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <b style={{ color: 'var(--text-strong)' }}>Lista para a transmissão do WhatsApp Business ({wa.count})</b>
          <span style={{ fontSize: 13.5, lineHeight: 1.5 }}>No WhatsApp Business: Conversas → ⋮ → Nova transmissão, escolha estes contatos (precisam estar salvos na sua agenda) e cole a mensagem. Só aparecem clientes que aceitaram novidades e não pediram para parar.</span>
          <div style={{ maxHeight: 220, overflowY: 'auto', border: '1px solid var(--border-soft)', borderRadius: 12 }}>{wa.people.map((x) => <div key={x.phone} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '8px 12px', borderTop: '1px solid var(--border-soft)', fontSize: 14 }}><span>{x.name || 'Sem nome'}</span><span style={{ fontVariantNumeric: 'tabular-nums' }}>+{x.phone}</span></div>)}</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <AdButton size="sm" onClick={() => copy(wa.text, 'Mensagem copiada')}>Copiar mensagem</AdButton>
            <AdButton size="sm" variant="secondary" onClick={() => copy(wa.people.map((x) => x.name + ' +' + x.phone).join('\n'), 'Lista copiada')}>Copiar lista</AdButton>
            <AdButton size="sm" variant="ghost" onClick={csv}>Baixar CSV</AdButton>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function AdminCampaigns() {
  const [d, setD] = React.useState(null); const [err, setErr] = React.useState(''); const [edit, setEdit] = React.useState(null);
  const load = React.useCallback(() => cpApi('GET', '/api/admin/campaigns').then(setD).catch((e) => setErr(e.message)), []);
  React.useEffect(() => { load(); }, []);
  const [aud, setAud] = React.useState(null);
  React.useEffect(() => { cpApi('GET', '/api/admin/campaigns/audience?segment=todas').then(setAud).catch(() => {}); }, []);
  if (edit) return <CpEditor initial={edit === 'new' ? null : edit} tags={(d && d.tags) || []} mode={d && d.emailMode} back={() => { setEdit(null); load(); }} />;
  const del = (c) => window.confirmSave({ title: 'Apagar o rascunho "' + c.title + '"?', confirm: 'Apagar', saved: 'Apagado' }, () => cpApi('DELETE', '/api/admin/campaigns/' + c.id).then(load));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <AdPageHeader title="Campanhas" subtitle="Novidades por e-mail e lista para a transmissão do WhatsApp. Só para quem aceitou receber." actions={<AdButton icon="plus" onClick={() => setEdit('new')}>Nova campanha</AdButton>} />
      {err ? <div role="alert" style={{ ...ad.card, color: 'var(--bad)', fontWeight: 700 }}>{err}</div> : null}
      <div className="ad-kpis">
        <AdKpi area="menu" icon="users" label="Aceitam novidades" value={aud ? aud.total : '—'} hint="marcaram a caixinha ou ligaram em Meus pedidos" />
        <AdKpi area="sales" icon="send" label="Podem receber e-mail" value={aud ? aud.email : '—'} hint={d && d.emailMode === 'real' ? 'envio real ligado' : 'e-mail em modo de teste'} />
        <AdKpi area="care" icon="message" label="Lista do WhatsApp" value={aud ? aud.whatsapp : '—'} hint="sem quem pediu PARAR" />
      </div>
      {d && d.emailMode !== 'real' ? <div role="note" style={{ ...ad.card, display: 'flex', gap: 12, alignItems: 'flex-start', borderLeft: '4px solid var(--area-sales-ac)' }}><span style={{ color: 'var(--area-sales-fg)' }}><AdIco name="alert" size={20} /></span><span style={{ fontSize: 14, lineHeight: 1.5 }}>O envio de e-mail ainda está em <b>modo de teste</b>: as campanhas ficam registradas, mas só saem de verdade quando o domínio for verificado no Resend. A lista para o WhatsApp já funciona.</span></div> : null}
      {aud && !aud.total ? <div style={{ ...ad.card, fontSize: 14, lineHeight: 1.55 }}>Ainda ninguém aceitou receber novidades. A lista cresce com os próximos pedidos (caixinha <b>"Quero receber novidades"</b> no checkout) e com quem ligar a opção em "Meus pedidos". Avisar no Instagram que existe a lista ajuda.</div> : null}
      {d ? (d.items.length ? (
        <div style={{ ...ad.card, padding: 0, overflow: 'hidden' }}>
          {d.items.map((c) => (
            <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderTop: '1px solid var(--border-soft)', flexWrap: 'wrap' }}>
              <span style={{ width: 40, height: 40, borderRadius: 12, display: 'grid', placeItems: 'center', background: c.status === 'enviada' ? 'var(--good-bg)' : 'var(--adm-hover)', color: c.status === 'enviada' ? 'var(--good)' : 'var(--text-muted)', flex: 'none' }}><AdIco name={c.status === 'enviada' ? 'check' : 'send'} size={18} /></span>
              <span style={{ flex: '1 1 220px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}><b style={{ color: 'var(--text-strong)' }}>{c.title}</b><span style={{ fontSize: 13, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.subject}</span></span>
              <span style={{ fontSize: 13, fontWeight: 700, color: c.status === 'enviada' ? 'var(--good)' : 'var(--text-muted)' }}>{c.status === 'enviada' ? 'Enviada ' + cpDate(c.sent) + (c.counts ? ' · ' + c.counts.queued + ' e-mail(s)' : '') : 'Rascunho'}</span>
              <span style={{ display: 'flex', gap: 6 }}><AdButton size="sm" variant="secondary" onClick={() => setEdit(c)}>{c.status === 'enviada' ? 'Ver' : 'Editar'}</AdButton>{c.status !== 'enviada' ? <AdButton size="sm" variant="ghost" onClick={() => del(c)}>Apagar</AdButton> : null}</span>
            </div>
          ))}
        </div>
      ) : <div style={{ ...ad.card, textAlign: 'center', padding: '28px 16px', fontSize: 14, color: 'var(--text-muted)' }}>Nenhuma campanha ainda. Comece por "Nova campanha": há modelos prontos de Natal, saudade e pronta entrega.</div>) : !err ? <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Carregando…</span> : null}
    </div>
  );
}

window.AdminCampaigns = AdminCampaigns;
