const { Icon: CwIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

// celular: o botão flutuante sai da frente ao rolar para baixo e volta ao rolar para cima ou parar
function useFdtScrollAway() {
  const [away, setAway] = React.useState(false);
  React.useEffect(() => {
    let last = window.scrollY, t = 0;
    const on = () => {
      const y = window.scrollY, d = y - last; last = y; clearTimeout(t);
      if (y < 160) setAway(false); else if (d > 6) setAway(true); else if (d < -6) setAway(false);
      t = setTimeout(() => setAway(false), 1200);
    };
    window.addEventListener('scroll', on, { passive: true });
    return () => { window.removeEventListener('scroll', on); clearTimeout(t); };
  }, []);
  return away;
}
window.useFdtScrollAway = useFdtScrollAway;

const CW_CSS = `
.cw-fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:55;display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:0 18px 0 14px;border:0;border-radius:999px;background:var(--magenta-500);color:#fff;font:800 15px var(--font-sans);box-shadow:var(--shadow-lg);cursor:pointer}
.cw-panel{position:fixed;right:16px;bottom:16px;z-index:70;width:min(380px,calc(100vw - 32px));height:min(580px,calc(100vh - 32px));display:flex;flex-direction:column;background:var(--surface-card);border:1px solid var(--border-soft);border-radius:20px;box-shadow:var(--shadow-lg);overflow:hidden;animation:fdtPop .25s cubic-bezier(.16,1,.3,1) both}
@media (max-width:720px){.cw-fab{transition:transform .3s cubic-bezier(.22,.8,.32,1),opacity .25s}.cw-fab.cw-away{transform:translateY(140%);opacity:0;pointer-events:none}}
@media (max-width:560px){.cw-panel{inset:0;width:100%;height:100%;border-radius:0;border:0}.cw-fab span{display:none}.cw-fab{padding:0;width:56px;justify-content:center}}
.cw-msgs{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:var(--surface-page)}
.cw-b{max-width:85%;padding:10px 14px;border-radius:16px;font-size:15px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere}
.cw-me{align-self:flex-end;background:var(--magenta-500);color:#fff;border-bottom-right-radius:6px}
.cw-ai{align-self:flex-start;background:var(--surface-card);color:var(--text-strong);border:1px solid var(--border-soft);border-bottom-left-radius:6px}
.cw-chip{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--magenta-200,var(--border-strong));background:var(--surface-card);color:var(--magenta-700);font:700 14px var(--font-sans);cursor:pointer;text-align:left}
`;

const CW_KEY = 'fdt-chat-msgs';
const cwLoad = () => { try { return JSON.parse(sessionStorage.getItem(CW_KEY) || '[]'); } catch (e) { return []; } };
const cwSave = (m) => { try { sessionStorage.setItem(CW_KEY, JSON.stringify(m.slice(-40))); } catch (e) {} };

function ChatWidget({ hidden }) {
  React.useEffect(() => { if (document.getElementById('cw-css')) return; const s = document.createElement('style'); s.id = 'cw-css'; s.textContent = CW_CSS; document.head.appendChild(s); }, []);
  const [open, setOpen] = React.useState(false);
  const [msgs, setMsgs] = React.useState(cwLoad);
  const [text, setText] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [wa, setWa] = React.useState(null);
  const box = React.useRef(null); const input = React.useRef(null);
  React.useEffect(() => { cwSave(msgs); if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [msgs, open, busy]);
  React.useEffect(() => { if (open && input.current && window.innerWidth > 560) input.current.focus(); }, [open]);
  React.useEffect(() => {
    if (!open) return;
    const k = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', k);
    const mobile = window.innerWidth <= 560; if (mobile) document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open]);
  if (!window.FDT_CHAT || !(window.FDT_SERVER && window.FDT_SERVER.server)) return null;
  const send = async (t) => {
    const body = String(t || '').trim(); if (!body || busy) return;
    setText(''); setMsgs((m) => [...m, { me: true, t: body }]); setBusy(true);
    try {
      const r = await window.FDT_SERVER.site.chat(body);
      setMsgs((m) => [...m, { t: r.text }]); if (r.whatsapp) setWa({ url: r.whatsapp, strong: !!r.handoff });
    } catch (e) {
      setMsgs((m) => [...m, { t: (e && e.message) || 'Não consegui responder agora. Tente de novo ou fale com a gente pelo WhatsApp.' }]);
    } finally { setBusy(false); }
  };
  const chips = ['O que tem para o Natal?', 'Até quando posso encomendar?', 'Entregam no meu bairro?'];
  const away = useFdtScrollAway();
  if (!open) return hidden ? null : <button type="button" className={'cw-fab' + (away ? ' cw-away' : '')} onClick={() => setOpen(true)} aria-label="Tirar dúvidas com a atendente"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" /></svg><span>Tirar dúvidas</span></button>;
  return (
    <section className="cw-panel" role="dialog" aria-modal="true" aria-label="Chat com a atendente da Flor de Tangerina">
      <header style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 8px 12px 16px', borderBottom: '1px solid var(--border-soft)', background: 'var(--surface-card)' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <b style={{ display: 'block', fontSize: 16, color: 'var(--text-strong)' }}>Flor · atendente virtual</b>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Responde na hora com o cardápio e a agenda. Usa IA e pode errar.</span>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Fechar chat" style={{ width: 44, height: 44, display: 'grid', placeItems: 'center', border: 0, background: 'none', color: 'var(--text-strong)', cursor: 'pointer' }}><CwIcon name="x" size={22} /></button>
      </header>
      <div className="cw-msgs" ref={box} aria-live="polite">
        <div className="cw-b cw-ai">Oi! Eu sou a Flor, atendente virtual da confeitaria. Posso ajudar com o cardápio, preços, datas disponíveis e entrega. O pedido você faz aqui no site.</div>
        {msgs.length ? null : <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8 }}>{chips.map((c) => <button key={c} type="button" className="cw-chip" onClick={() => send(c)}>{c}</button>)}</div>}
        {msgs.map((m, i) => <div key={i} className={'cw-b ' + (m.me ? 'cw-me' : 'cw-ai')}>{m.t}</div>)}
        {busy ? <div className="cw-b cw-ai" style={{ color: 'var(--text-muted)' }}>Digitando…</div> : null}
      </div>
      {wa ? <a href={wa.url} target="_blank" rel="noopener" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 44, margin: '8px 12px 0', borderRadius: 12, background: wa.strong ? 'var(--action-whatsapp)' : 'transparent', color: wa.strong ? '#fff' : 'var(--action-whatsapp)', border: wa.strong ? 0 : '1px solid var(--action-whatsapp)', fontWeight: 800, fontSize: 14, textDecoration: 'none' }}><CwIcon name="brand-whatsapp" size={18} />Continuar no WhatsApp</a> : null}
      <form onSubmit={(e) => { e.preventDefault(); send(text); }} style={{ display: 'flex', gap: 8, padding: '10px 12px calc(10px + env(safe-area-inset-bottom))', borderTop: '1px solid var(--border-soft)', background: 'var(--surface-card)' }}>
        <input ref={input} value={text} onChange={(e) => setText(e.target.value.slice(0, 800))} placeholder="Escreva sua dúvida" aria-label="Sua mensagem" style={{ flex: 1, minWidth: 0, height: 46, padding: '0 14px', borderRadius: 999, border: '1px solid var(--border-strong)', background: 'var(--surface-page)', font: '16px var(--font-sans)', color: 'var(--text-strong)' }} />
        <button type="submit" disabled={busy || !text.trim()} aria-label="Enviar" style={{ width: 46, height: 46, flex: 'none', borderRadius: 999, border: 0, background: busy || !text.trim() ? 'var(--creme-300)' : 'var(--magenta-500)', color: '#fff', display: 'grid', placeItems: 'center', cursor: busy || !text.trim() ? 'default' : 'pointer' }}><CwIcon name="arrow-right" size={20} /></button>
      </form>
    </section>
  );
}

window.ChatWidget = ChatWidget;
