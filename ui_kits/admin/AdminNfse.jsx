// Notas fiscais de serviço (NFS-e padrão nacional) emitidas direto na Receita, com o certificado e-CNPJ A1.
const { Button: NfButton, Icon: NfIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const nfApi = async (method, url, body) => {
  const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FDT': '1' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) { /* sem corpo */ }
  if (!r.ok) throw new Error((j && j.error) || 'Erro ' + r.status);
  return j;
};
const NF_STATUS = { autorizada: ['Autorizada', 'var(--oliva-700)', 'var(--oliva-100)'], rejeitada: ['Rejeitada', 'var(--magenta-800)', 'var(--magenta-50)'], verificar: ['Conferir', '#8a5a00', '#FFF2D6'], enviando: ['Enviando', 'var(--text-body)', 'var(--adm-hover)'], cancelada: ['Cancelada', 'var(--text-muted)', 'var(--adm-hover)'] };
const nfDate = (iso) => (iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const nfBrl = (v) => window.FDT_brl(v);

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
    <p class="warn">Resumo para conferência e envio à cliente. A NFS-e válida é o arquivo XML autorizado pela Receita (baixe em "XML"); a cliente pode consultá-la pela chave de acesso em nfse.gov.br.</p>
    <button onclick="print()">Imprimir ou salvar em PDF</button></body></html>`);
  w.document.close();
}

function AdminNfse() {
  const [d, setD] = React.useState(null); const [err, setErr] = React.useState(''); const [busy, setBusy] = React.useState('');
  const [cfg, setCfg] = React.useState(null); const [pfx, setPfx] = React.useState(null); const [pw, setPw] = React.useState('');
  const [f, setF] = React.useState({ valor: '', descricao: '', cpf: '', nome: '' }); const [canc, setCanc] = React.useState(null);
  const load = React.useCallback(() => nfApi('GET', '/api/admin/nfse').then((j) => { setD(j); setCfg((c) => c || j.config); }).catch((e) => setErr(e.message)), []);
  React.useEffect(() => { load(); }, []);
  if (!window.FDT_SERVER.server) return <div style={ad.card}>A nota fiscal precisa do servidor ligado.</div>;
  if (err) return <div role="alert" style={{ ...ad.card, color: 'var(--magenta-700)', fontWeight: 700 }}>{err}</div>;
  if (!d || !cfg) return <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Carregando…</span>;
  const run = (key, p, ok) => { setBusy(key); return p.then((r) => { if (ok) window.FDT_SERVER.toast(typeof ok === 'function' ? ok(r) : ok); return load(); }).catch((e) => window.FDT_SERVER.toast(e.message, true)).finally(() => setBusy('')); };
  const prod = d.config.env === 'producao';
  const ready = d.keyReady && d.cert && d.config.cTribNac;
  const steps = [
    [d.keyReady, 'Chave de proteção no servidor', 'Já configurada pela equipe técnica (NFSE_KEY na Vercel).'],
    [!!d.cert, 'Certificado digital e-CNPJ A1', d.cert ? d.cert.holder + ' · CNPJ ' + d.cert.cnpj + ' · vale até ' + d.cert.validTo.slice(0, 10).split('-').reverse().join('/') : 'Envie o arquivo .pfx e a senha abaixo.'],
    [!!d.config.cTribNac, 'Código do serviço (tributação nacional)', d.config.cTribNac ? 'Código ' + d.config.cTribNac : 'Confirme com o seu contador e preencha abaixo.'],
  ];
  const onPfx = (e) => { const file = e.target.files && e.target.files[0]; e.target.value = ''; if (!file) return; if (file.size > 40000) { window.FDT_SERVER.toast('Arquivo grande demais para um certificado A1.', true); return; } const rd = new FileReader(); rd.onload = () => setPfx({ name: file.name, b64: String(rd.result).split(',')[1] }); rd.readAsDataURL(file); };
  const emit = () => run('emit', nfApi('POST', '/api/admin/nfse/emitir', { valor: Number(String(f.valor).replace(/\./g, '').replace(',', '.')), descricao: f.descricao, toma: f.cpf ? { cpf: f.cpf, nome: f.nome } : null }).then((r) => { setF({ valor: '', descricao: '', cpf: '', nome: '' }); return r; }), (r) => r.nota.status === 'autorizada' ? 'Nota autorizada pela Receita, nº ' + (r.nota.numero || r.nota.nDps) + '.' : r.nota.status === 'rejeitada' ? 'A Receita recusou a nota. Veja o motivo na lista.' : 'A Receita não respondeu. Toque em Conferir daqui a pouco.');
  const field = (k, label, props = {}) => <AdField label={label}><input style={ad.input} value={cfg[k] || ''} onChange={(e) => setCfg({ ...cfg, [k]: e.target.value })} {...props} /></AdField>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <AdPageHeader title="Notas fiscais" subtitle="NFS-e do padrão nacional, emitida direto na Receita com o seu certificado. Para MEI vendendo a pessoa física, a nota é opcional; confirme com o seu contador o que precisa de nota." />
      <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: '12px 16px', borderRadius: 14, background: prod ? 'var(--oliva-100)' : '#FFF2D6', color: prod ? 'var(--oliva-700)' : '#7a5200', fontWeight: 700, fontSize: 14 }}>
        <span style={{ width: 10, height: 10, borderRadius: 999, background: prod ? '#3f9b4f' : '#D9A441', flex: 'none' }}></span>
        {prod ? 'Produção: as notas têm valor fiscal.' : 'Homologação (teste da Receita): as notas NÃO têm valor fiscal. Teste aqui antes de passar para produção.'}
      </div>
      <AdCard title="Antes de emitir">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {steps.map(([ok, t, sub]) => (
            <div key={t} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ width: 26, height: 26, borderRadius: 999, display: 'grid', placeItems: 'center', flex: 'none', background: ok ? 'var(--oliva-100)' : 'var(--adm-hover)', color: ok ? 'var(--oliva-700)' : 'var(--text-muted)' }}>{ok ? <NfIcon name="check" size={15} /> : <NfIcon name="clock" size={14} />}</span>
              <span><b style={{ fontSize: 14.5, color: 'var(--text-strong)' }}>{t}</b><span style={{ display: 'block', fontSize: 13, color: 'var(--text-muted)', overflowWrap: 'anywhere' }}>{sub}</span></span>
            </div>
          ))}
        </div>
      </AdCard>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 16, alignItems: 'start' }}>
        <AdCard title="Certificado digital (e-CNPJ A1)">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span style={{ fontSize: 13.5, color: 'var(--text-muted)', lineHeight: 1.5 }}>O arquivo e a senha ficam guardados cifrados no servidor, e só o servidor usa para assinar e enviar as notas. Nunca mande o certificado por WhatsApp ou e-mail.</span>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 56, borderRadius: 14, border: '1.5px dashed var(--border-strong)', background: 'var(--adm-soft)', cursor: 'pointer', fontWeight: 700, fontSize: 14, color: 'var(--text-body)' }}>
              <input type="file" accept=".pfx,.p12,application/x-pkcs12" onChange={onPfx} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} aria-label="Escolher arquivo do certificado" /><NfIcon name="package" size={18} />{pfx ? pfx.name : d.cert ? 'Trocar certificado (.pfx)' : 'Escolher arquivo .pfx'}
            </label>
            {pfx ? <AdField label="Senha do certificado"><input type="password" style={ad.input} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="off" /></AdField> : null}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {pfx ? <NfButton icon="check" disabled={!pw || busy === 'cert'} onClick={() => run('cert', nfApi('POST', '/api/admin/nfse/cert', { pfxBase64: pfx.b64, password: pw }).then((r) => { setPfx(null); setPw(''); return r; }), 'Certificado guardado com segurança.')}>Guardar certificado</NfButton> : null}
              {d.cert && !pfx ? <NfButton variant="ghost" onClick={() => window.confirmSave({ title: 'Apagar o certificado do servidor?', text: 'Sem ele, nenhuma nota pode ser emitida.', confirm: 'Apagar', tone: 'danger', saved: 'Certificado apagado' }, () => run('cert', nfApi('DELETE', '/api/admin/nfse/cert')))}>Apagar certificado</NfButton> : null}
            </div>
          </div>
        </AdCard>
        <AdCard title="Dados da nota">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <AdField label="Ambiente"><select style={ad.input} value={cfg.env} onChange={(e) => setCfg({ ...cfg, env: e.target.value })}><option value="homologacao">Homologação (teste, sem valor fiscal)</option><option value="producao">Produção (vale de verdade)</option></select></AdField>
            {field('cTribNac', 'Código de tributação nacional (6 dígitos, do contador)', { inputMode: 'numeric', placeholder: 'ex.: 171101', maxLength: 6 })}
            <AdField label="Descrição padrão do serviço"><textarea style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical' }} rows={3} value={cfg.descricao || ''} onChange={(e) => setCfg({ ...cfg, descricao: e.target.value })} /></AdField>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 10 }}>
              {field('serie', 'Série', { inputMode: 'numeric', maxLength: 5 })}
              {field('im', 'Inscrição municipal (se tiver)')}
              {field('fone', 'Telefone', { inputMode: 'tel' })}
              {field('email', 'E-mail', { type: 'email' })}
            </div>
            <div><NfButton icon="check" disabled={busy === 'cfg'} onClick={() => (cfg.env === 'producao' && d.config.env !== 'producao' ? window.confirmSave({ title: 'Passar para produção?', text: 'A partir daqui as notas emitidas valem de verdade e vão para a Receita e a prefeitura.', confirm: 'Passar para produção', saved: 'Salvo' }, () => run('cfg', nfApi('PUT', '/api/admin/nfse/config', cfg).then((r) => { setCfg(r.config); return r; }))) : run('cfg', nfApi('PUT', '/api/admin/nfse/config', cfg).then((r) => { setCfg(r.config); return r; }), 'Dados da nota salvos.'))}>Salvar dados</NfButton></div>
          </div>
        </AdCard>
      </div>
      <AdCard title="Emitir nota avulsa">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>Para nota de um pedido, abra o pedido em Pedidos e toque em "Emitir NFS-e": valor, nome e CPF já vêm preenchidos.</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 10 }}>
            <AdField label="Valor (R$)"><input style={ad.input} inputMode="decimal" placeholder="150,00" value={f.valor} onChange={(e) => setF({ ...f, valor: e.target.value.replace(/[^\d,.]/g, '') })} /></AdField>
            <AdField label="CPF da cliente (opcional)"><input style={ad.input} inputMode="numeric" value={f.cpf} onChange={(e) => setF({ ...f, cpf: e.target.value.replace(/[^\d.-]/g, '').slice(0, 14) })} /></AdField>
            <AdField label="Nome da cliente"><input style={ad.input} value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></AdField>
          </div>
          <AdField label="Descrição (em branco usa a padrão)"><textarea style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical' }} rows={2} value={f.descricao} onChange={(e) => setF({ ...f, descricao: e.target.value })} /></AdField>
          <div><NfButton icon="check" disabled={!ready || !(Number(String(f.valor).replace(/\./g, '').replace(',', '.')) > 0) || busy === 'emit'} onClick={() => window.confirmSave({ title: 'Emitir NFS-e de ' + nfBrl(Number(String(f.valor).replace(/\./g, '').replace(',', '.'))) + '?', text: prod ? 'A nota vai para a Receita com valor fiscal.' : 'Homologação: teste sem valor fiscal.', confirm: 'Emitir', saved: 'Enviando…' }, emit)}>{busy === 'emit' ? 'Enviando à Receita…' : 'Emitir nota'}</NfButton>{!ready ? <span style={{ marginLeft: 10, fontSize: 13, color: 'var(--text-muted)' }}>Complete os passos acima.</span> : null}</div>
        </div>
      </AdCard>
      <AdCard title={'Notas emitidas (' + d.items.length + ')'} pad={0}>
        {d.items.length ? d.items.map((n) => { const [lab, fg, bg] = NF_STATUS[n.status] || [n.status, 'var(--text-body)', 'var(--adm-hover)']; return (
          <div key={n.id} style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '14px 20px', borderTop: '1px solid var(--border-soft)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <b style={{ color: 'var(--text-strong)', fontSize: 15 }}>{n.numero ? 'NFS-e nº ' + n.numero : 'DPS nº ' + n.nDps}</b>
              <span style={{ fontSize: 12, fontWeight: 800, padding: '2px 9px', borderRadius: 999, color: fg, background: bg }}>{lab}</span>
              {n.env !== 'producao' ? <span style={{ fontSize: 11.5, fontWeight: 800, color: '#8a5a00' }}>TESTE</span> : null}
              <b style={{ marginLeft: 'auto', fontSize: 15, color: 'var(--text-strong)', whiteSpace: 'nowrap' }}>{nfBrl(n.valor)}</b>
            </div>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{nfDate(n.createdAt)}{n.order ? ' · pedido ' + n.order : ''}{n.tomador ? ' · ' + n.tomador : ''}</span>
            {n.erro && n.status !== 'autorizada' ? <span style={{ fontSize: 13, color: 'var(--magenta-700)', overflowWrap: 'anywhere' }}>{n.erro.map((e) => (e.codigo ? e.codigo + ': ' : '') + e.descricao).join(' · ')}</span> : null}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {n.status === 'verificar' ? <NfButton size="sm" variant="secondary" disabled={busy === 'c' + n.id} onClick={() => run('c' + n.id, nfApi('POST', '/api/admin/nfse/' + n.id + '/conferir'), 'Conferido com a Receita.')}>Conferir</NfButton> : null}
              {n.status === 'autorizada' || n.status === 'cancelada' ? <NfButton size="sm" variant="secondary" onClick={() => printNota(n, d.config, d.cert)}>Imprimir resumo</NfButton> : null}
              {n.chave ? <a href={'/api/admin/nfse/' + n.id + '/xml'} download={'nfse-' + (n.numero || n.nDps) + '.xml'} style={{ display: 'inline-flex', alignItems: 'center', minHeight: 40, padding: '0 12px', fontWeight: 700, fontSize: 14, color: 'var(--magenta-700)' }}>XML</a> : null}
              {n.status === 'autorizada' ? <NfButton size="sm" variant="ghost" onClick={() => setCanc({ id: n.id, motivo: '', codigo: 1 })}>Cancelar nota</NfButton> : null}
            </div>
            {canc && canc.id === n.id ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 12, borderRadius: 12, background: 'var(--adm-soft)' }}>
                <AdField label="Motivo"><select style={ad.input} value={canc.codigo} onChange={(e) => setCanc({ ...canc, codigo: Number(e.target.value) })}><option value={1}>Erro na emissão</option><option value={2}>Serviço não prestado</option><option value={9}>Outros</option></select></AdField>
                <AdField label="Explique (mínimo 15 letras)"><input style={ad.input} value={canc.motivo} onChange={(e) => setCanc({ ...canc, motivo: e.target.value })} /></AdField>
                <div style={{ display: 'flex', gap: 8 }}><NfButton size="sm" disabled={canc.motivo.trim().length < 15 || busy === 'x' + n.id} onClick={() => run('x' + n.id, nfApi('POST', '/api/admin/nfse/' + n.id + '/cancelar', canc).then((r) => { setCanc(null); return r; }), 'Nota cancelada na Receita.')}>Confirmar cancelamento</NfButton><NfButton size="sm" variant="ghost" onClick={() => setCanc(null)}>Voltar</NfButton></div>
              </div>
            ) : null}
          </div>
        ); }) : <div style={{ padding: '24px 20px', fontSize: 14, color: 'var(--text-muted)' }}>Nenhuma nota ainda. Comece em homologação para testar sem valor fiscal.</div>}
      </AdCard>
    </div>
  );
}

// botão no detalhe do pedido
function EmitNfseButton({ order }) {
  const [busy, setBusy] = React.useState(false);
  if (!window.FDT_SERVER.server || (window.FDT_SERVER.user && window.FDT_SERVER.user.role === 'cozinha')) return null;
  const go = () => window.confirmSave({ title: 'Emitir NFS-e do pedido ' + order.code + '?', text: 'Valor ' + window.FDT_brl(order.total) + ', em nome de ' + ((order.customer && order.customer.name) || 'cliente') + '. Confira o ambiente em Notas fiscais.', confirm: 'Emitir', saved: 'Enviando…' }, () => {
    setBusy(true);
    nfApi('POST', '/api/admin/nfse/emitir', { order: order.code }).then((r) => window.FDT_SERVER.toast(r.nota.status === 'autorizada' ? 'NFS-e autorizada, nº ' + (r.nota.numero || r.nota.nDps) + '. Veja em Notas fiscais.' : r.nota.status === 'rejeitada' ? 'A Receita recusou: ' + ((r.nota.erro || [])[0] || {}).descricao : 'A Receita não respondeu. Confira em Notas fiscais.', r.nota.status === 'rejeitada')).catch((e) => window.FDT_SERVER.toast(e.message, true)).finally(() => setBusy(false));
  });
  return <NfButton size="sm" variant="secondary" disabled={busy} onClick={go}>{busy ? 'Enviando…' : 'Emitir NFS-e'}</NfButton>;
}

Object.assign(window, { AdminNfse, EmitNfseButton });
