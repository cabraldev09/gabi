const { Button: SkButton, Icon: SkIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const skFmt = (n, u) => (Math.round(n * 1000) / 1000).toLocaleString('pt-BR', { maximumFractionDigits: u === 'un' || u === 'cx' ? 0 : 2 }) + ' ' + u;
const skNum = (v) => Number(String(v).replace(',', '.')) || 0;
const skStatus = (i, reserved = 0) => { const free = i.qty - reserved; return free <= 0 ? ['Acabou', 'var(--magenta-50)', 'var(--magenta-800)'] : free <= i.min ? ['Baixo', 'var(--tangerina-100)', 'var(--tangerina-800)'] : ['Ok', 'var(--oliva-100)', 'var(--oliva-700)']; };

function MoveDialog({ ing, onClose }) {
  const [type, setType] = React.useState('entrada');
  const [qty, setQty] = React.useState('');
  const [cost, setCost] = React.useState(String(ing.cost || '').replace('.', ','));
  const n = skNum(qty);
  const next = type === 'entrada' ? ing.qty + n : type === 'saida' ? Math.max(0, ing.qty - n) : n;
  const go = () => window.confirmSave({ title: (type === 'entrada' ? 'Registrar entrada de ' : type === 'saida' ? 'Registrar saída de ' : 'Ajustar ') + ing.name + '?', changes: [skFmt(ing.qty, ing.unit) + ' → ' + skFmt(next, ing.unit), type === 'entrada' && cost ? 'Custo ' + window.FDT_brl(skNum(cost)) + ' por ' + ing.unit : null].filter(Boolean), saved: 'Estoque atualizado' }, () => {
    window.FDT_STORE.save((s) => ({ ...s, ingredients: s.ingredients.map((x) => (x.id === ing.id ? { ...x, qty: Math.round(next * 1000) / 1000, cost: type === 'entrada' && cost ? skNum(cost) : x.cost } : x)), stockLog: [{ at: new Date().toISOString().slice(0, 16), type, ref: ing.name, items: { [ing.id]: type === 'ajuste' ? next - ing.qty : type === 'saida' ? -n : n } }, ...(s.stockLog || [])].slice(0, 60) }));
    onClose();
  });
  return (
    <div className="fdt-pop" style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12, border: '1.5px solid var(--magenta-200)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b style={{ fontSize: 16, color: 'var(--text-strong)' }}>{ing.name} · {skFmt(ing.qty, ing.unit)}</b><button onClick={onClose} aria-label="Fechar" style={{ width: 36, height: 36, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><SkIcon name="x" size={18} /></button></div>
      <AdChips options={[{ value: 'entrada', label: 'Entrada (compra)' }, { value: 'saida', label: 'Saída (perda/uso)' }, { value: 'ajuste', label: 'Contagem' }]} value={type} onChange={setType} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: 10 }}>
        <AdField label={type === 'ajuste' ? 'Quantidade contada (' + ing.unit + ')' : 'Quantidade (' + ing.unit + ')'}><input autoFocus style={ad.input} value={qty} onChange={(e) => setQty(e.target.value.replace(/[^\d,]/g, ''))} inputMode="decimal" placeholder="0" /></AdField>
        {type === 'entrada' ? <AdField label={'Custo por ' + ing.unit + ' (R$)'}><input style={ad.input} value={cost} onChange={(e) => setCost(e.target.value.replace(/[^\d,]/g, ''))} inputMode="decimal" /></AdField> : null}
      </div>
      <span style={{ fontSize: 13.5 }}>Fica com <b>{skFmt(next, ing.unit)}</b></span>
      <div style={{ display: 'flex', gap: 8 }}><SkButton icon="check" disabled={!qty} onClick={go}>Registrar</SkButton><SkButton variant="ghost" onClick={onClose}>Cancelar</SkButton></div>
    </div>
  );
}

function NewIngredient({ store, onClose }) {
  const [f, setF] = React.useState({ name: '', unit: 'kg', qty: '', min: '', cost: '', group: 'Secos' });
  const groups = Array.from(new Set(['Secos', 'Refrigerados', 'Frutas', 'Embalagens', ...store.ingredients.map((i) => i.group)]));
  const save = () => window.confirmSave({ title: 'Cadastrar ' + f.name + '?', changes: [skFmt(skNum(f.qty), f.unit) + ' em estoque', 'Alerta abaixo de ' + skFmt(skNum(f.min), f.unit)], confirm: 'Cadastrar', saved: 'Insumo cadastrado' }, () => {
    const id = f.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36).slice(-3);
    window.FDT_STORE.save((s) => ({ ...s, ingredients: [...s.ingredients, { id, name: f.name.trim(), unit: f.unit, qty: skNum(f.qty), min: skNum(f.min), cost: skNum(f.cost), group: f.group }] }));
    onClose();
  });
  return (
    <div className="fdt-pop" style={{ ...ad.card, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 10, alignItems: 'end' }}>
      <div style={{ gridColumn: '1 / -1' }}><AdField label="Nome do insumo"><input autoFocus style={ad.input} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Nozes" /></AdField></div>
      <AdField label="Unidade"><select style={ad.input} value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value })}>{['kg', 'g', 'L', 'ml', 'un', 'cx', 'pct', 'm'].map((u) => <option key={u}>{u}</option>)}</select></AdField>
      <AdField label="Grupo"><select style={ad.input} value={f.group} onChange={(e) => setF({ ...f, group: e.target.value })}>{groups.map((g) => <option key={g}>{g}</option>)}</select></AdField>
      <AdField label="Em estoque"><input style={ad.input} value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value.replace(/[^\d,]/g, '') })} inputMode="decimal" /></AdField>
      <AdField label="Avisar abaixo de"><input style={ad.input} value={f.min} onChange={(e) => setF({ ...f, min: e.target.value.replace(/[^\d,]/g, '') })} inputMode="decimal" /></AdField>
      <AdField label="Custo por unidade (R$)"><input style={ad.input} value={f.cost} onChange={(e) => setF({ ...f, cost: e.target.value.replace(/[^\d,]/g, '') })} inputMode="decimal" /></AdField>
      <div style={{ display: 'flex', gap: 8 }}><SkButton icon="check" disabled={!f.name.trim()} onClick={save}>Cadastrar</SkButton><SkButton variant="ghost" onClick={onClose}>Cancelar</SkButton></div>
    </div>
  );
}

function RecipeRows({ store, rows, setRows }) {
  const S = window.FDT_STORE;
  const [q, setQ] = React.useState('');
  const [creating, setCreating] = React.useState(null);
  const ingOf = (id) => store.ingredients.find((i) => i.id === id) || { name: id, unit: 'g', cost: 0, qty: 0 };
  const lineCost = (r) => { const i = ingOf(r.ing); return S.conv(skNum(r.qty), r.unit || i.unit, i.unit) * (i.cost || 0); };
  const matches = store.ingredients.filter((i) => !rows.some((r) => r.ing === i.id) && i.name.toLowerCase().includes(q.toLowerCase())).slice(0, 8);
  const defUnit = (u) => (u === 'kg' ? 'g' : u === 'L' ? 'ml' : u);
  const addRow = (i) => { setRows([...rows, { ing: i.id, qty: '', unit: defUnit(i.unit) }]); setQ(''); };
  const create = () => window.confirmSave({ title: 'Cadastrar "' + creating.name + '" no estoque?', changes: ['Comprado em ' + creating.unit, 'Preço ' + window.FDT_brl(skNum(creating.cost)) + ' por ' + creating.unit, 'Em estoque: ' + (creating.qty || 0) + ' ' + creating.unit], confirm: 'Cadastrar', saved: 'Ingrediente cadastrado' }, () => {
    const id = creating.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36).slice(-3);
    const ing = { id, name: creating.name.trim(), unit: creating.unit, qty: skNum(creating.qty), min: skNum(creating.min), cost: skNum(creating.cost), group: creating.group };
    S.save((s) => ({ ...s, ingredients: [...s.ingredients, ing] }));
    setRows([...rows, { ing: id, qty: '', unit: defUnit(ing.unit) }]); setCreating(null); setQ('');
  });
  const total = rows.reduce((s, r) => s + lineCost(r), 0);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {rows.length ? (
        <div className="rc-box" style={{ borderRadius: 14, border: '1px solid var(--border-soft)', overflow: 'hidden' }}>
          <style>{'.rc-box{container-type:inline-size}.rc-row{display:grid;grid-template-columns:minmax(0,1fr) 96px 82px 76px 40px;gap:8px;align-items:center}@container (max-width:520px){.rc-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto 40px}.rc-row>.rc-name{grid-column:1/-1}.rc-head{display:none!important}}'}</style>
          <div className="rc-row rc-head" style={{ padding: '8px 12px', background: 'var(--surface-page)', ...ad.label }}><span>Ingrediente</span><span>Quantidade</span><span>Medida</span><span style={{ textAlign: 'right' }}>Custo</span><span></span></div>
          {rows.map((r, k) => { const i = ingOf(r.ing); return (
            <div key={r.ing} className="rc-row" style={{ padding: '10px 12px', borderTop: '1px solid var(--border-soft)', fontSize: 14 }}>
              <span className="rc-name" style={{ minWidth: 0 }}><b style={{ color: 'var(--text-strong)' }}>{i.name}</b><span style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)' }}>tem {skFmt(i.qty, i.unit)}</span></span>
              <input style={{ ...ad.input, height: 38 }} value={r.qty} onChange={(e) => setRows(rows.map((x, j) => (j === k ? { ...x, qty: e.target.value.replace(/[^\d,]/g, '') } : x)))} inputMode="decimal" placeholder="0" aria-label={'Quantidade de ' + i.name} />
              <select aria-label={'Medida de ' + i.name} style={{ ...ad.input, height: 38, padding: '0 6px' }} value={r.unit || i.unit} onChange={(e) => setRows(rows.map((x, j) => (j === k ? { ...x, unit: e.target.value } : x)))}>{S.unitsFor(i.unit).map((u) => <option key={u}>{u}</option>)}</select>
              <span style={{ textAlign: 'right', color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>{window.FDT_brl(lineCost(r))}</span>
              <button aria-label={'Remover ' + i.name} onClick={() => setRows(rows.filter((_, j) => j !== k))} style={{ width: 40, height: 40, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><SkIcon name="trash-2" size={15} /></button>
            </div>
          ); })}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderTop: '1px solid var(--border-soft)', background: 'var(--surface-page)', fontWeight: 800, fontSize: 14 }}><span>Custo da receita</span><span>{window.FDT_brl(total)}</span></div>
        </div>
      ) : <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>Nenhum ingrediente ainda. Busque abaixo ou cadastre um novo.</span>}
      {!creating ? (
        <div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 44, padding: '0 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-strong)', background: 'var(--surface-page)' }}><SkIcon name="search" size={16} color="var(--text-muted)" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar ingrediente (ex.: farinha, ovos, chocolate)" style={{ flex: 1, minWidth: 0, height: 40, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'var(--font-sans)', fontSize: 15, color: 'var(--text-strong)' }} aria-label="Buscar ingrediente" /></div>
          {q ? (
            <div className="fdt-pop" style={{ position: 'absolute', zIndex: 5, left: 0, right: 0, top: 48, background: 'var(--creme-50)', border: '1px solid var(--border-soft)', borderRadius: 14, boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
              {matches.map((i) => <button key={i.id} onClick={() => addRow(i)} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', gap: 10, minHeight: 42, padding: '0 14px', border: 'none', borderBottom: '1px solid var(--border-soft)', background: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 14, textAlign: 'left' }}><span><b>{i.name}</b> <span style={{ color: 'var(--text-muted)' }}>· {i.group}</span></span><span style={{ color: 'var(--text-muted)' }}>{skFmt(i.qty, i.unit)}</span></button>)}
              <button onClick={() => setCreating({ name: q.trim().replace(/^./, (c) => c.toUpperCase()), unit: 'kg', cost: '', qty: '', min: '', group: 'Secos' })} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, padding: '0 14px', border: 'none', background: 'var(--magenta-50)', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 800, color: 'var(--magenta-800)' }}><SkIcon name="plus" size={15} strokeWidth={2.4} />Cadastrar "{q.trim()}" como novo ingrediente</button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="fdt-pop" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 130px), 1fr))', gap: 10, alignItems: 'end', padding: 14, borderRadius: 14, border: '1.5px dashed var(--magenta-200)', background: 'var(--surface-page)' }}>
          <div style={{ gridColumn: '1 / -1' }}><AdField label="Novo ingrediente"><input autoFocus style={ad.input} value={creating.name} onChange={(e) => setCreating({ ...creating, name: e.target.value })} /></AdField></div>
          <AdField label="Compro em"><select style={ad.input} value={creating.unit} onChange={(e) => setCreating({ ...creating, unit: e.target.value })}>{['kg', 'g', 'L', 'ml', 'un', 'cx', 'pct', 'm'].map((u) => <option key={u}>{u}</option>)}</select></AdField>
          <AdField label={'Preço por ' + creating.unit}><input style={ad.input} value={creating.cost} onChange={(e) => setCreating({ ...creating, cost: e.target.value.replace(/[^\d,]/g, '') })} placeholder="0,00" inputMode="decimal" /></AdField>
          <AdField label={'Tenho (' + creating.unit + ')'}><input style={ad.input} value={creating.qty} onChange={(e) => setCreating({ ...creating, qty: e.target.value.replace(/[^\d,]/g, '') })} inputMode="decimal" /></AdField>
          <AdField label="Avisar abaixo de"><input style={ad.input} value={creating.min} onChange={(e) => setCreating({ ...creating, min: e.target.value.replace(/[^\d,]/g, '') })} inputMode="decimal" /></AdField>
          <AdField label="Grupo"><select style={ad.input} value={creating.group} onChange={(e) => setCreating({ ...creating, group: e.target.value })}>{['Secos', 'Refrigerados', 'Frutas', 'Embalagens', 'Outros'].map((g) => <option key={g}>{g}</option>)}</select></AdField>
          <div style={{ display: 'flex', gap: 8 }}><SkButton size="sm" icon="check" disabled={!creating.name.trim()} onClick={create}>Cadastrar</SkButton><SkButton size="sm" variant="ghost" onClick={() => setCreating(null)}>Cancelar</SkButton></div>
        </div>
      )}
    </div>
  );
}
const recipeToRows = (store, pid) => ((store.recipes || {})[pid] || []).map((r) => { const i = store.ingredients.find((x) => x.id === r.ing) || {}; const u = r.unit || i.unit; const dispU = r.unit ? r.unit : u === 'kg' ? 'g' : u === 'L' ? 'ml' : u; return { ing: r.ing, unit: dispU, qty: String(Math.round(window.FDT_STORE.conv(r.qty, u, dispU) * 1000) / 1000).replace('.', ',') }; });
const rowsToRecipe = (rows) => rows.filter((r) => skNum(r.qty) > 0).map((r) => ({ ing: r.ing, qty: skNum(r.qty), unit: r.unit }));

function RecipeEditor({ store, product, onClose }) {
  const S = window.FDT_STORE;
  const [rows, setRows] = React.useState(() => recipeToRows(store, product.id));
  const price = product.sizes[0].price;
  const sim = { ...store, recipes: { ...store.recipes, [product.id]: rowsToRecipe(rows) } };
  const cap = S.capacity(product.id, sim);
  const cost = rowsToRecipe(rows).reduce((s, r) => { const i = store.ingredients.find((x) => x.id === r.ing); return s + (i ? S.conv(r.qty, r.unit, i.unit) * (i.cost || 0) : 0); }, 0);
  const save = () => window.confirmSave({ title: 'Salvar receita de ' + product.name + '?', changes: [rowsToRecipe(rows).length + ' ingrediente(s)', 'Custo ' + window.FDT_brl(cost) + ' · margem ' + Math.round((1 - cost / price) * 100) + '%', cap.linked ? 'Dá para fazer ' + cap.max : 'Sem receita'], saved: 'Receita salva' }, () => { S.save((s) => ({ ...s, recipes: { ...(s.recipes || {}), [product.id]: rowsToRecipe(rows) } })); onClose(); });
  return (
    <div className="fdt-pop" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 18, alignItems: 'start' }}>
      <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div><span style={ad.label}>Receita</span><b style={{ display: 'block', fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 600, color: 'var(--text-strong)' }}>{product.name}</b><div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Para 1 unidade de {product.sizes[0].label}. Os outros tamanhos são calculados pelo preço.</div></div>
          <button onClick={onClose} aria-label="Fechar" style={{ width: 40, height: 40, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><SkIcon name="x" size={20} /></button>
        </div>
        <RecipeRows store={store} rows={rows} setRows={setRows} />
        <div style={{ display: 'flex', gap: 8 }}><SkButton icon="check" onClick={save}>Salvar receita</SkButton><SkButton variant="ghost" onClick={onClose}>Cancelar</SkButton></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, position: 'sticky', top: 20 }}>
        {[['Custo', window.FDT_brl(cost), null], ['Preço', window.FDT_brl(price), null], ['Margem bruta', price ? Math.round((1 - cost / price) * 100) + '%' : '—', cost / price > .45 ? 'var(--magenta-700)' : 'var(--oliva-700)'], ['Dá para fazer', cap.linked ? cap.max + ' un' : '—', null]].map(([l, v, c]) => <div key={l} style={{ ...ad.card, padding: 14 }}><span style={ad.label}>{l}</span><b style={{ display: 'block', fontSize: 24, fontWeight: 800, color: c || 'var(--text-strong)', marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>{v}</b></div>)}
        {cap.linked && cap.limit ? <div style={{ gridColumn: '1 / -1', fontSize: 13.5, color: 'var(--text-muted)' }}>O que limita: <b style={{ color: 'var(--text-body)' }}>{cap.limit}</b></div> : null}
      </div>
    </div>
  );
}

function AdminStock({ store }) {
  const S = window.FDT_STORE;
  const [tab, setTab] = React.useState('produzir');
  const [move, setMove] = React.useState(null);
  const [adding, setAdding] = React.useState(false);
  const [recipe, setRecipe] = React.useState(null);
  const [buying, setBuying] = React.useState(false);
  const [q, setQ] = React.useState('');
  const open = store.orders.filter((o) => ['recebido', 'confirmado'].includes(o.status) && !o.stockDone);
  const reserved = S.consumption(open, store);
  const ings = store.ingredients;
  const low = ings.filter((i) => i.qty - (reserved[i.id] || 0) <= i.min);
  const value = ings.reduce((s, i) => s + i.qty * (i.cost || 0), 0);
  const prods = store.products.filter((p) => p.active !== false).map((p) => ({ p, c: S.capacity(p.id, store) }));
  const linked = prods.filter((x) => x.c.linked);
  const groups = Array.from(new Set(ings.map((i) => i.group || 'Outros')));
  const shopping = low.map((i) => ({ i, need: Math.max(i.min * 2 - (i.qty - (reserved[i.id] || 0)), 0) }));
  const toggleAuto = (v) => window.confirmSave({ title: (v ? 'Ligar' : 'Desligar') + ' controle automático?', text: v ? 'Ao mover um pedido para "Em produção", os insumos saem do estoque, e produtos sem insumo aparecem como esgotados no site.' : 'O estoque deixa de ser baixado sozinho e não esgota produtos no site.', confirm: v ? 'Ligar' : 'Desligar', saved: 'Configuração salva' }, () => S.save((s) => ({ ...s, stockAuto: v })));
  const kpi = (l, v, sub, tone) => <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 4 }}><span style={ad.label}>{l}</span><b style={{ fontSize: 'clamp(19px, 2.2vw, 26px)', fontWeight: 800, whiteSpace: 'nowrap', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', color: tone || 'var(--text-strong)', fontVariantNumeric: 'tabular-nums' }}>{v}</b>{sub ? <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{sub}</span> : null}</div>;
  if (buying) return <PurchaseForm store={store} onClose={() => { setBuying(false); setTab('insumos'); }} />;
  if (recipe) return <RecipeEditor store={store} product={recipe} onClose={() => setRecipe(null)} />;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
        <div><h1 style={ad.h1}>Estoque</h1><span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Insumos ligados às receitas dos produtos.</span></div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}><label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: 'var(--text-muted)' }}><Toggle label="Baixa automática" on={!!store.stockAuto} onChange={toggleAuto} />Baixa automática</label><SkButton icon="plus" onClick={() => setBuying(true)}>Registrar compra</SkButton></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 14 }}>
        {kpi('Insumos', ings.length, groups.length + ' grupos')}
        {kpi('Em alerta', low.length, 'abaixo do mínimo', low.length ? 'var(--magenta-700)' : undefined)}
        {kpi('Vencendo em 7 dias', ings.filter((i) => { const d = window.FDT_expDays(i.exp); return d !== null && d <= 7; }).length, 'confira a validade', ings.some((i) => { const d = window.FDT_expDays(i.exp); return d !== null && d <= 7; }) ? 'var(--tangerina-800)' : undefined)}
        {kpi('Valor em estoque', window.FDT_brl(value))}
        {kpi('Produtos ligados', linked.length + '/' + prods.length, prods.length - linked.length ? (prods.length - linked.length) + ' sem receita' : 'todos com receita')}
      </div>
      <AdChips options={[{ value: 'produzir', label: 'O que dá para produzir' }, { value: 'insumos', label: 'Insumos' }, { value: 'compras', label: 'Lista de compras' + (shopping.length ? ' (' + shopping.length + ')' : '') }, { value: 'historico', label: 'Histórico' }]} value={tab} onChange={setTab} />
      {tab === 'produzir' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: 12 }}>
          {prods.sort((a, b) => (a.c.linked ? a.c.max : 999) - (b.c.linked ? b.c.max : 999)).map(({ p, c }) => {
            const tone = !c.linked ? ['Sem receita', 'var(--creme-200)', 'var(--text-muted)'] : c.max === 0 ? ['Não dá', 'var(--magenta-50)', 'var(--magenta-800)'] : c.max <= 2 ? ['Pouco', 'var(--tangerina-100)', 'var(--tangerina-800)'] : ['Tranquilo', 'var(--oliva-100)', 'var(--oliva-700)'];
            return (
              <div key={p.id} style={{ ...ad.card, padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}><b style={{ color: 'var(--text-strong)', fontSize: 15 }}>{p.name}</b><span style={{ fontSize: 11.5, fontWeight: 800, padding: '3px 9px', borderRadius: 999, background: tone[1], color: tone[2], whiteSpace: 'nowrap' }}>{tone[0]}</span></div>
                {c.linked ? (<>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}><b style={{ fontSize: 34, fontWeight: 800, color: tone[2], fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{c.max}</b><span style={{ fontSize: 14 }}>× {p.sizes[0].label}</span></div>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Limitado por: <b style={{ color: 'var(--text-body)' }}>{c.limit}</b></span>
                </>) : <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>Ligue os insumos para saber quanto dá para fazer.</span>}
                <div><SkButton size="sm" variant="secondary" onClick={() => setRecipe(p)}>{c.linked ? 'Editar receita' : 'Montar receita'}</SkButton></div>
              </div>
            );
          })}
        </div>
      ) : null}
      {tab === 'insumos' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar insumo" style={{ ...ad.input, maxWidth: 260 }} />{!adding ? <SkButton variant="secondary" icon="plus" onClick={() => setAdding(true)}>Novo insumo</SkButton> : null}</div>
          {adding ? <NewIngredient store={store} onClose={() => setAdding(false)} /> : null}
          {move ? <MoveDialog ing={move} onClose={() => setMove(null)} /> : null}
          {groups.filter((g) => ings.some((i) => (i.group || 'Outros') === g && i.name.toLowerCase().includes(q.toLowerCase()))).map((g) => (
            <div key={g} style={{ ...ad.card, padding: 0, overflow: 'auto' }}>
              <div style={{ padding: '12px 16px 4px' }}><b style={{ color: 'var(--text-strong)' }}>{g}</b></div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-sans)' }}>
                <thead><tr><th style={ad.th}>Insumo</th><th style={ad.th}>Em estoque</th><th style={ad.th}>Reservado</th><th style={ad.th}>Nível</th><th style={ad.th}>Validade</th><th style={ad.th}>Status</th><th style={ad.th}></th></tr></thead>
                <tbody>
                  {ings.filter((i) => (i.group || 'Outros') === g && i.name.toLowerCase().includes(q.toLowerCase())).map((i) => { const r = reserved[i.id] || 0; const st = skStatus(i, r); const pct = Math.min(100, (i.qty / Math.max(i.min * 3, 0.001)) * 100); return (
                    <tr key={i.id}>
                      <td style={ad.td}><b>{i.name}</b><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{window.FDT_brl(i.cost || 0)} / {i.unit}</div></td>
                      <td style={{ ...ad.td, fontVariantNumeric: 'tabular-nums', fontWeight: 800 }}>{skFmt(i.qty, i.unit)}</td>
                      <td style={{ ...ad.td, color: 'var(--text-muted)' }}>{r ? skFmt(r, i.unit) : '—'}</td>
                      <td style={{ ...ad.td, minWidth: 120 }}><div style={{ height: 8, borderRadius: 999, background: 'var(--creme-200)', overflow: 'hidden' }}><div style={{ width: pct + '%', height: '100%', background: st[2], transition: 'width .8s cubic-bezier(.16,1,.3,1)' }}></div></div><div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3 }}>mín. {skFmt(i.min, i.unit)}</div></td>
                      <td style={ad.td}>{(() => { const d = window.FDT_expDays(i.exp); return d === null ? <span style={{ color: 'var(--text-muted)' }}>—</span> : <span style={{ fontSize: 12.5, fontWeight: 800, color: d < 0 ? 'var(--magenta-800)' : d <= 7 ? 'var(--tangerina-800)' : 'var(--text-body)' }}>{i.exp}{d < 0 ? ' · vencido' : d <= 7 ? ' · ' + d + 'd' : ''}</span>; })()}</td>
                      <td style={ad.td}><span style={{ fontSize: 12, fontWeight: 800, padding: '3px 10px', borderRadius: 999, background: st[1], color: st[2] }}>{st[0]}</span></td>
                      <td style={ad.td}><SkButton size="sm" variant="secondary" onClick={() => setMove(i)}>Movimentar</SkButton></td>
                    </tr>
                  ); })}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      ) : null}
      {tab === 'compras' ? (
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <b style={{ color: 'var(--text-strong)' }}>Para repor</b>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Sugestão para voltar ao dobro do mínimo, já contando os pedidos confirmados.</span>
          {shopping.length ? shopping.map(({ i, need }) => <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '10px 0', borderTop: '1px solid var(--border-soft)', fontSize: 14.5 }}><span><b>{i.name}</b> <span style={{ color: 'var(--text-muted)' }}>· tem {skFmt(i.qty, i.unit)}</span></span><span style={{ fontWeight: 800 }}>comprar {skFmt(need, i.unit)} <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>≈ {window.FDT_brl(need * (i.cost || 0))}</span></span></div>) : <span style={{ fontSize: 14 }}>Nada para repor agora.</span>}
          {shopping.length ? <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid var(--border-soft)', fontWeight: 800 }}><span>Total estimado</span><span>{window.FDT_brl(shopping.reduce((s, x) => s + x.need * (x.i.cost || 0), 0))}</span></div> : null}
        </div>
      ) : null}
      {tab === 'historico' ? (
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {(store.stockLog || []).length ? store.stockLog.map((l, k) => <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '10px 0', borderTop: k ? '1px solid var(--border-soft)' : 'none', fontSize: 14, flexWrap: 'wrap' }}><span><b style={{ textTransform: 'capitalize' }}>{l.type}</b> · {l.ref}</span><span style={{ color: 'var(--text-muted)' }}>{Object.entries(l.items).map(([id, q]) => { const i = ings.find((x) => x.id === id); return (i ? i.name : id) + ' ' + (q > 0 && l.type !== 'saida' ? '+' : '−') + skFmt(Math.abs(q), i ? i.unit : ''); }).join(' · ')}</span></div>) : <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Nenhuma movimentação ainda. Entradas, saídas e a baixa dos pedidos aparecem aqui.</span>}
        </div>
      ) : null}
    </div>
  );
}

Object.assign(window, { AdminStock, RecipeRows, recipeToRows, rowsToRecipe });
