const { Button: ScButton } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const scApi = async (method, url, body) => {
  const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FDT': '1' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) { /* vazio */ }
  if (!r.ok) throw new Error((j && j.error) || 'Erro ' + r.status);
  return j;
};
// biblioteca de QR Code (qrcode-generator, MIT), carregada só quando precisa e com verificação de integridade
const loadQr = () => window.qrcode ? Promise.resolve(window.qrcode) : new Promise((ok, fail) => {
  const s = document.createElement('script'); s.src = 'https://unpkg.com/qrcode-generator@1.4.4/qrcode.js';
  s.integrity = 'sha384-8FWZA6BGMXhsfO+BLtrJK0We6gg5o1JyO8xQm6peWDEUs17ACA5ziE/NIAkl9z2k'; s.crossOrigin = 'anonymous';
  s.onload = () => ok(window.qrcode); s.onerror = fail; document.head.appendChild(s);
});
const ROLE_LABEL = { dono: 'Dona (acesso completo)', cozinha: 'Cozinha (pedidos, produção, agenda, estoque)' };

function TwoFactor() {
  const [me, setMe] = React.useState(null); const [setup, setSetup] = React.useState(null); const [qr, setQr] = React.useState('');
  const [code, setCode] = React.useState(''); const [pw, setPw] = React.useState(''); const [busy, setBusy] = React.useState(false);
  const load = () => fetch('/api/auth/me', { credentials: 'same-origin' }).then((r) => r.json()).then((j) => setMe(j.user));
  React.useEffect(() => { load(); }, []);
  const start = () => scApi('POST', '/api/admin/2fa/setup').then((s) => { setSetup(s); setCode(''); loadQr().then((q) => { const g = q(0, 'M'); g.addData(s.otpauth); g.make(); setQr(g.createDataURL(5, 8)); }).catch(() => setQr('')); }).catch((e) => window.FDT_SERVER.toast(e.message, true));
  const enable = () => { setBusy(true); scApi('POST', '/api/admin/2fa/enable', { code }).then(() => { setSetup(null); setCode(''); load(); window.FDT_SERVER.toast('Verificação em duas etapas ligada. No próximo login, o painel pede o código.'); }).catch((e) => window.FDT_SERVER.toast(e.message, true)).finally(() => setBusy(false)); };
  const disable = () => { setBusy(true); scApi('POST', '/api/admin/2fa/disable', { password: pw, code }).then(() => { setPw(''); setCode(''); load(); window.FDT_SERVER.toast('Verificação em duas etapas desligada.'); }).catch((e) => window.FDT_SERVER.toast(e.message, true)).finally(() => setBusy(false)); };
  if (!me) return null;
  const codeInput = <input style={{ ...ad.input, width: 150, letterSpacing: '.3em', textAlign: 'center', fontSize: 18 }} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="000000" aria-label="Código de 6 dígitos" />;
  return (
    <AdCard title="Verificação em duas etapas" action={<span style={{ fontSize: 12.5, fontWeight: 800, padding: '3px 10px', borderRadius: 999, background: me.totp ? 'var(--oliva-100)' : 'var(--creme-200)', color: me.totp ? 'var(--oliva-700)' : 'var(--text-muted)' }}>{me.totp ? 'Ligada' : 'Desligada'}</span>}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14, lineHeight: 1.5 }}>
        <span>Além da senha, o painel pede um código que muda a cada 30 segundos no seu celular. Se alguém descobrir sua senha, ainda assim não entra. Use o Google Authenticator, Microsoft Authenticator ou Authy.</span>
        {me.totp ? (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <AdField label="Sua senha"><input type="password" style={{ ...ad.input, width: 200 }} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></AdField>
            <AdField label="Código atual">{codeInput}</AdField>
            <ScButton variant="secondary" disabled={busy || !pw || code.length !== 6} onClick={disable}>Desligar</ScButton>
          </div>
        ) : setup ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 16, alignItems: 'start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
              <b>1. No aplicativo, toque em "+" e leia o QR Code</b>
              {qr ? <img src={qr} alt="QR Code para o aplicativo autenticador" style={{ width: 200, height: 200, imageRendering: 'pixelated', borderRadius: 12, background: '#fff' }} /> : null}
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Sem câmera? Digite esta chave no aplicativo:</span>
              <code style={{ fontSize: 14, wordBreak: 'break-all', background: 'var(--surface-page)', padding: '8px 10px', borderRadius: 8, letterSpacing: '.08em' }}>{setup.secret.replace(/(.{4})/g, '$1 ').trim()}</code>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <b>2. Digite o código que aparece no aplicativo</b>
              {codeInput}
              <div style={{ display: 'flex', gap: 8 }}><ScButton disabled={busy || code.length !== 6} onClick={enable}>Confirmar e ligar</ScButton><ScButton variant="ghost" onClick={() => setSetup(null)}>Cancelar</ScButton></div>
            </div>
          </div>
        ) : <div><ScButton onClick={start}>Ligar verificação em duas etapas</ScButton></div>}
      </div>
    </AdCard>
  );
}

function UsersCard() {
  const [d, setD] = React.useState(null); const [f, setF] = React.useState({ username: '', password: '', role: 'cozinha' });
  const [reset, setReset] = React.useState(null); const [np, setNp] = React.useState('');
  const load = () => scApi('GET', '/api/admin/users').then(setD).catch(() => setD(false));
  React.useEffect(() => { load(); }, []);
  if (!d) return null;
  const act = (p) => p.then((r) => { setD({ ...d, items: r.items }); }).catch((e) => window.FDT_SERVER.toast(e.message, true));
  const create = () => act(scApi('POST', '/api/admin/users', f).then((r) => { window.FDT_SERVER.toast('Usuário criado. Passe a senha temporária para a pessoa: ela troca no primeiro acesso.'); setF({ username: '', password: '', role: 'cozinha' }); return r; }));
  return (
    <AdCard title="Pessoas com acesso ao painel">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {d.items.map((u) => (
          <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', paddingBottom: 12, borderBottom: '1px solid var(--border-soft)' }}>
            <div style={{ flex: '1 1 180px', minWidth: 0 }}>
              <b style={{ color: 'var(--text-strong)' }}>{u.username}{u.id === d.me ? ' (você)' : ''}</b>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{u.totp ? 'Duas etapas ligada' : 'Só senha'}{u.mustChange ? ' · ainda não trocou a senha temporária' : ''}</div>
            </div>
            <select value={u.role} disabled={u.id === d.me} onChange={(e) => act(scApi('PATCH', '/api/admin/users/' + u.id, { role: e.target.value }))} aria-label={'Perfil de ' + u.username} style={{ ...ad.input, width: 'auto', flex: '1 1 200px', maxWidth: '100%', minWidth: 0, height: 40, textOverflow: 'ellipsis' }}>{Object.keys(ROLE_LABEL).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select>
            {u.id !== d.me ? <>
              <ScButton size="sm" variant="ghost" onClick={() => { setReset(u.id); setNp(''); }}>Nova senha</ScButton>
              <ScButton size="sm" variant="ghost" onClick={() => window.confirmSave({ title: 'Tirar o acesso de ' + u.username + '?', confirm: 'Remover', tone: 'danger', saved: 'Acesso removido' }, () => act(scApi('DELETE', '/api/admin/users/' + u.id)))}>Remover</ScButton>
            </> : null}
            {reset === u.id ? (
              <div style={{ flexBasis: '100%', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <AdField label="Senha temporária (mín. 10)"><input style={{ ...ad.input, width: 220 }} value={np} onChange={(e) => setNp(e.target.value)} autoComplete="new-password" /></AdField>
                <ScButton size="sm" disabled={np.length < 10} onClick={() => act(scApi('PATCH', '/api/admin/users/' + u.id, { password: np }).then((r) => { setReset(null); window.FDT_SERVER.toast('Senha redefinida. A pessoa troca no próximo acesso.'); return r; }))}>Salvar</ScButton>
                <ScButton size="sm" variant="ghost" onClick={() => setReset(null)}>Cancelar</ScButton>
              </div>
            ) : null}
          </div>
        ))}
        <b style={{ color: 'var(--text-strong)' }}>Adicionar pessoa</b>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 10, alignItems: 'end' }}>
          <AdField label="Usuário"><input style={ad.input} value={f.username} onChange={(e) => setF({ ...f, username: e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 30) })} placeholder="ex.: cozinha" autoComplete="off" /></AdField>
          <AdField label="Senha temporária (mín. 10)"><input style={ad.input} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="new-password" /></AdField>
          <AdField label="Perfil"><select style={ad.input} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>{Object.keys(ROLE_LABEL).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select></AdField>
        </div>
        <div><ScButton disabled={f.username.length < 3 || f.password.length < 10} onClick={create}>Criar acesso</ScButton></div>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>O perfil Cozinha vê pedidos, produção, agenda, estoque e motoboy. Não vê pagamentos, cupons, chaves das integrações, atendente IA nem esta tela.</span>
      </div>
    </AdCard>
  );
}

function SecuritySection() {
  if (!window.FDT_SERVER.server) return null;
  const owner = !window.FDT_SERVER.user || window.FDT_SERVER.user.role !== 'cozinha';
  return <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}><h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: 'var(--text-strong)' }}>Segurança</h2><TwoFactor />{owner ? <UsersCard /> : null}</section>;
}

Object.assign(window, { SecuritySection, TwoFactor, UsersCard });
