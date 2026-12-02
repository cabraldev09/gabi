const { Button: PrButton, Icon: PrIcon, Badge: PrBadge, ProductCard: PrCard } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const prBlank = () => ({ id: '', cat: '', name: '', description: '', sizes: [{ label: '', serves: '', price: '' }], flavors: [], natal: false, mais: false, prazo: '', leadDays: 2, image: '', thumb: '', occasions: [], sub: '', images: [], details: '', ingredients: '', allergens: [], pairs: [] });
const prFromProduct = (p) => ({ id: p.id, cat: p.cat, name: p.name, description: p.description || '', sizes: p.sizes.map((s) => ({ label: s.label, serves: s.serves || '', price: String(s.price).replace('.', ',') })), flavors: p.flavors || [], natal: (p.badges || []).some((b) => b.variant === 'natal'), mais: (p.badges || []).some((b) => b.variant === 'mais-pedido'), prazo: ((p.badges || []).find((b) => b.variant === 'prazo') || {}).date || '', leadDays: p.leadDays ?? (window.FDT_LEAD[p.cat] || 2), image: p.image || '', thumb: p.thumb || '', occasions: window.fdtOccasionsOf ? window.fdtOccasionsOf(p) : (p.occasions || []), sub: window.fdtSubOf ? window.fdtSubOf(p) : (p.sub || '') });
const PR_ALLERGENS = ['glúten', 'lactose', 'ovo', 'castanhas', 'amendoim', 'soja'];
const prFromProductRich = (p) => ({ ...prFromProduct(p), images: (p.images || []).filter((x) => x && x.url), details: p.details || '', ingredients: p.ingredients || '', allergens: p.allergens || [], pairs: p.pairs || [] });
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function PrSection({ n, title, hint, children }) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 18, borderBottom: '1px dashed var(--border-soft)' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 13, color: 'var(--text-gold)' }}>{n}</span>
        <b style={{ fontSize: 16, color: 'var(--text-strong)' }}>{title}</b>
        {hint ? <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{hint}</span> : null}
      </div>
      {children}
    </section>
  );
}

const PH_CSS = `
.ph-drop{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:180px;padding:20px;border-radius:18px;border:1.5px dashed var(--border-strong);background:var(--adm-soft);cursor:pointer;text-align:center;transition:border-color .15s,background .15s}
.ph-drop:hover,.ph-drop.is-over{border-color:var(--magenta-500);background:var(--magenta-50)}
.ph-drop:focus-within{outline:3px solid var(--magenta-500);outline-offset:2px}
.ph-ic{width:52px;height:52px;border-radius:16px;background:var(--surface-card);display:grid;place-items:center;color:var(--magenta-500);box-shadow:0 4px 12px rgba(40,28,18,.08)}
.ph-prev{position:relative;border-radius:18px;overflow:hidden;background:var(--creme-200);aspect-ratio:4/3;max-width:420px}
.ph-prev img{width:100%;height:100%;object-fit:cover;display:block}
.ph-acts{position:absolute;left:12px;right:12px;bottom:12px;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
.ph-btn{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:999px;border:0;background:rgba(255,255,255,.95);color:#2B1B12;font:700 13.5px var(--font-sans);cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.18)}
.ph-btn:hover{background:#fff}.ph-btn.is-danger{color:var(--magenta-700)}
.ph-busy{position:absolute;inset:0;display:grid;place-items:center;background:rgba(255,255,255,.7);font-weight:800;color:#2B1B12}
`;
function PhotoDrop({ image, busy, onFile, onRemove }) {
  React.useEffect(() => { if (document.getElementById('ph-css')) return; const el = document.createElement('style'); el.id = 'ph-css'; el.textContent = PH_CSS; document.head.appendChild(el); }, []);
  const [over, setOver] = React.useState(false); const input = React.useRef(null);
  const drop = { onDragOver: (e) => { e.preventDefault(); setOver(true); }, onDragLeave: () => setOver(false), onDrop: (e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files && e.dataTransfer.files[0]; if (f) onFile(f); } };
  const pick = <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) onFile(f); }} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} aria-label="Escolher foto do produto" />;
  if (image) return (
    <div className="ph-prev" {...drop}>
      <img src={image} alt="Foto do produto" />
      {pick}
      <div className="ph-acts">
        <button type="button" className="ph-btn" onClick={() => input.current && input.current.click()}><PrIcon name="package" size={16} />Trocar</button>
        <button type="button" className="ph-btn is-danger" onClick={onRemove}><PrIcon name="trash-2" size={16} />Remover</button>
      </div>
      {busy ? <div className="ph-busy">Enviando…</div> : null}
    </div>
  );
  return (
    <label className={'ph-drop' + (over ? ' is-over' : '')} {...drop}>
      {pick}
      <span className="ph-ic"><PrIcon name="plus" size={24} /></span>
      <b style={{ fontSize: 15, color: 'var(--text-strong)' }}>{busy ? 'Enviando…' : 'Arraste a foto aqui ou toque para escolher'}</b>
      <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>JPG, PNG ou WebP · quadrada ou 4:3, com luz natural · a gente reduz o tamanho</span>
    </label>
  );
}
// apaga do servidor uma foto que ninguém mais usa (o servidor recusa se ainda estiver em um produto salvo)
const dropUpload = (url) => { const m = /^\/media\/([a-f0-9]{24}\.(?:jpg|png|webp))$/.exec(url || ''); if (m && window.FDT_SERVER.server) fetch('/api/admin/uploads/' + m[1], { method: 'DELETE', credentials: 'same-origin', headers: { 'X-FDT': '1' } }).catch(() => {}); };

// fotos: reduz no navegador (WebP) e envia; o servidor guarda e devolve o endereço /media/...
const prLoadImage = (src) => new Promise((ok, fail) => { const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => ok(img); img.onerror = () => fail(new Error('Não consegui ler essa imagem.')); img.src = src; });
const prResize = (img, max, q) => { const k = Math.min(1, max / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height)); const c = document.createElement('canvas'); c.width = Math.round((img.naturalWidth || img.width) * k); c.height = Math.round((img.naturalHeight || img.height) * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/webp', q); };
async function prUpload(dataUrl) { const r = await fetch('/api/admin/uploads', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FDT': '1' }, body: JSON.stringify({ dataUrl }) }); const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Falha ao enviar a foto.'); return j.url; }
// fotos já enviadas sem a versão pequena: gera e salva de uma vez
async function optimizeAllPhotos(store) {
  const todo = store.products.filter((p) => p.image && !p.thumb && /^\/media\//.test(p.image));
  if (!todo.length) { window.FDT_SERVER.toast('Todas as fotos já estão otimizadas para celular.'); return; }
  const done = {};
  for (const p of todo) { try { const img = await prLoadImage(p.image); done[p.id] = await prUpload(prResize(img, 480, 0.8)); } catch (e) { /* pula a que falhar */ } }
  const n = Object.keys(done).length;
  if (n) window.FDT_STORE.save((s) => ({ ...s, products: s.products.map((p) => (done[p.id] ? { ...p, thumb: done[p.id] } : p)) }));
  window.FDT_SERVER.toast(n ? n + ' foto(s) otimizada(s): os cards ficam mais leves no celular.' : 'Não consegui otimizar as fotos agora.', !n);
}

function ProductEditor({ store, initial, onClose: close }) {
  const fresh = React.useRef([]);   // fotos enviadas nesta edição
  const [photoBusy, setPhotoBusy] = React.useState(false);
  const S = window.FDT_STORE;
  const [f, setF] = React.useState(initial);
  const [newCat, setNewCat] = React.useState(null);
  const [flavor, setFlavor] = React.useState('');
  const [recipeRows, setRecipeRows] = React.useState(() => (initial.id ? window.recipeToRows(store, initial.id) : []));
  const cats = store.categories;
  const set = (patch) => setF((x) => ({ ...x, ...patch }));
  const setSize = (i, patch) => set({ sizes: f.sizes.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  const addCat = () => { const c = (newCat || '').trim(); if (!c) return; if (cats.includes(c)) { set({ cat: c }); setNewCat(null); return; } window.confirmSave({ title: 'Criar categoria "' + c + '"?', text: 'Ela aparece no menu do site assim que tiver um produto visível.', confirm: 'Criar', saved: 'Categoria criada' }, () => { S.save((s) => ({ ...s, categories: [...s.categories, c] })); set({ cat: c }); setNewCat(null); }); };
  const addFlavor = () => { const v = flavor.trim(); if (v && !f.flavors.includes(v)) set({ flavors: [...f.flavors, v] }); setFlavor(''); };
  const sizes = f.sizes.filter((s) => s.label.trim() || s.price).map((s) => ({ label: s.label.trim() || 'Único', serves: s.serves.trim() || undefined, price: Number(String(s.price).replace(/\./g, '').replace(',', '.')) || 0 }));
  const badges = [f.natal && { variant: 'natal' }, f.mais && { variant: 'mais-pedido' }, f.prazo && { variant: 'prazo', date: f.prazo }].filter(Boolean);
  const product = { id: f.id || slug(f.name) + '-' + Date.now().toString(36).slice(-3), cat: f.cat || cats[0], name: f.name.trim(), description: f.description.trim(), badges, sizes: sizes.length ? sizes : [{ label: 'Único', price: 0 }], flavors: f.flavors, leadDays: Number(f.leadDays) || 1, image: f.image || undefined, thumb: (f.image && f.thumb) || undefined, occasions: f.occasions || [], sub: f.sub || undefined, images: (f.images || []).slice(0, 5), details: f.details.trim() || undefined, ingredients: f.ingredients.trim() || undefined, allergens: f.allergens || [], pairs: (f.pairs || []).slice(0, 4), active: true };
  const valid = product.name && sizes.length && sizes.every((s) => s.price > 0);
  const save = () => window.confirmSave({ title: f.id ? 'Salvar alterações em "' + product.name + '"?' : 'Publicar "' + product.name + '" no site?', changes: [product.cat, product.sizes.map((s) => s.label + ' ' + window.FDT_brl(s.price)).join(' · '), product.flavors.length ? product.flavors.length + ' sabor(es)' : 'Sem sabores', badges.length ? badges.length + ' selo(s)' : 'Sem selos'], confirm: f.id ? 'Salvar' : 'Publicar', saved: f.id ? 'Produto atualizado' : 'Produto publicado' }, () => {
    S.save((s) => {
      const exists = s.products.some((p) => p.id === f.id);
      return { ...s, products: exists ? s.products.map((p) => (p.id === f.id ? { ...p, ...product } : p)) : [product, ...s.products], recipes: { ...(s.recipes || {}), [product.id]: window.rowsToRecipe(recipeRows) } };
    });
    // depois de salvar, as fotos que ficaram para trás (a antiga e as testadas) saem do servidor
    setTimeout(() => { const keep = new Set([product.image, product.thumb, ...(product.images || []).flatMap((x) => [x.url, x.thumb])]); [initial.image, initial.thumb, ...(initial.images || []).flatMap((x) => [x.url, x.thumb]), ...fresh.current].filter((u) => u && !keep.has(u)).forEach(dropUpload); }, 1500);
    close();
  });
  // foto: reduz no navegador (máx. 1200 px, WebP) e, com servidor, envia e guarda só o endereço (/media/...)
  const onClose = () => { const had = new Set([initial.image, initial.thumb, ...(initial.images || []).flatMap((x) => [x.url, x.thumb])]); fresh.current.filter((u) => !had.has(u)).forEach(dropUpload); close(); };   // cancelou: o que foi enviado agora não fica guardado
  const removePhoto = () => { [f.image, f.thumb].forEach((u) => { if (u && fresh.current.includes(u)) { dropUpload(u); fresh.current = fresh.current.filter((x) => x !== u); } }); set({ image: '', thumb: '' }); };
  const onPhoto = async (file) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { window.FDT_SERVER.toast('Use uma foto JPG, PNG ou WebP.', true); return; }
    if (file.size > 20e6) { window.FDT_SERVER.toast('Foto grande demais (máx. 20 MB).', true); return; }
    try {
      setPhotoBusy(true);
      const img = await prLoadImage(URL.createObjectURL(file));
      const big = prResize(img, 1200, 0.82), small = prResize(img, 480, 0.8);   // grande para a página do produto; pequena para cards e sacola
      if (window.FDT_SERVER.server) {
        const [image, thumb] = [await prUpload(big), await prUpload(small)];
        [f.image, f.thumb].forEach((u) => { if (u && fresh.current.includes(u)) dropUpload(u); });
        fresh.current = [...fresh.current.filter((u) => u !== f.image && u !== f.thumb), image, thumb];
        set({ image, thumb });
      } else set({ image: big, thumb: small });
    } catch (x) { window.FDT_SERVER.toast(x.message, true); } finally { setPhotoBusy(false); }
  };
  // galeria: mais fotos (até 5 além da capa); a capa continua em image/thumb
  const onExtra = async (file) => {
    if (!file) return;
    if ((f.images || []).length >= 5) { window.FDT_SERVER.toast('Até 5 fotos extras por produto.', true); return; }
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { window.FDT_SERVER.toast('Use uma foto JPG, PNG ou WebP.', true); return; }
    try {
      setPhotoBusy(true);
      const img = await prLoadImage(URL.createObjectURL(file));
      const big = prResize(img, 1200, 0.82), small = prResize(img, 480, 0.8);
      if (window.FDT_SERVER.server) { const url = await prUpload(big), thumb = await prUpload(small); fresh.current = [...fresh.current, url, thumb]; setF((x) => ({ ...x, images: [...(x.images || []), { url, thumb }] })); }
      else setF((x) => ({ ...x, images: [...(x.images || []), { url: big, thumb: small }] }));
    } catch (x) { window.FDT_SERVER.toast(x.message, true); } finally { setPhotoBusy(false); }
  };
  const dropExtra = (i) => { const it = f.images[i]; [it.url, it.thumb].forEach((u) => { if (u && fresh.current.includes(u)) { dropUpload(u); fresh.current = fresh.current.filter((x) => x !== u); } }); set({ images: f.images.filter((_, j) => j !== i) }); };
  const makeCover = (i) => { const it = f.images[i]; const rest = f.images.filter((_, j) => j !== i); set({ image: it.url, thumb: it.thumb, images: f.image ? [{ url: f.image, thumb: f.thumb || f.image }, ...rest] : rest }); };
  const descLen = f.description.length;
  const tips = ['Ingrediente principal', 'Recheio e cobertura', 'Para quantas pessoas', 'Ocasião (aniversário, café, presente)'];
  return (
    <div className="fdt-pop" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 20, alignItems: 'start' }}>
      <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><b style={{ fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 600, color: 'var(--text-strong)' }}>{f.id ? 'Editar produto' : 'Novo produto'}</b><button onClick={onClose} aria-label="Fechar" style={{ width: 40, height: 40, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><PrIcon name="x" size={20} /></button></div>
        <PrSection n="1" title="Básico">
          <AdField label="Nome do produto"><input style={ad.input} value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="Bolo de Laranja com Calda" maxLength={60} /></AdField>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={ad.label}>Categoria</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {cats.map((c) => { const on = (f.cat || cats[0]) === c; return <button key={c} type="button" onClick={() => set({ cat: c, sub: '' })} style={{ minHeight: 36, padding: '0 14px', borderRadius: 999, cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 13.5, fontWeight: on ? 800 : 600, background: on ? 'var(--magenta-50)' : 'var(--surface-page)', color: on ? 'var(--magenta-800)' : 'var(--text-body)', border: on ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-soft)' }}>{c}</button>; })}
              {newCat === null
                ? <button type="button" onClick={() => setNewCat('')} style={{ minHeight: 36, padding: '0 14px', borderRadius: 999, cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 13.5, fontWeight: 700, background: 'transparent', color: 'var(--magenta-500)', border: '1.5px dashed var(--magenta-200)', display: 'flex', alignItems: 'center', gap: 6 }}><PrIcon name="plus" size={14} strokeWidth={2.4} />Nova categoria</button>
                : <span style={{ display: 'flex', gap: 6 }}><input autoFocus style={{ ...ad.input, height: 36, width: 170 }} value={newCat} onChange={(e) => setNewCat(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addCat(); if (e.key === 'Escape') setNewCat(null); }} placeholder="Ex.: Bolos de pote" /><PrButton size="sm" onClick={addCat}>Criar</PrButton></span>}
            </div>
          </div>
          {((window.fdtSubcats()[f.cat || cats[0]]) || []).length ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={ad.label}>Subcategoria <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>(aparece no menu do site)</span></span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {['', ...window.fdtSubcats()[f.cat || cats[0]]].map((x) => { const on = (f.sub || '') === x; return <button key={x || '-'} type="button" aria-pressed={on} onClick={() => set({ sub: x })} style={{ minHeight: 38, padding: '0 14px', borderRadius: 999, cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 13.5, fontWeight: on ? 800 : 600, background: on ? 'var(--magenta-50)' : 'var(--surface-page)', color: on ? 'var(--magenta-800)' : 'var(--text-body)', border: on ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-soft)' }}>{x || 'Nenhuma'}</button>; })}
              </div>
            </div>
          ) : null}
        </PrSection>
        <PrSection n="2" title="Foto" hint="é o que mais vende">
          <PhotoDrop image={f.image} busy={photoBusy} onFile={onPhoto} onRemove={removePhoto} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={ad.label}>Mais fotos <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>(até 5: corte, recheio, embalagem…)</span></span>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {(f.images || []).map((it, i) => (
                <div key={it.url} style={{ position: 'relative', width: 96, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <img src={it.thumb || it.url} alt={'Foto extra ' + (i + 1)} style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--border-soft)' }} />
                  <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <button type="button" onClick={() => makeCover(i)} style={{ border: 0, background: 'none', padding: 0, minHeight: 32, font: '700 12px var(--font-sans)', color: 'var(--magenta-700)', cursor: 'pointer' }}>Usar como capa</button>
                    <button type="button" onClick={() => dropExtra(i)} aria-label={'Remover foto extra ' + (i + 1)} style={{ border: 0, background: 'none', padding: 0, minHeight: 32, minWidth: 28, color: 'var(--text-muted)', cursor: 'pointer' }}><AdIco name="plus" size={16} style={{ transform: 'rotate(45deg)' }} /></button>
                  </span>
                </div>
              ))}
              {(f.images || []).length < 5 ? <label style={{ width: 96, height: 96, borderRadius: 12, border: '1.5px dashed var(--border-strong)', display: 'grid', placeItems: 'center', cursor: photoBusy ? 'wait' : 'pointer', color: 'var(--text-muted)', textAlign: 'center', font: '700 12px var(--font-sans)' }}><input type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} disabled={photoBusy} onChange={(e) => { onExtra(e.target.files[0]); e.target.value = ''; }} /><span><AdIco name="plus" size={20} style={{ margin: '0 auto 4px' }} />Adicionar</span></label> : null}
            </div>
          </div>
        </PrSection>
        <PrSection n="3" title="Descrição" hint="o que aparece no card do site">
          <textarea value={f.description} onChange={(e) => set({ description: e.target.value.slice(0, 160) })} rows={3} placeholder="Massa fofinha de laranja, recheio de brigadeiro branco e calda cítrica. Serve bem 20 pessoas." style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical', fontSize: 15 }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{tips.map((t) => <span key={t} style={{ fontSize: 12, padding: '4px 10px', borderRadius: 999, background: 'var(--creme-200)', color: 'var(--text-muted)', fontWeight: 700 }}>{t}</span>)}</div>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: descLen > 140 ? 'var(--magenta-700)' : 'var(--text-muted)' }}>{descLen}/160</span>
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Dica: uma ou duas frases curtas. Comece pelo sabor, depois o recheio, por último para quantas pessoas.</span>
        </PrSection>
        <PrSection n="4" title="Tamanhos e preços">
          {f.sizes.map((s, i) => (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr) minmax(0,.9fr) 40px', gap: 8, alignItems: 'end' }}>
              <AdField label={i ? '' : 'Tamanho'}><input style={ad.input} value={s.label} onChange={(e) => setSize(i, { label: e.target.value })} placeholder="M" /></AdField>
              <AdField label={i ? '' : 'Rende'}><input style={ad.input} value={s.serves} onChange={(e) => setSize(i, { serves: e.target.value })} placeholder="serve 20" /></AdField>
              <AdField label={i ? '' : 'Preço (R$)'}><input style={ad.input} value={s.price} onChange={(e) => setSize(i, { price: e.target.value.replace(/[^\d,]/g, '') })} placeholder="129,00" inputMode="decimal" /></AdField>
              <button type="button" aria-label="Remover tamanho" disabled={f.sizes.length === 1} onClick={() => set({ sizes: f.sizes.filter((_, j) => j !== i) })} style={{ height: 42, border: 'none', background: 'none', cursor: f.sizes.length === 1 ? 'default' : 'pointer', color: 'var(--text-muted)', opacity: f.sizes.length === 1 ? .3 : 1 }}><PrIcon name="trash-2" size={17} /></button>
            </div>
          ))}
          <div><PrButton size="sm" variant="ghost" icon="plus" onClick={() => set({ sizes: [...f.sizes, { label: '', serves: '', price: '' }] })}>Adicionar tamanho</PrButton></div>
        </PrSection>
        <PrSection n="5" title="Sabores" hint="opcional">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', padding: 6, minHeight: 44, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-strong)', background: 'var(--surface-page)' }}>
            {f.flavors.map((v) => <span key={v} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, height: 36, padding: '0 4px 0 12px', borderRadius: 999, background: 'var(--magenta-50)', color: 'var(--magenta-800)', fontWeight: 700, fontSize: 13 }}>{v}<button type="button" aria-label={'Remover ' + v} onClick={() => set({ flavors: f.flavors.filter((x) => x !== v) })} style={{ width: 32, height: 32, margin: '-2px -4px -2px 0', border: 'none', background: 'none', cursor: 'pointer', color: 'inherit', display: 'grid', placeItems: 'center' }}><PrIcon name="x" size={14} /></button></span>)}
            <input value={flavor} onChange={(e) => setFlavor(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addFlavor(); } }} onBlur={addFlavor} placeholder={f.flavors.length ? 'Outro sabor' : 'Digite e aperte Enter'} aria-label="Adicionar sabor" style={{ flex: 1, minWidth: 140, border: 'none', outline: 'none', background: 'transparent', fontFamily: 'var(--font-sans)', fontSize: 15, height: 40, color: 'var(--text-strong)' }} />
          </div>
        </PrSection>
        <PrSection n="6" title="Selos e prazo">
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 700 }}><Toggle label="Edição de Natal" on={f.natal} onChange={(v) => set({ natal: v })} />Edição de Natal</label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, fontWeight: 700 }}><Toggle label="Mais pedido" on={f.mais} onChange={(v) => set({ mais: v })} />Mais pedido</label>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: 12 }}>
            <AdField label="Encomenda até (opcional)"><input style={ad.input} value={f.prazo} onChange={(e) => set({ prazo: e.target.value.replace(/[^\d/]/g, '').slice(0, 5) })} placeholder="20/12" /></AdField>
            <AdField label="Antecedência mínima"><select style={ad.input} value={f.leadDays} onChange={(e) => set({ leadDays: Number(e.target.value) })}>{[1, 2, 3, 4, 5, 7].map((d) => <option key={d} value={d}>{d === 1 ? '24 horas' : d + ' dias'}</option>)}</select></AdField>
          </div>
        </PrSection>
        <PrSection n="7" title="Ocasiões" hint="onde aparece no filtro do site">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {(window.FDT_OCCASIONS || []).map((o) => { const on = (f.occasions || []).includes(o.id); return <button key={o.id} type="button" aria-pressed={on} onClick={() => set({ occasions: on ? f.occasions.filter((x) => x !== o.id) : [...(f.occasions || []), o.id] })} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 38, padding: '0 14px', borderRadius: 999, cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 13.5, fontWeight: on ? 800 : 600, background: on ? 'var(--magenta-50)' : 'var(--surface-page)', color: on ? 'var(--magenta-800)' : 'var(--text-body)', border: on ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-soft)' }}>{on ? <PrIcon name="check" size={14} /> : null}{o.id}</button>; })}
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Já vem marcado com uma sugestão pela categoria. Ajuste e salve.</span>
        </PrSection>
        <PrSection n="8" title="Ingredientes" hint={'para 1 ' + ((f.sizes[0] && f.sizes[0].label) || 'unidade') + ' · liga ao estoque'}>
          <RecipeRows store={store} rows={recipeRows} setRows={setRecipeRows} />
        </PrSection>
        <PrSection n="9" title="Sobre este doce" hint="texto da página do produto (opcional)">
          <textarea value={f.details} onChange={(e) => set({ details: e.target.value.slice(0, 800) })} rows={4} placeholder="Conte a história, a textura, como servir e conservar. Ex.: Feito com tangerinas da estação... Conserve na geladeira por até 3 dias." style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical' }} />
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)', textAlign: 'right' }}>{(f.details || '').length}/800</span>
        </PrSection>
        <PrSection n="10" title="Ingredientes e alérgenos" hint="aparece para a cliente">
          <textarea value={f.ingredients} onChange={(e) => set({ ingredients: e.target.value.slice(0, 600) })} rows={3} placeholder="Farinha de trigo, ovos, manteiga, açúcar, tangerina, chocolate 50%..." style={{ ...ad.input, height: 'auto', padding: 12, lineHeight: 1.5, resize: 'vertical' }} />
          <span style={ad.label}>Contém</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PR_ALLERGENS.map((a) => { const on = (f.allergens || []).includes(a); return <button key={a} type="button" aria-pressed={on} onClick={() => set({ allergens: on ? f.allergens.filter((x) => x !== a) : [...(f.allergens || []), a] })} style={{ minHeight: 38, padding: '0 14px', borderRadius: 999, cursor: 'pointer', font: '700 13.5px var(--font-sans)', border: '1px solid ' + (on ? 'var(--area-sales-ac)' : 'var(--border-soft)'), background: on ? 'var(--area-sales-bg)' : 'var(--surface-card)', color: on ? 'var(--area-sales-fg)' : 'var(--text-body)' }}>{a}</button>; })}
          </div>
        </PrSection>
        <PrSection n="11" title="Combina com" hint="até 4 sugestões na página do produto">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {store.products.filter((x) => x.id !== f.id && x.active !== false).map((x) => { const on = (f.pairs || []).includes(x.id); const full = !on && (f.pairs || []).length >= 4; return <button key={x.id} type="button" aria-pressed={on} disabled={full} onClick={() => set({ pairs: on ? f.pairs.filter((y) => y !== x.id) : [...(f.pairs || []), x.id] })} style={{ minHeight: 38, padding: '0 14px', borderRadius: 999, cursor: full ? 'not-allowed' : 'pointer', opacity: full ? .5 : 1, font: '700 13.5px var(--font-sans)', border: '1px solid ' + (on ? 'var(--magenta-500)' : 'var(--border-soft)'), background: on ? 'var(--magenta-50)' : 'var(--surface-card)', color: on ? 'var(--magenta-800)' : 'var(--text-body)' }}>{x.name}</button>; })}
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Sem escolha, o site sugere produtos da mesma ocasião ou categoria.</span>
        </PrSection>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <PrButton icon="check" disabled={!valid} onClick={save}>{f.id ? 'Salvar alterações' : 'Publicar no site'}</PrButton>
          <PrButton variant="ghost" onClick={onClose}>Cancelar</PrButton>
          {!valid ? <span style={{ fontSize: 13, color: 'var(--text-muted)', alignSelf: 'center' }}>Preencha o nome e ao menos um preço.</span> : null}
        </div>
      </div>
      <div style={{ position: 'sticky', top: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span style={ad.label}>Prévia no site</span>
        <div style={{ maxWidth: 320 }}><PrCard key={JSON.stringify(product.sizes) + product.flavors.join()} {...product} name={product.name || 'Nome do produto'} description={product.description || 'A descrição aparece aqui.'} /></div>
      </div>
    </div>
  );
}

// categorias e subcategorias do cardápio (o que aparece no menu do site)
function CategoryManager({ store, onClose }) {
  const S = window.FDT_STORE;
  const subs = window.fdtSubcats();
  const [adding, setAdding] = React.useState({}); const [newCat, setNewCat] = React.useState('');
  const used = (c, x) => store.products.filter((p) => p.cat === c && window.fdtSubOf(p, subs) === x).length;
  const saveSubs = (next, msg) => S.save((s) => ({ ...s, subcats: next }));
  const addSub = (c) => { const v = (adding[c] || '').trim().slice(0, 40); if (!v) return; const list = subs[c] || []; if (list.some((x) => x.toLowerCase() === v.toLowerCase())) { window.FDT_SERVER.toast('Já existe "' + v + '" em ' + c + '.', true); return; } window.confirmSave({ title: 'Criar "' + v + '" em ' + c + '?', text: 'Aparece no menu do site, dentro de ' + c + '.', confirm: 'Criar', saved: 'Subcategoria criada' }, () => { saveSubs({ ...subs, [c]: [...list, v] }); setAdding({ ...adding, [c]: '' }); }); };
  const delSub = (c, x) => window.confirmSave({ title: 'Tirar "' + x + '" do menu?', text: used(c, x) ? 'Os ' + used(c, x) + ' produto(s) dela continuam em ' + c + ', só sem subcategoria.' : 'Nenhum produto usa esta subcategoria.', confirm: 'Tirar', tone: 'danger', saved: 'Subcategoria removida' }, () => S.save((s) => ({ ...s, subcats: { ...subs, [c]: (subs[c] || []).filter((y) => y !== x) }, products: s.products.map((p) => (p.cat === c && p.sub === x ? { ...p, sub: undefined } : p)) })));
  const move = (c, i, d) => { const l = [...(subs[c] || [])]; const j = i + d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; saveSubs({ ...subs, [c]: l }); };
  const addCat = () => { const v = newCat.trim().slice(0, 30); if (!v || store.categories.includes(v)) return; window.confirmSave({ title: 'Criar a categoria "' + v + '"?', text: 'Ela aparece no menu do site assim que tiver um produto.', confirm: 'Criar', saved: 'Categoria criada' }, () => { S.save((s) => ({ ...s, categories: [...s.categories, v] })); setNewCat(''); }); };
  const chip = { display: 'inline-flex', alignItems: 'center', gap: 2, minHeight: 36, padding: '0 4px 0 12px', borderRadius: 999, background: 'var(--surface-page)', border: '1px solid var(--border-soft)', fontSize: 13.5, fontWeight: 700, color: 'var(--text-strong)' };
  const mini = { width: 30, height: 30, border: 0, background: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'grid', placeItems: 'center', borderRadius: 999 };
  return (
    <AdCard title="Categorias do cardápio" action={<PrButton size="sm" variant="ghost" onClick={onClose}>Fechar</PrButton>}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 13.5, color: 'var(--text-muted)', marginBottom: 8 }}>O que você monta aqui vira o menu do site: a categoria no topo e, ao passar o mouse ou tocar, as subcategorias.</span>
        {store.categories.map((c) => (
          <div key={c} style={{ display: 'grid', gridTemplateColumns: 'minmax(120px, 180px) minmax(0, 1fr)', gap: '8px 16px', padding: '14px 0', borderTop: '1px solid var(--border-soft)', alignItems: 'start' }} className="cm-row">
            <b style={{ fontSize: 15, color: 'var(--text-strong)', paddingTop: 8 }}>{c} <span style={{ fontWeight: 600, fontSize: 12.5, color: 'var(--text-muted)' }}>· {store.products.filter((p) => p.cat === c).length} produto(s)</span></b>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              {(subs[c] || []).map((x, i) => (
                <span key={x} style={chip}>{x}<span style={{ fontSize: 11.5, color: 'var(--text-muted)', marginLeft: 6 }}>{used(c, x)}</span>
                  <button type="button" style={mini} aria-label={'Mover ' + x + ' para a esquerda'} title="Mover" disabled={!i} onClick={() => move(c, i, -1)}><PrIcon name="chevron-left" size={14} /></button>
                  <button type="button" style={mini} aria-label={'Tirar ' + x} title="Tirar do menu" onClick={() => delSub(c, x)}><PrIcon name="x" size={14} /></button>
                </span>
              ))}
              <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
                <input value={adding[c] || ''} onChange={(e) => setAdding({ ...adding, [c]: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') addSub(c); }} placeholder="Nova subcategoria" aria-label={'Nova subcategoria em ' + c} style={{ ...ad.input, height: 38, width: 190 }} />
                <PrButton size="sm" variant="secondary" icon="plus" disabled={!(adding[c] || '').trim()} onClick={() => addSub(c)}>Adicionar</PrButton>
              </span>
            </div>
          </div>
        ))}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', paddingTop: 14, borderTop: '1px solid var(--border-soft)' }}>
          <input value={newCat} onChange={(e) => setNewCat(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addCat(); }} placeholder="Ex.: Bolos de pote" aria-label="Nova categoria" style={{ ...ad.input, height: 40, width: 220 }} />
          <PrButton size="sm" icon="plus" disabled={!newCat.trim()} onClick={addCat}>Nova categoria</PrButton>
        </div>
      </div>
      <style>{'@media (max-width:640px){.cm-row{grid-template-columns:minmax(0,1fr)!important}.cm-row b{padding-top:0!important}}'}</style>
    </AdCard>
  );
}

function AdminProducts({ store }) {
  const [managing, setManaging] = React.useState(false);
  const S = window.FDT_STORE;
  const [editing, setEditing] = React.useState(null);
  const [cat, setCat] = React.useState('Todas');
  const [q, setQ] = React.useState('');
  const upd = (id, patch) => { const p = store.products.find((x) => x.id === id); const k = Object.keys(patch)[0], v = patch[k]; const t = k === 'active' ? (v ? 'Mostrar "' + p.name + '" no site?' : 'Esconder "' + p.name + '" do site?') : (v ? 'Marcar "' + p.name + '" como esgotado?' : 'Voltar a vender "' + p.name + '"?'); window.confirmSave({ title: t, confirm: 'Confirmar', saved: 'Produto atualizado' }, () => S.save((s) => ({ ...s, products: s.products.map((x) => (x.id === id ? { ...x, ...patch } : x)) }))); };
  const counts = store.categories.reduce((m, c) => ({ ...m, [c]: store.products.filter((p) => p.cat === c).length }), {});
  const removeCat = (c) => { if (counts[c]) return; window.confirmSave({ title: 'Excluir categoria "' + c + '"?', text: 'Ela sai do menu do site.', confirm: 'Excluir', tone: 'danger', saved: 'Categoria excluída' }, () => { S.save((s) => ({ ...s, categories: s.categories.filter((x) => x !== c) })); if (cat === c) setCat('Todas'); }); };
  const list = store.products.filter((p) => (cat === 'Todas' || p.cat === cat) && p.name.toLowerCase().includes(q.toLowerCase()));
  if (editing) return <ProductEditor store={store} initial={editing} onClose={() => setEditing(null)} />;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}><h1 style={ad.h1}>Produtos</h1><span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{store.products.some((p) => p.image && !p.thumb && /^\/media\//.test(p.image)) ? <PrButton variant="ghost" onClick={() => optimizeAllPhotos(store)}>Otimizar fotos para celular</PrButton> : null}<PrButton variant="secondary" onClick={() => setManaging(!managing)}>Categorias e subcategorias</PrButton><PrButton icon="plus" onClick={() => setEditing({ ...prBlank(), cat: cat === 'Todas' ? store.categories[0] : cat })}>Novo produto</PrButton></span></div>
      {managing ? <CategoryManager store={store} onClose={() => setManaging(false)} /> : null}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        {['Todas', ...store.categories].map((c) => { const on = cat === c; return (
          <span key={c} style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 999, border: on ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-soft)', background: on ? 'var(--magenta-50)' : 'var(--surface-card)' }}>
            <button onClick={() => setCat(c)} style={{ minHeight: 36, padding: '0 12px', border: 'none', background: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: 13.5, fontWeight: on ? 800 : 600, color: on ? 'var(--magenta-800)' : 'var(--text-body)' }}>{c} <span style={{ opacity: .6 }}>{c === 'Todas' ? store.products.length : counts[c]}</span></button>
            {c !== 'Todas' && !counts[c] ? <button aria-label={'Excluir categoria ' + c} title="Excluir categoria vazia" onClick={() => removeCat(c)} style={{ width: 28, height: 28, marginRight: 4, border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><PrIcon name="x" size={13} /></button> : null}
          </span>
        ); })}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar produto" style={{ ...ad.input, width: 200, height: 36, marginLeft: 'auto' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: 12 }}>
        {list.map((p) => (
          <div key={p.id} style={{ ...ad.card, padding: 14, display: 'flex', flexDirection: 'column', gap: 10, opacity: p.active === false ? .6 : 1 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '72px minmax(0,1fr) auto', gap: 12, alignItems: 'center' }}>
              <button type="button" onClick={() => setEditing(prFromProductRich(p))} aria-label={'Editar foto de ' + p.name} style={{ width: 72, height: 72, borderRadius: 16, overflow: 'hidden', border: p.image ? 0 : '1.5px dashed var(--border-strong)', background: p.image ? 'var(--creme-200)' : 'var(--adm-soft)', padding: 0, cursor: 'pointer', display: 'grid', placeItems: 'center', color: 'var(--text-muted)' }}>
                {p.image ? <img src={p.thumb || p.image} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontSize: 11, fontWeight: 800 }}><PrIcon name="plus" size={16} />Sem foto</span>}
              </button>
              <div style={{ minWidth: 0 }}><b style={{ display: 'block', color: 'var(--text-strong)', fontSize: 15.5, lineHeight: 1.25 }}>{p.name}</b><span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{p.cat} · a partir de {window.FDT_brl(Math.min(...p.sizes.map((s) => s.price)))}</span></div>
              <PrButton size="sm" variant="secondary" onClick={() => setEditing(prFromProductRich(p))}>Editar</PrButton>
            </div>
            {p.description ? <span style={{ fontSize: 13.5, lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.description}</span> : <span style={{ fontSize: 13, color: 'var(--magenta-700)', fontWeight: 700 }}>Sem descrição</span>}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{(p.badges || []).map((b, i) => <PrBadge key={i} size="sm" variant={b.variant} date={b.date} />)}</div>
            <div style={{ display: 'flex', gap: 16, paddingTop: 8, borderTop: '1px solid var(--border-soft)', fontSize: 13, fontWeight: 700 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Toggle label="Visível no site" on={p.active !== false} onChange={(v) => upd(p.id, { active: v })} />No site</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Toggle label="Esgotado" on={!!p.soldOut} onChange={(v) => upd(p.id, { soldOut: v })} />Esgotado</label>
            </div>
          </div>
        ))}
        {!list.length ? <div style={{ ...ad.card, fontSize: 14 }}>Nenhum produto {cat !== 'Todas' ? 'em ' + cat : ''}. <a href="#" onClick={(e) => { e.preventDefault(); setEditing({ ...prBlank(), cat: cat === 'Todas' ? store.categories[0] : cat }); }}>Criar o primeiro</a></div> : null}
      </div>
    </div>
  );
}

window.AdminProducts = AdminProducts;
