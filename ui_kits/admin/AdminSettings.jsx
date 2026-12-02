const { Button: StButton, Icon: StIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const INTEG_KEY = 'fdt-integrations';
const integDefaults = { efi: { env: 'Homologação', clientId: '', secret: '', pixKey: '', cert: '', ok: false }, ifood: { env: 'Homologação', merchantId: '', clientId: '', secret: '', ok: false }, whatsapp: { phone: '', provider: 'API oficial (Meta)', token: '', ok: false }, email: { from: 'pedidos@flordetangerina.com.br', apiKey: '', ok: false } };
const loadInteg = () => { try { return { ...integDefaults, ...JSON.parse(localStorage.getItem(INTEG_KEY) || '{}') }; } catch (e) { return integDefaults; } };
window.FDT_INTEG = loadInteg;

function IntegCard({ id, name, mark, color, desc, fields, value, onSave, docs }) {
  const [open, setOpen] = React.useState(false);
  const [f, setF] = React.useState(value);
  const [testing, setTesting] = React.useState(false);
  React.useEffect(() => setF(value), [value]);
  const filled = fields.filter((x) => x.req).every((x) => String(f[x.k] || '').trim());
  const status = value.ok ? ['Conectado', 'var(--oliva-100)', 'var(--oliva-700)'] : ['Não conectado', 'var(--creme-200)', 'var(--text-muted)'];
  const test = () => { setTesting(true); setTimeout(() => { setTesting(false); window.confirmSave({ title: 'Salvar conexão com ' + name + '?', text: 'Teste simulado concluído. As chaves ficam guardadas só no servidor quando o site estiver no ar.', changes: ['Ambiente: ' + (f.env || 'Produção')], saved: name + ' conectado' }, () => { onSave({ ...f, ok: true }); setOpen(false); }); }, 800); };
  const disconnect = () => window.confirmSave({ title: 'Desconectar ' + name + '?', confirm: 'Desconectar', tone: 'danger', saved: name + ' desconectado' }, () => onSave({ ...integDefaults[id] }));
  return (
    <div style={{ ...ad.card, padding: 0, overflow: 'hidden' }}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} style={{ width: '100%', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14, padding: 16, border: 'none', background: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', textAlign: 'left' }}>
        <BrandTile brand={mark} />
        <span style={{ flex: '1 1 200px', minWidth: 0 }}><b style={{ display: 'block', fontSize: 16, color: 'var(--text-strong)' }}>{name}</b><span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{desc}</span></span>
        <span style={{ fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999, background: status[1], color: status[2], whiteSpace: 'nowrap' }}>{status[0]}{value.ok && value.env ? ' · ' + (value.env === 'Produção' ? 'produção' : 'testes') : ''}</span>
        <AdIco name="chevron-down" size={18} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .3s ease' }} />
      </button>
      {open ? (
        <div className="fdt-pop" style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '0 16px 16px', borderTop: '1px solid var(--border-soft)', paddingTop: 14 }}>
          {f.env !== undefined ? <AdChips options={['Homologação', 'Produção']} value={f.env} onChange={(v) => setF({ ...f, env: v })} /> : null}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12 }}>
            {fields.map((x) => x.type === 'file'
              ? <label key={x.k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 44, alignSelf: 'end', borderRadius: 12, border: '1.5px dashed var(--border-strong)', cursor: 'pointer', fontWeight: 700, fontSize: 13.5, background: f[x.k] ? 'var(--oliva-100)' : 'var(--surface-page)', color: f[x.k] ? 'var(--oliva-700)' : 'var(--text-body)' }}><input type="file" accept={x.accept} style={{ display: 'none' }} onChange={(e) => setF({ ...f, [x.k]: e.target.files[0] ? e.target.files[0].name : '' })} /><StIcon name={f[x.k] ? 'check' : 'package'} size={16} />{f[x.k] || x.label}</label>
              : x.type === 'select'
              ? <AdField key={x.k} label={x.label}><select style={ad.input} value={f[x.k]} onChange={(e) => setF({ ...f, [x.k]: e.target.value })}>{x.options.map((o) => <option key={o}>{o}</option>)}</select></AdField>
              : <AdField key={x.k} label={x.label}><input style={ad.input} type={x.secret ? 'password' : 'text'} value={f[x.k] || ''} onChange={(e) => setF({ ...f, [x.k]: e.target.value })} placeholder={x.ph || ''} /></AdField>)}
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <StButton icon="check" disabled={!filled || testing} onClick={test}>{testing ? 'Testando…' : 'Testar e salvar'}</StButton>
            {value.ok ? <StButton variant="ghost" onClick={disconnect}>Desconectar</StButton> : null}
            {docs ? <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Guia: {docs}</span> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function IfoodConnection() {
  const [m, setM] = React.useState(null);
  React.useEffect(() => { window.FDT_SERVER.admin.health().then((h) => setM(h ? h.ifood : 'local')); }, []);
  const live = m === 'ifood';
  const st = live ? ['Conectado', 'var(--good-bg)', 'var(--good)'] : ['Em preparação', 'var(--creme-200)', 'var(--text-muted)'];
  return (
    <div style={{ ...ad.card, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <BrandTile brand="ifood" />
        <span style={{ flex: '1 1 200px', minWidth: 0 }}><b style={{ display: 'block', fontSize: 16, color: 'var(--text-strong)' }}>iFood Entrega Fácil</b><span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Motoboy do iFood para as entregas dos pedidos do site</span></span>
        <span style={{ fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999, background: st[1], color: st[2], whiteSpace: 'nowrap' }}>{st[0]}</span>
      </div>
      <span style={{ fontSize: 14, lineHeight: 1.5 }}>{live ? 'As entregas são chamadas automaticamente e você acompanha cada uma em Motoboy iFood.' : 'Enquanto a conta do iFood não é ativada, as entregas aparecem em Motoboy iFood para você combinar. A ativação é feita pela equipe técnica.'}</span>
    </div>
  );
}

// Efí Bank: credenciais cifradas no servidor (nada no navegador), certificado .p12, teste e webhook
function EfiConnection() {
  const [st, setSt] = React.useState(null); const [msg, setMsg] = React.useState(null); const [busy, setBusy] = React.useState('');
  const [v, setV] = React.useState({ env: 'homologacao', clientId: '', clientSecret: '', pixKey: '', payeeCode: '' });
  const [open, setOpen] = React.useState(false);
  const load = () => emApi('GET', '/api/admin/efi').then((x) => { setSt(x); setV((y) => ({ ...y, env: x.env, pixKey: x.pixKey, payeeCode: x.payeeCode })); }).catch((e) => setMsg(['bad', e.message]));
  React.useEffect(() => {
    load();
    // o cartão antigo guardava Client ID/Secret neste navegador: apaga
    try { const i = JSON.parse(localStorage.getItem('fdt-integrations') || '{}'); if (i.efi) { delete i.efi; localStorage.setItem('fdt-integrations', JSON.stringify(i)); } } catch (e) { /* ok */ }
  }, []);
  const run = async (what, fn, ok) => { setBusy(what); setMsg(null); try { const r = await fn(); if (ok) setMsg(['good', typeof ok === 'function' ? ok(r) : ok]); return r; } catch (e) { setMsg(['bad', e.message]); } finally { setBusy(''); } };
  const save = () => run('save', async () => { const r = await emApi('PUT', '/api/admin/efi', { env: v.env, clientId: v.clientId || undefined, clientSecret: v.clientSecret || undefined, pixKey: v.pixKey, payeeCode: v.payeeCode }); setSt(r); setV((y) => ({ ...y, clientId: '', clientSecret: '' })); return r; }, 'Dados salvos (cifrados no servidor).');
  const onCert = (file) => { if (!file) return; const rd = new FileReader(); rd.onload = () => run('cert', async () => { const b64 = String(rd.result).split(',')[1]; const r = await emApi('POST', '/api/admin/efi/cert', { pfxBase64: b64, password: '' }); setSt(r); return r; }, 'Certificado guardado.'); rd.readAsDataURL(file); };
  const badge = !st ? ['Carregando…', 'var(--creme-200)', 'var(--text-muted)'] : st.pix || st.card ? [(st.pix ? 'Pix' : '') + (st.pix && st.card ? ' e ' : '') + (st.card ? 'cartão' : '') + ' ligado' + (st.env === 'producao' ? '' : ' · homologação'), st.env === 'producao' ? 'var(--good-bg)' : 'var(--area-sales-bg)', st.env === 'producao' ? 'var(--good)' : 'var(--area-sales-fg)'] : ['Não conectado', 'var(--creme-200)', 'var(--text-muted)'];
  const inp = (k, label, props = {}) => <AdField label={label}><input value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value.trim() })} style={ad.input} autoComplete="off" {...props} /></AdField>;
  return (
    <div style={{ ...ad.card, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <BrandTile brand="efi" />
        <span style={{ flex: '1 1 200px', minWidth: 0 }}><b style={{ display: 'block', fontSize: 16, color: 'var(--text-strong)' }}>Efí Bank</b><span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Pix com QR Code e cartão de crédito no checkout</span></span>
        <span style={{ fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999, background: badge[1], color: badge[2], whiteSpace: 'nowrap' }}>{badge[0]}</span>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Mostrar configuração da Efí" style={{ width: 40, height: 40, border: 0, background: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'grid', placeItems: 'center' }}><AdIco name="chevron-down" size={18} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} /></button>
      </div>
      {!open ? <span style={{ fontSize: 14 }}>{st && st.pix ? 'O Pix gera o QR Code de verdade e o pedido confirma sozinho quando cai o pagamento.' : 'Enquanto a Efí não está ligada, o site pede o Pix e você manda a chave pelo WhatsApp; o cartão fica escondido.'}</span> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6, fontSize: 14 }}>
            <li>Na conta Efí: <b>API → Aplicações → Criar aplicação</b>, ative <b>API Pix</b> (escopos de cobrança, leitura e webhook) e <b>API de Emissão de cobranças</b>. Copie o <b>Client ID</b> e o <b>Client Secret</b>.</li>
            <li><b>API → Meus certificados</b>: gere o certificado do mesmo ambiente e envie o arquivo .p12 aqui.</li>
            <li>A <b>chave Pix</b> da conta e o <b>identificador de conta</b> (API → Introdução), para o cartão.</li>
            <li>Comece em <b>homologação</b>: teste um Pix de R$ 1,00 (confirma sozinho) e um cartão de teste. Depois troque para produção com as credenciais de produção.</li>
          </ol>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 10 }}>
            <AdField label="Ambiente"><select value={v.env} onChange={(e) => setV({ ...v, env: e.target.value })} style={ad.input}><option value="homologacao">Homologação (testes)</option><option value="producao">Produção (dinheiro de verdade)</option></select></AdField>
            {inp('clientId', st && st.clientId ? 'Client ID (salvo: ' + st.clientId + ')' : 'Client ID', { placeholder: 'Client_Id_...' })}
            {inp('clientSecret', st && st.hasSecret ? 'Client Secret (salvo; cole para trocar)' : 'Client Secret', { placeholder: 'Client_Secret_...', type: 'password' })}
            {inp('pixKey', 'Chave Pix da conta Efí', { placeholder: 'e-mail, CNPJ, telefone ou aleatória' })}
            {inp('payeeCode', 'Identificador de conta (cartão)', { placeholder: '32 letras e números' })}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <StButton size="sm" disabled={!!busy || !st || !st.canStore} onClick={save}>{busy === 'save' ? 'Salvando…' : 'Salvar dados'}</StButton>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 40, padding: '0 14px', borderRadius: 999, border: '1px solid var(--border-strong)', cursor: 'pointer', font: '700 14px var(--font-sans)', color: 'var(--text-strong)' }}><input type="file" accept=".p12,.pfx" style={{ display: 'none' }} onChange={(e) => { onCert(e.target.files[0]); e.target.value = ''; }} />{st && st.cert ? 'Trocar certificado .p12' : 'Enviar certificado .p12'}</label>
            {st && st.cert ? <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Certificado válido até {String(st.cert.validTo).slice(0, 10).split('-').reverse().join('/')}</span> : null}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', paddingTop: 10, borderTop: '1px solid var(--border-soft)' }}>
            <StButton size="sm" variant="secondary" disabled={!!busy} onClick={() => run('test', () => emApi('POST', '/api/admin/efi/test', {}), (r) => 'Pix: ' + r.pix + ' · Cartão: ' + (r.card || 'não configurado'))}>{busy === 'test' ? 'Testando…' : 'Testar conexão'}</StButton>
            <StButton size="sm" variant="secondary" disabled={!!busy || !st || !st.pix} onClick={() => run('hook', async () => { const r = await emApi('POST', '/api/admin/efi/webhook', {}); setSt(r); return r; }, 'Webhook registrado: a Efí avisa na hora quando o Pix cair.')}>{busy === 'hook' ? 'Registrando…' : st && st.webhook ? 'Registrar webhook de novo' : 'Registrar webhook'}</StButton>
          </div>
          {st && !st.canStore ? <span role="alert" style={{ fontSize: 13.5, color: 'var(--bad)', fontWeight: 700 }}>Falta a chave do servidor (NFSE_KEY) para guardar os dados cifrados.</span> : null}
        </div>
      )}
      {msg ? <span role={msg[0] === 'bad' ? 'alert' : 'status'} style={{ fontSize: 13.5, fontWeight: 700, color: msg[0] === 'bad' ? 'var(--bad)' : 'var(--good)' }}>{msg[1]}</span> : null}
    </div>
  );
}

function WhatsappConnection() {
  return (
    <div style={{ ...ad.card, padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <BrandTile brand="whatsapp" />
        <span style={{ flex: '1 1 200px', minWidth: 0 }}><b style={{ display: 'block', fontSize: 16, color: 'var(--text-strong)' }}>WhatsApp pelo seu celular</b><span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Você conversa pelo seu WhatsApp Business, com as mensagens já escritas pelo painel</span></span>
        <span style={{ fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999, background: 'var(--area-care-bg)', color: 'var(--area-care-fg)', whiteSpace: 'nowrap' }}>Manual</span>
      </div>
      <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6, fontSize: 14 }}>
        <li><b>Pedidos, orçamentos e clientes:</b> o botão "WhatsApp" abre a conversa com o texto pronto.</li>
        <li><b>Atendente IA → Responder no WhatsApp:</b> cole a mensagem da cliente e a IA sugere a resposta.</li>
        <li><b>Campanhas:</b> a lista pronta para a transmissão do WhatsApp Business.</li>
      </ul>
    </div>
  );
}

// E-mail (Resend): a dona cola a chave aqui (fica cifrada no servidor), verifica o domínio e manda um teste
const emApi = async (method, url, body) => {
  const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FDT': '1' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) { /* vazio */ }
  if (!r.ok) throw new Error((j && j.error) || 'Erro ' + r.status);
  return j;
};
function EmailConnection() {
  const [st, setSt] = React.useState(null); const [key, setKey] = React.useState(''); const [to, setTo] = React.useState('');
  const [busy, setBusy] = React.useState(''); const [msg, setMsg] = React.useState(null);
  const load = () => emApi('GET', '/api/admin/email').then(setSt).catch((e) => setMsg(['bad', e.message]));
  React.useEffect(() => {
    load();
    // limpa a chave que o cartão antigo guardava só neste navegador, em texto puro
    try { const i = JSON.parse(localStorage.getItem('fdt-integrations') || '{}'); if (i.email && i.email.apiKey) { delete i.email.apiKey; localStorage.setItem('fdt-integrations', JSON.stringify(i)); } } catch (e) { /* ok */ }
  }, []);
  const run = async (what, fn, ok) => { setBusy(what); setMsg(null); try { const r = await fn(); if (ok) setMsg(['good', typeof ok === 'function' ? ok(r) : ok]); } catch (e) { setMsg(['bad', e.message]); } finally { setBusy(''); } };
  const real = st && st.mode === 'real'; const d = st && st.domain;
  const verified = d && d.status === 'verified';
  const badge = !st ? ['Carregando…', 'var(--creme-200)', 'var(--text-muted)'] : real && verified ? ['Envio real ligado', 'var(--good-bg)', 'var(--good)'] : real ? ['Chave salva · domínio pendente', 'var(--area-sales-bg)', 'var(--area-sales-fg)'] : ['Modo de teste', 'var(--creme-200)', 'var(--text-muted)'];
  const recLabel = { verified: 'ok', pending: 'aguardando', not_started: 'aguardando', failed: 'falhou', temporary_failure: 'tentando de novo' };
  return (
    <div style={{ ...ad.card, padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <BrandTile brand="email" />
        <span style={{ flex: '1 1 200px', minWidth: 0 }}><b style={{ display: 'block', fontSize: 16, color: 'var(--text-strong)' }}>E-mail (Resend)</b><span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Avisos do pedido, nota fiscal e campanhas · remetente {st ? st.from : '…'}</span></span>
        <span style={{ fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999, background: badge[1], color: badge[2], whiteSpace: 'nowrap' }}>{badge[0]}</span>
      </div>
      {st && !real ? (
        <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.65, fontSize: 14 }}>
          <li>Entre em <a href="https://resend.com/api-keys" target="_blank" rel="noopener" style={{ color: 'var(--magenta-700)', fontWeight: 700 }}>resend.com → API Keys</a> e toque em <b>Create API Key</b> (permissão <b>Full access</b>, para o painel também conseguir verificar o domínio).</li>
          <li>Copie a chave (começa com <code>re_</code>) e cole aqui embaixo. Ela fica guardada cifrada no servidor e não aparece de novo.</li>
          <li>Toque em <b>Verificar domínio</b> e depois mande um e-mail de teste.</li>
        </ol>
      ) : null}
      {st && st.source === 'vercel' ? <span style={{ fontSize: 14 }}>A chave está definida na Vercel (<code>RESEND_API_KEY</code>) e tem prioridade.</span> : st ? (
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 260px' }}><AdField label={real ? 'Trocar a chave (salva: ' + st.keyHint + ')' : 'Chave do Resend'}><input type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value.trim())} placeholder="re_..." style={ad.input} /></AdField></div>
          <StButton size="sm" disabled={!key || !!busy || !st.canStore} onClick={() => run('save', async () => { const r = await emApi('PUT', '/api/admin/email', { apiKey: key }); setSt(r); setKey(''); return r; }, (r) => r.restricted ? 'Chave salva. Ela é só de envio: o painel não consegue ver o domínio, mas os e-mails já saem.' : 'Chave salva e conferida no Resend.')}>{busy === 'save' ? 'Conferindo…' : 'Salvar chave'}</StButton>
          {st.source === 'painel' ? <StButton size="sm" variant="ghost" disabled={!!busy} onClick={() => window.confirmSave({ title: 'Remover a chave do Resend?', text: 'Os e-mails voltam para o modo de teste até você colar outra.', confirm: 'Remover', saved: 'Chave removida' }, () => emApi('DELETE', '/api/admin/email').then(setSt))}>Remover</StButton> : null}
        </div>
      ) : null}
      {st && !st.canStore && st.source !== 'vercel' ? <span role="alert" style={{ fontSize: 13.5, color: 'var(--bad)', fontWeight: 700 }}>Falta a chave do servidor (NFSE_KEY) para guardar a chave cifrada.</span> : null}
      {real && d ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 12, borderRadius: 14, background: 'var(--adm-soft)', border: '1px solid var(--border-soft)' }}>
          {d.error ? <span style={{ fontSize: 13.5 }}>{/restricted/i.test(d.error) ? 'A chave salva é só de envio, então o painel não enxerga o domínio. Os e-mails saem normalmente se o domínio estiver verificado no site do Resend.' : d.error}</span>
            : d.missing ? <span style={{ fontSize: 13.5 }}>O domínio <b>{d.name}</b> não está cadastrado nesta conta do Resend.</span> : <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <b style={{ fontSize: 14, color: 'var(--text-strong)' }}>Domínio {d.name}: <span style={{ color: verified ? 'var(--good)' : 'var(--area-sales-fg)' }}>{verified ? 'verificado' : recLabel[d.status] || d.status}</span></b>
                {!verified ? <StButton size="sm" disabled={!!busy} onClick={() => run('verify', async () => { const r = await emApi('POST', '/api/admin/email/verify'); setSt({ ...st, domain: r.domain }); return r; }, 'Pedido de verificação enviado. Pode levar alguns minutos.')}>{busy === 'verify' ? 'Verificando…' : 'Verificar domínio agora'}</StButton> : null}
              </div>
              {(d.records || []).map((r, i) => <span key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 13 }}><span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.type} · {r.name}</span><b style={{ color: r.status === 'verified' ? 'var(--good)' : 'var(--area-sales-fg)', whiteSpace: 'nowrap' }}>{recLabel[r.status] || r.status}</b></span>)}
            </>}
        </div>
      ) : null}
      {st ? (
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap', paddingTop: 10, borderTop: '1px solid var(--border-soft)' }}>
          <div style={{ flex: '1 1 240px' }}><AdField label="Mandar um e-mail de teste para"><input type="email" value={to} onChange={(e) => setTo(e.target.value.slice(0, 120))} placeholder="seu@email.com" style={ad.input} /></AdField></div>
          <StButton size="sm" variant="secondary" disabled={!/.+@.+\..+/.test(to) || !!busy} onClick={() => run('test', () => emApi('POST', '/api/admin/email/test', { to }), (r) => r.mode === 'real' ? 'Enviado! Confira a caixa de entrada (e o spam) de ' + to + '.' : 'Registrado em modo de teste: cole a chave para sair de verdade.')}>{busy === 'test' ? 'Enviando…' : 'Enviar teste'}</StButton>
        </div>
      ) : null}
      {msg ? <span role={msg[0] === 'bad' ? 'alert' : 'status'} style={{ fontSize: 13.5, fontWeight: 700, color: msg[0] === 'bad' ? 'var(--bad)' : 'var(--good)' }}>{msg[1]}</span> : null}
    </div>
  );
}

const ST_CSS = `
.st-wrap>*{min-width:0}.st-wrap{display:grid;grid-template-columns:220px minmax(0,1fr);gap:28px;align-items:start;max-width:1080px}
.st-nav{position:sticky;top:24px;display:flex;flex-direction:column;gap:4px;padding:8px;background:var(--surface-card);border:1px solid var(--border-soft);border-radius:18px;box-shadow:0 1px 2px rgba(40,28,18,.04),0 6px 20px rgba(40,28,18,.04)}
.st-tab{display:flex;align-items:center;gap:12px;min-height:46px;padding:0 12px;border:0;border-radius:12px;background:none;cursor:pointer;font:600 14.5px var(--font-sans);color:var(--text-body);text-align:left;transition:background .15s,color .15s}
.st-tab:hover{background:var(--adm-hover);color:var(--text-strong)}
.st-tab.is-on{background:var(--magenta-50);color:var(--magenta-800);font-weight:800}
.st-tab .st-ic{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:var(--adm-hover);color:var(--text-muted);flex:none;transition:background .15s,color .15s}
.st-tab.is-on .st-ic{background:var(--surface-card);color:var(--magenta-500);box-shadow:0 2px 6px rgba(194,24,91,.15)}
.st-tab small{display:block;font-size:12px;font-weight:600;color:var(--text-muted);margin-top:1px}
.st-panel{display:flex;flex-direction:column;gap:16px;min-width:0;animation:fdtPop .25s cubic-bezier(.22,.8,.32,1) both}
.st-head{display:flex;flex-direction:column;gap:4px;margin-bottom:2px}
.st-head h2{margin:0;font-size:20px;font-weight:800;color:var(--text-strong);letter-spacing:-.01em}
.st-head p{margin:0;font-size:14px;color:var(--text-muted);line-height:1.5}
.st-card{background:var(--surface-card);border:1px solid var(--border-soft);border-radius:18px;box-shadow:0 1px 2px rgba(40,28,18,.04),0 6px 20px rgba(40,28,18,.04);overflow:hidden}
.st-row{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.3fr);gap:16px 28px;padding:18px 22px;align-items:start}
.st-row+.st-row{border-top:1px solid var(--border-soft)}
.st-row b{display:block;font-size:14.5px;color:var(--text-strong)}
.st-row span.st-desc{display:block;margin-top:3px;font-size:13px;line-height:1.45;color:var(--text-muted)}
.st-save{position:sticky;bottom:16px;z-index:20;display:flex;align-items:center;gap:12px;flex-wrap:wrap;justify-content:space-between;padding:12px 14px 12px 18px;border-radius:16px;background:var(--adm-bar);color:#fff;box-shadow:0 12px 32px rgba(43,27,18,.28);animation:fdtPop .25s cubic-bezier(.22,.8,.32,1) both}
.st-chips{display:flex;gap:8px;flex-wrap:wrap}
.st-chip{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 12px;border-radius:999px;background:var(--surface-card);border:1px solid var(--border-soft);font-size:13px;font-weight:700;color:var(--text-body)}
.st-chip i{width:8px;height:8px;border-radius:999px;background:#C9BBAA}
.st-chip.is-ok i{background:#3f9b4f;box-shadow:0 0 0 3px rgba(63,155,79,.18)}
@media (max-width:900px){.st-wrap{grid-template-columns:minmax(0,1fr);gap:16px}.st-nav{position:static;flex-direction:row;overflow-x:auto;scrollbar-width:none;padding:6px}.st-nav::-webkit-scrollbar{display:none}.st-tab{flex:none;min-height:42px;padding:0 12px 0 6px}.st-tab small{display:none}.st-tab .st-ic{width:30px;height:30px}.st-row{grid-template-columns:minmax(0,1fr);gap:10px;padding:16px}}
@media (max-width:820px){.st-save{bottom:calc(84px + env(safe-area-inset-bottom))}}
`;
function SiteHealth() {
  const [h, setH] = React.useState(null); const [errs, setErrs] = React.useState(null);
  const api = (m) => fetch('/api/admin/errors', { method: m, credentials: 'same-origin', headers: { 'X-FDT': '1' } }).then((r) => r.json());
  React.useEffect(() => { window.FDT_SERVER.admin.health().then(setH); api('GET').then((j) => setErrs(j.items || [])).catch(() => setErrs([])); }, []);
  const fmt = (iso) => (iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '');
  const items = h ? [
    ['Pagamentos', h.paymentsSimulated ? 'Simulado: nenhum dinheiro entra' : h.efi && (h.efi.pix || h.efi.card) ? 'Efí ligada' + (h.efi.env === 'producao' ? '' : ' (homologação)') : 'Pix manual pelo WhatsApp (Efí não ligada)', !!(h.efi && (h.efi.pix || h.efi.card) && h.efi.env === 'producao')],
    ['Atendente IA', h.ai === 'claude' ? 'Ligada e respondendo' : 'Desligada: falta a chave ANTHROPIC_API_KEY na Vercel', h.ai === 'claude'],
    ['Motoboy iFood', h.ifood === 'ifood' ? 'Conectado' : 'Cotação simulada', h.ifood === 'ifood'],
    ['WhatsApp automático', h.whatsapp === 'meta' ? 'API oficial ligada' : 'Pelo seu WhatsApp Business (copiloto)', h.whatsapp === 'meta'],
    ['E-mail', h.email && h.email !== 'mock' && h.email !== 'simulado' ? 'Ligado' : 'Simulado', h.email && h.email !== 'mock' && h.email !== 'simulado'],
  ] : [];
  const SRC = { site: 'Site', admin: 'Painel', server: 'Servidor' };
  return <>
    <div className="st-card">
      {items.map(([t, d, ok]) => <StRow key={t} title={t}><span style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44, fontSize: 14, fontWeight: 700, color: ok ? 'var(--oliva-700)' : 'var(--text-body)' }}><span style={{ width: 10, height: 10, borderRadius: 999, flex: 'none', background: ok ? '#3f9b4f' : '#D9A441', boxShadow: ok ? '0 0 0 4px rgba(63,155,79,.18)' : '0 0 0 4px rgba(217,164,65,.18)' }}></span>{d}</span></StRow>)}
      {!h ? <div style={{ padding: 18, fontSize: 14, color: 'var(--text-muted)' }}>Carregando…</div> : null}
    </div>
    <div className="st-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '16px 22px', flexWrap: 'wrap' }}>
        <span><b style={{ fontSize: 15, color: 'var(--text-strong)' }}>Erros dos últimos 30 dias</b><span className="st-desc" style={{ display: 'block', fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>Quando algo quebra na tela da cliente, no painel ou no servidor, aparece aqui. Sem dados pessoais.</span></span>
        {errs && errs.length ? <StButton size="sm" variant="ghost" onClick={() => window.confirmSave({ title: 'Limpar a lista de erros?', text: 'Use depois que o problema estiver resolvido.', confirm: 'Limpar', saved: 'Lista limpa' }, () => api('DELETE').then(() => setErrs([])))}>Limpar</StButton> : null}
      </div>
      {errs === null ? <div style={{ padding: '0 22px 18px', fontSize: 14, color: 'var(--text-muted)' }}>Carregando…</div>
        : !errs.length ? <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 22px 20px', fontSize: 14, fontWeight: 700, color: 'var(--oliva-700)' }}><StIcon name="check" size={18} />Nenhum erro registrado. Tudo certo.</div>
        : errs.map((e, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 12, padding: '14px 22px', borderTop: '1px solid var(--border-soft)', alignItems: 'start' }}>
            <span style={{ minWidth: 0 }}>
              <span style={{ fontSize: 11.5, fontWeight: 800, padding: '2px 8px', borderRadius: 999, background: e.source === 'server' ? 'var(--magenta-50)' : 'var(--adm-hover)', color: e.source === 'server' ? 'var(--magenta-800)' : 'var(--text-body)' }}>{SRC[e.source] || e.source}</span>
              <span style={{ display: 'block', marginTop: 6, fontSize: 14, color: 'var(--text-strong)', overflowWrap: 'anywhere', fontFamily: 'ui-monospace, Menlo, monospace' }}>{e.message}</span>
              {e.place ? <span style={{ display: 'block', fontSize: 12.5, color: 'var(--text-muted)', marginTop: 2, overflowWrap: 'anywhere' }}>{e.place}</span> : null}
            </span>
            <span style={{ textAlign: 'right', fontSize: 12.5, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}><b style={{ display: 'block', fontSize: 15, color: 'var(--text-strong)' }}>{e.count}×</b>{fmt(e.last)}</span>
          </div>
        ))}
    </div>
  </>;
}

function StRow({ title, desc, children }) {
  return <div className="st-row"><div><b>{title}</b>{desc ? <span className="st-desc">{desc}</span> : null}</div><div style={{ minWidth: 0 }}>{children}</div></div>;
}

function AdminSettings({ store }) {
  React.useEffect(() => { if (document.getElementById('st-css')) return; const el = document.createElement('style'); el.id = 'st-css'; el.textContent = ST_CSS; document.head.appendChild(el); }, []);
  const [integ, setInteg] = React.useState(loadInteg);
  const saveInteg = (id, v) => { const next = { ...integ, [id]: v }; setInteg(next); localStorage.setItem(INTEG_KEY, JSON.stringify(next)); };
  const shop = store.shop || { name: 'Flor de Tangerina', address: 'Total Ville 2, Aeroclube · Porto Velho', closed: 'Domingo e segunda', hours: '9h às 18h', cutoff: '20/12' };
  const [s, setS] = React.useState(shop);
  React.useEffect(() => { setS(store.shop || shop); }, [JSON.stringify(store.shop || {})]);
  const dirty = JSON.stringify(s) !== JSON.stringify(shop);
  const saveShop = () => window.confirmSave({ title: 'Salvar dados da loja?', changes: [s.address, 'Atendimento: ' + s.hours, s.whatsapp ? 'WhatsApp: ' + s.whatsapp : 'Sem WhatsApp no site'], saved: 'Dados da loja salvos' }, () => window.FDT_STORE.save((x) => ({ ...x, shop: s })));
  const [live, setLive] = React.useState({ ifood: false, pay: false, email: false });
  React.useEffect(() => { window.FDT_SERVER.admin.health().then((h) => setLive((x) => ({ ...x, ifood: !!h && h.ifood === 'ifood', pay: !!h && !!h.efi && (h.efi.pix || h.efi.card) }))); fetch('/api/admin/email', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).then((e) => e && setLive((x) => ({ ...x, email: e.mode === 'real' }))).catch(() => {}); }, []);
  const [me, setMe] = React.useState(null);
  React.useEffect(() => { if (window.FDT_SERVER.server) fetch('/api/auth/me', { credentials: 'same-origin' }).then((r) => r.json()).then((j) => setMe(j.user)).catch(() => {}); }, []);
  // o que está ligado de verdade no servidor (o WhatsApp é manual por enquanto, não conta como pendente)
  const connected = [live.pay, live.ifood, live.email].filter(Boolean).length;
  const owner = !window.FDT_SERVER.user || window.FDT_SERVER.user.role !== 'cozinha';
  const initial = (() => { try { return sessionStorage.getItem('fdt-st-tab') || 'loja'; } catch (e) { return 'loja'; } })();
  const [tab, setTabRaw] = React.useState(initial);
  const setTab = (t) => { setTabRaw(t); try { sessionStorage.setItem('fdt-st-tab', t); } catch (e) { /* privado */ } };
  const tabs = [
    ['loja', 'Loja e contato', 'endereço, horário, WhatsApp'],
    ['sobre', 'Página Sobre', 'a história da confeitaria'],
    ...(window.FDT_SERVER.server ? [['seguranca', 'Segurança e acesso', 'duas etapas e pessoas']] : []),
    ['integracoes', 'Integrações', connected + ' de 3 conectadas'],
    ...(window.FDT_SERVER.server && owner ? [['saude', 'Saúde do site', 'erros e conexões']] : []),
  ];
  const cur = tabs.some((t) => t[0] === tab) ? tab : 'loja';
  const field = (k, props = {}) => <input style={ad.input} value={s[k] || ''} onChange={(e) => setS({ ...s, [k]: props.clean ? props.clean(e.target.value) : e.target.value })} {...{ placeholder: props.placeholder, inputMode: props.inputMode, 'aria-label': props.label }} />;
  const waOk = String(shop.whatsapp || '').replace(/\D/g, '').length >= 10;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><h1 style={ad.h1}>Configurações</h1><span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Dados da loja, segurança do painel e conexões com Pix, iFood, WhatsApp e e-mail.</span></div>
        <div className="st-chips">
          <span className={'st-chip' + (waOk ? ' is-ok' : '')}><i></i>WhatsApp {waOk ? 'no site' : 'não informado'}</span>
          {me ? <span className={'st-chip' + (me.totp ? ' is-ok' : '')}><i></i>Duas etapas {me.totp ? 'ligada' : 'desligada'}</span> : null}
          <span className={'st-chip' + (connected ? ' is-ok' : '')}><i></i>{connected} de 3 integrações</span>
        </div>
      </div>
      <div className="st-wrap">
        <nav className="st-nav" aria-label="Seções das configurações">
          {tabs.map(([id, label, sub]) => (
            <button key={id} type="button" className={'st-tab' + (cur === id ? ' is-on' : '')} aria-current={cur === id ? 'page' : undefined} onClick={() => setTab(id)}>
              <span className="st-ic"><AdIco name={id} size={18} /></span><span style={{ minWidth: 0 }}>{label}<small>{sub}</small></span>
            </button>
          ))}
        </nav>
        <div className="st-panel" key={cur}>
          {cur === 'loja' ? <>
            <div className="st-head"><h2>Loja e contato</h2><p>Aparece no site, nas mensagens e no cálculo da entrega.</p></div>
            <div className="st-card">
              <StRow title="Endereço de saída" desc="De onde o motoboy busca. Também é o endereço da retirada.">{field('address', { label: 'Endereço de saída' })}</StRow>
              <StRow title="Horário de atendimento" desc="Ex.: 9h às 18h. Os dias abertos ficam na Agenda.">
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}><div style={{ flex: '1 1 160px' }}>{field('hours', { label: 'Horário de atendimento' })}</div><StButton size="sm" variant="ghost" iconRight="arrow-right" onClick={() => window.adminGo && window.adminGo('agenda')}>Abrir a Agenda</StButton></div>
              </StRow>
              <StRow title="WhatsApp da loja" desc="Faz aparecer o botão de WhatsApp no site e no chat.">{field('whatsapp', { label: 'WhatsApp da loja', placeholder: '(69) 99999-0000', inputMode: 'tel', clean: (v) => v.replace(/[^\d() -]/g, '').slice(0, 16) })}</StRow>
              <StRow title="Instagram" desc="Vai no rodapé do site.">{field('instagram', { label: 'Instagram', placeholder: '@flordetangerina', clean: (v) => v.replace(/\s/g, '').slice(0, 31) })}</StRow>
              <StRow title="Último dia das encomendas de Natal" desc="Formato dia/mês. Depois dele, os itens de Natal fecham.">{field('cutoff', { label: 'Último dia de Natal', placeholder: '20/12', clean: (v) => v.replace(/[^\d/]/g, '').slice(0, 5) })}</StRow>
            </div>
          </> : null}
          {cur === 'sobre' ? <>
            <div className="st-head"><h2>Página Sobre</h2><p>Conte quem faz os doces e por que tangerina. Gente compra de gente. Em branco, o site usa o texto padrão.</p></div>
            <div className="st-card" style={{ padding: 18 }}>
              <textarea aria-label="Texto da página Sobre" style={{ ...ad.input, height: 'auto', minHeight: 220, padding: 14, lineHeight: 1.6, resize: 'vertical', fontSize: 15 }} rows={9} maxLength={2000} value={s.about || ''} onChange={(e) => setS({ ...s, about: e.target.value })} placeholder={window.ABOUT_DEFAULT || 'Conte a história da confeitaria'} />
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, marginTop: 8, fontSize: 12.5, color: 'var(--text-muted)', flexWrap: 'wrap' }}><span>Parágrafos separados por uma linha em branco.</span><span>{(s.about || '').length}/2000</span></div>
            </div>
          </> : null}
          {cur === 'seguranca' ? <>
            <div className="st-head"><h2>Segurança e acesso</h2><p>Proteja o painel com um código no celular e decida quem mais entra.</p></div>
            {window.TwoFactor ? <window.TwoFactor /> : null}
            {owner && window.UsersCard ? <window.UsersCard /> : null}
          </> : null}
          {cur === 'integracoes' ? <>
            <div className="st-head"><h2>Integrações</h2><p>As chaves ficam guardadas com segurança. Enquanto não conectar, o site funciona em modo simulado.</p></div>
            <EfiConnection />
            <IfoodConnection />
            <WhatsappConnection />
            <EmailConnection />
          </> : null}
          {cur === 'saude' ? <>
            <div className="st-head"><h2>Saúde do site</h2><p>O que está ligado de verdade e o que deu erro recentemente.</p></div>
            <SiteHealth />
          </> : null}
          {dirty ? (
            <div className="st-save" role="status">
              <span style={{ fontSize: 14, fontWeight: 700 }}>Você tem alterações não salvas</span>
              <span style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => setS(shop)} style={{ minHeight: 40, padding: '0 14px', borderRadius: 999, border: '1px solid rgba(255,255,255,.3)', background: 'transparent', color: '#fff', font: '700 14px var(--font-sans)', cursor: 'pointer' }}>Descartar</button>
                <StButton size="sm" icon="check" onClick={saveShop}>Salvar</StButton>
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function IntegStatus({ id, label }) {
  const [live, setLive] = React.useState(false);
  React.useEffect(() => { if (id === 'ifood') window.FDT_SERVER.admin.health().then((h) => setLive(!!h && h.ifood === 'ifood')); }, [id]);
  const v = id === 'ifood' ? { ok: live } : loadInteg()[id];
  return (
    <button onClick={() => window.adminGo && window.adminGo('settings')} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 34, padding: '0 14px', borderRadius: 999, border: '1px solid var(--border-soft)', background: 'var(--surface-card)', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700, color: v.ok ? 'var(--oliva-700)' : 'var(--text-muted)' }}>
      <span style={{ width: 8, height: 8, borderRadius: 999, background: v.ok ? 'var(--oliva-500)' : 'var(--creme-400, #cdb79a)' }}></span>{label} {v.ok ? 'conectado' : 'não conectado'} · Configurar
    </button>
  );
}

Object.assign(window, { AdminSettings, IntegStatus });
