const { Button: CfButton, Icon: CfIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

// Confirmação + aviso de salvo, usáveis em qualquer tela do admin: await adminConfirm({...}) e adminSaved('texto').
window.adminConfirm = (opts) => new Promise((resolve) => window.dispatchEvent(new CustomEvent('fdt-confirm', { detail: { ...opts, resolve } })));
window.adminSaved = (text) => window.dispatchEvent(new CustomEvent('fdt-saved', { detail: text || 'Alterações salvas' }));
window.confirmSave = async (opts, fn) => { const ok = await window.adminConfirm(opts); if (ok) { fn(); window.adminSaved(opts.saved); } return ok; };

function AdminConfirmHost() {
  const [req, setReq] = React.useState(null);
  const [toast, setToast] = React.useState(null);
  React.useEffect(() => {
    const c = (e) => setReq(e.detail);
    const s = (e) => { setToast(e.detail); clearTimeout(window.__adT); window.__adT = setTimeout(() => setToast(null), 2600); };
    window.addEventListener('fdt-confirm', c); window.addEventListener('fdt-saved', s);
    return () => { window.removeEventListener('fdt-confirm', c); window.removeEventListener('fdt-saved', s); };
  }, []);
  React.useEffect(() => { if (!req) return; const k = (e) => { if (e.key === 'Escape') done(false); if (e.key === 'Enter') done(true); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [req]);
  const done = (v) => { if (req) req.resolve(v); setReq(null); };
  const danger = req && req.tone === 'danger';
  return (
    <>
      {req ? (
        <div role="dialog" aria-modal="true" aria-labelledby="cf-t" onClick={() => done(false)} style={{ position: 'fixed', inset: 0, zIndex: 80, background: 'rgba(74,44,24,.32)', display: 'grid', placeItems: 'center', padding: 16, animation: 'cfFade .25s ease both' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ width: 'min(440px, 100%)', background: 'var(--creme-50)', borderRadius: 22, boxShadow: 'var(--shadow-lg)', padding: 24, display: 'flex', flexDirection: 'column', gap: 14, animation: 'cfPop .35s cubic-bezier(.16,1,.3,1) both' }}>
            <span style={{ width: 44, height: 44, borderRadius: 999, display: 'grid', placeItems: 'center', background: danger ? 'var(--magenta-50)' : 'var(--oliva-100)', color: danger ? 'var(--magenta-700)' : 'var(--oliva-700)' }}><CfIcon name={danger ? 'trash-2' : 'check'} size={20} strokeWidth={2.2} /></span>
            <b id="cf-t" style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 24, color: 'var(--text-strong)', lineHeight: 1.15 }}>{req.title || 'Salvar alterações?'}</b>
            {req.text ? <span style={{ fontSize: 15, lineHeight: 1.5 }}>{req.text}</span> : null}
            {req.changes && req.changes.length ? <ul style={{ margin: 0, padding: '10px 14px 10px 30px', borderRadius: 12, background: 'var(--surface-page)', border: '1px solid var(--border-soft)', fontSize: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>{req.changes.map((c) => <li key={c}>{c}</li>)}</ul> : null}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap', marginTop: 4 }}>
              <CfButton variant="ghost" onClick={() => done(false)}>{req.cancel || 'Cancelar'}</CfButton>
              <CfButton onClick={() => done(true)} style={danger ? { background: 'var(--magenta-800)' } : undefined}>{req.confirm || 'Salvar'}</CfButton>
            </div>
          </div>
        </div>
      ) : null}
      {toast ? <div role="status" style={{ position: 'fixed', right: 24, bottom: 24, zIndex: 90, display: 'flex', alignItems: 'center', gap: 10, padding: '12px 18px', borderRadius: 999, background: 'var(--marrom-900)', color: '#fff', fontWeight: 700, fontSize: 14, boxShadow: 'var(--shadow-lg)', animation: 'cfPop .35s cubic-bezier(.16,1,.3,1) both' }}><CfIcon name="check" size={17} color="var(--tangerina-300)" strokeWidth={2.6} />{toast}</div> : null}
    </>
  );
}

const cpBlank = () => ({ code: '', type: 'pct', value: '', rule: 'min', min: '', until: '', limit: '', note: '' });
const prBlankPromo = () => ({ title: '', text: '', until: '', productIds: [], pct: 10 });
const num = (v) => Number(String(v).replace(/\./g, '').replace(',', '.')) || 0;
const couponLabel = (x) => (x.type === 'pct' ? x.value + '% de desconto' : x.type === 'valor' ? window.FDT_brl(x.value) + ' de desconto' : 'Entrega grátis');
const couponRule = (x) => [x.firstOnly ? 'Primeira compra' : null, x.min ? 'Pedidos a partir de ' + window.FDT_brl(x.min) : null].filter(Boolean).join(' · ') || 'Qualquer pedido';

function RuleCard({ on, icon, title, text, onClick }) {
  return (
    <button type="button" onClick={onClick} style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 6, padding: 14, borderRadius: 16, cursor: 'pointer', fontFamily: 'var(--font-sans)', border: on ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-soft)', background: on ? 'var(--magenta-50)' : 'var(--surface-page)', transition: 'all .3s ease' }}>
      <CfIcon name={icon} size={20} color={on ? 'var(--magenta-500)' : 'var(--text-muted)'} />
      <b style={{ fontSize: 14.5, color: 'var(--text-strong)' }}>{title}</b>
      <span style={{ fontSize: 12.5, color: 'var(--text-muted)', lineHeight: 1.4 }}>{text}</span>
    </button>
  );
}

function CouponEditor({ store, initial, onClose }) {
  const [c, setC] = React.useState(initial);
  const set = (p) => setC((x) => ({ ...x, ...p }));
  const editing = !!initial._orig;
  const dup = !editing && store.coupons.some((x) => x.code === c.code);
  const valid = c.code.length >= 3 && !dup && (c.type === 'frete' || num(c.value) > 0) && (c.rule === 'first' || num(c.min) > 0);
  const out = { code: c.code, type: c.type, value: c.type === 'frete' ? 0 : num(c.value), min: c.rule === 'first' ? (c.min ? num(c.min) : 0) : num(c.min), firstOnly: c.rule !== 'min', until: c.until || '', limit: c.limit ? Number(c.limit) : 0, note: c.note, active: editing ? initial._orig.active : true, used: editing ? initial._orig.used || 0 : 0 };
  const save = () => window.confirmSave({ title: editing ? 'Salvar cupom ' + c.code + '?' : 'Criar cupom ' + c.code + '?', changes: [couponLabel(out), couponRule(out), out.until ? 'Válido até ' + out.until : 'Sem data de validade', out.limit ? 'Limite de ' + out.limit + ' usos' : 'Sem limite de usos'], confirm: editing ? 'Salvar' : 'Criar cupom', saved: editing ? 'Cupom atualizado' : 'Cupom criado' }, () => {
    window.FDT_STORE.save((s) => ({ ...s, coupons: editing ? s.coupons.map((x) => (x.code === initial._orig.code ? out : x)) : [...s.coupons, out] }));
    onClose();
  });
  return (
    <div className="fdt-pop" style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600, color: 'var(--text-strong)' }}>{editing ? 'Editar cupom' : 'Novo cupom'}</b><button onClick={onClose} aria-label="Fechar" style={{ width: 40, height: 40, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><CfIcon name="x" size={20} /></button></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: 12 }}>
        <AdField label="Código"><input style={{ ...ad.input, fontWeight: 800, letterSpacing: '.06em', color: 'var(--magenta-700)' }} value={c.code} readOnly={editing} onChange={(e) => set({ code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16) })} placeholder="BEMVINDA" /></AdField>
        <AdField label="Tipo de desconto"><select style={ad.input} value={c.type} onChange={(e) => set({ type: e.target.value })}><option value="pct">Porcentagem (%)</option><option value="valor">Valor fixo (R$)</option><option value="frete">Entrega grátis</option></select></AdField>
        {c.type !== 'frete' ? <AdField label={c.type === 'pct' ? 'Desconto (%)' : 'Desconto (R$)'}><input style={ad.input} value={c.value} onChange={(e) => set({ value: e.target.value.replace(/[^\d,]/g, '') })} placeholder={c.type === 'pct' ? '10' : '20,00'} inputMode="decimal" /></AdField> : null}
      </div>
      {dup ? <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--magenta-700)' }}>Já existe um cupom com esse código.</span> : null}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={ad.label}>Quem pode usar</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 10 }}>
          <RuleCard on={c.rule === 'min'} icon="shopping-bag" title="A partir de um valor" text="Vale para qualquer cliente quando o pedido passa do valor mínimo." onClick={() => set({ rule: 'min' })} />
          <RuleCard on={c.rule === 'first'} icon="heart" title="Primeira compra" text="Só para quem nunca comprou. Conferimos pelo CPF e WhatsApp." onClick={() => set({ rule: 'first' })} />
          <RuleCard on={c.rule === 'both'} icon="gift" title="Primeira compra + valor" text="Cliente nova e pedido acima do mínimo." onClick={() => set({ rule: 'both' })} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: 12 }}>
        {c.rule !== 'first' ? <AdField label="Pedido mínimo (R$)"><input style={ad.input} value={c.min} onChange={(e) => set({ min: e.target.value.replace(/[^\d,]/g, '') })} placeholder="150,00" inputMode="decimal" /></AdField> : null}
        <AdField label="Válido até (opcional)"><input style={ad.input} value={c.until} onChange={(e) => set({ until: e.target.value.replace(/[^\d/]/g, '').slice(0, 5) })} placeholder="31/12" /></AdField>
        <AdField label="Limite de usos (opcional)"><input style={ad.input} value={c.limit} onChange={(e) => set({ limit: e.target.value.replace(/\D/g, '') })} placeholder="100" inputMode="numeric" /></AdField>
        <AdField label="Nota interna"><input style={ad.input} value={c.note} onChange={(e) => set({ note: e.target.value })} placeholder="Divulgado no Instagram" /></AdField>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 14, background: 'var(--surface-page)', border: '1.5px dashed var(--magenta-200)' }}>
        <CfIcon name="star" size={18} color="var(--magenta-500)" />
        <span style={{ fontSize: 14 }}><b style={{ color: 'var(--magenta-700)', letterSpacing: '.05em' }}>{c.code || 'CODIGO'}</b> · {couponLabel(out)} · {couponRule(out)}{out.until ? ' · até ' + out.until : ''}</span>
      </div>
      <div style={{ display: 'flex', gap: 10 }}><CfButton icon="check" disabled={!valid} onClick={save}>{editing ? 'Salvar cupom' : 'Criar cupom'}</CfButton><CfButton variant="ghost" onClick={onClose}>Cancelar</CfButton></div>
    </div>
  );
}

function PromoEditor({ store, initial, onClose }) {
  const [p, setP] = React.useState(initial);
  const set = (x) => setP((y) => ({ ...y, ...x }));
  const editing = !!initial._id;
  const preview = comboOf(p);
  const toggle = (id) => set({ productIds: p.productIds.includes(id) ? p.productIds.filter((x) => x !== id) : [...p.productIds, id] });
  const save = () => window.confirmSave({ title: editing ? 'Salvar promoção?' : 'Publicar promoção?', text: 'Ela aparece na página inicial do site enquanto estiver ativa.', changes: [p.title, preview.items.length ? preview.items.map((i) => i.p.name).join(' + ') + ' · −' + p.pct + '% · ' + window.FDT_brl(preview.price) : 'Só aviso de texto', p.until ? 'Até ' + p.until : 'Sem data final'], confirm: editing ? 'Salvar' : 'Publicar', saved: editing ? 'Promoção atualizada' : 'Promoção publicada' }, () => {
    const { _id, ...data } = p;
    window.FDT_STORE.save((s) => ({ ...s, promos: editing ? s.promos.map((y) => (y.id === _id ? { ...y, ...data, pct: Number(data.pct) || 0 } : y)) : [...s.promos, { ...data, pct: Number(data.pct) || 0, id: 'p' + Date.now(), active: true }] }));
    onClose();
  });
  return (
    <div className="fdt-pop" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: 18, alignItems: 'start' }}>
      <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600, color: 'var(--text-strong)' }}>{editing ? 'Editar promoção' : 'Nova promoção'}</b><button onClick={onClose} aria-label="Fechar" style={{ width: 40, height: 40, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><CfIcon name="x" size={20} /></button></div>
        <AdField label="Título"><input style={ad.input} value={p.title} onChange={(e) => set({ title: e.target.value })} placeholder="Panetone de Tangerina + Caixa de Brownies" maxLength={70} /></AdField>
        <AdField label="Texto abaixo do botão"><textarea style={{ ...ad.input, height: 'auto', padding: 10, resize: 'vertical' }} rows={2} value={p.text} onChange={(e) => set({ text: e.target.value.slice(0, 120) })} placeholder="Os dois mais pedidos do Natal, embalados juntos." /></AdField>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <AdField label="Válida até"><input style={ad.input} value={p.until} onChange={(e) => set({ until: e.target.value.replace(/[^\d/]/g, '').slice(0, 5) })} placeholder="20/12" /></AdField>
          <AdField label="Desconto do combo (%)"><input style={ad.input} value={p.pct} onChange={(e) => set({ pct: e.target.value.replace(/\D/g, '').slice(0, 2) })} inputMode="numeric" /></AdField>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={ad.label}>Produtos do combo · {p.productIds.length} selecionado(s)</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 180, overflow: 'auto' }}>
            {store.products.filter((x) => x.active !== false).map((x) => { const on = p.productIds.includes(x.id); return <button key={x.id} type="button" onClick={() => toggle(x.id)} style={{ minHeight: 34, padding: '0 12px', borderRadius: 999, cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: on ? 800 : 600, background: on ? 'var(--magenta-50)' : 'var(--surface-page)', color: on ? 'var(--magenta-800)' : 'var(--text-body)', border: on ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-soft)', display: 'flex', alignItems: 'center', gap: 6 }}>{on ? <CfIcon name="check" size={13} strokeWidth={2.6} /> : null}{x.name}</button>; })}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}><CfButton icon="check" disabled={!p.title} onClick={save}>{editing ? 'Salvar promoção' : 'Publicar promoção'}</CfButton><CfButton variant="ghost" onClick={onClose}>Cancelar</CfButton></div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, position: 'sticky', top: 20, minWidth: 0 }}>
        <span style={ad.label}>Prévia no site</span>
        <PromoCombo promo={{ ...p, id: 'preview', title: p.title || 'Título da promoção' }} addToCart={() => {}} />
      </div>
    </div>
  );
}

function AdminPromos({ store }) {
  const S = window.FDT_STORE;
  const [promoEd, setPromoEd] = React.useState(null);
  const [cpEd, setCpEd] = React.useState(null);
  const save = (k, fn) => S.save((s) => ({ ...s, [k]: fn(s[k]) }));
  const togglePromo = (x, v) => window.confirmSave({ title: (v ? 'Ativar' : 'Pausar') + ' promoção?', text: v ? `"${x.title}" volta a aparecer no site.` : `"${x.title}" sai do site, mas fica salva aqui.`, confirm: v ? 'Ativar' : 'Pausar', saved: v ? 'Promoção ativada' : 'Promoção pausada' }, () => save('promos', (l) => l.map((y) => (y.id === x.id ? { ...y, active: v } : y))));
  const delPromo = (x) => window.confirmSave({ title: 'Excluir promoção?', text: `"${x.title}" será apagada. Isso não pode ser desfeito.`, confirm: 'Excluir', tone: 'danger', saved: 'Promoção excluída' }, () => save('promos', (l) => l.filter((y) => y.id !== x.id)));
  const toggleCp = (x, v) => window.confirmSave({ title: (v ? 'Ativar' : 'Desativar') + ' cupom ' + x.code + '?', text: v ? 'Clientes poderão usar o cupom a partir de agora.' : 'O cupom deixa de funcionar no checkout.', confirm: v ? 'Ativar' : 'Desativar', saved: v ? 'Cupom ativado' : 'Cupom desativado' }, () => save('coupons', (l) => l.map((y) => (y.code === x.code ? { ...y, active: v } : y))));
  const delCp = (x) => window.confirmSave({ title: 'Excluir cupom ' + x.code + '?', text: 'Clientes que tiverem o código não vão mais conseguir usar.', confirm: 'Excluir', tone: 'danger', saved: 'Cupom excluído' }, () => save('coupons', (l) => l.filter((y) => y.code !== x.code)));
  const iconBtn = (ic, label, fn) => <button aria-label={label} title={label} onClick={fn} style={{ width: 38, height: 38, borderRadius: 10, border: '1px solid var(--border-soft)', background: 'var(--surface-page)', cursor: 'pointer', color: 'var(--text-muted)', display: 'grid', placeItems: 'center' }}><CfIcon name={ic} size={16} /></button>;
  if (promoEd) return <PromoEditor store={store} initial={promoEd} onClose={() => setPromoEd(null)} />;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <h1 style={ad.h1}>Promoções e cupons</h1>
      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div><b style={{ fontSize: 18, color: 'var(--text-strong)' }}>Promoções no site</b><div style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>Combos em destaque na página inicial.</div></div>
          <CfButton icon="plus" onClick={() => setPromoEd(prBlankPromo())}>Nova promoção</CfButton>
        </div>
        {store.promos.map((x) => { const c = comboOf(x); return (
          <div key={x.id} style={{ ...ad.card, display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', opacity: x.active ? 1 : .6 }}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><b style={{ fontSize: 16, color: 'var(--text-strong)' }}>{x.title}</b><span style={{ fontSize: 11.5, fontWeight: 800, padding: '3px 9px', borderRadius: 999, background: x.active ? 'var(--oliva-100)' : 'var(--creme-200)', color: x.active ? 'var(--oliva-700)' : 'var(--text-muted)' }}>{x.active ? 'No ar' : 'Pausada'}</span></div>
              {c.items.length ? <div style={{ fontSize: 13.5, marginTop: 4 }}>{c.items.map((i) => i.p.name).join(' + ')} · <s style={{ color: 'var(--text-muted)' }}>{window.FDT_brl(c.full)}</s> <b style={{ color: 'var(--magenta-700)' }}>{window.FDT_brl(c.price)}</b> (−{c.pct}%)</div> : null}
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{x.text}{x.until ? ' · até ' + x.until : ''}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Toggle label="No ar" on={x.active} onChange={(v) => togglePromo(x, v)} />
              <CfButton size="sm" variant="secondary" onClick={() => setPromoEd({ _id: x.id, title: x.title || '', text: x.text || '', until: x.until || '', productIds: x.productIds || [], pct: x.pct ?? 10 })}>Editar</CfButton>
              {iconBtn('trash-2', 'Excluir promoção', () => delPromo(x))}
            </div>
          </div>
        ); })}
        {!store.promos.length ? <div style={{ ...ad.card, fontSize: 14 }}>Nenhuma promoção ainda.</div> : null}
      </section>
      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div><b style={{ fontSize: 18, color: 'var(--text-strong)' }}>Cupons</b><div style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>Por valor mínimo, primeira compra ou os dois.</div></div>
          {!cpEd ? <CfButton icon="plus" onClick={() => setCpEd(cpBlank())}>Novo cupom</CfButton> : null}
        </div>
        {cpEd ? <CouponEditor store={store} initial={cpEd} onClose={() => setCpEd(null)} /> : null}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: 12 }}>
          {store.coupons.map((x) => (
            <div key={x.code} style={{ position: 'relative', ...ad.card, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', opacity: x.active ? 1 : .6 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, padding: '14px 16px', background: x.active ? 'var(--magenta-50)' : 'var(--creme-200)', borderBottom: '1.5px dashed var(--magenta-200)' }}>
                <b style={{ fontSize: 18, letterSpacing: '.08em', color: 'var(--magenta-700)' }}>{x.code}</b>
                <Toggle label="Ativo" on={x.active} onChange={(v) => toggleCp(x, v)} />
              </div>
              <div style={{ padding: '12px 16px 14px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <b style={{ fontSize: 16, color: 'var(--text-strong)' }}>{couponLabel(x)}</b>
                <span style={{ fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6 }}><CfIcon name={x.firstOnly ? 'heart' : 'shopping-bag'} size={14} color="var(--magenta-500)" />{couponRule(x)}</span>
                <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{x.used || 0} uso(s){x.limit ? ' de ' + x.limit : ''}{x.until ? ' · até ' + x.until : ''}{x.note ? ' · ' + x.note : ''}</span>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  <CfButton size="sm" variant="secondary" onClick={() => setCpEd({ _orig: x, code: x.code, type: x.type, value: x.value ? String(x.value).replace('.', ',') : '', rule: x.firstOnly ? (x.min ? 'both' : 'first') : 'min', min: x.min ? String(x.min).replace('.', ',') : '', until: x.until || '', limit: x.limit ? String(x.limit) : '', note: x.note || '' })}>Editar</CfButton>
                  {iconBtn('trash-2', 'Excluir cupom', () => delCp(x))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

Object.assign(window, { AdminPromos, AdminConfirmHost });
