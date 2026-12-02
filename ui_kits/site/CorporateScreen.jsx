// Kits para empresas: tabela por faixa de quantidade, calculadora do estimado e pedido de orçamento.
// O preço final é confirmado pela confeitaria; o estimado mostrado aqui é recalculado no servidor.
const { Button: CoButton, Icon: CoIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const CO_CSS = `
.co-kits{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px}
.co-kit{display:flex;flex-direction:column;gap:14px;padding:20px;border-radius:22px;background:var(--surface-card);border:1px solid var(--border-soft);box-shadow:var(--shadow-sm);cursor:pointer;text-align:left;font-family:var(--font-sans);color:var(--text-body);transition:border-color .2s,box-shadow .2s}
.co-kit[aria-pressed=true]{border-color:var(--magenta-500);box-shadow:0 0 0 3px rgba(194,24,91,.14)}
.co-tiers{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:8px}
.co-tier{padding:10px;border-radius:14px;background:var(--creme-100,#FBF1E2);display:flex;flex-direction:column;gap:2px}
.co-tier.is-on{background:var(--magenta-50);outline:2px solid var(--magenta-200)}
.co-benefits{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:12px}
`;
function useCoCss() { React.useEffect(() => { if (document.getElementById('co-css')) return; const s = document.createElement('style'); s.id = 'co-css'; s.textContent = CO_CSS; document.head.appendChild(s); }, []); }
const coBRL = (n) => 'R$ ' + Number(n).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const coIso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const coLabel = { fontSize: 14, fontWeight: 700, color: 'var(--text-strong)' };
const coInput = { height: 48, padding: '0 14px', borderRadius: 12, border: '1px solid var(--border-strong)', background: 'var(--surface-card)', fontFamily: 'var(--font-sans)', fontSize: 16, color: 'var(--text-strong)', width: '100%', boxSizing: 'border-box' };
// mesma regra do servidor: a maior faixa cujo mínimo cabe na quantidade
const coPrice = (kit, qty) => { const q = Math.round(Number(qty)); if (!kit || !(q >= kit.minQty)) return null; const t = kit.tiers.filter((x) => q >= x.min).pop() || kit.tiers[0]; return { unit: t.price, min: t.min, total: t.price * q }; };

function CorporateScreen({ go }) {
  useCoCss();
  const cfg = window.FDT_CORPORATE;
  const kits = (cfg && cfg.kits) || [];
  const [kitId, setKitId] = React.useState(kits[0] ? kits[0].id : '');
  const kit = kits.find((k) => k.id === kitId);
  const today = window.FDT_TODAY || new Date();
  const minDate = kit ? coIso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + kit.leadDays)) : '';
  const [f, setF] = React.useState({ qty: kits[0] ? String(Math.max(kits[0].minQty, 20)) : '', company: '', cnpj: '', name: '', phone: '', email: '', date: '', address: '', custom: [], details: '', consent: false });
  const [busy, setBusy] = React.useState(false); const [err, setErr] = React.useState(''); const [done, setDone] = React.useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const est = coPrice(kit, f.qty);
  const ok = !!est && f.company.trim().length >= 2 && f.name.trim().length >= 2 && f.phone.replace(/\D/g, '').length >= 10 && f.date >= minDate && f.consent && (!f.cnpj || f.cnpj.replace(/\D/g, '').length === 14);
  const submit = async (e) => {
    e.preventDefault(); if (!ok || busy) return; setBusy(true); setErr('');
    try { await window.FDT_SERVER.site.lead({ kind: 'empresa', kitId, qty: Number(f.qty), company: f.company, cnpj: f.cnpj, name: f.name, phone: f.phone, email: f.email, date: f.date, address: f.address, custom: f.custom, details: f.details, consent: f.consent }); setDone({ kit: kit.name, qty: Number(f.qty), est }); window.scrollTo(0, 0); }
    catch (x) { setErr((x && x.message) || 'Não deu para enviar agora. Tente de novo ou chame no WhatsApp.'); }
    finally { setBusy(false); }
  };
  if (!cfg || !cfg.enabled || !kits.length) return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <BackBar go={go} to="home" />
      <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(32px, 4.6vw, 48px)', color: 'var(--text-strong)' }}>Para empresas</h1>
      <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6 }}>Os kits corporativos estão em preparação. Para um orçamento, use a encomenda especial.</p>
      <div><CoButton onClick={() => go('custom')}>Pedir orçamento</CoButton></div>
    </main>
  );
  if (done) return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
      <BackBar go={go} to="home" />
      <span style={{ width: 56, height: 56, borderRadius: 999, background: 'var(--oliva-100)', color: 'var(--oliva-700)', display: 'grid', placeItems: 'center' }}><CoIcon name="check" size={28} /></span>
      <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(30px, 4.4vw, 42px)', lineHeight: 1.1, color: 'var(--text-strong)' }}>Pedido de orçamento enviado</h1>
      <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6 }}>{done.qty} × {done.kit}, estimado em <b>{coBRL(done.est.total)}</b> ({coBRL(done.est.unit)} por kit). A gente confirma o valor, a personalização e a data pelo WhatsApp {f.phone}, normalmente no mesmo dia útil.</p>
      <CoButton variant="ghost" onClick={() => go('home')}>Voltar ao início</CoButton>
    </main>
  );
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 28 }}>
      <BackBar go={go} to="home" />
      <section style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 760 }}>
        <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--magenta-700)' }}>Para empresas</span>
        <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(34px, 5vw, 54px)', lineHeight: 1.05, color: 'var(--text-strong)' }}>Kits de doces para presentear</h1>
        <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: 'var(--text-body)' }}>{cfg.intro}</p>
      </section>
      <div className="co-benefits">
        {[['gift', 'Personalizado', 'Cartão com a sua logo e fita na cor da empresa.'], ['package', 'Pronto para entregar', 'Embalado um a um, com entrega em Porto Velho.'], ['star', 'Feito à mão', 'Os mesmos doces da confeitaria, em escala.']].map(([ic, t, d]) => (
          <div key={t} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: 16, borderRadius: 18, background: 'var(--surface-card)', border: '1px solid var(--border-soft)' }}>
            <span style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--magenta-50)', color: 'var(--magenta-700)', display: 'grid', placeItems: 'center', flex: 'none' }}><CoIcon name={ic} size={20} /></span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><b style={{ color: 'var(--text-strong)' }}>{t}</b><span style={{ fontSize: 14.5, lineHeight: 1.5 }}>{d}</span></span>
          </div>
        ))}
      </div>
      <section aria-label="Kits" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(26px, 3.4vw, 34px)', color: 'var(--text-strong)' }}>Escolha o kit</h2>
        <div className="co-kits">
          {kits.map((k) => {
            const p = coPrice(k, k.id === kitId ? f.qty : 0);
            return (
              <button key={k.id} type="button" className="co-kit" aria-pressed={k.id === kitId} onClick={() => { setKitId(k.id); if (!(Number(f.qty) >= k.minQty)) setF({ ...f, qty: String(k.minQty), custom: [] }); else setF({ ...f, custom: [] }); }}>
                {k.image ? <img src={k.image} alt="" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 14 }} /> : null}
                <span style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline' }}><b style={{ fontSize: 19, color: 'var(--text-strong)' }}>{k.name}</b><span style={{ fontSize: 13, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>mín. {k.minQty} un</span></span>
                <span style={{ fontSize: 15, lineHeight: 1.5 }}>{k.includes}</span>
                <span className="co-tiers">{k.tiers.map((t, i) => { const next = k.tiers[i + 1]; return <span key={t.min} className={'co-tier' + (p && p.min === t.min ? ' is-on' : '')}><span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>{next ? t.min + '–' + (next.min - 1) : t.min + '+'} un</span><b style={{ fontSize: 16, color: 'var(--text-strong)' }}>{coBRL(t.price)}</b><span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>por kit</span></span>; })}</span>
              </button>
            );
          })}
        </div>
      </section>
      <form onSubmit={submit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 24, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(26px, 3.4vw, 34px)', color: 'var(--text-strong)' }}>Pedir orçamento</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={coLabel}>Quantidade de kits</span><input type="number" inputMode="numeric" min={kit ? kit.minQty : 1} value={f.qty} onChange={set('qty')} style={coInput} /></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={coLabel}>Data de entrega</span><input type="date" min={minDate} value={f.date} onChange={set('date')} style={coInput} /><span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Pelo menos {kit ? kit.leadDays : 7} dias de antecedência.</span></label>
          </div>
          {kit && kit.options.length ? <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}><legend style={{ ...coLabel, marginBottom: 8 }}>Personalização</legend>{kit.options.map((o) => <label key={o} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 15 }}><input type="checkbox" checked={f.custom.includes(o)} onChange={(e) => setF({ ...f, custom: e.target.checked ? [...f.custom, o] : f.custom.filter((x) => x !== o) })} style={{ width: 20, height: 20, accentColor: 'var(--magenta-500)' }} />{o}</label>)}</fieldset> : null}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 12 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={coLabel}>Empresa</span><input value={f.company} onChange={set('company')} autoComplete="organization" style={coInput} /></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={coLabel}>CNPJ <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>(opcional)</span></span><input value={f.cnpj} onChange={set('cnpj')} inputMode="numeric" placeholder="00.000.000/0000-00" style={coInput} /></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={coLabel}>Seu nome</span><input value={f.name} onChange={set('name')} autoComplete="name" style={coInput} /></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={coLabel}>WhatsApp</span><input value={f.phone} onChange={set('phone')} inputMode="tel" placeholder="(69) 99999-0000" autoComplete="tel" style={coInput} /></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={coLabel}>E-mail <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>(opcional)</span></span><input type="email" value={f.email} onChange={set('email')} autoComplete="email" style={coInput} /></label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={coLabel}>Bairro / endereço de entrega</span><input value={f.address} onChange={set('address')} style={coInput} /></label>
          </div>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={coLabel}>Observações <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>(opcional)</span></span><textarea value={f.details} onChange={set('details')} rows={3} placeholder="Ex.: entrega em 2 endereços, mensagem do cartão, cores" style={{ ...coInput, height: 'auto', padding: 12, resize: 'vertical' }} /></label>
          <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, lineHeight: 1.45 }}><input type="checkbox" checked={f.consent} onChange={set('consent')} style={{ width: 20, height: 20, accentColor: 'var(--magenta-500)', flex: 'none', marginTop: 1 }} />Autorizo a Flor de Tangerina a entrar em contato pelo WhatsApp e e-mail sobre este orçamento.</label>
        </div>
        <aside style={{ position: 'sticky', top: 90, display: 'flex', flexDirection: 'column', gap: 12, padding: 22, borderRadius: 22, background: 'var(--surface-card)', border: '1px solid var(--border-soft)', boxShadow: 'var(--shadow-sm)' }}>
          <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Estimado</span>
          {est ? <>
            <b style={{ fontSize: 'clamp(30px, 4vw, 38px)', color: 'var(--text-strong)', fontVariantNumeric: 'tabular-nums' }}>{coBRL(est.total)}</b>
            <span style={{ fontSize: 15 }}>{f.qty} × {kit.name} a {coBRL(est.unit)} cada</span>
            {(() => { const nx = kit.tiers.find((t) => t.min > Number(f.qty)); return nx ? <span style={{ fontSize: 13.5, color: 'var(--magenta-700)', fontWeight: 700 }}>A partir de {nx.min} kits sai {coBRL(nx.price)} cada.</span> : null; })()}
          </> : <span style={{ fontSize: 15 }}>{kit ? 'O ' + kit.name + ' é a partir de ' + kit.minQty + ' kits.' : 'Escolha um kit.'}</span>}
          <span style={{ fontSize: 12.5, lineHeight: 1.45, color: 'var(--text-muted)' }}>Valor de referência. A confeitaria confirma o preço final, a personalização e a entrega antes de cobrar.</span>
          {err ? <span role="alert" style={{ fontSize: 14, fontWeight: 700, color: 'var(--magenta-700)' }}>{err}</span> : null}
          <CoButton type="submit" size="lg" fullWidth disabled={!ok || busy}>{busy ? 'Enviando…' : 'Pedir orçamento'}</CoButton>
        </aside>
      </form>
    </main>
  );
}

window.CorporateScreen = CorporateScreen;
