const { Button: AdButton, Icon: AdIcon, Badge: AdBadge, OptionChips: AdChips, Logo: AdLogo } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const ad = {
  h1: { margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(26px, 3vw, 32px)', lineHeight: 1.1, color: 'var(--text-strong)' },
  card: { background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 16, padding: 20 },
  label: { fontSize: 13, fontWeight: 700, color: 'var(--text-strong)' },
  input: { height: 44, padding: '0 12px', borderRadius: 10, border: '1px solid var(--border-strong)', background: 'var(--surface-card)', fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--text-strong)', width: '100%', boxSizing: 'border-box' },
  th: { textAlign: 'left', padding: '10px 12px', fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', borderBottom: '1px solid var(--border-soft)', background: 'var(--surface-page)', whiteSpace: 'nowrap' },
  td: { padding: '12px', fontSize: 14, borderBottom: '1px solid var(--border-soft)', verticalAlign: 'middle' },
};
const AdField = ({ label, children }) => <label style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>{label ? <span style={ad.label}>{label}</span> : null}{children}</label>;

function AdPageHeader({ title, subtitle, actions, logo }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
        {logo || null}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
          <h1 style={ad.h1}>{title}</h1>
          {subtitle ? <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)' }}>{subtitle}</p> : null}
        </div>
      </div>
      {actions ? <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{actions}</div> : null}
    </div>
  );
}

function AdCard({ title, action, children, pad = 20, style }) {
  return (
    <section style={{ ...ad.card, padding: 0, ...style }}>
      {title ? <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: `14px ${pad}px`, borderBottom: '1px solid var(--border-soft)' }}><h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--text-strong)' }}>{title}</h2>{action || null}</div> : null}
      <div style={{ padding: pad }}>{children}</div>
    </section>
  );
}

// logos oficiais em /assets/brands; iFood usa a própria apresentação da marca: logo branca sobre o vermelho iFood
function BrandTile({ brand, size = 44 }) {
  const box = { width: size, height: size, borderRadius: Math.round(size * .27), display: 'grid', placeItems: 'center', flex: 'none', boxSizing: 'border-box', overflow: 'hidden' };
  if (brand === 'ifood') return <span style={{ ...box, background: '#EA1D2C' }}><img src="/assets/brands/ifood-white.svg" alt="iFood" style={{ width: '74%', height: 'auto', display: 'block' }} /></span>;
  if (brand === 'efi') return <span style={{ ...box, background: '#fff', border: '1px solid var(--border-soft)' }}><img src="/assets/brands/efi-color.svg" alt="Efí Bank" style={{ width: '80%', height: 'auto', display: 'block' }} /></span>;
  if (brand === 'whatsapp') return <span style={{ ...box, background: 'var(--action-whatsapp, #1E7A4C)', color: '#fff' }}><AdIcon name="brand-whatsapp" size={Math.round(size * .5)} /></span>;
  return <span style={{ ...box, background: 'var(--magenta-50)', color: 'var(--magenta-500)' }}><AdIcon name="mail" size={Math.round(size * .46)} /></span>;
}

function AdStat({ label, value, hint, tone }) {
  const color = tone === 'good' ? 'var(--whatsapp-700, #1E7A4C)' : tone === 'warn' ? 'var(--magenta-700)' : 'var(--text-muted)';
  return (
    <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }}>
      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>{label}</span>
      <span style={{ fontSize: 'clamp(22px, 2.4vw, 28px)', fontWeight: 800, color: 'var(--text-strong)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{value}</span>
      {hint ? <span style={{ fontSize: 13, fontWeight: 600, color }}>{hint}</span> : null}
    </div>
  );
}

function Toggle({ on, onChange, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} style={{ width: 44, height: 26, borderRadius: 999, border: 'none', padding: 3, cursor: 'pointer', background: on ? 'var(--oliva-500)' : 'var(--marrom-300)', transition: 'background var(--dur-base)' }}>
      <span style={{ display: 'block', width: 20, height: 20, borderRadius: 999, background: '#fff', transform: on ? 'translateX(18px)' : 'none', transition: 'transform var(--dur-base) var(--ease-out)' }}></span>
    </button>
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

Object.assign(window, { AdminOrders, AdminMessages, ad, AdField, Toggle, AdChips, AdPageHeader, AdCard, AdStat, BrandTile });
