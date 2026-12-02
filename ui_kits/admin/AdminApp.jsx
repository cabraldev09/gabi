// Tela principal (admin): rotas, estado e montagem. Antes ficava dentro do index.html.
const { Logo: AppLogo, Icon: AppIcon, Button: AppButton } = window.FlorDeTangerinaDesignSystem_d2b2d4;
const NAV_ICONS = {
  report: '<path d="M3 21h18"/><rect x="5" y="11" width="3.2" height="7" rx="1"/><rect x="10.4" y="6" width="3.2" height="12" rx="1"/><rect x="15.8" y="3" width="3.2" height="15" rx="1"/>',
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  receipt: '<path d="M5 3v18l2.3-1.4L9.7 21l2.3-1.4 2.3 1.4 2.4-1.4L19 21V3l-2.3 1.4L14.3 3 12 4.4 9.7 3 7.3 4.4Z"/><path d="M9 9h6M9 13h6M9 17h3"/>',
  clipboard: '<rect x="8" y="2.5" width="8" height="4" rx="1"/><path d="M16 4.5h2a2 2 0 0 1 2 2V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h4"/>',
  calendar: '<rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/>',
  truck: '<path d="M3 6.5h11v10H3zM14 10h4l3 3.5v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6.5 15h4"/>',
  tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4Z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
  cake: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8M2 21h20M4 16c1.3 0 1.3-1 2.7-1s1.3 1 2.6 1 1.4-1 2.7-1 1.3 1 2.7 1 1.3-1 2.6-1 1.4 1 2.7 1M7 7.5V11M12 7.5V11M17 7.5V11"/><path d="M7 4.5h.01M12 4.5h.01M17 4.5h.01"/>',
  archive: '<rect x="2.5" y="3.5" width="19" height="5" rx="1"/><path d="M4.5 8.5V19a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8.5M10 12.5h4"/>',
  message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>',
  send: '<path d="M21.5 2.5 11 13M21.5 2.5 15 21l-4-8-8-4Z"/>',
  bot: '<rect x="4" y="8" width="16" height="12" rx="2.5"/><path d="M12 8V4.5M9.5 4.5h5M2 13.5h2M20 13.5h2M9 13v2M15 13v2"/>',
  sliders: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
  inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1Z"/>',
  ready: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18M9 13l2 2 4-4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  nota: '<path d="M14 2.5H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-11Z"/><path d="M14 2.5v6h6M8 13h8M8 17h5"/>',
  more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  site: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  collapse: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M9 3v18M16 10l-2 2 2 2"/>',
  expand: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M9 3v18M14 10l2 2-2 2"/>',
};
function ThemeButton({ mini }) {
  const [v, setV] = React.useState(window.fdtAdmTheme.get());
  const next = { auto: 'claro', claro: 'escuro', escuro: 'auto' }[v] || 'auto';
  const label = 'Tema: ' + { auto: 'automático', claro: 'claro', escuro: 'escuro' }[v];
  const dark = document.documentElement.dataset.admTheme === 'dark';
  return <button type="button" className="adm-item" onClick={() => { window.fdtAdmTheme.set(next); setV(next); }} title={mini ? label : 'Trocar para ' + next} aria-label={label + '. Tocar troca para ' + next}><NavIcon name={dark ? 'moon' : 'sun'} /><span className="adm-lbl">{label}</span></button>;
}
function NavIcon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: 'none' }} dangerouslySetInnerHTML={{ __html: NAV_ICONS[name] }} />;
}
const NAV_GROUPS = [
  ['Operação', [['overview', 'Visão geral', 'dashboard'], ['orders', 'Pedidos', 'receipt'], ['production', 'Produção', 'clipboard'], ['agenda', 'Agenda', 'calendar'], ['ifood', 'Motoboy iFood', 'truck']]],
  ['Vendas', [['report', 'Relatório do mês', 'report'], ['leads', 'Orçamentos e avisos', 'inbox'], ['payments', 'Pagamentos', 'card'], ['promos', 'Promoções e cupons', 'tag'], ['rewards', 'Fidelidade e vales', 'heart'], ['nfse', 'Notas fiscais', 'nota']]],
  ['Cardápio', [['products', 'Produtos', 'cake'], ['ready', 'Pronta entrega', 'ready'], ['stock', 'Estoque', 'archive']]],
  ['Atendimento', [['messages', 'Mensagens', 'message'], ['envios', 'Envios', 'send'], ['agent', 'Atendente IA', 'bot']]],
  ['Sistema', [['settings', 'Configurações', 'sliders']]],
];
const KITCHEN_TABS = ['orders', 'production', 'agenda', 'stock', 'ready', 'ifood'];
const roleOf = () => (window.FDT_SERVER.server && window.FDT_SERVER.user && window.FDT_SERVER.user.role) || 'dono';
const groupsFor = (role) => (role === 'cozinha' ? NAV_GROUPS.map(([g, items]) => [g, items.filter(([id]) => KITCHEN_TABS.includes(id))]).filter(([, items]) => items.length) : NAV_GROUPS);
const NAV = NAV_GROUPS.flatMap(([, items]) => items);
function Admin() {
  const [authed, setAuthed] = React.useState(() => (window.FDT_SERVER.server ? !!window.FDT_SERVER.authed : sessionStorage.getItem('fdt-admin-session') === '1'));
  const store = useFdtStore();
  window.FDT_PRODUCTS = store.products;
  const tabFromHash = () => { const t = (/^#\/([a-z]+)/.exec(location.hash) || [])[1]; return NAV.some((n) => n[0] === t) ? t : 'overview'; };
  const [tab, setTabRaw] = React.useState(() => { const t = tabFromHash(); history.replaceState({ tab: t }, '', '#/' + t); return t; });
  const [more, setMore] = React.useState(false);
  React.useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const f = (e) => { const st = e.state || {}; setMore(st.sheet === 'more'); const t = st.tab || tabFromHash(); setTabRaw((cur) => { if (cur !== t) window.scrollTo(0, 0); return t; }); };
    window.addEventListener('popstate', f); return () => window.removeEventListener('popstate', f);
  }, []);
  const openMore = () => { history.pushState({ tab, sheet: 'more' }, '', location.hash); setMore(true); };
  const closeMore = () => { if (history.state && history.state.sheet === 'more') history.back(); else setMore(false); };
  const [mini, setMiniRaw] = React.useState(() => { try { return localStorage.getItem('fdt-adm-mini') === '1'; } catch (e) { return false; } });
  const setMini = (v) => { setMiniRaw(v); try { localStorage.setItem('fdt-adm-mini', v ? '1' : '0'); } catch (e) {} };
  const setTab = (t) => { const st = { tab: t }; if (history.state && history.state.sheet) history.replaceState(st, '', '#/' + t); else if (t !== tab) history.pushState(st, '', '#/' + t); setTabRaw(t); setMore(false); window.scrollTo(0, 0); };
  window.adminGo = setTab;
  const open = store.orders.filter((o) => o.status !== 'entregue').length;
  const [pulse, setPulse] = React.useState({ leadsNew: 0 });
  const [notif, setNotif] = React.useState(() => ('Notification' in window ? Notification.permission : 'unsupported'));
  const seen = React.useRef(null);
  React.useEffect(() => {
    if (!authed || !window.FDT_SERVER.server) return;
    const baseTitle = document.title;
    const beep = () => { try { const A = window.AudioContext || window.webkitAudioContext; const c = new A(); [0, .18].forEach((t, i) => { const o = c.createOscillator(); const g = c.createGain(); o.frequency.value = i ? 880 : 660; g.gain.setValueAtTime(.0001, c.currentTime + t); g.gain.exponentialRampToValueAtTime(.2, c.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + t + .16); o.connect(g).connect(c.destination); o.start(c.currentTime + t); o.stop(c.currentTime + t + .18); }); } catch (e) { /* sem som */ } };
    const alertMe = (msg) => {
      window.FDT_SERVER.toast(msg); beep();
      if (document.hidden) document.title = '● ' + msg + ' · ' + baseTitle;
      if ('Notification' in window && Notification.permission === 'granted') { try { const n = new Notification('Flor de Tangerina', { body: msg, icon: '/assets/favicon.svg', tag: 'fdt-' + msg }); n.onclick = () => { window.focus(); n.close(); }; } catch (e) { /* ok */ } }
    };
    const tick = () => fetch('/api/admin/pulse', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).then((r) => {
      if (!r) return;
      const prev = seen.current; seen.current = r;
      if (prev && r.lastOrder && r.lastOrder !== prev.lastOrder) alertMe('Pedido novo: ' + r.lastOrder);
      if (prev && r.leadsNew > prev.leadsNew) alertMe('Novo pedido de orçamento ou aviso');
      setPulse(r);
    }).catch(() => {});
    tick(); const t = setInterval(tick, 30000);
    const vis = () => { if (!document.hidden) document.title = baseTitle; };
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', vis); };
  }, [authed]);
  const askNotif = () => Notification.requestPermission().then((p) => { setNotif(p); if (p === 'granted') window.FDT_SERVER.toast('Pronto: você vai ser avisada de pedidos novos, mesmo com o painel em outra aba.'); });
  const role = roleOf(); const GROUPS = groupsFor(role);
  const TABBAR = role === 'cozinha' ? ['orders', 'production', 'agenda', 'stock'] : ['overview', 'orders', 'production', 'products'];
  React.useEffect(() => { if (authed && role === 'cozinha' && !KITCHEN_TABS.includes(tab)) { history.replaceState({ tab: 'production' }, '', '#/production'); setTabRaw('production'); } }, [authed, role, tab]);
  let view = tab === 'overview' ? <AdminOverview store={store} go={setTab} /> : tab === 'products' ? <AdminProducts store={store} /> : tab === 'stock' ? <AdminStock store={store} /> : tab === 'production' ? <AdminProduction store={store} /> : tab === 'settings' ? <AdminSettings store={store} /> : tab === 'ifood' ? <AdminIfood store={store} /> : tab === 'agenda' ? <AdminAgenda store={store} /> : tab === 'envios' ? <AdminEnvios /> : tab === 'agent' ? <AdminAgente /> : tab === 'promos' ? <AdminPromos store={store} /> : tab === 'payments' ? <AdminPayments store={store} /> : tab === 'messages' ? <AdminMessages store={store} /> : tab === 'leads' ? <AdminLeads /> : tab === 'rewards' ? <AdminRewards /> : tab === 'ready' ? <AdminReady store={store} /> : tab === 'nfse' ? <AdminNfse /> : tab === 'report' ? <AdminReport /> : <AdminOrders store={store} />;
  if (!authed) return <AdminLogin onOk={() => setAuthed(true)} />;
  const count = (id) => (id === 'orders' && open ? <span className="adm-count">{open}</span> : id === 'leads' && pulse.leadsNew ? <span className="adm-count">{pulse.leadsNew}</span> : null);
  const item = ([id, label, ic]) => (
    <button key={id} type="button" className={'adm-item' + (tab === id ? ' is-on' : '')} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)} title={mini ? label : undefined} aria-label={mini ? label : undefined}>
      <NavIcon name={ic} /><span className="adm-lbl">{label}</span>{count(id)}
    </button>
  );
  return (
    <div className={'adm-shell' + (mini ? ' is-mini' : '')}>
      <aside className="adm-side">
        <div className="adm-brand"><span className="adm-brand-full"><AppLogo variant="logotipo" height={26} /><span>Área da confeitaria</span></span><span className="adm-brand-mini"><AppLogo variant="simbolo" height={34} /></span></div>
        <nav aria-label="Menu do painel" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {GROUPS.map(([g, items]) => (
            <div key={g} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span className="adm-group">{g}</span>
              {items.map(item)}
            </div>
          ))}
        </nav>
        <div className="adm-foot">
          {notif === 'default' ? <button type="button" className="adm-item" onClick={askNotif} title={mini ? 'Ativar avisos de pedido' : undefined} aria-label={mini ? 'Ativar avisos de pedido' : undefined} style={{ color: 'var(--magenta-700)' }}><NavIcon name="bell" /><span className="adm-lbl">Ativar avisos de pedido</span></button> : null}
          <ThemeButton mini={mini} />
          <a className="adm-item" href="../site/index.html" title={mini ? 'Ver o site' : undefined} aria-label={mini ? 'Ver o site' : undefined}><NavIcon name="site" /><span className="adm-lbl">Ver o site</span></a>
          <button type="button" className="adm-item" onClick={() => window.adminLogout()} title={mini ? 'Sair' : undefined} aria-label={mini ? 'Sair' : undefined}><NavIcon name="out" /><span className="adm-lbl">Sair</span></button>
          <button type="button" className="adm-item" onClick={() => setMini(!mini)} aria-pressed={mini} title={mini ? 'Expandir menu' : undefined} aria-label={mini ? 'Expandir menu' : undefined}><NavIcon name={mini ? 'expand' : 'collapse'} /><span className="adm-lbl">Recolher menu</span></button>
          {!window.FDT_SERVER.server ? <button type="button" onClick={() => window.FDT_STORE.reset()} style={{ border: 'none', background: 'none', color: 'var(--text-muted)', fontSize: 12, cursor: 'pointer', textDecoration: 'underline', minHeight: 36, padding: '0 12px', textAlign: 'left' }}>Restaurar dados de exemplo</button> : null}
        </div>
      </aside>
      <header className="adm-top">
        <AppLogo variant="logotipo" height={22} />
        <a href="../site/index.html" className="adm-toplink"><NavIcon name="site" size={18} />Ver site</a>
      </header>
      <AdminConfirmHost />
      <main key={tab} className="fdt-page adm-main">{view}</main>
      <nav className="adm-tabbar" aria-label="Atalhos">
        {TABBAR.map((id) => { const [, label, ic] = NAV.find((n) => n[0] === id); return <button key={id} type="button" className={'adm-tab' + (tab === id && !more ? ' is-on' : '')} onClick={() => setTab(id)}><span style={{ position: 'relative', display: 'inline-flex' }}><NavIcon name={ic} size={22} />{id === 'orders' && open ? <span className="adm-dot">{open}</span> : null}</span>{label}</button>; })}
        <button type="button" className={'adm-tab' + (more || !TABBAR.includes(tab) ? ' is-on' : '')} onClick={() => (more ? closeMore() : openMore())} aria-expanded={more}><NavIcon name="more" size={22} />Mais</button>
      </nav>
      {more ? (
        <div className="adm-sheet-bg" onClick={closeMore}>
          <div className="adm-sheet" role="dialog" aria-label="Todas as áreas" onClick={(e) => e.stopPropagation()}>
            {GROUPS.map(([g, items]) => <div key={g} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span className="adm-group">{g}</span>{items.map(item)}</div>)}
            {notif === 'default' ? <button type="button" className="adm-item" onClick={askNotif} style={{ color: 'var(--magenta-700)' }}><NavIcon name="bell" />Ativar avisos de pedido</button> : null}
            <ThemeButton />
            <button type="button" className="adm-item" onClick={() => window.adminLogout()}><NavIcon name="out" />Sair</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
window.FDT_SERVER.boot.then(() => ReactDOM.createRoot(document.getElementById('root')).render(<Admin />));
