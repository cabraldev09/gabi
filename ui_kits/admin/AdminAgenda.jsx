const { Button: AgButton, Icon: AgIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

// Agenda: a confeiteira marca quando atende. O site só deixa a cliente escolher os dias abertos e não lotados.
const AG_MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const AG_WEEK = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];       // grade começa na segunda
const AG_WD = [1, 2, 3, 4, 5, 6, 0];                                      // posição da grade -> getDay()
const agFmt = (iso) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
const agPast = (d) => { const t = new Date(window.FDT_TODAY); t.setHours(0, 0, 0, 0); return d < t; };

function AdminAgenda({ store }) {
  const A = window.FDT_AGENDA;
  const ag = A.get();
  const today = window.FDT_TODAY;
  const [month, setMonth] = React.useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [sel, setSel] = React.useState(A.iso(today));
  const [range, setRange] = React.useState({ from: '', to: '', note: '' });
  const cur = ag.days[sel];
  const selDate = new Date(sel + 'T12:00:00');
  const st = A.state(selDate, ag);
  const [draft, setDraft] = React.useState({ mode: 'padrao', capacity: '', note: '' });
  React.useEffect(() => { const e = ag.days[sel]; setDraft({ mode: e ? (e.open ? 'abre' : 'fecha') : 'padrao', capacity: e && e.capacity != null ? String(e.capacity) : '', note: (e && e.note) || '' }); }, [sel, JSON.stringify(ag.days[sel])]);

  const commit = (next, title, changes, saved) => window.confirmSave({ title, changes, saved }, () => A.save(next));
  const setWeekly = (wd, patch) => commit({ ...ag, weekly: { ...ag.weekly, [wd]: { ...ag.weekly[wd], ...patch } } }, patch.open === false ? 'Deixar de atender às ' + ['domingos', 'segundas', 'terças', 'quartas', 'quintas', 'sextas', 'sábados'][wd] + '?' : 'Atender às ' + ['domingos', 'segundas', 'terças', 'quartas', 'quintas', 'sextas', 'sábados'][wd] + '?', ['Vale para todas as semanas, menos nos dias com exceção.'], 'Agenda atualizada');
  const saveDay = () => {
    const days = { ...ag.days };
    if (draft.mode === 'padrao') delete days[sel];
    else days[sel] = { open: draft.mode === 'abre', ...(draft.capacity !== '' ? { capacity: Math.max(0, parseInt(draft.capacity, 10) || 0) } : {}), ...(draft.note.trim() ? { note: draft.note.trim() } : {}) };
    const label = draft.mode === 'padrao' ? 'Segue o padrão da semana' : draft.mode === 'abre' ? 'Atende' + (draft.capacity !== '' ? ' · até ' + draft.capacity + ' pedidos' : '') : 'Não atende';
    commit({ ...ag, days }, 'Salvar ' + agFmt(sel) + '?', [label, draft.note.trim() ? 'Aviso: ' + draft.note.trim() : 'Sem aviso'], 'Dia salvo na agenda');
  };
  const closeRange = () => {
    if (!range.from || !range.to || range.to < range.from) return;
    const days = { ...ag.days };
    for (let d = new Date(range.from + 'T12:00:00'); A.iso(d) <= range.to; d.setDate(d.getDate() + 1)) days[A.iso(d)] = { open: false, ...(range.note.trim() ? { note: range.note.trim() } : {}) };
    commit({ ...ag, days }, 'Fechar de ' + agFmt(range.from) + ' a ' + agFmt(range.to) + '?', [range.note.trim() || 'Sem aviso', 'A cliente não consegue escolher esses dias.'], 'Período fechado').then?.(() => setRange({ from: '', to: '', note: '' }));
  };

  // grade do mês
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const lead = AG_WD.indexOf(first.getDay());
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((lead + total) / 7) * 7 }, (_, i) => { const n = i - lead + 1; return n >= 1 && n <= total ? new Date(month.getFullYear(), month.getMonth(), n) : null; });
  const dayOrders = store.orders.filter((o) => (o.date || '').includes(A.ddmm(selDate)));
  const openDays = Array.from({ length: 30 }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() + i); return A.state(d, ag); }).filter((x) => x.available).length;

  const chip = (on, label, onClick) => <button key={label} onClick={onClick} style={{ height: 36, padding: '0 14px', borderRadius: 999, cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: 13, border: on ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-strong)', background: on ? 'var(--magenta-50)' : 'var(--surface-page)', color: on ? 'var(--magenta-700)' : 'var(--text-body)' }}>{label}</button>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div>
        <h1 style={ad.h1}>Agenda</h1>
        <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Marque quando você atende. No site, a cliente só consegue escolher dias abertos e que ainda têm vaga. Hoje há {openDays} dia(s) com vaga nos próximos 30.</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 16, alignItems: 'start' }}>
        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12, gridColumn: '1 / -1' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <button type="button" aria-label="Mês anterior" title="Mês anterior" style={{ width: 44, height: 44, borderRadius: 999, border: '1px solid var(--border-soft)', background: 'var(--surface-card)', color: 'var(--text-strong)', display: 'grid', placeItems: 'center', cursor: 'pointer', flex: 'none' }} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><AdIcon name="chevron-left" size={20} /></button>
            <b style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(19px, 2.4vw, 24px)', fontWeight: 500, color: 'var(--text-strong)', textAlign: 'center', whiteSpace: 'nowrap' }}>{AG_MONTHS[month.getMonth()]} {month.getFullYear()}</b>
            <button type="button" aria-label="Próximo mês" title="Próximo mês" style={{ width: 44, height: 44, borderRadius: 999, border: '1px solid var(--border-soft)', background: 'var(--surface-card)', color: 'var(--text-strong)', display: 'grid', placeItems: 'center', cursor: 'pointer', flex: 'none' }} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><AdIcon name="chevron-right" size={20} /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6 }}>
            {AG_WEEK.map((w) => <span key={w} style={{ ...ad.label, textAlign: 'center' }}>{w}</span>)}
            {cells.map((d, i) => {
              if (!d) return <span key={i}></span>;
              const s = A.state(d, ag), k = s.iso, on = k === sel, past = agPast(d);
              const tag = !s.open ? 'fechado' : s.full ? 'lotado' : s.taken ? `${s.taken}/${s.capacity}` : '';
              return (
                <button key={k} onClick={() => setSel(k)} title={s.note || undefined} aria-pressed={on} style={{ minHeight: 64, padding: 8, borderRadius: 12, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2, textAlign: 'left', fontFamily: 'var(--font-sans)', opacity: past ? .5 : 1,
                  border: on ? '2px solid var(--magenta-500)' : '1px solid var(--border-soft)', background: !s.open ? 'var(--creme-200)' : s.full ? 'var(--magenta-50)' : 'var(--surface-card)', color: !s.open ? 'var(--text-muted)' : 'var(--text-strong)' }}>
                  <span style={{ fontWeight: 800, fontSize: 16 }}>{d.getDate()}{s.exception ? <span style={{ marginLeft: 4, color: 'var(--tangerina-700, #9A4A0B)' }} title="Dia com exceção">•</span> : null}</span>
                  {tag ? <span className={!s.open ? 'ag-closed' : undefined} style={{ fontSize: 11, fontWeight: 700, color: s.full ? 'var(--magenta-700)' : 'var(--text-muted)' }}>{tag}</span> : null}
                </button>
              );
            })}
          </div>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Cinza: não atende · rosa: lotado · número: pedidos / limite do dia · • : dia com exceção</span>
        </div>

        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <b style={{ color: 'var(--text-strong)', fontSize: 18 }}>{AG_WEEK[AG_WD.indexOf(selDate.getDay())]}, {agFmt(sel)}</b>
          <span style={{ fontSize: 14, color: st.open ? (st.full ? 'var(--magenta-700)' : 'var(--oliva-700)') : 'var(--text-muted)', fontWeight: 700 }}>{!st.open ? 'Não atende' : st.full ? 'Lotado' : 'Atende'} · {st.taken} de {st.capacity} pedidos</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {chip(draft.mode === 'padrao', 'Segue a semana', () => setDraft({ ...draft, mode: 'padrao' }))}
            {chip(draft.mode === 'abre', 'Atendo', () => setDraft({ ...draft, mode: 'abre' }))}
            {chip(draft.mode === 'fecha', 'Não atendo', () => setDraft({ ...draft, mode: 'fecha' }))}
          </div>
          {draft.mode !== 'padrao' && draft.mode !== 'fecha' ? <AdField label="Limite de pedidos neste dia (vazio = padrão)"><input style={ad.input} inputMode="numeric" value={draft.capacity} onChange={(e) => setDraft({ ...draft, capacity: e.target.value.replace(/\D/g, '').slice(0, 3) })} placeholder={String(ag.defaultCapacity)} /></AdField> : null}
          {draft.mode !== 'padrao' ? <AdField label="Aviso (opcional)"><input style={ad.input} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value.slice(0, 60) })} placeholder="Ex.: Feriado, viagem, agenda de Natal cheia" /></AdField> : null}
          <div><AgButton icon="check" onClick={saveDay}>Salvar este dia</AgButton></div>
          <div style={{ borderTop: '1px solid var(--border-soft)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={ad.label}>Pedidos neste dia</span>
            {dayOrders.length ? dayOrders.map((o) => <span key={o.code} style={{ fontSize: 14 }}><b>{o.code}</b> · {o.customer.name} · {o.mode === 'Entrega' ? 'entrega' : 'retirada'}</span>) : <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Nenhum.</span>}
          </div>
        </div>

        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <b style={{ color: 'var(--text-strong)', fontSize: 18 }}>Padrão da semana</b>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Vale para todas as semanas. Use os dias do calendário para abrir ou fechar só uma data.</span>
          {AG_WD.map((wd, i) => (
            <div key={wd} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ fontWeight: 700, color: 'var(--text-strong)' }}>{['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'][i]}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text-muted)' }}>{ag.weekly[wd].open ? 'atende' : 'fechado'}<Toggle label={'Atender ' + AG_WEEK[i]} on={!!ag.weekly[wd].open} onChange={(v) => setWeekly(wd, { open: v })} /></span>
            </div>
          ))}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 112px), 1fr))', gap: 10, borderTop: '1px solid var(--border-soft)', paddingTop: 12 }}>
            <AdField label="Pedidos/dia"><input style={ad.input} inputMode="numeric" value={ag.defaultCapacity} onChange={(e) => A.save({ ...ag, defaultCapacity: Math.max(0, parseInt(e.target.value.replace(/\D/g, '') || '0', 10)) })} /></AdField>
            <AdField label="Abre"><input style={ad.input} type="time" value={ag.hours.open} onChange={(e) => A.save({ ...ag, hours: { ...ag.hours, open: e.target.value } })} /></AdField>
            <AdField label="Fecha"><input style={ad.input} type="time" value={ag.hours.close} onChange={(e) => A.save({ ...ag, hours: { ...ag.hours, close: e.target.value } })} /></AdField>
          </div>
        </div>

        <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <b style={{ color: 'var(--text-strong)', fontSize: 18 }}>Fechar um período</b>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Para férias, viagem ou recesso. Fecha todos os dias de uma vez.</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <AdField label="De"><input style={ad.input} type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value, to: range.to && range.to < e.target.value ? e.target.value : range.to })} /></AdField>
            <AdField label="Até"><input style={ad.input} type="date" min={range.from} value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></AdField>
          </div>
          <AdField label="Aviso (opcional)"><input style={ad.input} value={range.note} onChange={(e) => setRange({ ...range, note: e.target.value.slice(0, 60) })} placeholder="Ex.: Recesso de fim de ano" /></AdField>
          <div><AgButton variant="secondary" icon="calendar" disabled={!range.from || !range.to} onClick={closeRange}>Fechar período</AgButton></div>
          {Object.keys(ag.days).length ? (
            <div style={{ borderTop: '1px solid var(--border-soft)', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 180, overflow: 'auto' }}>
              <span style={ad.label}>Exceções cadastradas</span>
              {Object.entries(ag.days).sort().map(([k, v]) => <span key={k} style={{ fontSize: 13.5, display: 'flex', justifyContent: 'space-between', gap: 8 }}><span><b>{agFmt(k)}</b> · {v.open ? 'atende' : 'fechado'}{v.note ? ' · ' + v.note : ''}</span><button onClick={() => setSel(k) || setMonth(new Date(k.slice(0, 4), parseInt(k.slice(5, 7), 10) - 1, 1))} style={{ border: 'none', background: 'none', color: 'var(--magenta-500)', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>ver</button></span>)}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

window.AdminAgenda = AdminAgenda;
