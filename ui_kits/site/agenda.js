// Agenda: quando a confeiteira atende. Regra semanal (padrão) + exceções por data + limite de pedidos por dia.
// O admin edita (aba Agenda); o site usa para fechar/lotar dias na escolha da data. Guardada no store (state.agenda).
(() => {
  const DEFAULT = {
    weekly: { 0: { open: false }, 1: { open: false }, 2: { open: true }, 3: { open: true }, 4: { open: true }, 5: { open: true }, 6: { open: true } },
    days: {},                      // { 'YYYY-MM-DD': { open: bool, capacity?: n, note?: '' } }
    defaultCapacity: 8,            // pedidos por dia, quando a regra do dia não define outro
    hours: { open: '09:00', close: '18:00' },
  };
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const ddmm = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
  const get = () => { const a = (window.FDT_STORE && window.FDT_STORE.get().agenda) || {}; return { ...DEFAULT, ...a, weekly: { ...DEFAULT.weekly, ...(a.weekly || {}) }, days: a.days || {}, hours: { ...DEFAULT.hours, ...(a.hours || {}) } }; };
  // no site (modo servidor) a contagem vem do servidor, sem dado de cliente; no admin e no modo local, dos pedidos
  const taken = (d) => { const a = (window.FDT_STORE && window.FDT_STORE.get().agenda) || {}; if (a.taken) return a.taken[iso(d)] || 0; return ((window.FDT_STORE && window.FDT_STORE.get().orders) || []).filter((o) => o.dateISO ? o.dateISO === iso(d) : (o.date || '').includes(ddmm(d))).length; };

  // Situação de um dia: open (a confeiteira atende), capacity, taken, full (lotou) e available (dá para escolher).
  const state = (d, a = get()) => {
    const ex = a.days[iso(d)];
    const wk = a.weekly[d.getDay()] || { open: true };
    const open = ex ? !!ex.open : !!wk.open;
    const capacity = (ex && ex.capacity != null ? ex.capacity : wk.capacity != null ? wk.capacity : a.defaultCapacity) | 0;
    const t = taken(d);
    const full = open && capacity > 0 && t >= capacity;
    return { open, capacity, taken: t, full, available: open && !full, exception: !!ex, note: (ex && ex.note) || '', iso: iso(d) };
  };
  window.FDT_AGENDA = { DEFAULT, get, state, iso, ddmm, save: (next) => window.FDT_STORE.save((s) => ({ ...s, agenda: next })) };
})();
