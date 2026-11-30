const { Icon: NtIcon, Logo: NtLogo } = window.FlorDeTangerinaDesignSystem_d2b2d4;

function WaText({ text }) {
  // *negrito* e _itálico_ como no WhatsApp
  const parts = String(text).split(/(\*[^*\n]+\*|_[^_\n]+_)/g);
  return parts.map((p, i) => p.startsWith('*') && p.endsWith('*') && p.length > 2 ? <b key={i}>{p.slice(1, -1)}</b> : p.startsWith('_') && p.endsWith('_') && p.length > 2 ? <i key={i}>{p.slice(1, -1)}</i> : <React.Fragment key={i}>{p}</React.Fragment>);
}

function WhatsAppPreview({ text, time = '10:42' }) {
  const wall = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cg fill='none' stroke='%23C9B79F' stroke-width='1' opacity='.5'%3E%3Ccircle cx='12' cy='12' r='4'/%3E%3Cpath d='M40 10l6 6M46 10l-6 6'/%3E%3Cpath d='M10 44c4-4 8 4 12 0'/%3E%3Ccircle cx='46' cy='46' r='2'/%3E%3C/g%3E%3C/svg%3E\")";
  return (
    <div style={{ borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border-soft)', boxShadow: 'var(--shadow-sm)', minWidth: 0, background: '#EFE6DA' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: '#1E5C45', color: '#fff' }}>
        <span style={{ width: 34, height: 34, borderRadius: 999, background: 'var(--creme-50)', display: 'grid', placeItems: 'center', flex: 'none' }}><NtLogo variant="simbolo-micro" height={20} /></span>
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <b style={{ fontSize: 14, lineHeight: 1.2 }}>Flor de Tangerina</b>
          <span style={{ fontSize: 11.5, opacity: .85, display: 'flex', alignItems: 'center', gap: 4 }}><NtIcon name="check" size={11} strokeWidth={3} />Conta comercial</span>
        </div>
        <span style={{ marginLeft: 'auto', display: 'flex', opacity: .9 }}><NtIcon name="brand-whatsapp" size={18} /></span>
      </div>
      <div style={{ padding: '16px 14px 18px', backgroundImage: wall, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ alignSelf: 'center', fontSize: 11, fontWeight: 700, color: '#6B5B4E', background: 'rgba(255,255,255,.75)', padding: '3px 10px', borderRadius: 8 }}>HOJE</span>
        <div style={{ position: 'relative', alignSelf: 'flex-start', maxWidth: '88%', background: '#fff', borderRadius: '0 12px 12px 12px', padding: '8px 12px 6px', boxShadow: '0 1px 1px rgba(0,0,0,.08)', fontSize: 14.5, lineHeight: 1.45, color: '#1F1A17', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          <span aria-hidden="true" style={{ position: 'absolute', left: -7, top: 0, width: 0, height: 0, borderTop: '8px solid #fff', borderLeft: '8px solid transparent' }}></span>
          <WaText text={text} />
          <span style={{ float: 'right', fontSize: 11, color: '#8A8580', margin: '6px 0 -2px 12px' }}>{time}</span>
        </div>
      </div>
    </div>
  );
}

function EmailPreview({ subject, body, to }) {
  return (
    <div style={{ background: '#fff', border: '1px solid var(--border-soft)', borderRadius: 20, overflow: 'hidden', minWidth: 0, boxShadow: 'var(--shadow-sm)' }}>
      <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-soft)', display: 'flex', flexDirection: 'column', gap: 3 }}>
        <b style={{ fontSize: 15, color: 'var(--text-strong)' }}>{subject}</b>
        <span style={{ fontSize: 12.5, color: 'var(--text-muted)', display: 'flex', gap: 6, alignItems: 'center' }}><NtIcon name="mail" size={13} />Flor de Tangerina &lt;pedidos@flordetangerina.com.br&gt; para {to}</span>
      </div>
      <div style={{ background: 'var(--creme-100)', padding: 18 }}>
        <div style={{ background: 'var(--creme-50)', borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border-soft)' }}>
          <div style={{ background: 'var(--magenta-500)', padding: '14px 18px', display: 'flex', justifyContent: 'center' }}><NtLogo variant="logotipo" tone="branco" height={24} /></div>
          <div style={{ padding: '18px 20px', fontSize: 14.5, lineHeight: 1.6, whiteSpace: 'pre-wrap', color: 'var(--text-body)' }}><WaText text={body} /></div>
          <div style={{ padding: '10px 20px 16px', fontSize: 12, color: 'var(--text-muted)', borderTop: '1px dashed var(--border-soft)' }}>Feito à mão em Porto Velho · flordetangerina.com.br</div>
        </div>
      </div>
    </div>
  );
}

function StatusTimeline({ order }) {
  const steps = window.FDT_STORE.statusesFor(order);
  const cur = steps.findIndex((s) => s.id === order.status);
  return (
    <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column' }}>
      {steps.map((s, i) => {
        const done = i <= cur, now = i === cur;
        return (
          <li key={s.id} style={{ display: 'grid', gridTemplateColumns: '32px 1fr', gap: 12, minHeight: 46 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span style={{ width: 28, height: 28, borderRadius: 999, display: 'grid', placeItems: 'center', background: done ? 'var(--magenta-500)' : 'var(--creme-200)', color: done ? '#fff' : 'var(--text-muted)', boxShadow: now ? '0 0 0 4px var(--magenta-100)' : 'none' }}><NtIcon name={s.icon} size={14} strokeWidth={2.4} /></span>
              {i < steps.length - 1 ? <span style={{ flex: 1, width: 2, background: i < cur ? 'var(--magenta-500)' : 'var(--creme-300)' }}></span> : null}
            </div>
            <div style={{ paddingTop: 4, fontSize: 15, fontWeight: now ? 800 : 600, color: done ? 'var(--text-strong)' : 'var(--text-muted)' }}>{s.label}{now ? <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--magenta-700)', marginLeft: 8 }}>agora</span> : null}</div>
          </li>
        );
      })}
    </ol>
  );
}

Object.assign(window, { WhatsAppPreview, EmailPreview, StatusTimeline, WaText });
