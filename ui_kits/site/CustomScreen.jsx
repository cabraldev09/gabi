const { Button: CuButton, OptionChips: CuChips, Icon: CuIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const cuLabel = { fontSize: 14, fontWeight: 700, color: 'var(--text-strong)' };
const cuInput = { height: 48, padding: '0 14px', borderRadius: 12, border: '1px solid var(--border-strong)', background: 'var(--surface-card)', fontFamily: 'var(--font-sans)', fontSize: 16, color: 'var(--text-strong)', width: '100%', boxSizing: 'border-box' };
const cuIso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

function waMessage(f) {
  return 'Olá! Pedi um orçamento pelo site da Flor de Tangerina.\n' + [f.occasion && 'Ocasião: ' + f.occasion, 'Data: ' + f.date.split('-').reverse().join('/'), 'Pessoas: ' + f.people, 'Ideia: ' + f.details, f.budget && 'Orçamento: ' + f.budget, f.delivery].filter(Boolean).join('\n');
}

function CustomScreen({ go }) {
  const today = window.FDT_TODAY || new Date();
  const minDate = cuIso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3));
  const [f, setF] = React.useState({ occasion: 'Aniversário', date: '', people: '', details: '', budget: '', delivery: 'Retirada', name: '', phone: '', email: '', consent: false });
  const [busy, setBusy] = React.useState(false); const [err, setErr] = React.useState(''); const [done, setDone] = React.useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e && e.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e });
  const phoneOk = f.phone.replace(/\D/g, '').length >= 10;
  const ok = f.date >= minDate && Number(f.people) >= 1 && f.details.trim().length >= 10 && f.name.trim().length >= 2 && phoneOk && f.consent;
  const submit = async (e) => {
    e.preventDefault(); if (!ok || busy) return; setBusy(true); setErr('');
    try { await window.FDT_SERVER.site.lead({ kind: 'quote', ...f, people: Number(f.people) }); setDone(true); window.scrollTo(0, 0); }
    catch (x) { setErr((x && x.message) || 'Não deu para enviar agora. Tente de novo ou chame no WhatsApp.'); }
    finally { setBusy(false); }
  };
  if (done) return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
      <BackBar go={go} to="home" />
      <span style={{ width: 56, height: 56, borderRadius: 999, background: 'var(--oliva-100)', color: 'var(--oliva-700)', display: 'grid', placeItems: 'center' }}><CuIcon name="check" size={28} /></span>
      <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(30px, 4.4vw, 42px)', lineHeight: 1.1, color: 'var(--text-strong)' }}>Pedido de orçamento enviado</h1>
      <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6 }}>A gente responde pelo WhatsApp {f.phone} com o orçamento e as opções de sabor, normalmente no mesmo dia, no horário de atendimento.</p>
      {window.FDT_WA ? <a href={'https://wa.me/' + window.FDT_WA + '?text=' + encodeURIComponent(waMessage(f))} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 48, padding: '0 20px', borderRadius: 999, background: 'var(--action-whatsapp)', color: '#fff', fontWeight: 800, textDecoration: 'none' }}><CuIcon name="brand-whatsapp" size={20} />Adiantar pelo WhatsApp</a> : null}
      <CuButton variant="ghost" onClick={() => go('home')}>Voltar ao início</CuButton>
    </main>
  );
  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box' }}>
      <BackBar go={go} to="home" />
      <h1 style={{ margin: '0 0 8px', fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(32px, 4.6vw, 48px)', lineHeight: 1.05, color: 'var(--text-strong)' }}>Encomenda especial</h1>
      <p style={{ margin: '0 0 24px', fontSize: 17, lineHeight: 1.6, color: 'var(--text-body)' }}>Bolo de aniversário com tema, mesa de doces, casamento ou kit para empresa. Conta o que você imagina e a gente manda o orçamento pelo WhatsApp.</p>
      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <CuChips label="Ocasião" options={['Aniversário', 'Casamento', 'Chá de bebê', 'Empresa', 'Outra']} value={f.occasion} onChange={set('occasion')} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 14 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={cuLabel}>Data do evento</span><input type="date" min={minDate} value={f.date} onChange={set('date')} style={cuInput} required /><span style={{ fontSize: 13, color: 'var(--text-muted)' }}>A partir de {minDate.split('-').reverse().join('/')}</span></label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={cuLabel}>Para quantas pessoas</span><input inputMode="numeric" value={f.people} onChange={(e) => setF({ ...f, people: e.target.value.replace(/\D/g, '').slice(0, 3) })} placeholder="Ex.: 30" style={cuInput} required /></label>
        </div>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={cuLabel}>O que você imagina</span><textarea value={f.details} onChange={set('details')} maxLength={1200} rows={5} placeholder="Sabor, recheio, tema, cores, se precisa de doces junto… Se tiver uma foto de referência, manda depois no WhatsApp." style={{ ...cuInput, height: 'auto', padding: 14, lineHeight: 1.5, resize: 'vertical' }} required /></label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 14 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={cuLabel}>Quanto pensa em investir <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>(opcional)</span></span>
            <select value={f.budget} onChange={set('budget')} style={cuInput}><option value="">Prefiro ver o orçamento</option><option>Até R$ 200</option><option>R$ 200 a R$ 400</option><option>R$ 400 a R$ 800</option><option>Acima de R$ 800</option></select></label>
          <CuChips label="Retirada ou entrega" options={['Retirada', 'Entrega']} value={f.delivery} onChange={set('delivery')} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 14, paddingTop: 16, borderTop: '1px solid var(--border-soft)' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={cuLabel}>Seu nome</span><input value={f.name} onChange={set('name')} maxLength={80} autoComplete="name" style={cuInput} required /></label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={cuLabel}>WhatsApp</span><input inputMode="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} placeholder="(69) 99999-0000" maxLength={20} style={cuInput} required /></label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={cuLabel}>E-mail <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>(opcional)</span></span><input type="email" autoComplete="email" value={f.email} onChange={set('email')} maxLength={120} style={cuInput} /></label>
        </div>
        <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, lineHeight: 1.5 }}><input type="checkbox" checked={f.consent} onChange={set('consent')} style={{ width: 20, height: 20, marginTop: 1, accentColor: 'var(--magenta-500)', flex: 'none' }} /><span>Autorizo a Flor de Tangerina a me chamar no WhatsApp sobre este orçamento. Veja a <a href="#" onClick={(e) => { e.preventDefault(); go('privacy'); }} style={{ color: 'var(--magenta-700)' }}>política de privacidade</a>.</span></label>
        {err ? <div role="alert" style={{ fontSize: 14, fontWeight: 700, color: 'var(--magenta-700)', background: 'var(--magenta-50)', padding: '10px 12px', borderRadius: 12 }}>{err}</div> : null}
        <div><CuButton type="submit" size="lg" disabled={!ok || busy}>{busy ? 'Enviando…' : 'Pedir orçamento'}</CuButton></div>
      </form>
    </main>
  );
}

window.CustomScreen = CustomScreen;
