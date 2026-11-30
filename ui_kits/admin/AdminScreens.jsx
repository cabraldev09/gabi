const { Button: AdButton, Icon: AdIcon, Badge: AdBadge, OptionChips: AdChips, Logo: AdLogo } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const ad = {
  h1: { margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 34, color: 'var(--text-strong)' },
  card: { background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-lg)', padding: 20, boxShadow: 'var(--shadow-xs)' },
  label: { fontSize: 12, fontWeight: 700, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--text-muted)' },
  input: { height: 42, padding: '0 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-strong)', background: 'var(--surface-page)', fontFamily: 'var(--font-sans)', fontSize: 14, color: 'var(--text-strong)', width: '100%', boxSizing: 'border-box' },
  th: { textAlign: 'left', padding: '10px 12px', fontSize: 12, fontWeight: 800, letterSpacing: '.05em', textTransform: 'uppercase', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-soft)' },
  td: { padding: '12px', fontSize: 14, borderBottom: '1px solid var(--border-soft)', verticalAlign: 'middle' },
};
const AdField = ({ label, children }) => <label style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>{label ? <span style={ad.label}>{label}</span> : null}{children}</label>;

function Toggle({ on, onChange, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} style={{ width: 44, height: 26, borderRadius: 999, border: 'none', padding: 3, cursor: 'pointer', background: on ? 'var(--oliva-500)' : 'var(--marrom-300)', transition: 'background var(--dur-base)' }}>
      <span style={{ display: 'block', width: 20, height: 20, borderRadius: 999, background: '#fff', transform: on ? 'translateX(18px)' : 'none', transition: 'transform var(--dur-base) var(--ease-out)' }}></span>
    </button>
  );
}

function AdminOverview({ store, go }) {
  const orders = store.orders;
  const total = orders.reduce((s, o) => s + o.total, 0);
  const open = orders.filter((o) => o.status !== 'entregue').length;
  const k = [['Pedidos', orders.length], ['Em aberto', open], ['Faturamento', window.FDT_brl(total)], ['Ticket médio', window.FDT_brl(orders.length ? total / orders.length : 0)]];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <h1 style={ad.h1}>Bom dia! Aqui está a semana.</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 14 }}>
        {k.map(([l, v]) => <div key={l} style={ad.card}><div style={ad.label}>{l}</div><div style={{ fontWeight: 800, fontSize: 26, color: 'var(--text-strong)', marginTop: 6 }}>{v}</div></div>)}
      </div>
      <div style={ad.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}><b style={{ color: 'var(--text-strong)' }}>Próximas entregas</b><AdButton size="sm" variant="ghost" iconRight="arrow-right" onClick={() => go('orders')}>Ver pedidos</AdButton></div>
        {orders.filter((o) => o.status !== 'entregue').slice(0, 5).map((o) => (
          <div key={o.code} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderTop: '1px solid var(--border-soft)', fontSize: 14, flexWrap: 'wrap' }}>
            <span><b>{o.code}</b> · {o.customer.name} · {o.date}</span><span style={{ color: 'var(--magenta-700)', fontWeight: 700 }}>{window.FDT_STORE.statusesFor(o).find((s) => s.id === o.status).label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminOrders({ store }) {
  const [sel, setSel] = React.useState(store.orders[0] && store.orders[0].code);
  const [filter, setFilter] = React.useState('Todos');
  const o = store.orders.find((x) => x.code === sel);
  const setStatus = (code, status) => { const ord = store.orders.find((x) => x.code === code); const st = window.FDT_STORE.statusesFor(ord).find((x) => x.id === status); const m = window.FDT_STORE.messages({ ...ord, status }, status); window.confirmSave({ title: 'Mudar ' + code + ' para "' + st.label + '"?', text: [m.channels.wa ? 'WhatsApp' : null, m.channels.email ? 'e-mail' : null].filter(Boolean).length ? 'A cliente recebe a mensagem desta etapa por ' + [m.channels.wa ? 'WhatsApp' : null, m.channels.email ? 'e-mail' : null].filter(Boolean).join(' e ') + '.' : 'Nenhuma mensagem é enviada nesta etapa.', confirm: 'Confirmar', saved: 'Pedido atualizado' }, () => { window.FDT_STORE.save((s) => ({ ...s, orders: s.orders.map((x) => x.code === code ? { ...x, status, stockDone: x.stockDone || (status === 'producao' && s.stockAuto) } : x) })); if (status === 'producao' && store.stockAuto && !ord.stockDone) window.FDT_STORE.consumeOrder(ord); }); };
  const list = store.orders.filter((x) => filter === 'Todos' || (filter === 'Em aberto' ? x.status !== 'entregue' : x.status === 'entregue'));
  const steps = o ? window.FDT_STORE.statusesFor(o) : [];
  const idx = o ? steps.findIndex((s) => s.id === o.status) : 0;
  const msg = o ? window.FDT_STORE.messages(o, o.status) : null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}><h1 style={ad.h1}>Pedidos</h1><AdChips options={['Todos', 'Em aberto', 'Entregues']} value={filter} onChange={setFilter} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 20, alignItems: 'start' }}>
        <div style={{ ...ad.card, padding: 0, overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-sans)' }}>
            <thead><tr><th style={ad.th}>Pedido</th><th style={ad.th}>Cliente</th><th style={ad.th}>Dia</th><th style={ad.th}>Status</th></tr></thead>
            <tbody>
              {list.map((x) => (
                <tr key={x.code} onClick={() => setSel(x.code)} style={{ cursor: 'pointer', background: x.code === sel ? 'var(--magenta-50)' : 'transparent' }}>
                  <td style={ad.td}><b>{x.code}</b><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{x.mode === 'Entrega' ? window.FDT_WHERE(x) : 'Retirada'}</div></td>
                  <td style={ad.td}>{x.customer.name}</td><td style={ad.td}>{x.date}</td>
                  <td style={ad.td}><span style={{ fontSize: 12, fontWeight: 800, color: x.status === 'entregue' ? 'var(--oliva-700)' : 'var(--magenta-700)' }}>{window.FDT_STORE.statusesFor(x).find((s) => s.id === x.status).label}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {o ? (
          <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><div><b style={{ fontSize: 20, color: 'var(--text-strong)' }}>{o.code}</b><div style={{ fontSize: 14 }}>{o.customer.name}{o.customer.cpf ? ' · CPF ' + o.customer.cpf : ''} · {o.customer.whatsapp} · {o.customer.email}</div></div><b style={{ fontSize: 20, color: 'var(--text-price)', whiteSpace: 'nowrap' }}>{window.FDT_brl(o.total)}</b></div>
            <div style={{ fontSize: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {o.items.map((i, k) => <span key={k}>{i.qty}× {i.name}{i.size ? ' · ' + i.size : ''}{i.flavor ? ' · ' + i.flavor : ''}</span>)}
              <span style={{ color: 'var(--text-muted)' }}>{o.mode}{o.address ? ' · ' + o.address : ''}{o.mode === 'Entrega' && o.fee ? ' · entrega ' + window.FDT_brl(o.fee) : ''}{o.ifood ? ' · iFood: ' + ({ REQUESTED: 'solicitado', ASSIGN_DRIVER: 'motoboy a caminho do ateliê', ARRIVED_AT_ORIGIN: 'motoboy no ateliê', DISPATCHED: 'a caminho da cliente', ARRIVED_AT_DESTINATION: 'chegando', CONCLUDED: 'entregue', CANCELLED: 'cancelado' }[o.ifood.status] || o.ifood.status) : ''} · {o.date}{o.coupon ? ' · cupom ' + o.coupon : ''}</span>
              {window.FDT_SERVER && window.FDT_SERVER.server && o.status === 'entregue' && window.AdminReviewBox ? <window.AdminReviewBox code={o.code} /> : null}
              {o.gift ? <span style={{ color: 'var(--magenta-700)', fontWeight: 700 }}>Presente para {o.gift.to || '—'}{o.gift.msg ? ': “' + o.gift.msg + '”' : ' (sem cartão)'}</span> : null}
            </div>
            <StatusTimeline order={o} />
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <AdButton disabled={idx >= steps.length - 1} iconRight="arrow-right" onClick={() => setStatus(o.code, steps[idx + 1].id)}>{idx < steps.length - 1 ? 'Avançar: ' + steps[idx + 1].label : 'Concluído'}</AdButton>
              {idx > 0 ? <AdButton variant="ghost" onClick={() => setStatus(o.code, steps[idx - 1].id)}>Voltar etapa</AdButton> : null}
            </div>
            <span style={ad.label}>Mensagem enviada automaticamente nesta etapa</span>
            <WhatsAppPreview text={msg.wa} />
            <EmailPreview subject={msg.subject} body={msg.email} to={o.customer.email} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function AdminProducts({ store }) {
  const blank = { id: '', cat: 'Bolos', name: '', description: '', price: '', size: '', flavors: '', natal: false, mais: false };
  const [f, setF] = React.useState(blank);
  const [open, setOpen] = React.useState(false);
  const upd = (id, patch) => window.FDT_STORE.save((s) => ({ ...s, products: s.products.map((p) => p.id === id ? { ...p, ...patch } : p) }));
  const add = () => {
    const id = f.name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36).slice(-3);
    const badges = [f.natal && { variant: 'natal' }, f.mais && { variant: 'mais-pedido' }].filter(Boolean);
    const p = { id, cat: f.cat, name: f.name, description: f.description, badges, sizes: [{ label: f.size || 'Único', price: Number(String(f.price).replace(',', '.')) || 0 }], flavors: f.flavors ? f.flavors.split(',').map((x) => x.trim()).filter(Boolean) : [], active: true };
    window.FDT_STORE.save((s) => ({ ...s, products: [p, ...s.products] })); setF(blank); setOpen(false);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h1 style={ad.h1}>Produtos</h1><AdButton icon="plus" onClick={() => setOpen(!open)}>Novo produto</AdButton></div>
      {open ? (
        <div className="fdt-pop" style={{ ...ad.card, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 14 }}>
          <AdField label="Nome"><input style={ad.input} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Bolo de Laranja com Calda" /></AdField>
          <AdField label="Categoria"><select style={ad.input} value={f.cat} onChange={(e) => setF({ ...f, cat: e.target.value })}>{['Bolos', 'Doces', 'Sobremesas', 'Panetones', 'Brownies', 'Especial de Natal'].map((c) => <option key={c}>{c}</option>)}</select></AdField>
          <AdField label="Tamanho"><input style={ad.input} value={f.size} onChange={(e) => setF({ ...f, size: e.target.value })} placeholder="M · serve 20" /></AdField>
          <AdField label="Preço (R$)"><input style={ad.input} value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} placeholder="129,00" inputMode="decimal" /></AdField>
          <div style={{ gridColumn: '1 / -1' }}><AdField label="Descrição curta"><input style={ad.input} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="Ingredientes principais em uma frase" /></AdField></div>
          <AdField label="Sabores (separe por vírgula)"><input style={ad.input} value={f.flavors} onChange={(e) => setF({ ...f, flavors: e.target.value })} placeholder="Tradicional, Com nozes" /></AdField>
          <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}><input type="checkbox" checked={f.natal} onChange={(e) => setF({ ...f, natal: e.target.checked })} />Edição de Natal</label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 14 }}><input type="checkbox" checked={f.mais} onChange={(e) => setF({ ...f, mais: e.target.checked })} />Mais pedido</label>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}><AdButton disabled={!f.name || !f.price} onClick={add}>Salvar produto</AdButton><AdButton variant="ghost" onClick={() => setOpen(false)}>Cancelar</AdButton></div>
        </div>
      ) : null}
      <div style={{ ...ad.card, padding: 0, overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-sans)' }}>
          <thead><tr><th style={ad.th}>Produto</th><th style={ad.th}>Categoria</th><th style={ad.th}>A partir de</th><th style={ad.th}>Esgotado</th><th style={ad.th}>No site</th></tr></thead>
          <tbody>
            {store.products.map((p) => (
              <tr key={p.id} style={{ opacity: p.active === false ? .55 : 1 }}>
                <td style={ad.td}><b>{p.name}</b><div style={{ display: 'flex', gap: 6, marginTop: 4 }}>{(p.badges || []).map((b, i) => <AdBadge key={i} size="sm" variant={b.variant} date={b.date} />)}</div></td>
                <td style={ad.td}>{p.cat}</td>
                <td style={ad.td}>{window.FDT_brl(Math.min(...p.sizes.map((s) => s.price)))}</td>
                <td style={ad.td}><Toggle label="Esgotado" on={!!p.soldOut} onChange={(v) => upd(p.id, { soldOut: v })} /></td>
                <td style={ad.td}><Toggle label="Visível no site" on={p.active !== false} onChange={(v) => upd(p.id, { active: v })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminPromos({ store }) {
  const [c, setC] = React.useState({ code: '', type: 'pct', value: '', min: '', note: '' });
  const [p, setP] = React.useState({ title: '', text: '', until: '', productIds: [], pct: 10 });
  const [editId, setEditId] = React.useState(null);
  const formRef = React.useRef(null);
  const startEdit = (x) => { setEditId(x.id); setP({ title: x.title || '', text: x.text || '', until: x.until || '', productIds: x.productIds || [], pct: x.pct ?? 10 }); setTimeout(() => formRef.current && window.scrollTo({ top: formRef.current.getBoundingClientRect().top + window.scrollY - 20, behavior: 'smooth' }), 30); };
  const togglePid = (id) => setP((q) => ({ ...q, productIds: q.productIds.includes(id) ? q.productIds.filter((x) => x !== id) : [...q.productIds, id] }));
  const preview = comboOf(p);
  const save = (k, fn) => window.FDT_STORE.save((s) => ({ ...s, [k]: fn(s[k]) }));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <h1 style={ad.h1}>Promoções e cupons</h1>
      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <b style={{ fontSize: 18, color: 'var(--text-strong)' }}>Promoções no site</b>
        <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Aparecem em destaque na página inicial enquanto estiverem ativas.</span>
        {store.promos.map((x) => (
          <div key={x.id} style={{ ...ad.card, display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'space-between' }}>
            <div><b>{x.title}</b><div style={{ fontSize: 14 }}>{x.text}{x.until ? ' · até ' + x.until : ''}</div>{x.productIds && x.productIds.length ? <div style={{ fontSize: 13, color: 'var(--magenta-700)', fontWeight: 700, marginTop: 4 }}>{x.productIds.map((id) => (store.products.find((p) => p.id === id) || {}).name).filter(Boolean).join(' + ')} · −{x.pct}% · combo {window.FDT_brl(comboOf(x).price)}</div> : null}</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><AdButton size="sm" variant="secondary" onClick={() => startEdit(x)}>Editar</AdButton><Toggle label="Ativa" on={x.active} onChange={(v) => save('promos', (l) => l.map((y) => y.id === x.id ? { ...y, active: v } : y))} /><button aria-label="Excluir" onClick={() => save('promos', (l) => l.filter((y) => y.id !== x.id))} style={{ width: 40, height: 40, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><AdIcon name="trash-2" size={18} /></button></div>
          </div>
        ))}
        <div ref={formRef} style={{ ...ad.card, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 12, alignItems: 'end', outline: editId ? '2px solid var(--magenta-200)' : 'none' }}>
          {editId ? <b style={{ gridColumn: '1 / -1', color: 'var(--magenta-700)' }}>Editando promoção</b> : null}
          <AdField label="Título"><input style={ad.input} value={p.title} onChange={(e) => setP({ ...p, title: e.target.value })} placeholder="Semana do brownie" /></AdField>
          <div style={{ gridColumn: '1 / -1' }}><AdField label="Texto abaixo do botão"><textarea style={{ ...ad.input, height: 'auto', padding: 10, resize: 'vertical' }} rows={2} value={p.text} onChange={(e) => setP({ ...p, text: e.target.value })} placeholder="Os dois mais pedidos do Natal, embalados juntos com laço e tag." /></AdField></div>
          <AdField label="Válida até"><input style={ad.input} value={p.until} onChange={(e) => setP({ ...p, until: e.target.value })} placeholder="15/12" /></AdField>
          <AdField label="Desconto do combo (%)"><input style={ad.input} value={p.pct} onChange={(e) => setP({ ...p, pct: e.target.value.replace(/\D/g, '').slice(0, 2) })} inputMode="numeric" /></AdField>
          <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={ad.label}>Produtos do combo</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {store.products.filter((x) => x.active !== false).map((x) => { const on = p.productIds.includes(x.id); return <button key={x.id} type="button" onClick={() => togglePid(x.id)} style={{ minHeight: 36, padding: '0 12px', borderRadius: 999, cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: on ? 800 : 600, background: on ? 'var(--magenta-50)' : 'var(--surface-page)', color: on ? 'var(--magenta-800)' : 'var(--text-body)', border: on ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-soft)' }}>{on ? '✓ ' : ''}{x.name}</button>; })}
            </div>
            {preview.items.length ? <span style={{ fontSize: 14 }}>De <s>{window.FDT_brl(preview.full)}</s> por <b style={{ color: 'var(--magenta-700)' }}>{window.FDT_brl(preview.price)}</b> · cliente economiza {window.FDT_brl(preview.save)}</span> : <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Sem produtos, a promoção aparece só como aviso de texto.</span>}
          </div>
          <div style={{ display: 'flex', gap: 8 }}><AdButton icon={editId ? 'check' : 'plus'} disabled={!p.title} onClick={() => { if (editId) save('promos', (l) => l.map((y) => y.id === editId ? { ...y, ...p, pct: Number(p.pct) || 0 } : y)); else save('promos', (l) => [...l, { ...p, pct: Number(p.pct) || 0, id: 'p' + Date.now(), active: true }]); setEditId(null); setP({ title: '', text: '', until: '', productIds: [], pct: 10 }); }}>{editId ? 'Salvar alterações' : 'Criar promoção'}</AdButton>{editId ? <AdButton variant="ghost" onClick={() => { setEditId(null); setP({ title: '', text: '', until: '', productIds: [], pct: 10 }); }}>Cancelar</AdButton> : null}</div>
        </div>
      </section>
      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <b style={{ fontSize: 18, color: 'var(--text-strong)' }}>Cupons</b>
        <div style={{ ...ad.card, padding: 0, overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-sans)' }}>
            <thead><tr><th style={ad.th}>Código</th><th style={ad.th}>Desconto</th><th style={ad.th}>Pedido mínimo</th><th style={ad.th}>Nota</th><th style={ad.th}>Ativo</th><th style={ad.th}></th></tr></thead>
            <tbody>
              {store.coupons.map((x) => (
                <tr key={x.code}>
                  <td style={ad.td}><code style={{ fontWeight: 800, color: 'var(--magenta-700)' }}>{x.code}</code></td>
                  <td style={ad.td}>{x.type === 'pct' ? x.value + '%' : x.type === 'valor' ? window.FDT_brl(x.value) : 'Entrega grátis'}</td>
                  <td style={ad.td}>{window.FDT_brl(x.min)}</td><td style={ad.td}>{x.note}</td>
                  <td style={ad.td}><Toggle label="Ativo" on={x.active} onChange={(v) => save('coupons', (l) => l.map((y) => y.code === x.code ? { ...y, active: v } : y))} /></td>
                  <td style={ad.td}><button aria-label="Excluir" onClick={() => save('coupons', (l) => l.filter((y) => y.code !== x.code))} style={{ width: 40, height: 40, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><AdIcon name="trash-2" size={18} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ ...ad.card, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 12, alignItems: 'end' }}>
          <AdField label="Código"><input style={ad.input} value={c.code} onChange={(e) => setC({ ...c, code: e.target.value.toUpperCase().replace(/\s/g, '') })} placeholder="ANIVER20" /></AdField>
          <AdField label="Tipo"><select style={ad.input} value={c.type} onChange={(e) => setC({ ...c, type: e.target.value })}><option value="pct">% de desconto</option><option value="valor">Valor fixo (R$)</option><option value="frete">Entrega grátis</option></select></AdField>
          {c.type !== 'frete' ? <AdField label={c.type === 'pct' ? 'Percentual' : 'Valor'}><input style={ad.input} value={c.value} onChange={(e) => setC({ ...c, value: e.target.value })} placeholder={c.type === 'pct' ? '10' : '20,00'} inputMode="decimal" /></AdField> : null}
          <AdField label="Pedido mínimo"><input style={ad.input} value={c.min} onChange={(e) => setC({ ...c, min: e.target.value })} placeholder="100" inputMode="decimal" /></AdField>
          <AdField label="Nota"><input style={ad.input} value={c.note} onChange={(e) => setC({ ...c, note: e.target.value })} placeholder="Instagram" /></AdField>
          <AdButton icon="plus" disabled={!c.code || store.coupons.some((x) => x.code === c.code)} onClick={() => { save('coupons', (l) => [...l, { ...c, value: Number(String(c.value).replace(',', '.')) || 0, min: Number(String(c.min).replace(',', '.')) || 0, active: true }]); setC({ code: '', type: 'pct', value: '', min: '', note: '' }); }}>Criar cupom</AdButton>
        </div>
      </section>
    </div>
  );
}

function AdminPayments({ store }) {
  const P = window.FDT_PAY;
  const [amt, setAmt] = React.useState(150);
  const paid = store.orders.filter((o) => o.payment);
  const fees = paid.reduce((s, o) => s + (o.payment.fee || 0), 0);
  const rows = [['Pix', P.fee(amt, 'pix')], ['Cartão à vista', P.fee(amt, 'card', 1)], ['Cartão 2–3×', P.fee(amt, 'card', 2)]];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <h1 style={ad.h1}>Pagamentos</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 16 }}>
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={ad.label}>Conta conectada</span>
          <b style={{ fontSize: 22, color: 'var(--text-strong)' }}>{P.provider}</b>
          <span style={{ display: 'inline-flex', alignSelf: 'flex-start', gap: 6, alignItems: 'center', fontSize: 12, fontWeight: 800, padding: '4px 10px', borderRadius: 999, background: P.env === 'producao' ? 'var(--oliva-100)' : 'var(--tangerina-100)', color: P.env === 'producao' ? 'var(--oliva-700)' : 'var(--tangerina-800)' }}>{P.env === 'producao' ? 'Produção' : 'Sandbox (testes)'}</span>
          <AdField label="Chave da API (fica só no servidor)"><input style={ad.input} value="Client_Id_••••••••••••" readOnly /></AdField>
          <AdField label="Webhook"><input style={ad.input} value="https://flordetangerina.com.br/api/efi/webhook" readOnly /></AdField>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Notificações de Pix (webhook) e de cobrança de cartão avançam o pedido para "Pagamento confirmado" e disparam WhatsApp + e-mail.</span>
        </div>
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={ad.label}>Simulador de taxa</span>
          <AdField label="Valor do pedido (R$)"><input style={ad.input} value={amt} onChange={(e) => setAmt(Number(e.target.value.replace(',', '.')) || 0)} inputMode="decimal" /></AdField>
          {rows.map(([l, v]) => <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, padding: '6px 0', borderBottom: '1px solid var(--border-soft)' }}><span>{l}</span><span><b>{window.FDT_brl(v)}</b> <span style={{ color: 'var(--text-muted)' }}>· você recebe {window.FDT_brl(amt - v)}</span></span></div>)}
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Parcelado até {P.maxInstallments}× sem juros (parcela mínima {window.FDT_brl(P.minInstallmentValue)}).</span>
        </div>
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={ad.label}>Taxas pagas no período</span>
          <b style={{ fontSize: 26, color: 'var(--text-strong)' }}>{window.FDT_brl(fees)}</b>
          <span style={{ fontSize: 14 }}>{paid.length} pagamento(s) pelo site</span>
        </div>
      </div>
      <div style={{ ...ad.card, padding: 0, overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-sans)' }}>
          <thead><tr><th style={ad.th}>Gateway</th><th style={ad.th}>Pix</th><th style={ad.th}>Cartão à vista</th><th style={ad.th}>Observação</th></tr></thead>
          <tbody>{P.compare.map((c) => <tr key={c.name} style={{ background: c.name === P.provider ? 'var(--magenta-50)' : 'transparent' }}><td style={ad.td}><b>{c.name}</b></td><td style={ad.td}>{c.pix}</td><td style={ad.td}>{c.card}</td><td style={ad.td}>{c.note}</td></tr>)}</tbody>
        </table>
      </div>
      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Taxas públicas padrão (nov/2026). Confirme no painel do gateway ao abrir a conta; volume maior costuma ter taxa negociada. Guia técnico: docs/pagamentos-efi.md</span>
    </div>
  );
}

function AdminMessages({ store }) {
  const S = window.FDT_STORE;
  const [sel, setSel] = React.useState('recebido');
  const [mode, setMode] = React.useState('Entrega');
  const sample = { code: 'FT-1050', customer: { name: 'Mariana Lopes', email: 'mari@email.com', whatsapp: '(69) 99231-4410' }, items: [{ name: 'Bolo Flor de Tangerina', size: 'M', qty: 1, price: 139 }, { name: 'Caixa de Brownies', size: '6 un', qty: 1, price: 54 }], total: 215.9, date: 'Sex, 19/12', mode, address: 'Rua das Flores, 120', track: { eta: 12 }, deliveryCode: '4821' };
  const T = { ...S.DEFAULT_TEMPLATES, ...(store.templates || {}) };
  const [drafts, setDrafts] = React.useState({});
  const saved = T[sel];
  const cur = drafts[sel] || saved;
  const dirty = !!drafts[sel] && (drafts[sel].wa !== saved.wa || drafts[sel].subject !== saved.subject);
  const ref = React.useRef(null);
  const edited = !!(store.templates || {})[sel];
  const setTpl = (patch) => setDrafts((d) => ({ ...d, [sel]: { ...(d[sel] || saved), ...patch } }));
  const discard = () => setDrafts((d) => { const n = { ...d }; delete n[sel]; return n; });
  const commit = () => window.confirmSave({ title: 'Salvar mensagem?', text: 'Vale para todos os próximos pedidos nesta etapa.', changes: ['Assunto: ' + cur.subject], saved: 'Mensagem salva' }, () => { S.save((s) => ({ ...s, templates: { ...(s.templates || {}), [sel]: { ...cur } } })); discard(); });
  const reset = () => window.confirmSave({ title: 'Voltar ao texto padrão?', text: 'O texto que você escreveu para esta etapa será apagado.', confirm: 'Voltar ao padrão', tone: 'danger', saved: 'Texto padrão restaurado' }, () => { S.save((s) => { const t = { ...(s.templates || {}) }; delete t[sel]; return { ...s, templates: t }; }); discard(); });
  const chOf = (id) => ({ wa: true, email: true, ...((store.notify || {})[id] || {}) });
  const ch = chOf(sel);
  const setCh = (k, v) => window.confirmSave({ title: (v ? 'Ligar' : 'Desligar') + ' envio por ' + (k === 'wa' ? 'WhatsApp' : 'e-mail') + '?', text: v ? 'A cliente passa a receber esta mensagem.' : 'A cliente deixa de receber esta mensagem nesta etapa.', confirm: v ? 'Ligar' : 'Desligar', saved: 'Envio ' + (v ? 'ligado' : 'desligado') }, () => S.save((s) => ({ ...s, notify: { ...(s.notify || {}), [sel]: { ...chOf(sel), [k]: v } } })));
  const insert = (v) => { const el = ref.current; const tok = '{' + v + '}'; if (!el) return setTpl({ wa: cur.wa + tok }); const a = el.selectionStart, b = el.selectionEnd; const next = cur.wa.slice(0, a) + tok + cur.wa.slice(b); setTpl({ wa: next }); requestAnimationFrame(() => { el.focus(); el.selectionStart = el.selectionEnd = a + tok.length; }); };
  const wrap = (ch) => { const el = ref.current; if (!el) return; const a = el.selectionStart, b = el.selectionEnd; if (a === b) return; setTpl({ wa: cur.wa.slice(0, a) + ch + cur.wa.slice(a, b) + ch + cur.wa.slice(b) }); };
  const msg = S.messages(sample, sel, T);
  const unknown = (cur.wa.match(/\{(\w+)\}/g) || []).filter((t) => !S.VARS.some(([k]) => '{' + k + '}' === t));
  const steps = mode === 'Entrega' ? S.STATUS : S.STATUS_RETIRADA;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <div><h1 style={ad.h1}>Mensagens automáticas</h1><span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Enviadas por WhatsApp e e-mail a cada mudança de etapa do pedido.</span></div>
        <AdChips options={['Entrega', 'Retirada']} value={mode} onChange={setMode} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 18, alignItems: 'start' }}>
        <div style={{ ...ad.card, padding: 8, display: 'flex', flexWrap: 'wrap', gap: 4, gridColumn: '1 / -1' }}>
          {steps.map((st) => (
            <button key={st.id} onClick={() => { if (dirty) { window.adminConfirm({ title: 'Sair sem salvar?', text: 'Você tem alterações não salvas nesta mensagem.', confirm: 'Sair sem salvar', tone: 'danger' }).then((ok) => { if (ok) { discard(); setSel(st.id); } }); } else setSel(st.id); }} style={{ display: 'flex', alignItems: 'center', gap: 10, minHeight: 44, padding: '0 12px', borderRadius: 12, border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: sel === st.id ? 800 : 600, background: sel === st.id ? 'var(--magenta-50)' : 'transparent', color: sel === st.id ? 'var(--magenta-800)' : 'var(--text-body)' }}>
              <AdIcon name={st.icon} size={16} /><span style={{ textDecoration: !chOf(st.id).wa && !chOf(st.id).email ? 'line-through' : 'none', opacity: !chOf(st.id).wa && !chOf(st.id).email ? .55 : 1 }}>{st.label}</span>{(store.templates || {})[st.id] ? <span style={{ marginLeft: 'auto', width: 7, height: 7, borderRadius: 999, background: 'var(--tangerina-500)' }} title="Editada"></span> : null}
            </button>
          ))}
        </div>
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', padding: '10px 12px', borderRadius: 12, background: 'var(--surface-page)', border: '1px solid var(--border-soft)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 700 }}><Toggle label="WhatsApp" on={ch.wa} onChange={(v) => setCh('wa', v)} />Enviar por WhatsApp</label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 700 }}><Toggle label="E-mail" on={ch.email} onChange={(v) => setCh('email', v)} />Enviar por e-mail</label>
            {!ch.wa && !ch.email ? <span style={{ fontSize: 13, color: 'var(--magenta-700)', fontWeight: 700 }}>Nenhuma mensagem será enviada nesta etapa.</span> : null}
          </div>
          <AdField label="Assunto do e-mail"><input style={ad.input} value={cur.subject} onChange={(e) => setTpl({ subject: e.target.value })} /></AdField>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={ad.label}>Mensagem</span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button type="button" onClick={() => wrap('*')} title="Negrito (selecione o texto)" style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border-soft)', background: 'var(--surface-page)', fontWeight: 900, cursor: 'pointer' }}>B</button>
                <button type="button" onClick={() => wrap('_')} title="Itálico (selecione o texto)" style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border-soft)', background: 'var(--surface-page)', fontStyle: 'italic', fontFamily: 'var(--font-serif)', fontSize: 16, cursor: 'pointer' }}>I</button>
              </div>
            </div>
            <textarea ref={ref} aria-label="Texto da mensagem" value={cur.wa} onChange={(e) => setTpl({ wa: e.target.value })} rows={9} style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical', fontSize: 14.5 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: 'var(--text-muted)' }}><span>{cur.wa.length} caracteres</span>{unknown.length ? <span style={{ color: 'var(--magenta-700)', fontWeight: 700 }}>Campo desconhecido: {unknown.join(', ')}</span> : null}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={ad.label}>Inserir dado do pedido</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {S.VARS.map(([k, d]) => <button key={k} type="button" onClick={() => insert(k)} title={d} style={{ minHeight: 30, padding: '0 10px', borderRadius: 999, border: '1px dashed var(--magenta-200)', background: 'var(--magenta-50)', color: 'var(--magenta-800)', fontFamily: 'var(--font-sans)', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>{d}</button>)}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <AdButton icon="check" disabled={!dirty} onClick={commit}>Salvar mensagem</AdButton>
            {dirty ? <AdButton variant="ghost" onClick={discard}>Descartar</AdButton> : null}
            <span style={{ fontSize: 13, fontWeight: 700, color: dirty ? 'var(--tangerina-800)' : edited ? 'var(--oliva-700)' : 'var(--text-muted)' }}>{dirty ? 'Alterações não salvas' : edited ? '✓ Texto personalizado' : 'Usando o texto padrão'}</span>
            {edited && !dirty ? <AdButton size="sm" variant="ghost" onClick={reset}>Voltar ao padrão</AdButton> : null}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, position: 'sticky', top: 20, minWidth: 0 }}>
          <span style={ad.label}>Como a cliente recebe</span>
          {ch.wa ? <WhatsAppPreview text={msg.wa} /> : <div style={{ ...ad.card, fontSize: 14, color: 'var(--text-muted)' }}>WhatsApp desligado nesta etapa.</div>}
          {ch.email ? <EmailPreview subject={msg.subject} body={msg.email} to={sample.customer.email} /> : <div style={{ ...ad.card, fontSize: 14, color: 'var(--text-muted)' }}>E-mail desligado nesta etapa.</div>}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { AdminOrders, AdminPromos, AdminMessages, ad, AdField, Toggle, AdChips });
