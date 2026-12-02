// Tela principal (admin): rotas, estado e montagem. Antes ficava dentro do index.html.
const { Logo: AppLogo, Icon: AppIcon, Button: AppButton } = window.FlorDeTangerinaDesignSystem_d2b2d4;
function ThemeButton({ mini }) {
  const [v, setV] = React.useState(window.fdtAdmTheme.get());
  const next = { auto: 'claro', claro: 'escuro', escuro: 'auto' }[v] || 'auto';
  const label = 'Tema: ' + { auto: 'automático', claro: 'claro', escuro: 'escuro' }[v];
  const dark = document.documentElement.dataset.admTheme === 'dark';
  return <button type="button" className="adm-item" onClick={() => { window.fdtAdmTheme.set(next); setV(next); }} title={mini ? label : 'Trocar para ' + next} aria-label={label + '. Tocar troca para ' + next}><span className="adm-ic"><span className="adm-ic"><NavIcon name={dark ? 'moon' : 'sun'} /></span></span><span className="adm-lbl">{label}</span></button>;
}
const AREA_OF_GROUP = { 'Operação': 'op', Vendas: 'sales', 'Cardápio': 'menu', Atendimento: 'care', Sistema: 'sys' };
const NAV_GROUPS = [
  ['Operação', [['overview', 'Visão geral', 'dashboard'], ['orders', 'Pedidos', 'receipt'], ['production', 'Produção', 'clipboard'], ['agenda', 'Agenda', 'calendar'], ['ifood', 'Motoboy iFood', 'truck']]],
  ['Vendas', [['report', 'Relatório do mês', 'report'], ['leads', 'Orçamentos e avisos', 'inbox'], ['payments', 'Pagamentos', 'card'], ['promos', 'Promoções e cupons', 'tag'], ['rewards', 'Fidelidade e vales', 'heart'], ['campaigns', 'Campanhas', 'send'], ['nfse', 'Notas fiscais', 'nota']]],
  ['Cardápio', [['products', 'Produtos', 'cake'], ['ready', 'Pronta entrega', 'ready'], ['stock', 'Estoque', 'archive']]],
  ['Atendimento', [['customers', 'Clientes', 'users'], ['messages', 'Mensagens', 'message'], ['envios', 'Envios', 'send'], ['agent', 'Atendente IA', 'bot']]],
  ['Sistema', [['settings', 'Configurações', 'sliders']]],
];
const KITCHEN_TABS = ['orders', 'production', 'agenda', 'stock', 'ready', 'ifood'];
const roleOf = () => (window.FDT_SERVER.server && window.FDT_SERVER.user && window.FDT_SERVER.user.role) || 'dono';
const groupsFor = (role) => (role === 'cozinha' ? NAV_GROUPS.map(([g, items]) => [g, items.filter(([id]) => KITCHEN_TABS.includes(id))]).filter(([, items]) => items.length) : NAV_GROUPS);
const NAV = NAV_GROUPS.flatMap(([g, items]) => items.map((it) => [...it, AREA_OF_GROUP[g]]));
window.FDT_ADM_NAV = NAV;   // o cabeçalho de cada tela usa o ícone e a cor da área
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
  window.FDT_ADM_TAB = tab;
  let view = tab === 'overview' ? <AdminOverview store={store} go={setTab} /> : tab === 'products' ? <AdminProducts store={store} /> : tab === 'stock' ? <AdminStock store={store} /> : tab === 'production' ? <AdminProduction store={store} /> : tab === 'settings' ? <AdminSettings store={store} /> : tab === 'ifood' ? <AdminIfood store={store} /> : tab === 'agenda' ? <AdminAgenda store={store} /> : tab === 'envios' ? <AdminEnvios /> : tab === 'agent' ? <AdminAgente /> : tab === 'promos' ? <AdminPromos store={store} /> : tab === 'payments' ? <AdminPayments store={store} /> : tab === 'messages' ? <AdminMessages store={store} /> : tab === 'leads' ? <AdminLeads /> : tab === 'rewards' ? <AdminRewards /> : tab === 'ready' ? <AdminReady store={store} /> : tab === 'nfse' ? <AdminNfse /> : tab === 'report' ? <AdminReport /> : tab === 'customers' ? <AdminCustomers /> : tab === 'campaigns' ? <AdminCampaigns /> : <AdminOrders store={store} />;
  if (!authed) return <AdminLogin onOk={() => setAuthed(true)} />;
  const count = (id) => (id === 'orders' && open ? <span className="adm-count">{open}</span> : id === 'leads' && pulse.leadsNew ? <span className="adm-count">{pulse.leadsNew}</span> : null);
  const item = ([id, label, ic]) => (
    <button key={id} type="button" className={'adm-item' + (tab === id ? ' is-on' : '')} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)} title={mini ? label : undefined} aria-label={mini ? label : undefined}>
      <span className="adm-ic"><NavIcon name={ic} /></span><span className="adm-lbl">{label}</span>{count(id)}
    </button>
  );
  return (
    <div className={'adm-shell' + (mini ? ' is-mini' : '')}>
      <aside className="adm-side">
        <div className="adm-brand"><span className="adm-brand-full"><AppLogo variant="logotipo" height={26} /><span>Área da confeitaria</span></span><span className="adm-brand-mini"><AppLogo variant="simbolo" height={34} /></span></div>
        <nav aria-label="Menu do painel" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {GROUPS.map(([g, items]) => (
            <div key={g} data-area={AREA_OF_GROUP[g]} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span className="adm-group">{g}</span>
              {items.map(item)}
            </div>
          ))}
        </nav>
        <div className="adm-foot" data-area="sys">
          {notif === 'default' ? <button type="button" className="adm-item" onClick={askNotif} title={mini ? 'Ativar avisos de pedido' : undefined} aria-label={mini ? 'Ativar avisos de pedido' : undefined} style={{ color: 'var(--magenta-700)' }}><span className="adm-ic"><NavIcon name="bell" /></span><span className="adm-lbl">Ativar avisos de pedido</span></button> : null}
          <ThemeButton mini={mini} />
          <a className="adm-item" href="../site/index.html" title={mini ? 'Ver o site' : undefined} aria-label={mini ? 'Ver o site' : undefined}><span className="adm-ic"><NavIcon name="site" /></span><span className="adm-lbl">Ver o site</span></a>
          <button type="button" className="adm-item" onClick={() => window.adminLogout()} title={mini ? 'Sair' : undefined} aria-label={mini ? 'Sair' : undefined}><span className="adm-ic"><NavIcon name="out" /></span><span className="adm-lbl">Sair</span></button>
          <button type="button" className="adm-item" onClick={() => setMini(!mini)} aria-pressed={mini} title={mini ? 'Expandir menu' : undefined} aria-label={mini ? 'Expandir menu' : undefined}><span className="adm-ic"><NavIcon name={mini ? 'expand' : 'collapse'} /></span><span className="adm-lbl">Recolher menu</span></button>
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
        {TABBAR.map((id) => { const [, label, ic] = NAV.find((n) => n[0] === id); return <button key={id} type="button" className={'adm-tab' + (tab === id && !more ? ' is-on' : '')} onClick={() => setTab(id)}><span className="adm-tpill" style={{ position: 'relative' }}><NavIcon name={ic} size={22} />{id === 'orders' && open ? <span className="adm-dot">{open}</span> : null}</span>{label}</button>; })}
        <button type="button" className={'adm-tab' + (more || !TABBAR.includes(tab) ? ' is-on' : '')} onClick={() => (more ? closeMore() : openMore())} aria-expanded={more}><span className="adm-tpill"><NavIcon name="more" size={22} /></span>Mais</button>
      </nav>
      {more ? (
        <div className="adm-sheet-bg" onClick={closeMore}>
          <div className="adm-sheet" role="dialog" aria-label="Todas as áreas" onClick={(e) => e.stopPropagation()}>
            {GROUPS.map(([g, items]) => <div key={g} data-area={AREA_OF_GROUP[g]} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><span className="adm-group">{g}</span>{items.map(item)}</div>)}
            {notif === 'default' ? <button type="button" className="adm-item" onClick={askNotif} style={{ color: 'var(--magenta-700)' }}><span className="adm-ic"><NavIcon name="bell" /></span>Ativar avisos de pedido</button> : null}
            <ThemeButton />
            <button type="button" className="adm-item" onClick={() => window.adminLogout()}><span className="adm-ic"><NavIcon name="out" /></span>Sair</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
window.FDT_SERVER.boot.then(() => ReactDOM.createRoot(document.getElementById('root')).render(<Admin />));
