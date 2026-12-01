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
        <StIcon name="chevron-down" size={18} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .3s ease' }} />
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
  const st = live ? ['Conectado · produção', 'var(--oliva-100)', 'var(--oliva-700)'] : m === 'mock' ? ['Modo simulado (servidor)', 'var(--creme-200)', 'var(--text-muted)'] : ['Modo simulado (navegador)', 'var(--creme-200)', 'var(--text-muted)'];
  return (
    <div style={{ ...ad.card, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <BrandTile brand="ifood" />
        <span style={{ flex: '1 1 200px', minWidth: 0 }}><b style={{ display: 'block', fontSize: 16, color: 'var(--text-strong)' }}>iFood Entrega Fácil</b><span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Motoboy do iFood para os pedidos do site; o valor da entrega vem da cotação do iFood</span></span>
        <span style={{ fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999, background: st[1], color: st[2], whiteSpace: 'nowrap' }}>{st[0]}</span>
      </div>
      {live ? <span style={{ fontSize: 14 }}>O servidor está autenticado no iFood. As chaves ficam só no servidor e nunca chegam ao navegador.</span> : (
        <div style={{ fontSize: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span>Por segurança, as chaves do iFood <b>não são digitadas aqui</b>: ficam em variáveis de ambiente do servidor. Para conectar:</span>
          <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>
            <li>Crie o app no Portal do Desenvolvedor do iFood e habilite o módulo Shipping.</li>
            <li>Defina <code>IFOOD_CLIENT_ID</code>, <code>IFOOD_CLIENT_SECRET</code> e <code>IFOOD_MERCHANT_ID</code> (modelo em <code>.env.example</code>).</li>
            <li>Aponte o webhook do iFood para <code>/api/ifood/webhook</code> e defina <code>IFOOD_WEBHOOK_SECRET</code>.</li>
            <li>Reinicie com <code>node server/index.js</code>: este cartão passa a mostrar "Conectado".</li>
          </ol>
        </div>
      )}
      <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Guia: docs/entregas-ifood.md</span>
    </div>
  );
}

function WhatsappConnection() {
  const [h, setH] = React.useState(null);
  React.useEffect(() => { window.FDT_SERVER.admin.health().then((h) => setH(h || { whatsapp: 'offline' })); }, []);
  const live = h && h.whatsapp === 'meta';
  const st = live ? ['Conectado · WhatsApp Cloud API', 'var(--oliva-100)', 'var(--oliva-700)'] : h && h.whatsapp === 'mock' ? ['Modo simulado (servidor)', 'var(--creme-200)', 'var(--text-muted)'] : ['Servidor desligado', 'var(--creme-200)', 'var(--text-muted)'];
  return (
    <div style={{ ...ad.card, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <BrandTile brand="whatsapp" />
        <span style={{ flex: '1 1 200px', minWidth: 0 }}><b style={{ display: 'block', fontSize: 16, color: 'var(--text-strong)' }}>WhatsApp</b><span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Mensagens automáticas a cada etapa do pedido, só para quem aceitou no checkout</span></span>
        <span style={{ fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999, background: st[1], color: st[2], whiteSpace: 'nowrap' }}>{st[0]}</span>
      </div>
      {live ? <span style={{ fontSize: 14 }}>O servidor está enviando pela API oficial. O token fica só no servidor. Acompanhe cada envio na aba <b>Envios</b>.</span> : (
        <div style={{ fontSize: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span>Por segurança, o token do WhatsApp <b>não é digitado aqui</b>: fica em variáveis de ambiente do servidor. Para conectar:</span>
          <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.6 }}>
            <li>Crie o app no Meta for Developers e adicione o produto WhatsApp (número da loja verificado).</li>
            <li>Cadastre e aprove os 7 modelos de mensagem (textos prontos em <code>docs/whatsapp.md</code>).</li>
            <li>Defina <code>WHATSAPP_TOKEN</code>, <code>WHATSAPP_PHONE_NUMBER_ID</code>, <code>WHATSAPP_APP_SECRET</code> e <code>WHATSAPP_VERIFY_TOKEN</code>.</li>
            <li>Aponte o webhook para <code>/api/whatsapp/webhook</code> e reinicie o servidor.</li>
          </ol>
        </div>
      )}
      <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Guia: docs/whatsapp.md</span>
    </div>
  );
}

function AdminSettings({ store }) {
  const [integ, setInteg] = React.useState(loadInteg);
  const saveInteg = (id, v) => { const next = { ...integ, [id]: v }; setInteg(next); localStorage.setItem(INTEG_KEY, JSON.stringify(next)); };
  const shop = store.shop || { name: 'Flor de Tangerina', address: 'Total Ville 2, Aeroclube · Porto Velho', closed: 'Domingo e segunda', hours: '9h às 18h', cutoff: '20/12' };
  const [s, setS] = React.useState(shop);
  const dirty = JSON.stringify(s) !== JSON.stringify(shop);
  const saveShop = () => window.confirmSave({ title: 'Salvar dados da loja?', changes: [s.address, 'Atendimento: ' + s.hours, s.whatsapp ? 'WhatsApp: ' + s.whatsapp : 'Sem WhatsApp no site'], saved: 'Dados da loja salvos' }, () => window.FDT_STORE.save((x) => ({ ...x, shop: s })));
  const [ifLive, setIfLive] = React.useState(false);
  React.useEffect(() => { window.FDT_SERVER.admin.health().then((h) => setIfLive(!!h && h.ifood === 'ifood')); }, []);
  const connected = Object.entries(integ).filter(([k, x]) => (k === 'ifood' ? ifLive : x.ok)).length;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 880 }}>
      <div><h1 style={ad.h1}>Configurações</h1><span style={{ fontSize: 14, color: 'var(--text-muted)' }}>{connected} de 4 integrações conectadas.</span></div>
      {window.SecuritySection ? <window.SecuritySection /> : null}
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <b style={{ fontSize: 17, color: 'var(--text-strong)' }}>Integrações</b>
        <IntegCard id="efi" name="Efí Bank" mark="efi" desc="Pix e cartão de crédito no checkout" value={integ.efi} onSave={(v) => saveInteg('efi', v)} docs="docs/pagamentos-efi.md" fields={[{ k: 'clientId', label: 'Client ID', req: true }, { k: 'secret', label: 'Client Secret', secret: true, req: true }, { k: 'pixKey', label: 'Chave Pix', req: true, ph: 'e-mail, CNPJ ou chave aleatória' }, { k: 'cert', label: 'Enviar certificado .p12', type: 'file', accept: '.p12,.pem', req: true }]} />
        <IfoodConnection />
        <WhatsappConnection />
        <IntegCard id="email" name="E-mail" mark="email" desc="Confirmação e acompanhamento por e-mail" value={integ.email} onSave={(v) => saveInteg('email', v)} fields={[{ k: 'from', label: 'Remetente', req: true }, { k: 'apiKey', label: 'Chave do serviço (Resend)', secret: true, req: true }]} />
      </section>
      <section style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <b style={{ fontSize: 17, color: 'var(--text-strong)' }}>Loja</b>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12 }}>
          <AdField label="Endereço de saída"><input style={ad.input} value={s.address} onChange={(e) => setS({ ...s, address: e.target.value })} /></AdField>
          <AdField label="Horário de atendimento"><input style={ad.input} value={s.hours} onChange={(e) => setS({ ...s, hours: e.target.value })} /></AdField>
          <AdField label="WhatsApp da loja (com DDD)"><input style={ad.input} inputMode="tel" placeholder="(69) 99999-0000" value={s.whatsapp || ''} onChange={(e) => setS({ ...s, whatsapp: e.target.value.replace(/[^\d() -]/g, '').slice(0, 16) })} /></AdField>
          <AdField label="Instagram"><input style={ad.input} placeholder="@flordetangerina" value={s.instagram || ''} onChange={(e) => setS({ ...s, instagram: e.target.value.replace(/\s/g, '').slice(0, 31) })} /></AdField>
          <AdField label="Dias de atendimento"><button onClick={() => window.adminGo && window.adminGo('agenda')} style={{ ...ad.input, textAlign: 'left', cursor: 'pointer', color: 'var(--magenta-700)', fontWeight: 700 }}>Abrir a Agenda →</button></AdField>
          <AdField label="Último dia de encomendas de Natal"><input style={ad.input} value={s.cutoff} onChange={(e) => setS({ ...s, cutoff: e.target.value.replace(/[^\d/]/g, '').slice(0, 5) })} /></AdField>
        </div>
        <AdField label="Texto da página Sobre (deixe em branco para usar o texto padrão)"><textarea style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical' }} rows={5} maxLength={2000} value={s.about || ''} onChange={(e) => setS({ ...s, about: e.target.value })} placeholder={window.ABOUT_DEFAULT || 'Conte a história da confeitaria'} /></AdField>
        <div><StButton icon="check" disabled={!dirty} onClick={saveShop}>Salvar</StButton></div>
      </section>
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
