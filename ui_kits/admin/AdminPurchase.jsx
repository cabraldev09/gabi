const { Button: PuButton, Icon: PuIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const puNum = (v) => Number(String(v).replace(/\./g, '').replace(',', '.')) || 0;
const puFmt = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const puDays = (exp) => { const [d, m] = String(exp || '').split('/').map(Number); if (!d || !m) return null; const t = window.FDT_TODAY; let y = t.getFullYear(); let dt = new Date(y, m - 1, d); if (dt < new Date(t.getFullYear(), t.getMonth() - 2, 1)) dt = new Date(y + 1, m - 1, d); return Math.round((dt - t) / 864e5); };
window.FDT_expDays = puDays;
const puLine = () => ({ ing: '', q: '', newName: '', unit: 'kg', qty: '', buyUnit: 'kg', total: '', exp: '', group: 'Secos' });

function PurchaseLine({ store, l, set, remove, only }) {
  const S = window.FDT_STORE;
  const [q, setQ] = React.useState(l.ing ? '' : l.q);
  const ing = store.ingredients.find((x) => x.id === l.ing);
  const matches = q ? store.ingredients.filter((x) => x.name.toLowerCase().includes(q.toLowerCase())).slice(0, 6) : [];
  const units = ing ? S.unitsFor(ing.unit) : ['kg', 'g', 'L', 'ml', 'un', 'cx', 'pct'];
  const per = puNum(l.qty) ? puNum(l.total) / puNum(l.qty) : 0;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 0', borderTop: '1px solid var(--border-soft)' }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <div style={{ position: 'relative', minWidth: 0, flex: 1 }}>
        {ing || l.newName ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 42, padding: '0 12px', borderRadius: 'var(--radius-sm)', background: l.newName ? 'var(--magenta-50)' : 'var(--surface-page)', border: '1px solid var(--border-soft)' }}>
            <b style={{ fontSize: 14, color: 'var(--text-strong)', flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ing ? ing.name : l.newName}</b>
            {l.newName ? <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--magenta-700)' }}>NOVO</span> : <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>tem {puFmt(ing.qty)} {ing.unit}</span>}
            <button aria-label="Trocar" onClick={() => { set({ ing: '', newName: '' }); setQ(''); }} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)', width: 24, height: 24 }}><PuIcon name="x" size={13} /></button>
          </div>
        ) : (
          <input style={ad.input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar ou cadastrar ingrediente" />
        )}
        {q && !ing && !l.newName ? (
          <div className="fdt-pop" style={{ position: 'absolute', zIndex: 6, left: 0, right: 0, top: 46, background: 'var(--creme-50)', border: '1px solid var(--border-soft)', borderRadius: 12, boxShadow: 'var(--shadow-md)', overflow: 'hidden' }}>
            {matches.map((x) => <button key={x.id} onClick={() => { set({ ing: x.id, buyUnit: x.unit }); setQ(''); }} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', minHeight: 40, padding: '0 12px', border: 'none', borderBottom: '1px solid var(--border-soft)', background: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 14 }}><b>{x.name}</b><span style={{ color: 'var(--text-muted)' }}>{x.unit}</span></button>)}
            <button onClick={() => { set({ newName: q.trim().replace(/^./, (c) => c.toUpperCase()) }); setQ(''); }} style={{ width: '100%', display: 'flex', gap: 6, alignItems: 'center', minHeight: 40, padding: '0 12px', border: 'none', background: 'var(--magenta-50)', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 800, color: 'var(--magenta-800)' }}><PuIcon name="plus" size={14} />Cadastrar "{q.trim()}"</button>
          </div>
        ) : null}
      </div>
      <button aria-label="Remover linha" disabled={only} onClick={remove} style={{ width: 36, height: 42, border: 'none', background: 'none', cursor: only ? 'default' : 'pointer', color: 'var(--text-muted)', opacity: only ? .3 : 1 }}><PuIcon name="trash-2" size={16} /></button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 110px), 1fr))', gap: 8 }}>
      <AdField label="Qtd"><input style={ad.input} value={l.qty} onChange={(e) => set({ qty: e.target.value.replace(/[^\d,]/g, '') })} inputMode="decimal" placeholder="5" /></AdField>
      <AdField label="Medida"><select style={{ ...ad.input, padding: '0 6px' }} value={l.buyUnit} onChange={(e) => set({ buyUnit: e.target.value, unit: l.newName ? e.target.value : l.unit })}>{units.map((u) => <option key={u}>{u}</option>)}</select></AdField>
      <AdField label="Valor (R$)"><input style={ad.input} value={l.total} onChange={(e) => set({ total: e.target.value.replace(/[^\d,]/g, '') })} inputMode="decimal" placeholder="32,50" /></AdField>
      <AdField label="Validade"><input style={ad.input} value={l.exp} onChange={(e) => set({ exp: e.target.value.replace(/[^\d/]/g, '').slice(0, 5) })} placeholder="dd/mm" /></AdField>
      </div>
      {per ? <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{window.FDT_brl(per)} por {l.buyUnit}</span> : null}
    </div>
  );
}

function PurchaseForm({ store, onClose }) {
  const S = window.FDT_STORE;
  const suppliers = Array.from(new Set((store.stockLog || []).map((l) => l.supplier).filter(Boolean)));
  const [sup, setSup] = React.useState('');
  const [date, setDate] = React.useState(() => { const t = window.FDT_TODAY; return String(t.getDate()).padStart(2, '0') + '/' + String(t.getMonth() + 1).padStart(2, '0'); });
  const [lines, setLines] = React.useState([puLine()]);
  const setLine = (k, p) => setLines((ls) => ls.map((x, j) => (j === k ? { ...x, ...p } : x)));
  const ok = lines.filter((l) => (l.ing || l.newName) && puNum(l.qty) > 0);
  const total = ok.reduce((s, l) => s + puNum(l.total), 0);
  const save = () => window.confirmSave({ title: 'Registrar compra' + (sup ? ' de ' + sup : '') + '?', changes: [...ok.map((l) => { const i = store.ingredients.find((x) => x.id === l.ing); return (i ? i.name : l.newName + ' (novo)') + ': +' + puFmt(puNum(l.qty)) + ' ' + l.buyUnit + (l.total ? ' · ' + window.FDT_brl(puNum(l.total)) : ''); }), 'Total ' + window.FDT_brl(total)], confirm: 'Registrar', saved: 'Compra registrada no estoque' }, () => {
    S.save((s) => {
      let ings = [...s.ingredients]; const items = {};
      ok.forEach((l) => {
        let i = ings.find((x) => x.id === l.ing);
        if (!i) { i = { id: l.newName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36).slice(-3) + ings.length, name: l.newName, unit: l.buyUnit, qty: 0, min: 0, cost: 0, group: l.group || 'Outros' }; ings.push(i); }
        const add = S.conv(puNum(l.qty), l.buyUnit, i.unit);
        const cost = puNum(l.total) && add ? puNum(l.total) / add : i.cost;
        items[i.id] = add;
        ings = ings.map((x) => (x.id === i.id ? { ...x, qty: Math.round((x.qty + add) * 1000) / 1000, cost: Math.round(cost * 100) / 100, exp: l.exp || x.exp, supplier: sup || x.supplier } : x));
      });
      return { ...s, ingredients: ings, stockLog: [{ at: new Date().toISOString().slice(0, 16), type: 'entrada', ref: 'Compra ' + date + (sup ? ' · ' + sup : ''), supplier: sup, total, items }, ...(s.stockLog || [])].slice(0, 80) };
    });
    onClose();
  });
  return (
    <div className="fdt-pop" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><div><span style={ad.label}>Estoque</span><h1 style={ad.h1}>Registrar compra</h1></div><button onClick={onClose} aria-label="Fechar" style={{ width: 40, height: 40, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><PuIcon name="x" size={20} /></button></div>
      <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 12, paddingBottom: 10 }}>
          <AdField label="Fornecedor (opcional)"><input style={ad.input} list="pu-sup" value={sup} onChange={(e) => setSup(e.target.value)} placeholder="Atacadão, feira, distribuidora…" /><datalist id="pu-sup">{suppliers.map((x) => <option key={x} value={x} />)}</datalist></AdField>
          <AdField label="Data da compra"><input style={ad.input} value={date} onChange={(e) => setDate(e.target.value.replace(/[^\d/]/g, '').slice(0, 5))} /></AdField>
        </div>
        {lines.map((l, k) => <PurchaseLine key={k} store={store} l={l} set={(p) => setLine(k, p)} remove={() => setLines(lines.filter((_, j) => j !== k))} only={lines.length === 1} />)}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, paddingTop: 10, borderTop: '1px solid var(--border-soft)', flexWrap: 'wrap' }}>
          <PuButton size="sm" variant="ghost" icon="plus" onClick={() => setLines([...lines, puLine()])}>Adicionar item</PuButton>
          <b style={{ fontSize: 17, color: 'var(--text-strong)' }}>Total {window.FDT_brl(total)}</b>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10 }}><PuButton icon="check" disabled={!ok.length} onClick={save}>Registrar {ok.length ? ok.length + ' item(s)' : ''}</PuButton><PuButton variant="ghost" onClick={onClose}>Cancelar</PuButton></div>
    </div>
  );
}

Object.assign(window, { PurchaseForm });
