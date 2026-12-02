const { Icon: DbIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const WEEK = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
function nextDays(n, from = 1) {
  const out = [];
  for (let i = from; i <= n; i++) { const d = new Date(window.FDT_TODAY); d.setDate(d.getDate() + i); out.push(d); }
  return out;
}
const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString();
const daysFromToday = (d) => Math.round((d - window.FDT_TODAY) / 86400000);
const fmtDay = (d) => `${WEEK[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

const DB_CSS = `
.db-wrap{position:relative}
.db-row{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;padding:6px 6px 18px;margin:-6px -6px -12px;scroll-padding:0 40px}
.db-row::-webkit-scrollbar{display:none}
.db-day{flex:none;width:60px;height:70px;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;scroll-snap-align:start;font-family:var(--font-sans);cursor:pointer;border:1px solid var(--border-soft);background:var(--surface-page);color:var(--text-strong);transition:transform .2s cubic-bezier(.16,1,.3,1),background .2s,box-shadow .2s,border-color .2s}
.db-day:hover:not(:disabled):not(.is-on){border-color:var(--magenta-200);transform:translateY(-2px)}
.db-day:focus-visible{outline:3px solid var(--magenta-500);outline-offset:2px}
.db-day.is-on{background:var(--magenta-500);border-color:var(--magenta-500);color:#fff;box-shadow:0 8px 18px rgba(194,24,91,.28)}
.db-day:disabled{cursor:not-allowed;background:transparent;border-style:dashed;color:var(--text-muted);opacity:.75}
.db-day.is-today:not(.is-on){border-color:rgba(63,155,79,.5);background:rgba(63,155,79,.08)}
.db-day small{font-size:11px;font-weight:700;letter-spacing:.02em}
.db-day b{font-size:20px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}
.db-day i{font-style:normal;font-size:9.5px;font-weight:800;text-transform:uppercase;letter-spacing:.03em}
.db-fade{position:absolute;top:0;bottom:0;width:44px;pointer-events:none;transition:opacity .2s}
.db-fade.l{left:0;background:linear-gradient(90deg,var(--surface-card),transparent)}
.db-fade.r{right:0;background:linear-gradient(270deg,var(--surface-card),transparent)}
.db-arrow{position:absolute;top:50%;transform:translateY(-50%);width:34px;height:34px;border-radius:999px;border:1px solid var(--border-soft);background:var(--surface-card);color:var(--text-strong);display:grid;place-items:center;cursor:pointer;box-shadow:0 4px 12px rgba(74,44,24,.12);pointer-events:auto}
.db-arrow.l{left:-6px}.db-arrow.r{right:-6px}
@media (hover:none){.db-arrow{display:none}}
`;
function useDbCss() { React.useEffect(() => { if (document.getElementById('db-css')) return; const s = document.createElement('style'); s.id = 'db-css'; s.textContent = DB_CSS; document.head.appendChild(s); }, []); }

// fromToday: a sacola só tem pronta entrega, então "hoje" também vale
function OrderDateBar({ date, setDate, fromToday = false, minLead = 0, title = 'Para quando é?' }) {
  useDbCss();
  const days = nextDays(16, fromToday ? 0 : 1);
  const row = React.useRef(null); const [edge, setEdge] = React.useState({ l: false, r: true });
  const onScroll = () => { const el = row.current; if (el) setEdge({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 }); };
  React.useEffect(() => { onScroll(); const el = row.current; const on = el && el.querySelector('.is-on'); if (on) el.scrollTo({ left: on.offsetLeft - 48 }); }, [fromToday]);
  const nudge = (k) => row.current && row.current.scrollBy({ left: k * 220, behavior: 'smooth' });
  const when = fromToday && window.fdtReadyWhen ? window.fdtReadyWhen() : null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px 10px', flexWrap: 'wrap' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', fontWeight: 800, fontSize: 15, color: 'var(--text-strong)' }}><DbIcon name="calendar" size={18} color="var(--magenta-500)" />{title}</span>
        <span style={{ fontSize: 13.5, fontWeight: 600, color: date ? 'var(--magenta-700)' : 'var(--text-muted)' }}>{date ? (daysFromToday(date) === 0 ? 'Hoje, pronta entrega' : 'Para ' + fmtDay(date)) : 'Escolha o dia da entrega ou retirada'}</span>
      </div>
      <div className="db-wrap">
        <div className="db-row" ref={row} onScroll={onScroll} role="listbox" aria-label="Dia da entrega ou retirada">
          {days.map((d) => {
            const ag = window.FDT_AGENDA.state(d);
            const n = daysFromToday(d), isToday = n === 0;
            const tooSoon = !isToday && n < minLead;
            const closed = isToday ? !(ag.open && when && when.today) : !ag.available || tooSoon;
            const on = sameDay(d, date);
            const tag = isToday ? (closed ? 'encerrado' : 'pronta') : tooSoon ? 'prazo' : !ag.open ? 'fechado' : ag.full ? 'lotado' : '';
            return (
              <button key={d.toISOString()} type="button" role="option" aria-selected={on} className={'db-day' + (on ? ' is-on' : '') + (isToday ? ' is-today' : '')} disabled={closed}
                title={ag.note || (tooSoon ? 'Não dá tempo de produzir até este dia' : closed ? (isToday ? 'Pedidos para hoje encerrados' : ag.open ? 'Sem vagas neste dia' : 'Não atendemos neste dia') : undefined)} onClick={() => setDate(on ? null : d)}
                aria-label={(isToday ? 'Hoje' : WEEK[d.getDay()] + ' ' + d.getDate()) + (closed ? ', indisponível' : '')}>
                <small>{isToday ? 'Hoje' : WEEK[d.getDay()]}</small>
                <b>{d.getDate()}</b>
                {tag ? <i>{tag}</i> : null}
              </button>
            );
          })}
        </div>
        <span className="db-fade l" style={{ opacity: edge.l ? 1 : 0 }}>{edge.l ? <button type="button" className="db-arrow l" onClick={() => nudge(-1)} aria-label="Dias anteriores"><DbIcon name="chevron-left" size={18} /></button> : null}</span>
        <span className="db-fade r" style={{ opacity: edge.r ? 1 : 0 }}>{edge.r ? <button type="button" className="db-arrow r" onClick={() => nudge(1)} aria-label="Próximos dias"><DbIcon name="chevron-right" size={18} /></button> : null}</span>
      </div>
    </div>
  );
}

// no cardápio a barra fica num cartão próprio
function OrderDateCard(props) {
  return <div style={{ padding: 16, background: 'var(--surface-card)', borderRadius: 20, boxShadow: '0 1px 2px rgba(74,44,24,.05), 0 6px 18px rgba(74,44,24,.06)' }}><OrderDateBar {...props} /></div>;
}

Object.assign(window, { OrderDateBar, OrderDateCard, fmtDay, daysFromToday });
