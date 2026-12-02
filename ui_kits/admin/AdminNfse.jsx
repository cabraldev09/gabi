// Notas fiscais de serviço (NFS-e padrão nacional) emitidas direto na Receita, com o certificado e-CNPJ A1.
const { Button: NfButton, Icon: NfIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const nfApi = async (method, url, body) => {
  const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FDT': '1' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) { /* sem corpo */ }
  if (!r.ok) throw new Error((j && j.error) || 'Erro ' + r.status);
  return j;
};
const NF_STATUS = {
  autorizada: { label: 'Autorizada', fg: 'var(--oliva-700)', bg: 'var(--oliva-100)', icon: 'check' },
  rejeitada: { label: 'Recusada', fg: 'var(--magenta-800)', bg: 'var(--magenta-50)', icon: 'x' },
  verificar: { label: 'Conferir', fg: '#8a5a00', bg: '#FFF2D6', icon: 'clock' },
  enviando: { label: 'Enviando', fg: 'var(--text-body)', bg: 'var(--adm-hover)', icon: 'clock' },
  cancelada: { label: 'Cancelada', fg: 'var(--text-muted)', bg: 'var(--adm-hover)', icon: 'x' },
};
const nfDate = (iso) => (iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const nfBrl = (v) => window.FDT_brl(v);
const nfNum = (s) => Number(String(s || '').replace(/\./g, '').replace(',', '.'));
const NF_CSS = `
.nf-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
@media (max-width:900px){.nf-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
.nf-kpi{background:var(--surface-card);border:1px solid var(--border-soft);border-radius:18px;padding:16px 18px;display:flex;flex-direction:column;gap:4px;box-shadow:0 1px 2px rgba(40,28,18,.04),0 6px 20px rgba(40,28,18,.04)}
.nf-kpi span{font-size:12.5px;font-weight:700;color:var(--text-muted)}.nf-kpi b{font-size:24px;color:var(--text-strong);letter-spacing:-.01em;font-variant-numeric:tabular-nums;white-space:nowrap}
.nf-seg{display:inline-flex;padding:4px;border-radius:14px;background:var(--adm-hover);gap:2px}
.nf-seg button{min-height:40px;padding:0 16px;border:0;border-radius:11px;background:none;font:700 14px var(--font-sans);color:var(--text-muted);cursor:pointer;white-space:nowrap}
.nf-seg button[aria-selected=true]{background:var(--surface-card);color:var(--text-strong);box-shadow:0 2px 8px rgba(40,28,18,.1)}
.nf-row{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:14px;align-items:center;padding:14px 18px;border-top:1px solid var(--border-soft)}
.nf-row:first-child{border-top:0}
.nf-ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center}
.nf-acts{grid-column:2/-1;display:flex;gap:6px;flex-wrap:wrap}
.nf-act{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 12px;border-radius:999px;border:1px solid var(--border-soft);background:var(--surface-card);font:700 13px var(--font-sans);color:var(--text-body);cursor:pointer;text-decoration:none}
.nf-act:hover{border-color:var(--magenta-200);color:var(--magenta-700)}
.nf-act.is-danger:hover{color:var(--magenta-800);background:var(--magenta-50)}
.nf-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}.nf-chips::-webkit-scrollbar{display:none}
.nf-chip{flex:none;min-height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--border-soft);background:var(--surface-card);font:700 13px var(--font-sans);color:var(--text-body);cursor:pointer;white-space:nowrap}
.nf-chip[aria-pressed=true]{background:var(--magenta-50);border-color:var(--magenta-500);color:var(--magenta-800)}
.nf-bar{height:8px;border-radius:999px;background:var(--adm-hover);overflow:hidden}.nf-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,var(--chart-1),var(--chart-2));transition:width .5s cubic-bezier(.16,1,.3,1)}
.nf-step{display:grid;grid-template-columns:32px minmax(0,1fr);gap:12px;align-items:start;padding:14px 0;border-top:1px solid var(--border-soft)}
.nf-step:first-of-type{border-top:0}
.nf-dot{width:32px;height:32px;border-radius:999px;display:grid;place-items:center;font-weight:800;font-size:13px}
@media (max-width:560px){.nf-row{grid-template-columns:40px minmax(0,1fr);padding:14px}.nf-row>.nf-val{grid-column:2;justify-self:start}.nf-ic{width:40px;height:40px}}
`;
function useNfCss() { React.useEffect(() => { if (document.getElementById('nf-css')) return; const s = document.createElement('style'); s.id = 'nf-css'; s.textContent = NF_CSS; document.head.appendChild(s); }, []); }

// resumo imprimível da nota (a Receita desligou o PDF oficial; o XML autorizado é o documento que vale)
function printNota(n, cfg, cert) {
  const w = window.open('', '_blank', 'width=720,height=900'); if (!w) return;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>NFS-e ${esc(n.numero || n.nDps)}</title><style>body{font:14px/1.5 system-ui,sans-serif;color:#222;margin:32px;max-width:640px}h1{font-size:20px;margin:0 0 4px}small{color:#666}table{width:100%;border-collapse:collapse;margin-top:16px}td{border:1px solid #ccc;padding:8px;vertical-align:top}td:first-child{width:34%;color:#555}.k{font-family:monospace;word-break:break-all}.warn{margin-top:16px;padding:10px;border:1px dashed #999;font-size:12px;color:#555}@media print{button{display:none}}</style></head><body>
    <h1>Nota Fiscal de Serviço Eletrônica (NFS-e)</h1><small>${n.env === 'producao' ? 'Ambiente de produção' : 'HOMOLOGAÇÃO: SEM VALOR FISCAL'} · ${esc(n.status === 'cancelada' ? 'CANCELADA' : 'Autorizada')}</small>
    <table><tr><td>Número</td><td>${esc(n.numero || '-')}</td></tr><tr><td>Chave de acesso</td><td class="k">${esc(n.chave || '-')}</td></tr>
    <tr><td>Emissão</td><td>${esc(nfDate(n.createdAt))}</td></tr><tr><td>Prestador</td><td>${esc(cert ? cert.holder : '')}<br>CNPJ ${esc(cert ? cert.cnpj : '')} · MEI · Porto Velho/RO</td></tr>
    <tr><td>Tomador</td><td>${esc(n.tomador || 'Não identificado')}</td></tr><tr><td>Serviço</td><td>${esc(cfg.cTribNac)} · ${esc(n.descricao || '').replace(/\n/g, '<br>')}</td></tr>
    <tr><td>Valor do serviço</td><td><b>${esc(nfBrl(n.valor))}</b></td></tr><tr><td>DPS</td><td>Série ${esc(n.serie)} · nº ${esc(n.nDps)}</td></tr></table>
    <p class="warn">Resumo para conferência. A NFS-e válida é o arquivo XML autorizado pela Receita; a cliente pode consultá-la pela chave de acesso em nfse.gov.br.</p>
    <button onclick="print()">Imprimir ou salvar em PDF</button></body></html>`);
  w.document.close();
}

function NfNote({ n, d, busy, run }) {
  const st = NF_STATUS[n.status] || NF_STATUS.enviando;
  const [mode, setMode] = React.useState(''); const [mail, setMail] = React.useState(n.email || ''); const [canc, setCanc] = React.useState({ motivo: '', codigo: 1 });
  return (
    <div className="nf-row">
      <span className="nf-ic" style={{ background: st.bg, color: st.fg }}><NfIcon name={st.icon} size={20} /></span>
      <span style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <b style={{ color: 'var(--text-strong)', fontSize: 15 }}>{n.numero ? 'NFS-e nº ' + n.numero : 'DPS nº ' + n.nDps}</b>
          <span style={{ fontSize: 11.5, fontWeight: 800, padding: '2px 9px', borderRadius: 999, color: st.fg, background: st.bg }}>{st.label}</span>
          {n.env !== 'producao' ? <span style={{ fontSize: 11, fontWeight: 800, padding: '2px 8px', borderRadius: 999, color: '#8a5a00', background: '#FFF2D6' }}>TESTE</span> : null}
          {n.emailAt ? <span title={'Enviada para ' + n.email} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 700, color: 'var(--oliva-700)' }}><NfIcon name="mail" size={13} />enviada</span> : null}
        </span>
        <span style={{ fontSize: 13, color: 'var(--text-muted)', overflowWrap: 'anywhere' }}>{[n.tomador || 'Sem tomador', n.order ? 'pedido ' + n.order : 'avulsa', nfDate(n.createdAt)].join(' · ')}</span>
        {n.erro && !['autorizada', 'cancelada'].includes(n.status) ? <span style={{ fontSize: 13, color: 'var(--magenta-700)', overflowWrap: 'anywhere' }}>{n.erro.map((e) => (e.codigo ? e.codigo + ': ' : '') + e.descricao).join(' · ')}</span> : null}
      </span>
      <b className="nf-val" style={{ fontSize: 16, color: 'var(--text-strong)', whiteSpace: 'nowrap' }}>{nfBrl(n.valor)}</b>
      <div className="nf-acts">
        {n.status === 'verificar' || n.status === 'enviando' ? <button type="button" className="nf-act" disabled={busy === 'c' + n.id} onClick={() => run('c' + n.id, nfApi('POST', '/api/admin/nfse/' + n.id + '/conferir'), 'Conferido com a Receita.')}><NfIcon name="clock" size={15} />Conferir</button> : null}
        {n.status === 'autorizada' || n.status === 'cancelada' ? <>
          <button type="button" className="nf-act" onClick={() => setMode(mode === 'mail' ? '' : 'mail')}><NfIcon name="mail" size={15} />{n.emailAt ? 'Reenviar' : 'Enviar por e-mail'}</button>
          <button type="button" className="nf-act" onClick={() => printNota(n, d.config, d.cert)}><NfIcon name="package" size={15} />Resumo</button>
          <a className="nf-act" href={'/api/admin/nfse/' + n.id + '/xml'} download={'nfse-' + (n.numero || n.nDps) + '.xml'}><NfIcon name="arrow-right" size={15} />XML</a>
        </> : null}
        {n.status === 'autorizada' ? <button type="button" className="nf-act is-danger" onClick={() => setMode(mode === 'cancel' ? '' : 'cancel')}><NfIcon name="x" size={15} />Cancelar</button> : null}
      </div>
      {mode === 'mail' ? (
        <div className="nf-acts" style={{ alignItems: 'flex-end', padding: 12, borderRadius: 14, background: 'var(--adm-soft)' }}>
          <AdField label="E-mail da cliente"><input type="email" style={{ ...ad.input, minWidth: 220 }} value={mail} onChange={(e) => setMail(e.target.value)} placeholder="cliente@email.com" /></AdField>
          <NfButton size="sm" icon="mail" disabled={!/^\S+@\S+\.\S{2,}$/.test(mail) || busy === 'm' + n.id} onClick={() => run('m' + n.id, nfApi('POST', '/api/admin/nfse/' + n.id + '/email', { email: mail }).then((r) => { setMode(''); return r; }), 'Nota enviada para ' + mail + '.')}>Enviar</NfButton>
        </div>
      ) : null}
      {mode === 'cancel' ? (
        <div style={{ gridColumn: '2 / -1', display: 'flex', flexDirection: 'column', gap: 8, padding: 12, borderRadius: 14, background: 'var(--adm-soft)' }}>
          <AdField label="Motivo"><select style={ad.input} value={canc.codigo} onChange={(e) => setCanc({ ...canc, codigo: Number(e.target.value) })}><option value={1}>Erro na emissão</option><option value={2}>Serviço não prestado</option><option value={9}>Outros</option></select></AdField>
          <AdField label="Explique (mínimo 15 letras)"><input style={ad.input} value={canc.motivo} onChange={(e) => setCanc({ ...canc, motivo: e.target.value })} /></AdField>
          <div style={{ display: 'flex', gap: 8 }}><NfButton size="sm" disabled={canc.motivo.trim().length < 15 || busy === 'x' + n.id} onClick={() => run('x' + n.id, nfApi('POST', '/api/admin/nfse/' + n.id + '/cancelar', canc).then((r) => { setMode(''); return r; }), 'Nota cancelada na Receita.')}>Confirmar cancelamento</NfButton><NfButton size="sm" variant="ghost" onClick={() => setMode('')}>Voltar</NfButton></div>
        </div>
      ) : null}
    </div>
  );
}

function AdminNfse() {
  useNfCss();
  const [d, setD] = React.useState(null); const [err, setErr] = React.useState(''); const [busy, setBusy] = React.useState('');
  const [cfg, setCfg] = React.useState(null); const [pfx, setPfx] = React.useState(null); const [pw, setPw] = React.useState('');
  const [f, setF] = React.useState({ valor: '', descricao: '', cpf: '', nome: '', email: '' }); const [tab, setTab] = React.useState(null);
  const [filter, setFilter] = React.useState('todas'); const [q, setQ] = React.useState(''); const [avulsa, setAvulsa] = React.useState(false);
  const load = React.useCallback(() => nfApi('GET', '/api/admin/nfse').then((j) => { setD(j); setCfg((c) => c || j.config); }).catch((e) => setErr(e.message)), []);
  React.useEffect(() => { load(); }, []);
  if (!window.FDT_SERVER.server) return <div style={ad.card}>A nota fiscal precisa do servidor ligado.</div>;
  if (err) return <div role="alert" style={{ ...ad.card, color: 'var(--magenta-700)', fontWeight: 700 }}>{err}</div>;
  if (!d || !cfg) return <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Carregando…</span>;
  const run = (key, p, ok) => { setBusy(key); return p.then((r) => { if (ok) window.FDT_SERVER.toast(typeof ok === 'function' ? ok(r) : ok); return load(); }).catch((e) => window.FDT_SERVER.toast(e.message, true)).finally(() => setBusy('')); };
  const prod = d.config.env === 'producao';
  const steps = [
    [d.keyReady, 'Chave de proteção no servidor', d.keyReady ? 'Configurada.' : 'A equipe técnica coloca a NFSE_KEY na Vercel.'],
    [!!d.cert, 'Certificado digital e-CNPJ A1', d.cert ? d.cert.holder + ' · CNPJ ' + d.cert.cnpj + ' · vale até ' + d.cert.validTo.slice(0, 10).split('-').reverse().join('/') : 'Envie o arquivo .pfx e a senha.'],
    [!!d.config.cTribNac, 'Código do serviço', d.config.cTribNac ? 'Código ' + d.config.cTribNac : 'Confirme com o seu contador e preencha.'],
  ];
  const done = steps.filter((s) => s[0]).length, ready = done === 3;
  const cur = tab || (ready ? 'notas' : 'config');
  const month = new Date().toISOString().slice(0, 7);
  const items = d.items.filter((n) => n.env === d.config.env);
  const okMonth = items.filter((n) => n.status === 'autorizada' && String(n.createdAt).slice(0, 7) === month);
  const kpis = [['Autorizadas no mês', okMonth.length], ['Valor no mês', nfBrl(okMonth.reduce((s, n) => s + n.valor, 0))], ['Para conferir', items.filter((n) => n.status === 'verificar' || n.status === 'rejeitada').length], ['Enviadas por e-mail', items.filter((n) => n.emailAt).length]];
  const FILTERS = [['todas', 'Todas'], ['autorizada', 'Autorizadas'], ['conferir', 'Para conferir'], ['cancelada', 'Canceladas']];
  const shown = d.items.filter((n) => (filter === 'todas' || (filter === 'conferir' ? ['verificar', 'rejeitada', 'enviando'].includes(n.status) : n.status === filter)) && (!q || [n.numero, n.nDps, n.tomador, n.order, n.email].join(' ').toLowerCase().includes(q.toLowerCase())));
  const onPfx = (e) => { const file = e.target.files && e.target.files[0]; e.target.value = ''; if (!file) return; if (file.size > 40000) { window.FDT_SERVER.toast('Arquivo grande demais para um certificado A1.', true); return; } const rd = new FileReader(); rd.onload = () => setPfx({ name: file.name, b64: String(rd.result).split(',')[1] }); rd.readAsDataURL(file); };
  const emit = () => run('emit', nfApi('POST', '/api/admin/nfse/emitir', { valor: nfNum(f.valor), descricao: f.descricao, toma: f.cpf ? { cpf: f.cpf, nome: f.nome } : null, email: f.email }).then((r) => { setF({ valor: '', descricao: '', cpf: '', nome: '', email: '' }); setAvulsa(false); return r; }), (r) => r.nota.status === 'autorizada' ? 'Nota autorizada, nº ' + (r.nota.numero || r.nota.nDps) + (r.nota.emailAt ? ' e enviada por e-mail.' : '.') : r.nota.status === 'rejeitada' ? 'A Receita recusou a nota. Veja o motivo na lista.' : 'A Receita não respondeu. Toque em Conferir daqui a pouco.');
  const field = (k, label, props = {}) => <AdField label={label}><input style={ad.input} value={cfg[k] || ''} onChange={(e) => setCfg({ ...cfg, [k]: e.target.value })} {...props} /></AdField>;
  const saveCfg = () => { const go = () => run('cfg', nfApi('PUT', '/api/admin/nfse/config', cfg).then((r) => { setCfg(r.config); return r; }), 'Dados da nota salvos.'); if (cfg.env === 'producao' && d.config.env !== 'producao') window.confirmSave({ title: 'Passar para produção?', text: 'A partir daqui as notas valem de verdade, vão para a Receita e a prefeitura, e seguem sozinhas para o e-mail da cliente.', confirm: 'Passar para produção', saved: 'Salvo' }, go); else go(); };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, alignSelf: 'flex-start', padding: '4px 12px', borderRadius: 999, fontSize: 12.5, fontWeight: 800, background: prod ? 'var(--oliva-100)' : '#FFF2D6', color: prod ? 'var(--oliva-700)' : '#7a5200' }}><span style={{ width: 8, height: 8, borderRadius: 999, background: prod ? '#3f9b4f' : '#D9A441' }}></span>{prod ? 'Produção · valor fiscal' : 'Homologação · teste sem valor fiscal'}</span>
          <h1 style={ad.h1}>Notas fiscais</h1>
          <span style={{ fontSize: 14, color: 'var(--text-muted)', maxWidth: 640 }}>NFS-e do padrão nacional, emitida direto na Receita e enviada por e-mail para a cliente. MEI vendendo a pessoa física não é obrigada a emitir: confirme com o seu contador.</span>
        </div>
        <div className="nf-seg" role="tablist">
          <button type="button" role="tab" aria-selected={cur === 'notas'} onClick={() => setTab('notas')}>Notas</button>
          <button type="button" role="tab" aria-selected={cur === 'config'} onClick={() => setTab('config')}>Configuração {ready ? '' : '· ' + done + '/3'}</button>
        </div>
      </div>

      {cur === 'notas' ? <>
        <div className="nf-kpis">{kpis.map(([l, v]) => <div key={l} className="nf-kpi"><span>{l}</span><b>{v}</b></div>)}</div>
        {!ready ? <button type="button" onClick={() => setTab('config')} style={{ ...ad.card, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', textAlign: 'left', font: 'inherit', color: 'inherit' }}><span className="nf-ic" style={{ background: '#FFF2D6', color: '#8a5a00' }}><NfIcon name="clock" size={20} /></span><span style={{ flex: 1 }}><b style={{ color: 'var(--text-strong)' }}>Falta configurar ({done} de 3)</b><span style={{ display: 'block', fontSize: 13, color: 'var(--text-muted)' }}>Certificado digital e código do serviço. Toque para completar.</span></span><NfIcon name="arrow-right" size={18} /></button> : null}
        <div style={{ ...ad.card, padding: 0, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: '14px 18px', borderBottom: '1px solid var(--border-soft)' }}>
            <div className="nf-chips">{FILTERS.map(([id, l]) => <button key={id} type="button" className="nf-chip" aria-pressed={filter === id} onClick={() => setFilter(id)}>{l}</button>)}</div>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar número, cliente ou pedido" aria-label="Buscar nota" style={{ ...ad.input, height: 38, flex: '1 1 200px', maxWidth: 300, marginLeft: 'auto' }} />
            <NfButton size="sm" icon="plus" disabled={!ready} onClick={() => setAvulsa(!avulsa)}>Nota avulsa</NfButton>
          </div>
          {avulsa ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 18, background: 'var(--adm-soft)', borderBottom: '1px solid var(--border-soft)' }}>
              <b style={{ color: 'var(--text-strong)' }}>Nota avulsa</b>
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Para a nota de um pedido, use o pedido: ao deixá-lo pronto, o painel pergunta se quer emitir.</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 10 }}>
                <AdField label="Valor (R$)"><input style={ad.input} inputMode="decimal" placeholder="150,00" value={f.valor} onChange={(e) => setF({ ...f, valor: e.target.value.replace(/[^\d,.]/g, '') })} /></AdField>
                <AdField label="Nome da cliente"><input style={ad.input} value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></AdField>
                <AdField label="CPF (opcional)"><input style={ad.input} inputMode="numeric" value={f.cpf} onChange={(e) => setF({ ...f, cpf: e.target.value.replace(/[^\d.-]/g, '').slice(0, 14) })} /></AdField>
                <AdField label="E-mail para enviar a nota"><input type="email" style={ad.input} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></AdField>
              </div>
              <AdField label="Descrição (em branco usa a padrão)"><textarea style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical' }} rows={2} value={f.descricao} onChange={(e) => setF({ ...f, descricao: e.target.value })} /></AdField>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><NfButton icon="check" disabled={!(nfNum(f.valor) > 0) || busy === 'emit'} onClick={() => window.confirmSave({ title: 'Emitir NFS-e de ' + nfBrl(nfNum(f.valor)) + '?', text: prod ? 'A nota vai para a Receita com valor fiscal' + (f.email ? ' e segue para ' + f.email + '.' : '.') : 'Homologação: teste sem valor fiscal.', confirm: 'Emitir', saved: 'Enviando à Receita…' }, emit)}>{busy === 'emit' ? 'Enviando à Receita…' : 'Emitir nota'}</NfButton><NfButton variant="ghost" onClick={() => setAvulsa(false)}>Fechar</NfButton></div>
            </div>
          ) : null}
          {shown.length ? shown.map((n) => <NfNote key={n.id} n={n} d={d} busy={busy} run={run} />)
            : <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, textAlign: 'center', padding: '36px 20px', color: 'var(--text-muted)' }}><span className="nf-ic" style={{ background: 'var(--adm-hover)', color: 'var(--text-muted)' }}><NfIcon name="mail" size={20} /></span><b style={{ color: 'var(--text-strong)' }}>{d.items.length ? 'Nenhuma nota neste filtro' : 'Nenhuma nota ainda'}</b><span style={{ fontSize: 13.5, maxWidth: 420 }}>Quando um pedido ficar pronto para retirada ou para o motoboy, o painel pergunta se você quer emitir a nota. Comece em homologação para testar.</span></div>}
        </div>
      </> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 16, alignItems: 'start' }}>
          <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}><b style={{ fontSize: 16, color: 'var(--text-strong)' }}>Passos para emitir</b><span style={{ fontSize: 13, fontWeight: 800, color: ready ? 'var(--oliva-700)' : 'var(--text-muted)' }}>{done} de 3</span></div>
            <div className="nf-bar"><i style={{ width: (done / 3) * 100 + '%' }}></i></div>
            <div>{steps.map(([ok, t, sub], i) => (
              <div key={t} className="nf-step">
                <span className="nf-dot" style={{ background: ok ? 'var(--oliva-100)' : 'var(--adm-hover)', color: ok ? 'var(--oliva-700)' : 'var(--text-muted)' }}>{ok ? <NfIcon name="check" size={16} /> : i + 1}</span>
                <span><b style={{ fontSize: 14.5, color: 'var(--text-strong)' }}>{t}</b><span style={{ display: 'block', fontSize: 13, color: 'var(--text-muted)', overflowWrap: 'anywhere' }}>{sub}</span></span>
              </div>
            ))}</div>
            <b style={{ fontSize: 15, color: 'var(--text-strong)', marginTop: 6 }}>Certificado digital</b>
            <span style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>Arquivo e senha ficam cifrados no servidor. Nunca mande o certificado por WhatsApp ou e-mail.</span>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 56, borderRadius: 14, border: '1.5px dashed var(--border-strong)', background: 'var(--adm-soft)', cursor: 'pointer', fontWeight: 700, fontSize: 14, color: 'var(--text-body)' }}>
              <input type="file" accept=".pfx,.p12,application/x-pkcs12" onChange={onPfx} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} aria-label="Escolher arquivo do certificado" /><NfIcon name="package" size={18} />{pfx ? pfx.name : d.cert ? 'Trocar certificado (.pfx)' : 'Escolher arquivo .pfx'}
            </label>
            {pfx ? <AdField label="Senha do certificado"><input type="password" style={ad.input} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" /></AdField> : null}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {pfx ? <NfButton icon="check" disabled={!pw || busy === 'cert'} onClick={() => run('cert', nfApi('POST', '/api/admin/nfse/cert', { pfxBase64: pfx.b64, password: pw }).then((r) => { setPfx(null); setPw(''); return r; }), 'Certificado guardado com segurança.')}>Guardar certificado</NfButton> : null}
              {d.cert && !pfx ? <NfButton variant="ghost" onClick={() => window.confirmSave({ title: 'Apagar o certificado do servidor?', text: 'Sem ele, nenhuma nota pode ser emitida.', confirm: 'Apagar', tone: 'danger', saved: 'Certificado apagado' }, () => run('cert', nfApi('DELETE', '/api/admin/nfse/cert')))}>Apagar certificado</NfButton> : null}
            </div>
          </div>
          <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <b style={{ fontSize: 16, color: 'var(--text-strong)' }}>Dados da nota</b>
            <AdField label="Ambiente"><select style={ad.input} value={cfg.env} onChange={(e) => setCfg({ ...cfg, env: e.target.value })}><option value="homologacao">Homologação (teste, sem valor fiscal)</option><option value="producao">Produção (vale de verdade)</option></select></AdField>
            {field('cTribNac', 'Código de tributação nacional (6 dígitos, do contador)', { inputMode: 'numeric', placeholder: 'ex.: 171101', maxLength: 6 })}
            <AdField label="Descrição padrão do serviço"><textarea style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical' }} rows={3} value={cfg.descricao || ''} onChange={(e) => setCfg({ ...cfg, descricao: e.target.value })} /></AdField>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 10 }}>
              {field('serie', 'Série', { inputMode: 'numeric', maxLength: 5 })}
              {field('im', 'Inscrição municipal (se tiver)')}
              {field('fone', 'Telefone', { inputMode: 'tel' })}
              {field('email', 'E-mail da loja', { type: 'email' })}
            </div>
            <div><NfButton icon="check" disabled={busy === 'cfg'} onClick={saveCfg}>Salvar dados</NfButton></div>
          </div>
        </div>
      )}
    </div>
  );
}

// ao deixar o pedido pronto (retirada ou motoboy): pergunta se emite a nota. Só a dona, só com tudo configurado.
window.nfseAfterReady = async (order, manual = false) => {   // manual: tocou no botão; avisa por que não emite
  if (!window.FDT_SERVER.server || (window.FDT_SERVER.user && window.FDT_SERVER.user.role === 'cozinha') || order.mode === 'Digital') return;
  let s; try { s = await nfApi('GET', '/api/admin/nfse/pedido/' + order.code); } catch (e) { if (manual) window.FDT_SERVER.toast(e.message, true); return; }
  if (!s.ready) { if (manual) window.FDT_SERVER.toast('Configure a nota fiscal primeiro: certificado e código do serviço, em Notas fiscais.', true); return; }
  if (s.nota && ['autorizada', 'enviando', 'verificar'].includes(s.nota.status)) { if (manual) window.FDT_SERVER.toast(s.nota.status === 'autorizada' ? 'Este pedido já tem a NFS-e nº ' + (s.nota.numero || s.nota.nDps) + (s.nota.emailAt ? ', enviada para ' + s.nota.email + '.' : '.') : 'A nota deste pedido está para conferir em Notas fiscais.'); return; }
  const email = order.customer && order.customer.email;
  const ok = await window.adminConfirm({ title: 'Emitir a nota fiscal do pedido ' + order.code + '?', text: (order.mode === 'Entrega' ? 'O pedido vai sair com o motoboy. ' : 'O pedido está pronto para retirada. ') + 'NFS-e de ' + window.FDT_brl(order.total) + ' em nome de ' + ((order.customer && order.customer.name) || 'cliente') + (s.env === 'producao' ? (email ? ', enviada para ' + email + '.' : '.') : '. Homologação: teste sem valor fiscal.'), confirm: 'Emitir nota', cancel: 'Não emitir' });
  if (!ok) return;
  try { const r = await nfApi('POST', '/api/admin/nfse/emitir', { order: order.code }); const n = r.nota; window.FDT_SERVER.toast(n.status === 'autorizada' ? 'NFS-e nº ' + (n.numero || n.nDps) + ' autorizada' + (n.emailAt ? ' e enviada por e-mail.' : '.') : n.status === 'rejeitada' ? 'A Receita recusou a nota: ' + ((n.erro || [])[0] || {}).descricao : 'A Receita não respondeu. Confira em Notas fiscais.', n.status === 'rejeitada'); }
  catch (e) { window.FDT_SERVER.toast(e.message, true); }
};

// botão no detalhe do pedido
function EmitNfseButton({ order }) {
  if (!window.FDT_SERVER.server || (window.FDT_SERVER.user && window.FDT_SERVER.user.role === 'cozinha')) return null;
  return <NfButton size="sm" variant="secondary" icon="mail" onClick={() => window.nfseAfterReady(order, true)}>Nota fiscal</NfButton>;
}

Object.assign(window, { AdminNfse, EmitNfseButton });
