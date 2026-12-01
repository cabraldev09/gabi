const { Icon: DbIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const WEEK = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
function nextDays(n) {
  const out = [];
  for (let i = 1; i <= n; i++) { const d = new Date(window.FDT_TODAY); d.setDate(d.getDate() + i); out.push(d); }
  return out;
}
const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString();
const daysFromToday = (d) => Math.round((d - window.FDT_TODAY) / 86400000);
const fmtDay = (d) => `${WEEK[d.getDay()]}, ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

function OrderDateBar({ date, setDate }) {
  const days = nextDays(16);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 16, background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-lg)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px 8px', flexWrap: 'wrap', fontWeight: 800, fontSize: 14, color: 'var(--text-strong)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}><DbIcon name="calendar" size={18} color="var(--magenta-500)" />Para quando é?</span>
        <span style={{ fontWeight: 600, color: 'var(--text-muted)' }}>{date ? 'Mostrando o que fica pronto até ' + fmtDay(date) : 'Escolha o dia e mostramos o que dá tempo de fazer'}</span>
      </div>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
        {days.map((d) => {
          const ag = window.FDT_AGENDA.state(d);
          const closed = !ag.available;
          const on = sameDay(d, date);
          return (
            <button key={d.toISOString()} disabled={closed} title={ag.note || (closed ? (ag.open ? 'Sem vagas neste dia' : 'Não atendemos neste dia') : undefined)} onClick={() => setDate(on ? null : d)}
              style={{ flex: 'none', width: 58, height: 64, borderRadius: 14, cursor: closed ? 'not-allowed' : 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2,
                border: on ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-soft)', background: on ? 'var(--magenta-500)' : closed ? 'var(--creme-200)' : 'var(--surface-page)',
                color: on ? '#fff' : closed ? 'var(--text-muted)' : 'var(--text-strong)', fontFamily: 'var(--font-sans)' }}>
              <span style={{ fontSize: 11, fontWeight: 700 }}>{WEEK[d.getDay()]}</span>
              <span style={{ fontSize: 19, fontWeight: 800 }}>{d.getDate()}</span>
              {closed ? <span style={{ fontSize: 9, fontWeight: 700 }}>{ag.open ? 'lotado' : 'fechado'}</span> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

Object.assign(window, { OrderDateBar, fmtDay, daysFromToday });
