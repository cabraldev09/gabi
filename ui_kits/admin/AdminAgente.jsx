const { Button: AgnButton, Icon: AgnIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

// Atendente de IA (pré-atendimento no WhatsApp). Tudo que muda o comportamento dela fica aqui, sem mexer em código.
const agnApi = async (method, url, body) => {
  const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FDT': '1' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) { /* sem corpo */ }
  if (!r.ok) throw Object.assign(new Error((j && j.error) || 'Erro ' + r.status), { status: r.status });
  return j;
};
const agnWhen = (iso) => { const d = new Date(iso); return Number.isNaN(+d) ? '' : d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); };
const agnPhone = (p) => (String(p).startsWith('web:') ? 'Chat do site' : /^55\d{2}9?\d{8}$/.test(p) ? `(${p.slice(2, 4)}) ${p.slice(4, -4)}-${p.slice(-4)}` : p);
const AGN_MODE = { ai: ['IA respondendo', 'var(--oliva-100)', 'var(--oliva-700)'], human: ['Com a equipe', 'var(--magenta-50)', 'var(--magenta-700)'], closed: ['Encerrada', 'var(--creme-200)', 'var(--text-muted)'] };

function AgnTabs({ tab, setTab, unread }) {
  const tabs = [['copilot', 'Responder no WhatsApp'], ['quick', 'Respostas prontas'], ['chats', 'Conversas' + (unread ? ` (${unread})` : '')], ['config', 'Ajustes'], ['test', 'Testar'], ['examples', 'Exemplos']];
  return <div role="tablist" style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', margin: '0 -16px', padding: '0 16px 2px' }}>{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} style={{ flex: 'none', whiteSpace: 'nowrap', height: 40, padding: '0 16px', borderRadius: 999, cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 14, border: tab === k ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-strong)', background: tab === k ? 'var(--magenta-50)' : 'var(--surface-page)', color: tab === k ? 'var(--magenta-700)' : 'var(--text-body)' }}>{l}</button>)}</div>;
}

function AgnConfig({ data, reload }) {
  const [c, setC] = React.useState(data.config);
  const [hist, setHist] = React.useState([]);
  const [msg, setMsg] = React.useState('');
  React.useEffect(() => { setC(data.config); }, [JSON.stringify(data.config)]);
  const loadHist = () => agnApi('GET', '/api/admin/agent/history').then((r) => setHist(r.items)).catch(() => {});
  React.useEffect(() => { loadHist(); }, []);
  const dirty = JSON.stringify(c) !== JSON.stringify(data.config);
  const save = () => window.confirmSave({ title: c.enabled ? 'Salvar e deixar a IA respondendo?' : 'Salvar ajustes?', text: c.enabled ? 'A atendente aparece no chat do site e responde sozinha (e no WhatsApp, se um dia a API oficial for ligada).' : undefined, changes: [(c.enabled ? 'Ligada' : 'Desligada') + ' · modelo ' + c.model, 'Instruções: ' + c.instructions.length + ' caracteres · conhecimento: ' + c.knowledge.length], saved: 'Ajustes da atendente salvos' }, async () => { await agnApi('PUT', '/api/admin/agent/config', { config: c }); await reload(); loadHist(); });
  const restore = (h) => window.confirmSave({ title: 'Voltar para a versão de ' + agnWhen(h.created_at) + '?', text: 'Os ajustes atuais serão substituídos (ficam no histórico).', confirm: 'Voltar a esta versão', saved: 'Versão restaurada' }, async () => { await agnApi('POST', '/api/admin/agent/restore', { id: h.id }); await reload(); loadHist(); });
  const set = (k) => (e) => setC({ ...c, [k]: e.target.value });
  const area = { ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical', fontFamily: 'var(--font-sans)' };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: 16, alignItems: 'start' }}>
      <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: 14, borderRadius: 14, background: c.enabled ? 'var(--oliva-100)' : 'var(--creme-200)' }}>
          <span><b style={{ color: 'var(--text-strong)' }}>Atendente {c.enabled ? 'ligada' : 'desligada'}</b><div style={{ fontSize: 13 }}>{c.enabled ? 'O chat "Tirar dúvidas" aparece no site e responde sozinho; quando precisa, manda a cliente para o seu WhatsApp.' : 'O chat do site fica escondido. O copiloto e as respostas prontas continuam funcionando.'}</div></span>
          <Toggle label="Ligar atendente" on={!!c.enabled} onChange={(v) => setC({ ...c, enabled: v })} />
        </div>
        {data.mode !== 'claude' ? <div role="alert" style={{ fontSize: 13.5, padding: 12, borderRadius: 12, background: 'var(--magenta-50)', color: 'var(--magenta-700)', fontWeight: 700 }}>Falta a chave da IA no servidor (<code>ANTHROPIC_API_KEY</code>). Sem ela a atendente só encaminha as conversas para a equipe.</div> : null}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 12 }}>
          <AdField label="Nome da atendente"><input style={ad.input} value={c.name} onChange={set('name')} maxLength={40} /></AdField>
          <AdField label="Modelo"><select style={ad.input} value={c.model} onChange={set('model')}>{data.models.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></AdField>
          <AdField label="Cuidado ao pensar"><select style={ad.input} value={c.effort} onChange={set('effort')}><option value="low">Rápida (recomendado)</option><option value="medium">Equilibrada</option><option value="high">Detalhista (mais lenta)</option></select></AdField>
        </div>
        <AdField label="Como ela deve se comportar (tom, o que fazer e o que não fazer)"><textarea style={{ ...area, minHeight: 190 }} value={c.instructions} onChange={set('instructions')} maxLength={6000} /></AdField>
        <AdField label="O que ela precisa saber da confeitaria (prazos, regras, perguntas frequentes)"><textarea style={{ ...area, minHeight: 150 }} value={c.knowledge} onChange={set('knowledge')} maxLength={12000} placeholder="Ex.: Fazemos bolo sem lactose com 72 h de antecedência. Não fazemos pasta americana." /></AdField>
        <AdField label="Palavras que passam a conversa direto para a equipe (separe por vírgula)"><input style={ad.input} value={(c.handoffWords || []).join(', ')} onChange={(e) => setC({ ...c, handoffWords: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })} /></AdField>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 12 }}>
          <AdField label="Respostas da IA por conversa (depois, passa para a equipe)"><input style={ad.input} inputMode="numeric" value={c.maxAiReplies} onChange={(e) => setC({ ...c, maxAiReplies: e.target.value.replace(/\D/g, '').slice(0, 2) })} /></AdField>
          <AdField label="Limite de respostas da IA por dia (custo)"><input style={ad.input} inputMode="numeric" value={c.dailyLimit} onChange={(e) => setC({ ...c, dailyLimit: e.target.value.replace(/\D/g, '').slice(0, 4) })} /></AdField>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}><AgnButton icon="check" disabled={!dirty} onClick={save}>Salvar ajustes</AgnButton>{dirty ? <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Alterações ainda não salvas. Use a aba <b>Testar</b> depois de salvar.</span> : null}</div>
        {msg ? <span role="status">{msg}</span> : null}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <b style={{ color: 'var(--text-strong)' }}>Como melhorar a atendente com o tempo</b>
          <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.6 }}>
            <li>Em <b>Conversas</b>, marque respostas erradas e escreva a resposta certa: ela vira um exemplo aprovado.</li>
            <li>Notou uma dúvida que se repete? Acrescente em <b>O que ela precisa saber</b>.</li>
            <li>Mudou prazo, preço ou regra? Atualize aqui e teste em <b>Testar</b> antes de ligar.</li>
            <li>Piorou? Volte a uma versão anterior no histórico ao lado.</li>
          </ol>
        </div>
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <b style={{ color: 'var(--text-strong)' }}>O que ela pode consultar</b>
          {data.tools.map((t) => <div key={t.name} style={{ fontSize: 13.5 }}><b>{t.name.replace(/_/g, ' ')}</b><div style={{ color: 'var(--text-muted)' }}>{t.description}</div></div>)}
          <details style={{ fontSize: 13.5 }}><summary style={{ cursor: 'pointer', fontWeight: 700 }}>Regras fixas (não editáveis)</summary><pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font-sans)', margin: '8px 0 0', color: 'var(--text-body)' }}>{data.fixedRules}</pre></details>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Respostas da IA hoje: {data.repliesToday}</span>
        </div>
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 320, overflow: 'auto' }}>
          <b style={{ color: 'var(--text-strong)' }}>Histórico de versões</b>
          {hist.length ? hist.map((h, i) => <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', fontSize: 13.5 }}><span>{agnWhen(h.created_at)} · {h.author || '—'}{i === 0 ? ' (atual)' : ''}</span>{i ? <button onClick={() => restore(h)} style={{ border: 'none', background: 'none', color: 'var(--magenta-500)', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>Voltar a esta</button> : null}</div>) : <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>Nenhuma alteração salva ainda.</span>}
        </div>
      </div>
    </div>
  );
}

function AgnTest({ data, reload }) {
  const [msgs, setMsgs] = React.useState([]);
  const [text, setText] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState('');
  const send = async (e) => {
    e.preventDefault(); const t = text.trim(); if (!t || busy) return;
    const next = [...msgs, { role: 'customer', text: t }]; setMsgs(next); setText(''); setBusy(true); setErr('');
    try { const r = await agnApi('POST', '/api/admin/agent/test', { messages: next, phone: '5569999990000' }); setMsgs([...next, { role: 'ai', text: r.text || '(a IA decidiu passar para a equipe)', handoff: r.handoff, tools: r.tools, usage: r.usage }]); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const saveExample = (i) => { const q = [...msgs.slice(0, i)].reverse().find((m) => m.role === 'customer'); if (!q) return; const fix = window.prompt('Escreva a resposta certa para esta pergunta:', msgs[i].text); if (fix) agnApi('POST', '/api/admin/agent/examples', { question: q.text, answer: fix }).then(reload).then(() => window.FDT_SERVER.toast('Exemplo salvo. A atendente passa a seguir essa resposta.')); };
  const bubble = (m) => ({ alignSelf: m.role === 'customer' ? 'flex-end' : 'flex-start', maxWidth: '86%', padding: '10px 14px', borderRadius: 16, fontSize: 15, lineHeight: 1.5, whiteSpace: 'pre-wrap', background: m.role === 'customer' ? '#DCF8C6' : 'var(--surface-card)', border: '1px solid var(--border-soft)' });
  return (
    <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 720 }}>
      <span style={{ fontSize: 14 }}>Escreva como se fosse a cliente. Nada é enviado por WhatsApp e nada é gravado como conversa. {data.mode !== 'claude' ? <b style={{ color: 'var(--magenta-700)' }}>Falta a chave ANTHROPIC_API_KEY no servidor.</b> : null}</span>
      <div aria-live="polite" style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 220, maxHeight: 420, overflow: 'auto', padding: 12, borderRadius: 14, background: 'var(--creme-200)' }}>
        {msgs.length ? msgs.map((m, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: m.role === 'customer' ? 'flex-end' : 'flex-start' }}>
            <div style={bubble(m)}>{m.text}</div>
            {m.role === 'ai' ? <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {m.tools && m.tools.length ? <span>Consultou: {m.tools.map((t) => t.tool.replace(/_/g, ' ')).join(', ')}</span> : null}
              {m.handoff ? <b style={{ color: 'var(--magenta-700)' }}>Passaria para a equipe: {m.handoff}</b> : null}
              <button onClick={() => saveExample(i)} style={{ border: 'none', background: 'none', color: 'var(--magenta-500)', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}>Corrigir esta resposta</button>
            </div> : null}
          </div>
        )) : <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Experimente: "Quanto custa um bolo?", "Vocês entregam no Aeroclube?", "Tem para sexta?", "Sou alérgica a nozes".</span>}
        {busy ? <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>A atendente está pensando…</span> : null}
      </div>
      {err ? <span role="alert" style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--magenta-700)' }}>{err}</span> : null}
      <form onSubmit={send} style={{ display: 'flex', gap: 8 }}>
        <input style={ad.input} value={text} onChange={(e) => setText(e.target.value)} placeholder="Mensagem da cliente" maxLength={1000} aria-label="Mensagem da cliente" />
        <AgnButton type="submit" disabled={busy || !text.trim()}>Enviar</AgnButton>
        <AgnButton type="button" variant="ghost" onClick={() => setMsgs([])}>Limpar</AgnButton>
      </form>
    </div>
  );
}

function AgnChats({ reload, sim }) {
  const [simP, setSimP] = React.useState('(69) 99999-0000'); const [simT, setSimT] = React.useState('');
  const [list, setList] = React.useState([]);
  const [sel, setSel] = React.useState(null);
  const [thread, setThread] = React.useState(null);
  const [reply, setReply] = React.useState('');
  const [fixing, setFixing] = React.useState(null);
  const [fix, setFix] = React.useState('');
  const loadList = React.useCallback(() => agnApi('GET', '/api/admin/agent/conversations').then((r) => setList(r.items)).catch(() => {}), []);
  const loadThread = React.useCallback((id) => agnApi('GET', '/api/admin/agent/conversations/' + id).then(setThread).catch(() => {}), []);
  React.useEffect(() => { loadList(); const t = setInterval(() => { loadList(); if (sel) loadThread(sel); }, 4000); return () => clearInterval(t); }, [sel]);
  React.useEffect(() => { if (sel) loadThread(sel); }, [sel]);
  const act = (p, body) => agnApi('POST', `/api/admin/agent/conversations/${sel}/${p}`, body).then(() => { loadThread(sel); loadList(); reload(); }).catch((e) => window.FDT_SERVER.toast(e.message, true));
  const verdict = (m, v, correction) => agnApi('POST', `/api/admin/agent/messages/${m.id}/verdict`, { verdict: v, correction }).then(() => { setFixing(null); setFix(''); loadThread(sel); reload(); window.FDT_SERVER.toast(correction ? 'Correção salva como exemplo.' : 'Obrigada! Marcado.'); });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    {sim ? <form onSubmit={(e) => { e.preventDefault(); if (simT.trim()) agnApi('POST', '/api/admin/agent/simulate', { from: simP, text: simT }).then(() => { setSimT(''); loadList(); }).catch((x) => window.FDT_SERVER.toast(x.message, true)); }} style={{ ...ad.card, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
      <AdField label="Simular mensagem recebida (WhatsApp em modo simulado)"><input style={{ ...ad.input, width: 170 }} value={simP} onChange={(e) => setSimP(e.target.value)} aria-label="Telefone da cliente" /></AdField>
      <input style={{ ...ad.input, flex: 1, minWidth: 200 }} value={simT} onChange={(e) => setSimT(e.target.value)} placeholder="O que a cliente escreveu" aria-label="Mensagem simulada" maxLength={1000} />
      <AgnButton type="submit" disabled={!simT.trim()}>Simular</AgnButton>
    </form> : null}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 16, alignItems: 'start' }}>
      <div style={{ ...ad.card, padding: 0, overflow: 'hidden' }}>
        {list.length ? list.map((c) => { const m = AGN_MODE[c.mode]; return (
          <button key={c.id} onClick={() => setSel(c.id)} aria-pressed={sel === c.id} style={{ width: '100%', textAlign: 'left', padding: '12px 16px', border: 'none', borderBottom: '1px solid var(--border-soft)', background: sel === c.id ? 'var(--magenta-50)' : 'transparent', cursor: 'pointer', fontFamily: 'var(--font-sans)', display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}><b style={{ color: 'var(--text-strong)' }}>{agnPhone(c.phone)}</b><span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{agnWhen(c.last_at)}</span></span>
            <span style={{ fontSize: 13.5, color: 'var(--text-body)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.last_body}</span>
            <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}><span style={{ fontSize: 11.5, fontWeight: 800, padding: '2px 8px', borderRadius: 999, background: m[1], color: m[2] }}>{m[0]}</span>{c.unread ? <span style={{ fontSize: 11.5, fontWeight: 800, color: '#fff', background: 'var(--magenta-500)', borderRadius: 999, padding: '2px 8px' }}>{c.unread} nova(s)</span> : null}</span>
          </button>); }) : <div style={{ padding: 20, fontSize: 14, color: 'var(--text-muted)' }}>Nenhuma conversa ainda. Quando alguém escrever para o WhatsApp da loja, aparece aqui.</div>}
      </div>
      <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12, minHeight: 240 }}>
        {thread ? (<>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <b style={{ color: 'var(--text-strong)' }}>{agnPhone(thread.conversation.phone)}</b>
            <span style={{ display: 'flex', gap: 8 }}>
              {thread.conversation.mode !== 'human' ? <AgnButton size="sm" variant="secondary" onClick={() => act('mode', { mode: 'human' })}>Assumir conversa</AgnButton> : <AgnButton size="sm" variant="secondary" onClick={() => act('mode', { mode: 'ai' })}>Devolver para a IA</AgnButton>}
              {thread.conversation.mode !== 'closed' ? <AgnButton size="sm" variant="ghost" onClick={() => act('mode', { mode: 'closed' })}>Encerrar</AgnButton> : null}
            </span>
          </div>
          {thread.conversation.handoff_reason ? <div style={{ fontSize: 13.5, padding: 10, borderRadius: 12, background: 'var(--magenta-50)', color: 'var(--magenta-700)', fontWeight: 700 }}>Passou para a equipe: {thread.conversation.handoff_reason}</div> : null}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 420, overflow: 'auto', padding: 12, borderRadius: 14, background: 'var(--creme-200)' }}>
            {thread.messages.map((m) => (
              <div key={m.id} style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: m.role === 'customer' ? 'flex-start' : 'flex-end' }}>
                <div style={{ maxWidth: '88%', padding: '8px 12px', borderRadius: 14, fontSize: 14.5, lineHeight: 1.45, whiteSpace: 'pre-wrap', background: m.role === 'customer' ? 'var(--surface-card)' : m.role === 'system' ? 'var(--creme-300, #EAD3B2)' : m.role === 'human' ? '#CFE8FF' : '#DCF8C6', border: '1px solid var(--border-soft)' }}>{m.body}</div>
                <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{{ customer: 'Cliente', ai: 'IA', human: 'Equipe', system: 'Sistema' }[m.role]} · {agnWhen(m.created_at)}{m.tools && m.tools.calls && m.tools.calls.length ? ' · consultou ' + m.tools.calls.map((t) => t.tool.replace(/_/g, ' ')).join(', ') : ''}</span>
                {m.role === 'ai' ? (fixing === m.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: 'min(100%, 380px)' }}>
                    <textarea style={{ ...ad.input, height: 'auto', padding: 10, minHeight: 80 }} value={fix} onChange={(e) => setFix(e.target.value)} placeholder="Escreva a resposta certa" maxLength={1500} aria-label="Resposta certa" />
                    <span style={{ display: 'flex', gap: 8 }}><AgnButton size="sm" disabled={!fix.trim()} onClick={() => verdict(m, 'bad', fix.trim())}>Salvar correção</AgnButton><AgnButton size="sm" variant="ghost" onClick={() => setFixing(null)}>Cancelar</AgnButton></span>
                  </div>
                ) : (
                  <span style={{ display: 'flex', gap: 10, fontSize: 12.5 }}>
                    {m.verdict ? <b style={{ color: m.verdict === 'good' ? 'var(--oliva-700)' : 'var(--magenta-700)' }}>{m.verdict === 'good' ? 'Marcada como boa' : m.correction ? 'Corrigida' : 'Marcada como ruim'}</b> : null}
                    <button onClick={() => verdict(m, 'good')} style={{ border: 'none', background: 'none', color: 'var(--oliva-700)', fontWeight: 700, cursor: 'pointer' }}>Resposta boa</button>
                    <button onClick={() => { setFixing(m.id); setFix(m.correction || ''); }} style={{ border: 'none', background: 'none', color: 'var(--magenta-500)', fontWeight: 700, cursor: 'pointer' }}>Corrigir</button>
                  </span>
                )) : null}
              </div>))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); const t = reply.trim(); if (t) { setReply(''); act('reply', { text: t }); } }} style={{ display: 'flex', gap: 8 }}>
            <input style={ad.input} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Responder pelo WhatsApp (a IA para de responder nesta conversa)" maxLength={1500} aria-label="Resposta da equipe" />
            <AgnButton type="submit" disabled={!reply.trim()}>Enviar</AgnButton>
          </form>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Texto livre só chega se a cliente escreveu nas últimas 24 h (regra do WhatsApp).</span>
        </>) : <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Escolha uma conversa ao lado.</span>}
      </div>
    </div>
    </div>
  );
}

function AgnExamples({ data, reload }) {
  const [q, setQ] = React.useState(''); const [a, setA] = React.useState('');
  const add = (e) => { e.preventDefault(); agnApi('POST', '/api/admin/agent/examples', { question: q, answer: a }).then(() => { setQ(''); setA(''); reload(); }).catch((x) => window.FDT_SERVER.toast(x.message, true)); };
  const toggle = (x) => agnApi('PATCH', '/api/admin/agent/examples/' + x.id, { active: !x.active }).then(reload);
  const del = (x) => window.confirmSave({ title: 'Excluir este exemplo?', confirm: 'Excluir', tone: 'danger', saved: 'Exemplo excluído' }, () => agnApi('DELETE', '/api/admin/agent/examples/' + x.id).then(reload));
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 16, alignItems: 'start' }}>
      <form onSubmit={add} style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <b style={{ color: 'var(--text-strong)' }}>Ensinar uma resposta</b>
        <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>Exemplos aprovados entram nas instruções da atendente (os 20 mais recentes e ativos).</span>
        <AdField label="Quando a cliente perguntar"><input style={ad.input} value={q} onChange={(e) => setQ(e.target.value)} maxLength={600} /></AdField>
        <AdField label="A atendente responde"><textarea style={{ ...ad.input, height: 'auto', padding: 10, minHeight: 100 }} value={a} onChange={(e) => setA(e.target.value)} maxLength={1500} /></AdField>
        <div><AgnButton type="submit" icon="plus" disabled={!q.trim() || !a.trim()}>Adicionar exemplo</AgnButton></div>
      </form>
      <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <b style={{ color: 'var(--text-strong)' }}>Exemplos aprovados ({data.examples.length})</b>
        {data.examples.length ? data.examples.map((x) => (
          <div key={x.id} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--border-soft)', opacity: x.active ? 1 : .55, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 13.5 }}><b>Pergunta:</b> {x.question}</span>
            <span style={{ fontSize: 13.5 }}><b>Resposta:</b> {x.answer}</span>
            <span style={{ display: 'flex', gap: 14, fontSize: 12.5 }}><button onClick={() => toggle(x)} style={{ border: 'none', background: 'none', color: 'var(--magenta-500)', fontWeight: 700, cursor: 'pointer' }}>{x.active ? 'Desativar' : 'Ativar'}</button><button onClick={() => del(x)} style={{ border: 'none', background: 'none', color: 'var(--text-muted)', fontWeight: 700, cursor: 'pointer' }}>Excluir</button></span>
          </div>)) : <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Nenhum exemplo ainda. Corrija respostas em Conversas ou em Testar, e elas aparecem aqui.</span>}
      </div>
    </div>
  );
}

function AgnNoKey() {
  return (
    <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 8, background: 'var(--magenta-50)', borderColor: 'var(--magenta-100)' }}>
      <b style={{ color: 'var(--magenta-800)' }}>A IA ainda não está ligada no servidor</b>
      <span style={{ fontSize: 14 }}>Para ativar: crie uma chave em console.anthropic.com e coloque em <b>ANTHROPIC_API_KEY</b> nas variáveis de ambiente da Vercel (Settings → Environment Variables) e publique de novo. As respostas prontas funcionam sem a chave.</span>
    </div>
  );
}

function AgnCopilot({ data, reload }) {
  const [msg, setMsg] = React.useState(''); const [phone, setPhone] = React.useState(''); const [ctx, setCtx] = React.useState('');
  const [busy, setBusy] = React.useState(false); const [out, setOut] = React.useState(null); const [edit, setEdit] = React.useState('');
  const [showCtx, setShowCtx] = React.useState(false);
  const noKey = data.mode === 'sem-chave';
  const gen = () => { setBusy(true); setOut(null); agnApi('POST', '/api/admin/agent/draft', { text: msg, phone, context: ctx }).then((r) => { setOut(r); setEdit(r.text || ''); }).catch((e) => window.FDT_SERVER.toast(e.message, true)).finally(() => setBusy(false)); };
  const digits = phone.replace(/\D/g, ''); const num = digits.length >= 10 ? (digits.length <= 11 ? '55' + digits : digits) : '';
  const waUrl = num && edit.trim() ? 'https://wa.me/' + num + '?text=' + encodeURIComponent(edit.trim()) : '';
  const copy = () => { try { navigator.clipboard.writeText(edit.trim()); window.FDT_SERVER.toast('Resposta copiada. Cole no WhatsApp.'); } catch (e) { window.FDT_SERVER.toast('Não consegui copiar. Selecione o texto e copie.', true); } };
  const saveExample = () => agnApi('POST', '/api/admin/agent/examples', { question: msg, answer: edit.trim() }).then(() => { window.FDT_SERVER.toast('Salvo como exemplo: a IA vai seguir esse jeito de responder.'); reload(); }).catch((e) => window.FDT_SERVER.toast(e.message, true));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {noKey ? <AgnNoKey /> : null}
      <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Cole aqui a mensagem que a cliente mandou no WhatsApp. A IA escreve a resposta com o cardápio, a agenda e o frete de verdade. Você revisa e envia pelo seu WhatsApp. Nada é enviado sozinho.</span>
        <AdField label="Mensagem da cliente"><textarea value={msg} onChange={(e) => setMsg(e.target.value.slice(0, 1500))} rows={4} placeholder="Ex.: Oi! Vocês fazem bolo de cenoura para sábado? Entrega no Aeroclube?" style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical' }} /></AdField>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12 }}>
          <AdField label="WhatsApp da cliente (opcional)"><input style={ad.input} inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value.slice(0, 20))} placeholder="(69) 99999-0000" /></AdField>
        </div>
        <span style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: -6 }}>Com o número, a IA consegue ver os pedidos dessa cliente e o botão abre a conversa dela já com o texto.</span>
        {showCtx ? <AdField label="Mensagens anteriores (opcional)"><textarea value={ctx} onChange={(e) => setCtx(e.target.value.slice(0, 2000))} rows={3} placeholder="Cole o que já foi conversado, se ajudar" style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical' }} /></AdField> : <button type="button" onClick={() => setShowCtx(true)} style={{ alignSelf: 'flex-start', minHeight: 40, border: 0, background: 'none', padding: 0, color: 'var(--magenta-700)', font: '700 14px var(--font-sans)', cursor: 'pointer' }}>+ Colar conversa anterior</button>}
        <div><AgnButton icon="arrow-right" disabled={noKey || busy || !msg.trim()} onClick={gen}>{busy ? 'Escrevendo…' : 'Gerar resposta'}</AgnButton></div>
      </div>
      {out ? (
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {out.handoff ? <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--magenta-800)', background: 'var(--magenta-50)', padding: '10px 12px', borderRadius: 10 }}>A IA recomenda que você responda pessoalmente: {out.handoff}</div> : null}
          {out.text ? <>
            <AdField label="Resposta sugerida (pode editar)"><textarea value={edit} onChange={(e) => setEdit(e.target.value)} rows={5} style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical' }} /></AdField>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {waUrl ? <a href={waUrl} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, padding: '0 18px', borderRadius: 999, background: 'var(--action-whatsapp)', color: '#fff', fontWeight: 800, fontSize: 14, textDecoration: 'none' }}><AgnIcon name="brand-whatsapp" size={18} />Abrir no WhatsApp</a> : null}
              <AgnButton variant="secondary" onClick={copy}>Copiar resposta</AgnButton>
              {edit.trim() !== out.text ? <AgnButton variant="ghost" onClick={saveExample}>Salvar minha versão como exemplo</AgnButton> : null}
            </div>
            {out.tools && out.tools.length ? <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Consultou: {out.tools.map((t) => ({ consultar_cardapio: 'cardápio', verificar_data: 'agenda', calcular_entrega: 'frete iFood', consultar_pedido: 'pedido', transferir_para_humana: 'equipe' }[t.tool] || t.tool)).join(', ')}</span> : null}
          </> : null}
        </div>
      ) : null}
    </div>
  );
}

function AgnQuick() {
  const store = window.useFdtStore();
  const shop = store.shop || {};
  const site = location.origin + '/';
  const brl = (n) => 'R$ ' + Number(n).toFixed(2).replace('.', ',');
  const byCat = {};
  (store.products || []).filter((p) => p.active !== false && !p.soldOut).forEach((p) => { (byCat[p.cat] = byCat[p.cat] || []).push(p); });
  const menu = Object.keys(byCat).map((c) => c + ':\n' + byCat[c].map((p) => '• ' + p.name + ' — a partir de ' + brl(Math.min(...(p.sizes || [{ price: 0 }]).map((s) => s.price)))).join('\n')).join('\n\n');
  const items = [
    ['Saudação (mensagem de boas-vindas do WhatsApp Business)', 'Oi! Que bom que você chamou a Flor de Tangerina. A gente faz bolos, doces e sobremesas sob encomenda, com ' + '48 h de antecedência. O cardápio e os pedidos ficam no site: ' + site + ' Se preferir, me conta o que você procura que eu te ajudo.'],
    ['Ausência (fora do horário)', 'Oi! Agora estamos fora do horário de atendimento (' + (shop.hours || '9h às 18h') + '). Você pode ver o cardápio e fazer o pedido pelo site a qualquer hora: ' + site + ' Amanhã a gente responde por aqui.'],
    ['/cardapio', 'Nosso cardápio de hoje:\n\n' + menu + '\n\nPara pedir é só escolher no site: ' + site],
    ['/prazo', 'As encomendas pedem 48 h de antecedência (alguns itens de Natal, um pouco mais). No site você escolhe o dia e só aparecem as datas que ainda dão tempo: ' + site],
    ['/entrega', 'Entregamos em Porto Velho por motoboy do iFood. O valor é calculado pelo seu CEP no site, na hora do pedido. A retirada no ateliê (' + (shop.address || 'Total Ville 2, Aeroclube') + ') é grátis.'],
    ['/pagamento', 'O pagamento é pelo site, com Pix ou cartão de crédito, processado com segurança pelo Efí Bank. O pedido entra na agenda assim que o pagamento é confirmado.'],
    ['/natal', 'As encomendas de Natal vão até ' + (shop.cutoff || '20/12') + '. Os panetones e as cestas são feitos em pouca quantidade, então vale garantir logo: ' + site],
  ];
  const copy = (t) => { try { navigator.clipboard.writeText(t); window.FDT_SERVER.toast('Copiado. Cole no WhatsApp Business.'); } catch (e) { window.FDT_SERVER.toast('Não consegui copiar.', true); } };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Textos prontos montados com o seu cardápio e as suas configurações. No app WhatsApp Business: Ferramentas comerciais → Mensagem de saudação, Mensagem de ausência e Respostas rápidas (o atalho, como /cardapio, você digita na conversa).</span>
      {items.map(([t, body]) => (
        <div key={t} style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}><b style={{ color: 'var(--text-strong)' }}>{t}</b><AgnButton size="sm" variant="secondary" onClick={() => copy(body)}>Copiar</AgnButton></div>
          <div style={{ fontSize: 14, lineHeight: 1.55, whiteSpace: 'pre-wrap', color: 'var(--text-body)', background: 'var(--surface-page)', borderRadius: 10, padding: 12 }}>{body}</div>
        </div>
      ))}
    </div>
  );
}

function AdminAgente() {
  const [data, setData] = React.useState(null);
  const [tab, setTab] = React.useState('copilot');
  const [err, setErr] = React.useState('');
  const [unread, setUnread] = React.useState(0);
  const reload = React.useCallback(() => agnApi('GET', '/api/admin/agent').then(setData).catch((e) => setErr(e.message)), []);
  React.useEffect(() => { reload(); }, []);
  React.useEffect(() => { const f = () => agnApi('GET', '/api/admin/agent/conversations').then((r) => setUnread(r.items.filter((c) => c.unread).length)).catch(() => {}); f(); const t = setInterval(f, 6000); return () => clearInterval(t); }, []);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <AdPageHeader title="Atendente IA" subtitle={'Sem a API oficial do WhatsApp: a IA responde no chat do site (' + (data && data.config.enabled && data.mode !== 'sem-chave' ? 'ligado' : 'desligado') + ') e escreve respostas para você enviar pelo seu WhatsApp Business.'} />
      {err ? <div role="alert" style={{ ...ad.card, color: 'var(--magenta-700)', fontWeight: 700 }}>{err}</div> : null}
      {data ? (<>
        <AgnTabs tab={tab} setTab={setTab} unread={unread} />
        {tab === 'copilot' ? <AgnCopilot data={data} reload={reload} /> : tab === 'quick' ? <AgnQuick /> : tab === 'config' ? <AgnConfig data={data} reload={reload} /> : tab === 'test' ? <AgnTest data={data} reload={reload} /> : tab === 'chats' ? <AgnChats reload={reload} sim={data.whatsapp === 'mock'} /> : <AgnExamples data={data} reload={reload} />}
      </>) : !err ? <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Carregando…</span> : null}
    </div>
  );
}

window.AdminAgente = AdminAgente;
