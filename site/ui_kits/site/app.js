/* Gerado por scripts/build-ui.js a partir de ui-files.json. Não edite: edite os .jsx e rode npm run build. */
const { Icon: NtIcon, Logo: NtLogo } = window.FlorDeTangerinaDesignSystem_d2b2d4;
function WaText({ text }) {
  return String(text)
    .split(/(\*[^*\n]+\*|_[^_\n]+_)/g)
    .map((p, i) =>
      p.startsWith("*") && p.endsWith("*") && p.length > 2
        ? React.createElement("b", { key: i }, p.slice(1, -1))
        : p.startsWith("_") && p.endsWith("_") && p.length > 2
          ? React.createElement("i", { key: i }, p.slice(1, -1))
          : React.createElement(React.Fragment, { key: i }, p),
    );
}
function WhatsAppPreview({ text, time = "10:42" }) {
  return React.createElement(
    "div",
    {
      style: {
        borderRadius: 20,
        overflow: "hidden",
        border: "1px solid var(--border-soft)",
        boxShadow: "var(--shadow-sm)",
        minWidth: 0,
        background: "#EFE6DA",
      },
    },
    React.createElement(
      "div",
      { style: { display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "#1E5C45", color: "#fff" } },
      React.createElement(
        "span",
        {
          style: {
            width: 34,
            height: 34,
            borderRadius: 999,
            background: "var(--creme-50)",
            display: "grid",
            placeItems: "center",
            flex: "none",
          },
        },
        React.createElement(NtLogo, { variant: "simbolo-micro", height: 20 }),
      ),
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", minWidth: 0 } },
        React.createElement("b", { style: { fontSize: 14, lineHeight: 1.2 } }, "Flor de Tangerina"),
        React.createElement(
          "span",
          { style: { fontSize: 11.5, opacity: 0.85, display: "flex", alignItems: "center", gap: 4 } },
          React.createElement(NtIcon, { name: "check", size: 11, strokeWidth: 3 }),
          "Conta comercial",
        ),
      ),
      React.createElement(
        "span",
        { style: { marginLeft: "auto", display: "flex", opacity: 0.9 } },
        React.createElement(NtIcon, { name: "brand-whatsapp", size: 18 }),
      ),
    ),
    React.createElement(
      "div",
      {
        style: {
          padding: "16px 14px 18px",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60'%3E%3Cg fill='none' stroke='%23C9B79F' stroke-width='1' opacity='.5'%3E%3Ccircle cx='12' cy='12' r='4'/%3E%3Cpath d='M40 10l6 6M46 10l-6 6'/%3E%3Cpath d='M10 44c4-4 8 4 12 0'/%3E%3Ccircle cx='46' cy='46' r='2'/%3E%3C/g%3E%3C/svg%3E")`,
          display: "flex",
          flexDirection: "column",
          gap: 8,
        },
      },
      React.createElement(
        "span",
        {
          style: {
            alignSelf: "center",
            fontSize: 11,
            fontWeight: 700,
            color: "#6B5B4E",
            background: "rgba(255,255,255,.75)",
            padding: "3px 10px",
            borderRadius: 8,
          },
        },
        "HOJE",
      ),
      React.createElement(
        "div",
        {
          style: {
            position: "relative",
            alignSelf: "flex-start",
            maxWidth: "88%",
            background: "#fff",
            borderRadius: "0 12px 12px 12px",
            padding: "8px 12px 6px",
            boxShadow: "0 1px 1px rgba(0,0,0,.08)",
            fontSize: 14.5,
            lineHeight: 1.45,
            color: "#1F1A17",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          },
        },
        React.createElement("span", {
          "aria-hidden": "true",
          style: {
            position: "absolute",
            left: -7,
            top: 0,
            width: 0,
            height: 0,
            borderTop: "8px solid #fff",
            borderLeft: "8px solid transparent",
          },
        }),
        React.createElement(WaText, { text }),
        React.createElement("span", { style: { float: "right", fontSize: 11, color: "#8A8580", margin: "6px 0 -2px 12px" } }, time),
      ),
    ),
  );
}
function EmailPreview({ subject, body, to }) {
  return React.createElement(
    "div",
    {
      style: {
        background: "#fff",
        border: "1px solid var(--border-soft)",
        borderRadius: 20,
        overflow: "hidden",
        minWidth: 0,
        boxShadow: "var(--shadow-sm)",
      },
    },
    React.createElement(
      "div",
      { style: { padding: "12px 16px", borderBottom: "1px solid var(--border-soft)", display: "flex", flexDirection: "column", gap: 3 } },
      React.createElement("b", { style: { fontSize: 15, color: "var(--text-strong)" } }, subject),
      React.createElement(
        "span",
        { style: { fontSize: 12.5, color: "var(--text-muted)", display: "flex", gap: 6, alignItems: "center" } },
        React.createElement(NtIcon, { name: "mail", size: 13 }),
        "Flor de Tangerina <pedidos@flordetangerina.com.br> para ",
        to,
      ),
    ),
    React.createElement(
      "div",
      { style: { background: "var(--creme-100)", padding: 18 } },
      React.createElement(
        "div",
        { style: { background: "var(--creme-50)", borderRadius: 14, overflow: "hidden", border: "1px solid var(--border-soft)" } },
        React.createElement(
          "div",
          { style: { background: "var(--magenta-500)", padding: "14px 18px", display: "flex", justifyContent: "center" } },
          React.createElement(NtLogo, { variant: "logotipo", tone: "branco", height: 24 }),
        ),
        React.createElement(
          "div",
          { style: { padding: "18px 20px", fontSize: 14.5, lineHeight: 1.6, whiteSpace: "pre-wrap", color: "var(--text-body)" } },
          React.createElement(WaText, { text: body }),
        ),
        React.createElement(
          "div",
          { style: { padding: "10px 20px 16px", fontSize: 12, color: "var(--text-muted)", borderTop: "1px solid var(--border-soft)" } },
          "Feito à mão em Porto Velho · flordetangerina.com.br",
        ),
      ),
    ),
  );
}
function StatusTimeline({ order }) {
  const steps = window.FDT_STORE.statusesFor(order),
    cur = steps.findIndex((s) => s.id === order.status);
  return React.createElement(
    "ol",
    { style: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" } },
    steps.map((s, i) => {
      const done = i <= cur,
        now = i === cur;
      return React.createElement(
        "li",
        { key: s.id, style: { display: "grid", gridTemplateColumns: "32px 1fr", gap: 12, minHeight: 46 } },
        React.createElement(
          "div",
          { style: { display: "flex", flexDirection: "column", alignItems: "center" } },
          React.createElement(
            "span",
            {
              style: {
                width: 28,
                height: 28,
                borderRadius: 999,
                display: "grid",
                placeItems: "center",
                background: done ? "var(--magenta-500)" : "var(--creme-200)",
                color: done ? "#fff" : "var(--text-muted)",
                boxShadow: now ? "0 0 0 4px var(--magenta-100)" : "none",
              },
            },
            React.createElement(NtIcon, { name: s.icon, size: 14, strokeWidth: 2.4 }),
          ),
          i < steps.length - 1
            ? React.createElement("span", { style: { flex: 1, width: 2, background: i < cur ? "var(--magenta-500)" : "var(--creme-300)" } })
            : null,
        ),
        React.createElement(
          "div",
          { style: { paddingTop: 4, fontSize: 15, fontWeight: now ? 800 : 600, color: done ? "var(--text-strong)" : "var(--text-muted)" } },
          s.label,
          now
            ? React.createElement("span", { style: { fontWeight: 600, fontSize: 13, color: "var(--magenta-700)", marginLeft: 8 } }, "agora")
            : null,
        ),
      );
    }),
  );
}
Object.assign(window, { WhatsAppPreview, EmailPreview, StatusTimeline, WaText });
const { Icon: DbIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  WEEK = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
function nextDays(n, from = 1) {
  const out = [];
  for (let i = from; i <= n; i++) {
    const d = new Date(window.FDT_TODAY);
    d.setDate(d.getDate() + i), out.push(d);
  }
  return out;
}
const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString(),
  daysFromToday = (d) => Math.round((d - window.FDT_TODAY) / 864e5),
  fmtDay = (d) => `${WEEK[d.getDay()]}, ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`,
  DB_CSS = `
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
function useDbCss() {
  React.useEffect(() => {
    if (document.getElementById("db-css")) return;
    const s = document.createElement("style");
    (s.id = "db-css"), (s.textContent = DB_CSS), document.head.appendChild(s);
  }, []);
}
function OrderDateBar({ date, setDate, fromToday = !1, minLead = 0, title = "Para quando é?" }) {
  useDbCss();
  const days = nextDays(16, fromToday ? 0 : 1),
    row = React.useRef(null),
    [edge, setEdge] = React.useState({ l: !1, r: !0 }),
    onScroll = () => {
      const el = row.current;
      el && setEdge({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
    };
  React.useEffect(() => {
    onScroll();
    const el = row.current,
      on = el && el.querySelector(".is-on");
    on && el.scrollTo({ left: on.offsetLeft - 48 });
  }, [fromToday]);
  const nudge = (k) => row.current && row.current.scrollBy({ left: k * 220, behavior: "smooth" }),
    when = fromToday && window.fdtReadyWhen ? window.fdtReadyWhen() : null;
  return React.createElement(
    "div",
    { style: { display: "flex", flexDirection: "column", gap: 12 } },
    React.createElement(
      "div",
      { style: { display: "flex", alignItems: "center", gap: "4px 10px", flexWrap: "wrap" } },
      React.createElement(
        "span",
        {
          style: {
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            whiteSpace: "nowrap",
            fontWeight: 800,
            fontSize: 15,
            color: "var(--text-strong)",
          },
        },
        React.createElement(DbIcon, { name: "calendar", size: 18, color: "var(--magenta-500)" }),
        title,
      ),
      React.createElement(
        "span",
        { style: { fontSize: 13.5, fontWeight: 600, color: date ? "var(--magenta-700)" : "var(--text-muted)" } },
        date ? (daysFromToday(date) === 0 ? "Hoje, pronta entrega" : "Para " + fmtDay(date)) : "Escolha o dia da entrega ou retirada",
      ),
    ),
    React.createElement(
      "div",
      { className: "db-wrap" },
      React.createElement(
        "div",
        { className: "db-row", ref: row, onScroll, role: "listbox", "aria-label": "Dia da entrega ou retirada" },
        days.map((d) => {
          const ag = window.FDT_AGENDA.state(d),
            n = daysFromToday(d),
            isToday = n === 0,
            tooSoon = !isToday && n < minLead,
            closed = isToday ? !(ag.open && when && when.today) : !ag.available || tooSoon,
            on = sameDay(d, date),
            tag = isToday ? (closed ? "encerrado" : "pronta") : tooSoon ? "prazo" : ag.open ? (ag.full ? "lotado" : "") : "fechado";
          return React.createElement(
            "button",
            {
              key: d.toISOString(),
              type: "button",
              role: "option",
              "aria-selected": on,
              className: "db-day" + (on ? " is-on" : "") + (isToday ? " is-today" : ""),
              disabled: closed,
              title:
                ag.note ||
                (tooSoon
                  ? "Não dá tempo de produzir até este dia"
                  : closed
                    ? isToday
                      ? "Pedidos para hoje encerrados"
                      : ag.open
                        ? "Sem vagas neste dia"
                        : "Não atendemos neste dia"
                    : void 0),
              onClick: () => setDate(on ? null : d),
              "aria-label": (isToday ? "Hoje" : WEEK[d.getDay()] + " " + d.getDate()) + (closed ? ", indisponível" : ""),
            },
            React.createElement("small", null, isToday ? "Hoje" : WEEK[d.getDay()]),
            React.createElement("b", null, d.getDate()),
            tag ? React.createElement("i", null, tag) : null,
          );
        }),
      ),
      React.createElement(
        "span",
        { className: "db-fade l", style: { opacity: edge.l ? 1 : 0 } },
        edge.l
          ? React.createElement(
              "button",
              { type: "button", className: "db-arrow l", onClick: () => nudge(-1), "aria-label": "Dias anteriores" },
              React.createElement(DbIcon, { name: "chevron-left", size: 18 }),
            )
          : null,
      ),
      React.createElement(
        "span",
        { className: "db-fade r", style: { opacity: edge.r ? 1 : 0 } },
        edge.r
          ? React.createElement(
              "button",
              { type: "button", className: "db-arrow r", onClick: () => nudge(1), "aria-label": "Próximos dias" },
              React.createElement(DbIcon, { name: "chevron-right", size: 18 }),
            )
          : null,
      ),
    ),
  );
}
function OrderDateCard(props) {
  return React.createElement(
    "div",
    {
      style: {
        padding: 16,
        background: "var(--surface-card)",
        borderRadius: 20,
        boxShadow: "0 1px 2px rgba(74,44,24,.05), 0 6px 18px rgba(74,44,24,.06)",
      },
    },
    React.createElement(OrderDateBar, { ...props }),
  );
}
Object.assign(window, { OrderDateBar, OrderDateCard, fmtDay, daysFromToday });
const { Icon: BbIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;
function BackBar({ go, to = "home", arg, label = "Voltar" }) {
  return React.createElement(
    "button",
    {
      type: "button",
      onClick: () => {
        window.history.state && window.history.state.i > 0 ? window.history.back() : go(to, arg, { replace: !0 });
      },
      className: "fdt-back",
    },
    React.createElement(BbIcon, { name: "chevron-left", size: 18 }),
    label,
  );
}
window.BackBar = BackBar;
const { Badge: ScBadge, Logo: ScLogo, Icon: ScIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  SHOP_CSS = `
.shop-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:24px 20px}
@media (max-width:560px){.shop-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}}
.shop-card{display:flex;flex-direction:column;min-width:0;height:100%;padding:8px;box-sizing:border-box;background:var(--surface-card);border-radius:24px;box-shadow:0 1px 2px rgba(74,44,24,.06),0 8px 24px rgba(74,44,24,.07);transition:transform .35s cubic-bezier(.16,1,.3,1),box-shadow .35s}
@media (hover:hover){.shop-card:hover{transform:translateY(-3px);box-shadow:0 2px 4px rgba(74,44,24,.06),0 16px 36px rgba(74,44,24,.12)}.shop-card:hover .shop-media img{transform:scale(1.05)}}
.shop-media{position:relative;display:block;width:100%;padding:0;border:0;background:var(--creme-200);border-radius:18px;overflow:hidden;cursor:pointer;aspect-ratio:1/1}
.shop-media img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .8s cubic-bezier(.16,1,.3,1)}
.shop-media:focus-visible,.shop-fab:focus-visible{outline:3px solid var(--magenta-500);outline-offset:3px}
.shop-body{display:flex;flex-direction:column;gap:6px;padding:14px 8px 0;flex:1}
.shop-name{margin:0;font-family:var(--font-serif);font-weight:600;font-size:clamp(18px,2vw,21px);line-height:1.15;color:var(--text-strong);cursor:pointer;text-wrap:balance}
.shop-rate{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:700;color:var(--text-body)}.shop-rate svg{color:#E0A526}.shop-rate small{font-weight:600;color:var(--text-muted)}
.shop-desc{margin:0;font-size:13.5px;line-height:1.45;color:var(--text-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.shop-foot{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 4px 4px 8px}
.shop-price{display:flex;flex-direction:column;gap:2px;min-width:0}
.shop-price small{font-size:11.5px;font-weight:700;color:var(--text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:15px;line-height:15px}
.shop-price b{font-size:20px;font-weight:800;color:var(--text-strong);white-space:nowrap;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.1}
.shop-fab{flex:none;width:46px;height:46px;border-radius:999px;border:0;background:var(--magenta-500);color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 16px rgba(194,24,91,.28);transition:transform .2s cubic-bezier(.16,1,.3,1),background .2s,box-shadow .2s}
.shop-fab:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 10px 22px rgba(194,24,91,.34)}
.shop-fab:active{transform:scale(.94)}
.shop-fab.is-soft{background:var(--magenta-50);color:var(--magenta-700);box-shadow:none}
.shop-fab.is-done{background:var(--oliva-700,#4a5a26);box-shadow:none}
@media (max-width:560px){.shop-x{display:none}.shop-card{padding:6px;border-radius:20px}.shop-media{border-radius:15px}.shop-body{padding:10px 6px 0;gap:4px}.shop-desc{font-size:12.5px}.shop-foot{padding:12px 2px 2px 6px;gap:6px}.shop-price b{font-size:16.5px}.shop-fab{width:42px;height:42px}}
`;
function useShopCss() {
  React.useEffect(() => {
    if (document.getElementById("shop-css")) return;
    const s = document.createElement("style");
    (s.id = "shop-css"), (s.textContent = SHOP_CSS), document.head.appendChild(s);
  }, []);
}
const shopBRL = (n) =>
  "R$ " +
  Number(n)
    .toFixed(2)
    .replace(".", ",")
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
function ShopPhoto({ src, alt, ratio }) {
  return src
    ? React.createElement("img", {
        src,
        alt: alt || "",
        loading: "lazy",
        decoding: "async",
        style: ratio ? { aspectRatio: ratio } : void 0,
      })
    : React.createElement(
        "div",
        { "aria-hidden": "true", style: { width: "100%", height: "100%", display: "grid", placeItems: "center" } },
        React.createElement(ScLogo, { variant: "simbolo", tone: "marrom", height: 44, style: { opacity: 0.18 } }),
      );
}
const SC_BELL = React.createElement(
  "svg",
  {
    width: "20",
    height: "20",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  },
  React.createElement("path", { d: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" }),
  React.createElement("path", { d: "M10.3 21a1.94 1.94 0 0 0 3.4 0" }),
);
function ShopCard({ product: p, onOpen, onAdd }) {
  useShopCss();
  const [done, setDone] = React.useState(!1),
    timer = React.useRef(0);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const sizes = p.sizes || [],
    min = sizes.length ? Math.min(...sizes.map((s) => s.price)) : 0,
    choose = sizes.length > 1 || (p.flavors || []).length > 1,
    badge = p.soldOut ? { variant: "esgotado" } : (p.badges || []).find((b) => b.variant !== "prazo" && b.variant !== "esgotado"),
    meta =
      (sizes.find((s) => s.price === min) || {}).serves ||
      (sizes.length > 1 ? sizes.length + " tamanhos" : (p.flavors || []).length > 1 ? p.flavors.length + " sabores" : ""),
    add = () => {
      if (choose || p.soldOut) return onOpen();
      const s = sizes[0];
      onAdd({ id: p.id, name: p.name, size: s && s.label, flavor: (p.flavors || [])[0], price: s && s.price }),
        setDone(!0),
        clearTimeout(timer.current),
        (timer.current = setTimeout(() => setDone(!1), 1400));
    },
    label = p.soldOut
      ? "Avise-me quando " + p.name + " voltar"
      : choose
        ? "Escolher tamanho e sabor de " + p.name
        : "Adicionar " + p.name + " à sacola",
    lead = p.soldOut ? "esgotado" : sizes.length > 1 ? "a partir de" : "",
    extra = !p.soldOut && meta ? meta : "";
  return React.createElement(
    "article",
    { className: "shop-card" },
    React.createElement(
      "button",
      {
        type: "button",
        className: "shop-media",
        onClick: onOpen,
        "aria-label": "Ver " + p.name,
        style: { filter: p.soldOut ? "grayscale(.6)" : "none" },
      },
      React.createElement(ShopPhoto, { src: p.thumb || p.image, alt: p.name }),
      badge
        ? React.createElement(
            "span",
            { style: { position: "absolute", top: 10, left: 10, maxWidth: "calc(100% - 20px)", overflow: "hidden", borderRadius: 999 } },
            React.createElement(ScBadge, { size: "sm", variant: badge.variant, date: badge.date }, badge.label),
          )
        : null,
    ),
    React.createElement(
      "div",
      { className: "shop-body" },
      React.createElement("h3", { className: "shop-name", onClick: onOpen }, p.name),
      React.createElement(ShopRating, { id: p.id }),
      p.description ? React.createElement("p", { className: "shop-desc" }, p.description) : null,
    ),
    React.createElement(
      "div",
      { className: "shop-foot" },
      React.createElement(
        "span",
        { className: "shop-price" },
        React.createElement(
          "small",
          null,
          lead,
          lead && extra
            ? React.createElement("span", { className: "shop-x" }, " · ", extra)
            : extra
              ? React.createElement("span", { className: "shop-x" }, extra)
              : null,
          !lead && !extra ? " " : null,
        ),
        React.createElement("b", null, shopBRL(min)),
      ),
      React.createElement(
        "button",
        {
          type: "button",
          className: "shop-fab" + (done ? " is-done" : p.soldOut ? " is-soft" : ""),
          onClick: add,
          "aria-label": done ? p.name + " adicionado" : label,
          title: p.soldOut ? "Avise-me" : choose ? "Escolher" : "Adicionar",
        },
        done
          ? React.createElement(ScIcon, { name: "check", size: 22 })
          : p.soldOut
            ? SC_BELL
            : choose
              ? React.createElement(ScIcon, { name: "arrow-right", size: 20 })
              : React.createElement(ScIcon, { name: "plus", size: 22 }),
      ),
    ),
  );
}
const SC_STAR = (fill) =>
  React.createElement(
    "svg",
    { width: "13", height: "13", viewBox: "0 0 24 24", "aria-hidden": "true" },
    React.createElement("path", {
      d: "m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8Z",
      fill: fill ? "currentColor" : "none",
      stroke: "currentColor",
      strokeWidth: "1.6",
      strokeLinejoin: "round",
    }),
  );
function ShopRating({ id, big }) {
  const r = (window.FDT_RATINGS || {})[id];
  if (!r || !r[1]) return null;
  const [avg, n] = r;
  return React.createElement(
    "span",
    {
      className: "shop-rate",
      style: big ? { fontSize: 15 } : void 0,
      "aria-label": "Nota " + String(avg).replace(".", ",") + " de 5, " + n + (n === 1 ? " avaliação" : " avaliações"),
    },
    SC_STAR(!0),
    String(avg.toFixed(1)).replace(".", ","),
    " ",
    React.createElement("small", null, "(", n, ")"),
  );
}
function ShopGrid({ products, go, addToCart, style }) {
  return (
    useShopCss(),
    React.createElement(
      "div",
      { className: "shop-grid", style },
      products.map((p) => React.createElement(ShopCard, { key: p.id, product: p, onOpen: () => go("product", p.id), onAdd: addToCart })),
    )
  );
}
function fdtImg(id, name) {
  const P = window.FDT_PRODUCTS || [],
    p = (id && P.find((x) => x.id === id)) || (name && P.find((x) => x.name === name));
  return p ? p.thumb || p.image : null;
}
function ItemLine({ item, size = 56 }) {
  const src = item.id === "caixa" ? null : fdtImg(item.id, item.name);
  return React.createElement(
    "div",
    { style: { display: "grid", gridTemplateColumns: size + "px minmax(0,1fr) auto", gap: 12, alignItems: "center" } },
    React.createElement(
      "span",
      { style: { width: size, height: size, borderRadius: 12, overflow: "hidden", background: "var(--creme-200)", display: "block" } },
      src
        ? React.createElement("img", {
            src,
            alt: "",
            loading: "lazy",
            style: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
          })
        : React.createElement(ShopPhoto, { alt: "" }),
    ),
    React.createElement(
      "span",
      { style: { minWidth: 0, display: "flex", flexDirection: "column", gap: 2 } },
      React.createElement(
        "span",
        { style: { fontWeight: 700, color: "var(--text-strong)", fontSize: 15, lineHeight: 1.3 } },
        item.qty,
        "× ",
        item.name,
      ),
      item.size || item.flavor || item.ready
        ? React.createElement(
            "span",
            { style: { fontSize: 13, color: "var(--text-muted)", lineHeight: 1.35 } },
            item.ready
              ? React.createElement("b", { style: { color: "#3f7f46" } }, "Pronta entrega", item.size || item.flavor ? " · " : "")
              : null,
            [item.size, item.flavor].filter(Boolean).join(" · "),
          )
        : null,
    ),
    React.createElement(
      "b",
      { style: { whiteSpace: "nowrap", color: "var(--text-strong)", fontSize: 15 } },
      shopBRL(item.price * item.qty),
    ),
  );
}
Object.assign(window, { ShopRating, ShopCard, ShopGrid, ShopPhoto, shopBRL, fdtImg, ItemLine });
const { Icon: RdIcon, Button: RdButton } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  RD_CSS = `
.rd-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:24px 20px}
@media (max-width:560px){.rd-row.is-scroll{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;margin:0 calc(-1 * var(--gutter));padding:4px var(--gutter) 12px;scrollbar-width:none}.rd-row.is-scroll::-webkit-scrollbar{display:none}.rd-row.is-scroll>*{flex:0 0 66%;scroll-snap-align:start}.rd-row:not(.is-scroll){grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}}
.rd-tag{position:absolute;top:10px;left:10px;display:inline-flex;align-items:center;gap:6px;padding:5px 10px 5px 8px;border-radius:999px;background:rgba(255,255,255,.94);color:var(--oliva-700,#4a5a26);font:800 12px/1 var(--font-sans);box-shadow:0 2px 8px rgba(74,44,24,.12)}
.rd-dot{width:8px;height:8px;border-radius:999px;background:#3f9b4f;box-shadow:0 0 0 3px rgba(63,155,79,.2);animation:rdPulse 2s ease-in-out infinite}
@keyframes rdPulse{50%{box-shadow:0 0 0 6px rgba(63,155,79,0)}}
@media (prefers-reduced-motion:reduce){.rd-dot{animation:none}}
.rd-left{font-size:12px;font-weight:800;color:var(--magenta-700)}
.rd-banner{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:14px 16px;border-radius:18px;background:linear-gradient(135deg,rgba(63,155,79,.10),rgba(63,155,79,.03));border:1px solid rgba(63,155,79,.25)}
.rd-pick{display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:18px;background:linear-gradient(135deg,rgba(63,155,79,.10),rgba(63,155,79,.03));border:1px solid rgba(63,155,79,.25)}
.rd-opt{display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap;padding:10px 12px;border-radius:14px;background:var(--surface-card)}
`;
function useRdCss() {
  React.useEffect(() => {
    if (document.getElementById("rd-css")) return;
    const s = document.createElement("style");
    (s.id = "rd-css"), (s.textContent = RD_CSS), document.head.appendChild(s);
  }, []);
}
function fdtReady(productId) {
  const st = window.FDT_STORE.get(),
    P = window.FDT_PRODUCTS || [];
  return (st.ready || [])
    .filter((r) => r.qty > 0 && (!productId || r.productId === productId))
    .map((r) => {
      const p = P.find((x) => x.id === r.productId);
      if (!p) return null;
      const size = (p.sizes || []).find((z) => z.label === r.size) || (p.sizes || [])[0] || { price: p.price };
      return { ...r, product: p, price: size.price };
    })
    .filter(Boolean);
}
function fdtReadyWhen() {
  const A = window.FDT_AGENDA,
    a = A.get(),
    [hh, mm] = String(a.hours.close || "18:00")
      .split(":")
      .map(Number),
    limit = hh * 60 + (mm || 0) - 30,
    label = Math.floor(limit / 60) + "h" + (limit % 60 ? String(limit % 60).padStart(2, "0") : ""),
    local = new Date(Date.now() - 4 * 36e5),
    mins = local.getUTCHours() * 60 + local.getUTCMinutes();
  return A.state(window.FDT_TODAY).open && mins <= limit
    ? { today: !0, text: "Peça até as " + label + " e leve hoje" }
    : { today: !1, text: "Sai no próximo dia de atendimento, sem esperar a produção" };
}
const readyItem = (r) => ({
  id: r.productId,
  ready: r.id,
  max: r.qty,
  name: r.product.name,
  size: r.size,
  flavor: r.flavor,
  price: r.price,
  qty: 1,
});
function ReadyCard({ r, go, addToCart }) {
  const [done, setDone] = React.useState(!1),
    t = React.useRef(0);
  React.useEffect(() => () => clearTimeout(t.current), []);
  const add = () => {
      addToCart(readyItem(r)), setDone(!0), clearTimeout(t.current), (t.current = setTimeout(() => setDone(!1), 1400));
    },
    open = () => go("product", r.productId),
    opts = [r.size && (r.product.sizes || []).length > 1 ? r.size : "", r.flavor && (r.product.flavors || []).length > 1 ? r.flavor : ""]
      .filter(Boolean)
      .join(" · ");
  return React.createElement(
    "article",
    { className: "shop-card" },
    React.createElement(
      "button",
      { type: "button", className: "shop-media", onClick: open, "aria-label": "Ver " + r.product.name },
      React.createElement(ShopPhoto, { src: r.product.thumb || r.product.image, alt: r.product.name }),
      React.createElement(
        "span",
        { className: "rd-tag" },
        React.createElement("span", { className: "rd-dot", "aria-hidden": "true" }),
        "Pronta entrega",
      ),
    ),
    React.createElement(
      "div",
      { className: "shop-body" },
      React.createElement("h3", { className: "shop-name", onClick: open }, r.product.name),
      opts ? React.createElement("p", { className: "shop-desc", style: { WebkitLineClamp: 1 } }, opts) : null,
    ),
    React.createElement(
      "div",
      { className: "shop-foot" },
      React.createElement(
        "span",
        { className: "shop-price" },
        React.createElement(
          "small",
          { className: "rd-left" },
          r.qty <= 3 ? (r.qty === 1 ? "Última unidade" : "Últimas " + r.qty) : r.qty + " prontas",
        ),
        React.createElement("b", null, shopBRL(r.price)),
      ),
      React.createElement(
        "button",
        {
          type: "button",
          className: "shop-fab" + (done ? " is-done" : ""),
          onClick: add,
          "aria-label": done ? r.product.name + " adicionado" : "Adicionar " + r.product.name + " pronta entrega à sacola",
          title: "Adicionar",
        },
        done ? React.createElement(RdIcon, { name: "check", size: 22 }) : React.createElement(RdIcon, { name: "plus", size: 22 }),
      ),
    ),
  );
}
function ReadyBanner() {
  const w = fdtReadyWhen();
  return React.createElement(
    "div",
    { className: "rd-banner" },
    React.createElement(
      "span",
      { style: { width: 40, height: 40, borderRadius: 12, background: "#fff", display: "grid", placeItems: "center", flex: "none" } },
      React.createElement(RdIcon, { name: "clock", size: 20, color: "#3f9b4f" }),
    ),
    React.createElement(
      "span",
      { style: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: "1 1 220px" } },
      React.createElement("b", { style: { color: "var(--text-strong)", fontSize: 15 } }, w.text),
      React.createElement(
        "span",
        { style: { fontSize: 13.5, color: "var(--text-body)" } },
        "Retirada no ateliê ou entrega por motoboy do iFood.",
      ),
    ),
  );
}
function ReadyShelf({ go, addToCart, limit = 4 }) {
  useShopCss(), useRdCss();
  const list = fdtReady();
  return list.length
    ? React.createElement(
        "div",
        { className: "hm-sec" },
        React.createElement(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 16,
              marginBottom: 20,
              flexWrap: "wrap",
            },
          },
          React.createElement(
            "div",
            { style: { display: "flex", flexDirection: "column", gap: 8, maxWidth: 560 } },
            React.createElement(
              "span",
              {
                style: {
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 13,
                  fontWeight: 800,
                  color: "#3f7f46",
                  letterSpacing: ".04em",
                  textTransform: "uppercase",
                },
              },
              React.createElement("span", { className: "rd-dot", "aria-hidden": "true" }),
              "Feito hoje",
            ),
            React.createElement("h2", { className: "hm-h2" }, "Pronta entrega"),
            React.createElement(
              "p",
              { style: { margin: 0, fontSize: 16, lineHeight: 1.55, color: "var(--text-body)" } },
              fdtReadyWhen().text,
              ". Poucas unidades: quando acaba, acaba.",
            ),
          ),
          list.length > limit
            ? React.createElement(
                "button",
                { type: "button", className: "hm-link", style: { color: "var(--magenta-500)" }, onClick: () => go("pronta") },
                "Ver tudo (",
                list.length,
                ")",
                React.createElement(RdIcon, { name: "arrow-right", size: 16 }),
              )
            : null,
        ),
        React.createElement(
          "div",
          { className: "rd-row is-scroll" },
          list.slice(0, limit).map((r) => React.createElement(ReadyCard, { key: r.id, r, go, addToCart })),
        ),
      )
    : null;
}
function ReadyScreen({ go, addToCart }) {
  useShopCss(), useRdCss();
  const list = fdtReady();
  return React.createElement(
    "main",
    {
      style: {
        maxWidth: "var(--container-max)",
        margin: "0 auto",
        padding: "16px var(--gutter) 80px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      },
    },
    React.createElement(BackBar, { go, to: "home" }),
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 8 } },
      React.createElement(
        "h1",
        {
          style: {
            margin: 0,
            fontFamily: "var(--font-serif)",
            fontWeight: 500,
            fontSize: "clamp(34px, 4.6vw, 48px)",
            lineHeight: 1.05,
            color: "var(--text-strong)",
          },
        },
        "Pronta entrega",
      ),
      React.createElement(
        "p",
        { style: { margin: 0, fontSize: 16, color: "var(--text-body)", maxWidth: 620 } },
        "Doces que já saíram do forno. Não precisa esperar o prazo de encomenda.",
      ),
    ),
    React.createElement(ReadyBanner, null),
    list.length
      ? React.createElement(
          "div",
          { className: "rd-row" },
          list.map((r) => React.createElement(ReadyCard, { key: r.id, r, go, addToCart })),
        )
      : React.createElement(
          "div",
          {
            style: {
              display: "flex",
              flexDirection: "column",
              gap: 12,
              alignItems: "flex-start",
              padding: 24,
              borderRadius: 20,
              background: "var(--surface-card)",
            },
          },
          React.createElement("b", { style: { fontSize: 17, color: "var(--text-strong)" } }, "Hoje não sobrou nada pronto."),
          React.createElement(
            "span",
            { style: { fontSize: 15 } },
            "Encomende para os próximos dias: brownies ficam prontos em 24 h, bolos em 48 h.",
          ),
          React.createElement(RdButton, { onClick: () => go("catalog", "Bolos") }, "Ver cardápio"),
        ),
  );
}
function ReadyPick({ productId, go, addToCart }) {
  useRdCss();
  const list = fdtReady(productId);
  if (!list.length) return null;
  const w = fdtReadyWhen();
  return React.createElement(
    "div",
    { className: "rd-pick" },
    React.createElement(
      "span",
      { style: { display: "flex", alignItems: "center", gap: 8, fontWeight: 800, color: "var(--text-strong)" } },
      React.createElement("span", { className: "rd-dot", "aria-hidden": "true" }),
      "Tem pronto ",
      w.today ? "hoje" : "para o próximo dia",
    ),
    list.map((r) =>
      React.createElement(
        "div",
        { key: r.id, className: "rd-opt" },
        React.createElement(
          "span",
          { style: { display: "flex", flexDirection: "column", minWidth: 0 } },
          React.createElement(
            "b",
            { style: { fontSize: 14.5, color: "var(--text-strong)" } },
            [r.size, r.flavor].filter(Boolean).join(" · ") || r.product.name,
          ),
          React.createElement(
            "span",
            { style: { fontSize: 13, color: "var(--text-muted)" } },
            shopBRL(r.price),
            " · ",
            r.qty === 1 ? "última unidade" : r.qty + " unidades",
          ),
        ),
        React.createElement(
          RdButton,
          {
            size: "sm",
            variant: "secondary",
            icon: "shopping-bag",
            onClick: () => {
              addToCart(readyItem(r)), go("cart");
            },
          },
          "Levar esta",
        ),
      ),
    ),
  );
}
Object.assign(window, { fdtReady, fdtReadyWhen, ReadyShelf, ReadyScreen, ReadyPick, ReadyCard });
const { Icon: OcIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  FDT_OCCASIONS = [
    {
      id: "Aniversário",
      hint: "bolos para cantar parabéns",
      icon: '<path d="M12 3c1 1.2 1 2.4 0 3.2-1-.8-1-2 0-3.2Z"/><path d="M12 6.5V9M5 13a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7H5Z"/><path d="M5 16c1.2 0 1.2-1 2.3-1s1.2 1 2.3 1 1.2-1 2.4-1 1.2 1 2.3 1 1.2-1 2.4-1 1.1 1 2.3 1M3 20h18"/>',
    },
    { id: "Natal", hint: "panetones e especiais", icon: '<path d="m12 3 4 6h-2.5l3.5 5h-3l3 4H7l3-4H7l3.5-5H8Z"/><path d="M12 18v3"/>' },
    {
      id: "Presente",
      hint: "caixas e mimos",
      icon: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3-5-3.5-5-1.5S10 8 12 8Zm0 0c1.5-3 5-3.5 5-1.5S14 8 12 8Z"/>',
    },
    {
      id: "Café da tarde",
      hint: "para dividir na mesa",
      icon: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H16M8 3v3M12 3v3"/>',
    },
    {
      id: "Festa",
      hint: "para muita gente",
      icon: '<path d="m4 20 5-14 9 9Z"/><path d="M14 4c.5 1 .5 2 0 3M19 9c-1 .5-2 .5-3 0M17 3l.5 1.5M20.5 6.5 19 7"/>',
    },
  ],
  OC_BY_CAT = {
    Bolos: ["Aniversário", "Festa", "Café da tarde"],
    Sobremesas: ["Festa", "Aniversário"],
    Doces: ["Presente", "Festa"],
    Brownies: ["Presente", "Café da tarde"],
    Panetones: ["Natal", "Presente"],
    "Especial de Natal": ["Natal", "Presente"],
  };
function fdtOccasionsOf(p) {
  if (Array.isArray(p.occasions) && p.occasions.length) return p.occasions;
  const out = [...(OC_BY_CAT[p.cat] || [])];
  return (p.badges || []).some((b) => b.variant === "natal") && !out.includes("Natal") && out.unshift("Natal"), out;
}
const ocSvg = (d, size = 22) =>
    React.createElement("svg", {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.8",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      dangerouslySetInnerHTML: { __html: d },
    }),
  OC_CSS = `
.oc-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.oc-card{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:16px;border-radius:20px;border:1px solid transparent;background:var(--surface-card);cursor:pointer;text-align:left;font-family:var(--font-sans);box-shadow:0 1px 2px rgba(74,44,24,.05),0 6px 18px rgba(74,44,24,.06);transition:transform .25s cubic-bezier(.16,1,.3,1),box-shadow .25s,border-color .2s}
.oc-card:hover{transform:translateY(-2px);box-shadow:0 2px 4px rgba(74,44,24,.06),0 14px 30px rgba(74,44,24,.1)}
.oc-card:focus-visible{outline:3px solid var(--magenta-500);outline-offset:2px}
.oc-card.is-on{border-color:var(--magenta-500);background:var(--magenta-50)}
.oc-ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--magenta-50);color:var(--magenta-500)}
.oc-card.is-on .oc-ic{background:var(--magenta-500);color:#fff}
.oc-card b{font-size:15.5px;color:var(--text-strong);line-height:1.2}
.oc-card small{font-size:12.5px;color:var(--text-muted);line-height:1.35}
@media (max-width:1024px){.oc-row{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media (max-width:640px){.oc-row{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.oc-card{padding:14px;gap:8px;border-radius:18px}.oc-ic{width:40px;height:40px;border-radius:12px}.oc-card b{font-size:15px}.oc-card small{font-size:12.5px}
.oc-card:last-child:nth-child(odd){grid-column:1/-1;flex-direction:row;align-items:center;gap:12px}}
`;
function useOcCss() {
  React.useEffect(() => {
    if (document.getElementById("oc-css")) return;
    const s = document.createElement("style");
    (s.id = "oc-css"), (s.textContent = OC_CSS), document.head.appendChild(s);
  }, []);
}
function OccasionCards({ go, current }) {
  useOcCss();
  const P = window.FDT_PRODUCTS || [],
    list = FDT_OCCASIONS.filter((o) => P.some((p) => fdtOccasionsOf(p).includes(o.id)));
  return React.createElement(
    "div",
    { className: "oc-row", role: "list" },
    list.map((o) =>
      React.createElement(
        "button",
        {
          key: o.id,
          type: "button",
          role: "listitem",
          className: "oc-card" + (current === o.id ? " is-on" : ""),
          "aria-current": current === o.id ? "page" : void 0,
          onClick: () => go("ocasiao", o.id, current ? { replace: !0 } : void 0),
        },
        React.createElement("span", { className: "oc-ic" }, ocSvg(o.icon)),
        React.createElement(
          "span",
          null,
          React.createElement("b", null, o.id),
          React.createElement("br", null),
          React.createElement("small", null, o.hint),
        ),
      ),
    ),
  );
}
function OccasionSection({ go }) {
  return React.createElement(
    "div",
    { className: "hm-sec" },
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 8, marginBottom: 20, maxWidth: 560 } },
      React.createElement("h2", { className: "hm-h2" }, "Para qual ocasião?"),
      React.createElement(
        "p",
        { style: { margin: 0, fontSize: 16, lineHeight: 1.55, color: "var(--text-body)" } },
        "Escolha o momento e a gente mostra o que combina.",
      ),
    ),
    React.createElement(OccasionCards, { go }),
  );
}
function OccasionScreen({ occasion, go, addToCart }) {
  const o = FDT_OCCASIONS.find((x) => x.id === occasion) || FDT_OCCASIONS[0],
    list = (window.FDT_PRODUCTS || [])
      .filter((p) => p.active !== !1 && fdtOccasionsOf(p).includes(o.id))
      .sort((a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0) || (a.soldOut ? 1 : 0) - (b.soldOut ? 1 : 0));
  return React.createElement(
    "main",
    {
      style: {
        maxWidth: "var(--container-max)",
        margin: "0 auto",
        padding: "16px var(--gutter) 80px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 22,
      },
    },
    React.createElement(BackBar, { go, to: "home" }),
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 8 } },
      React.createElement(
        "h1",
        {
          style: {
            margin: 0,
            fontFamily: "var(--font-serif)",
            fontWeight: 500,
            fontSize: "clamp(34px, 4.6vw, 48px)",
            lineHeight: 1.05,
            color: "var(--text-strong)",
          },
        },
        o.id,
      ),
      React.createElement(
        "p",
        { style: { margin: 0, fontSize: 16, color: "var(--text-body)" } },
        list.length,
        " ",
        list.length === 1 ? "opção" : "opções",
        " ",
        o.hint,
        ".",
      ),
    ),
    React.createElement(OccasionCards, { go, current: o.id }),
    list.length
      ? React.createElement(ShopGrid, { products: list, go, addToCart })
      : React.createElement("p", { style: { fontSize: 16, color: "var(--text-muted)" } }, "Nada marcado para esta ocasião por enquanto."),
    o.id === "Aniversário" || o.id === "Festa"
      ? React.createElement(
          "button",
          {
            type: "button",
            className: "hm-link",
            style: {
              color: "var(--magenta-700)",
              alignSelf: "flex-start",
              border: 0,
              background: "none",
              font: "700 15px var(--font-sans)",
              cursor: "pointer",
              minHeight: 44,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            },
            onClick: () => go("custom"),
          },
          "Quer um bolo com tema? Peça um orçamento",
          React.createElement(OcIcon, { name: "arrow-right", size: 16 }),
        )
      : null,
  );
}
Object.assign(window, { FDT_OCCASIONS, fdtOccasionsOf, OccasionSection, OccasionScreen, OccasionCards });
const { Icon: NsIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;
function natalCountdownText(now) {
  const end = window.FDT_NATAL_DEADLINE ? window.FDT_NATAL_DEADLINE.getTime() : 0,
    base = window.FDT_TODAY ? window.FDT_TODAY.getTime() + (now % 864e5) : now,
    ms = Math.max(0, end - base);
  if (!ms) return "Encomendas de Natal encerradas";
  const d = Math.floor(ms / 864e5),
    h = Math.floor((ms % 864e5) / 36e5);
  return "Encomendas fecham em " + (d ? d + (d === 1 ? " dia" : " dias") + (h ? " e " + h + " h" : "") : h + " h");
}
const NS_CSS =
  ".ns-band{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:32px;align-items:center}.ns-band img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:16px;display:block}@media (max-width:760px){.ns-band{grid-template-columns:1fr}.ns-band img{display:none}}";
function NatalSection({ go }) {
  const [now, setNow] = React.useState(Date.now());
  React.useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 6e4);
    return () => clearInterval(t);
  }, []),
    React.useEffect(() => {
      if (document.getElementById("ns-css")) return;
      const s = document.createElement("style");
      (s.id = "ns-css"), (s.textContent = NS_CSS), document.head.appendChild(s);
    }, []);
  const photo = (window.FDT_PRODUCTS || []).find((p) => (p.cat === "Especial de Natal" || p.cat === "Panetones") && p.image);
  return React.createElement(
    "section",
    {
      "aria-label": "Especial de Natal",
      className: "ns-band",
      style: { borderRadius: 24, background: "var(--natal-pinho-500)", color: "var(--creme-50)", padding: "clamp(24px, 4vw, 44px)" },
    },
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 12 } },
      React.createElement(
        "h1",
        { style: { margin: 0, fontFamily: "var(--font-serif)", fontWeight: 500, fontSize: "clamp(34px, 4.6vw, 52px)", lineHeight: 1.05 } },
        "Especial de ",
        React.createElement(
          "span",
          { style: { fontFamily: "var(--font-script)", fontWeight: 400, color: "var(--natal-dourado-500)", fontSize: "1.2em" } },
          "Natal",
        ),
      ),
      React.createElement(
        "p",
        { style: { margin: 0, maxWidth: 560, fontSize: 16.5, lineHeight: 1.6, color: "var(--creme-100)" } },
        "Panetones, bolos e cestas feitos à mão, em pouca quantidade, para a sua mesa de Natal. Quando a agenda enche, as encomendas fecham.",
      ),
      React.createElement(
        "span",
        {
          style: { display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700, color: "var(--natal-dourado-500)" },
        },
        React.createElement(NsIcon, { name: "clock", size: 16 }),
        natalCountdownText(now),
      ),
      go
        ? React.createElement(
            "div",
            null,
            React.createElement(
              "button",
              {
                type: "button",
                onClick: () => go("gift"),
                style: {
                  minHeight: 44,
                  border: 0,
                  background: "none",
                  padding: 0,
                  color: "var(--creme-50)",
                  font: "800 15px var(--font-sans)",
                  textDecoration: "underline",
                  textUnderlineOffset: 5,
                  cursor: "pointer",
                },
              },
              "Montar caixa de presente",
            ),
          )
        : null,
    ),
    photo ? React.createElement("img", { src: photo.image, alt: photo.name }) : null,
  );
}
window.NatalSection = NatalSection;
const { Button: PcButton, ProductPhoto: PcPhoto, Icon: PcIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  PROMO_CSS = `
.pc{position:relative;border-radius:28px;background:var(--surface-card);border:1px solid var(--border-soft);box-shadow:var(--shadow-xs);overflow:hidden;isolation:isolate}
.pc-stitch{position:absolute;inset:9px;width:calc(100% - 18px);height:calc(100% - 18px);pointer-events:none;overflow:visible}
.pc-stitch rect{stroke-dasharray:7 6;}
.pc h3{padding-right:92px}
.pc-tag{position:absolute;top:-4px;right:34px;transform-origin:50% 0;z-index:3}
.pc-photo{transition:transform .8s cubic-bezier(.16,1,.3,1)}
.pc:hover .pc-photo.a{transform:rotate(-5deg) translateX(-3px)}.pc:hover .pc-photo.b{transform:rotate(4.5deg) translateX(3px) translateY(14px)}
.pc-cta{position:relative}
.pc-price{font-family:var(--font-sans);font-weight:800;font-variant-numeric:lining-nums tabular-nums;letter-spacing:-.02em}
`;
function comboOf(promo) {
  const P = window.FDT_PRODUCTS || [],
    items = (promo.productIds || [])
      .map((id) => P.find((p) => p.id === id))
      .filter(Boolean)
      .map((p) => ({ p, size: p.sizes[0] })),
    full = items.reduce((s, i) => s + i.size.price, 0),
    pct = Number(promo.pct) || 0,
    price = Math.round(full * (100 - pct)) / 100;
  return { items, full, price, save: Math.round((full - price) * 100) / 100, pct };
}
function PromoCombo({ promo, go, addToCart }) {
  React.useEffect(() => {
    if (document.getElementById("pc-css")) return;
    const s = document.createElement("style");
    (s.id = "pc-css"), (s.textContent = PROMO_CSS), document.head.appendChild(s);
  }, []);
  const c = comboOf(promo),
    brl = window.FDT_brl;
  if (!c.items.length)
    return React.createElement(
      "div",
      { className: "pc", style: { padding: "26px 30px" } },
      React.createElement(
        "svg",
        { className: "pc-stitch", "aria-hidden": "true" },
        React.createElement("rect", {
          x: "0",
          y: "0",
          width: "100%",
          height: "100%",
          rx: "20",
          fill: "none",
          stroke: "var(--tangerina-300)",
          strokeWidth: "1.6",
        }),
      ),
      React.createElement(
        "b",
        { style: { fontFamily: "var(--font-serif)", fontSize: 26, fontWeight: 600, color: "var(--text-strong)" } },
        promo.title,
      ),
      React.createElement("p", { style: { margin: "6px 0 0", fontSize: 16 } }, promo.text, promo.until ? " Até " + promo.until + "." : ""),
    );
  const add = () => {
      c.items.forEach(({ p, size }) =>
        addToCart({
          id: p.id,
          name: p.name,
          size: size.label,
          flavor: "Combo · " + promo.title,
          price: Math.round(size.price * (100 - c.pct)) / 100,
          promo: promo.id,
        }),
      ),
        go && go("cart");
    },
    [a, b] = c.items;
  return React.createElement(
    "article",
    { className: "pc", "aria-label": promo.title },
    React.createElement(
      "svg",
      { className: "pc-stitch", "aria-hidden": "true" },
      React.createElement("rect", {
        x: "0",
        y: "0",
        width: "100%",
        height: "100%",
        rx: "20",
        fill: "none",
        stroke: "var(--tangerina-500)",
        strokeOpacity: ".55",
        strokeWidth: "1.6",
      }),
    ),
    React.createElement(
      "div",
      { className: "pc-tag", "aria-hidden": "true" },
      React.createElement(
        "svg",
        { width: "2", height: "26", style: { display: "block", margin: "0 auto" } },
        React.createElement("line", { x1: "1", y1: "0", x2: "1", y2: "26", stroke: "var(--marrom-500)", strokeWidth: "1.4" }),
      ),
      React.createElement(
        "div",
        {
          style: {
            width: 74,
            height: 86,
            background: "#D9B48A",
            backgroundImage: "var(--texture-paper)",
            clipPath: "polygon(50% 0, 100% 18%, 100% 100%, 0 100%, 0 18%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            paddingTop: 14,
            boxSizing: "border-box",
            color: "var(--marrom-900)",
          },
        },
        React.createElement("span", { className: "pc-price", style: { fontSize: 26, lineHeight: 1 } }, "−", c.pct, "%"),
        React.createElement("span", { style: { fontFamily: "var(--font-script)", fontSize: 17, lineHeight: 1.1 } }, "no combo"),
      ),
    ),
    React.createElement(
      "div",
      {
        style: {
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
          gap: 28,
          alignItems: "center",
          padding: "clamp(24px, 3.4vw, 40px)",
        },
      },
      React.createElement(
        "div",
        {
          style: {
            position: "relative",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            alignItems: "center",
            gap: 0,
            padding: "6px 10px",
          },
        },
        React.createElement(
          "div",
          {
            className: "pc-photo a",
            style: { transform: "rotate(-4deg)", padding: 8, background: "#fff", borderRadius: 14, boxShadow: "var(--shadow-md)" },
          },
          React.createElement(PcPhoto, { ratio: "1 / 1", radius: "8px", label: a.p.name }),
        ),
        React.createElement(
          "div",
          {
            className: "pc-photo b",
            style: {
              transform: "rotate(3deg) translateY(14px)",
              padding: 8,
              background: "#fff",
              borderRadius: 14,
              boxShadow: "var(--shadow-md)",
              marginLeft: -16,
            },
          },
          b ? React.createElement(PcPhoto, { ratio: "1 / 1", radius: "8px", label: b.p.name }) : null,
        ),
        b
          ? React.createElement(
              "span",
              {
                className: "pc-plus",
                style: {
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  marginLeft: -22,
                  marginTop: -16,
                  width: 44,
                  height: 44,
                  borderRadius: 999,
                  background: "var(--magenta-500)",
                  color: "#fff",
                  display: "grid",
                  placeItems: "center",
                  boxShadow: "0 0 0 5px var(--creme-50)",
                },
              },
              React.createElement(PcIcon, { name: "plus", size: 22, strokeWidth: 2.6 }),
            )
          : null,
      ),
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 14, minWidth: 0 } },
        React.createElement(
          "span",
          { style: { fontFamily: "var(--font-serif)", fontWeight: 700, fontSize: 12, letterSpacing: ".22em", color: "var(--text-gold)" } },
          "COMBO DA ESTAÇÃO",
        ),
        React.createElement(
          "h3",
          {
            style: {
              margin: 0,
              fontFamily: "var(--font-serif)",
              fontWeight: 500,
              fontSize: "clamp(28px, 3vw, 38px)",
              lineHeight: 1.08,
              color: "var(--text-strong)",
              textWrap: "balance",
            },
          },
          promo.title,
        ),
        React.createElement(
          "ul",
          { style: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 } },
          c.items.map(({ p, size }) =>
            React.createElement(
              "li",
              {
                key: p.id,
                style: {
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  fontSize: 15,
                  borderBottom: "1px solid var(--border-soft)",
                  paddingBottom: 6,
                },
              },
              React.createElement(
                "span",
                { style: { display: "flex", gap: 8, alignItems: "center", minWidth: 0 } },
                React.createElement(PcIcon, { name: "check", size: 16, color: "var(--oliva-500)", strokeWidth: 2.4 }),
                p.name,
                " · ",
                size.label,
              ),
              React.createElement(
                "span",
                { className: "pc-price", style: { color: "var(--text-muted)", fontWeight: 700, whiteSpace: "nowrap" } },
                brl(size.price),
              ),
            ),
          ),
        ),
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "flex-end", gap: 14, flexWrap: "wrap" } },
          React.createElement(
            "div",
            { style: { display: "flex", flexDirection: "column" } },
            React.createElement(
              "span",
              {
                className: "pc-price",
                style: { fontSize: 15, fontWeight: 700, color: "var(--text-muted)", textDecoration: "line-through" },
              },
              brl(c.full),
            ),
            React.createElement(
              "span",
              { className: "pc-price", style: { fontSize: 40, lineHeight: 1, color: "var(--magenta-700)" } },
              brl(c.price),
            ),
          ),
          React.createElement(
            "span",
            {
              style: {
                padding: "6px 12px",
                borderRadius: 999,
                background: "var(--oliva-100)",
                color: "var(--oliva-700)",
                fontWeight: 800,
                fontSize: 13.5,
                whiteSpace: "nowrap",
              },
            },
            "você economiza ",
            brl(c.save),
          ),
        ),
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" } },
          React.createElement(PcButton, { size: "lg", icon: "shopping-bag", onClick: add }, "Quero o combo"),
          promo.until
            ? React.createElement(
                "span",
                { style: { display: "flex", gap: 6, alignItems: "center", fontSize: 14, fontWeight: 700, color: "var(--text-body)" } },
                React.createElement(PcIcon, { name: "clock", size: 16, color: "var(--magenta-500)" }),
                "Só até ",
                promo.until,
              )
            : null,
        ),
        promo.text ? React.createElement("span", { style: { fontSize: 13.5, color: "var(--text-muted)" } }, promo.text) : null,
      ),
    ),
  );
}
Object.assign(window, { PromoCombo, comboOf });
const { Icon: RvIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  RV_CSS = `
.rv-track{display:grid;grid-auto-flow:column;grid-auto-columns:100%;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:4px 2px 8px;scroll-behavior:smooth}
.rv-track::-webkit-scrollbar{display:none}
@media (min-width:640px){.rv-track{grid-auto-columns:calc((100% - 16px) / 2)}}
@media (min-width:980px){.rv-track{grid-auto-columns:calc((100% - 32px) / 3)}}
.rv-card{scroll-snap-align:start;display:flex;flex-direction:column;gap:14px;padding:22px 22px 18px;background:var(--surface-card);border:1px solid var(--border-soft);border-radius:var(--radius-lg);box-shadow:var(--shadow-xs);min-width:0}
.rv-dot{width:8px;height:8px;border-radius:99px;border:0;padding:0;background:var(--creme-400,#d9c3a1);cursor:pointer;transition:width .3s,background-color .3s}
.rv-dot[aria-current="true"]{width:22px;background:var(--magenta-500)}
.rv-arrow{width:44px;height:44px;border-radius:999px;border:1px solid var(--border-strong);background:var(--surface-card);color:var(--marrom-900);display:grid;place-items:center;cursor:pointer}
.rv-arrow:hover{border-color:var(--magenta-500);color:var(--magenta-500)}
.rv-track:focus-visible{outline:2px solid var(--magenta-700);outline-offset:3px;border-radius:12px}
@media (prefers-reduced-motion:reduce){.rv-track{scroll-behavior:auto}.rv-dot{transition:none}}
`;
function RvStars({ n }) {
  return React.createElement(
    "span",
    { role: "img", "aria-label": `${n} de 5 estrelas`, style: { display: "inline-flex", gap: 3 } },
    [0, 1, 2, 3, 4].map((i) =>
      React.createElement(
        "svg",
        {
          key: i,
          width: "16",
          height: "16",
          viewBox: "0 0 12 12",
          "aria-hidden": "true",
          style: { color: i < n ? "var(--tangerina-500)" : "var(--creme-300, #EAD3B2)" },
        },
        React.createElement("path", { d: "M6 .8 7.6 4.2l3.6.4-2.7 2.5.8 3.6L6 8.9 2.7 10.7l.8-3.6L.8 4.6l3.6-.4z", fill: "currentColor" }),
      ),
    ),
  );
}
function ReviewsSection() {
  const [items, setItems] = React.useState([]),
    [page, setPage] = React.useState({ i: 0, n: 1 }),
    track = React.useRef(null);
  if (
    (React.useEffect(() => {
      if (!document.getElementById("rv-css")) {
        const s = document.createElement("style");
        (s.id = "rv-css"), (s.textContent = RV_CSS), document.head.appendChild(s);
      }
      window.FDT_SERVER &&
        window.FDT_SERVER.server &&
        fetch("/api/public/reviews")
          .then((r) => r.json())
          .then((j) => setItems(j.items || []))
          .catch(() => {});
    }, []),
    React.useEffect(() => {
      const el = track.current;
      if (!el) return;
      const read = () => {
        const card = el.firstElementChild,
          per = Math.max(1, Math.round(el.clientWidth / Math.max(1, card ? card.offsetWidth : el.clientWidth))),
          n = Math.max(1, Math.ceil(items.length / per));
        setPage({ n, i: Math.min(n - 1, Math.round(el.scrollLeft / Math.max(1, el.clientWidth - 1))) });
      };
      return (
        read(),
        el.addEventListener("scroll", read, { passive: !0 }),
        window.addEventListener("resize", read),
        () => {
          el.removeEventListener("scroll", read), window.removeEventListener("resize", read);
        }
      );
    }, [items.length]),
    !items.length)
  )
    return null;
  const turn = (d) => {
    const el = track.current,
      max = el.scrollWidth - el.clientWidth;
    d > 0 && el.scrollLeft >= max - 4
      ? el.scrollTo({ left: 0 })
      : d < 0 && el.scrollLeft <= 4
        ? el.scrollTo({ left: max })
        : el.scrollBy({ left: d * el.clientWidth });
  };
  return React.createElement(
    "section",
    {
      "aria-labelledby": "rv-title",
      style: {
        width: "100%",
        maxWidth: "var(--container-max)",
        margin: "0 auto",
        padding: "0 var(--gutter)",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      },
    },
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 8 } },
      React.createElement(
        "h2",
        {
          id: "rv-title",
          style: { margin: 0, fontFamily: "var(--font-serif)", fontWeight: 500, fontSize: 36, color: "var(--text-strong)" },
        },
        "O que dizem da gente",
      ),
    ),
    React.createElement(
      "div",
      {
        className: "rv-track",
        ref: track,
        tabIndex: 0,
        role: "region",
        "aria-label": "Avaliações de clientes",
        onKeyDown: (e) => {
          (e.key === "ArrowRight" || e.key === "ArrowLeft") && (e.preventDefault(), turn(e.key === "ArrowRight" ? 1 : -1));
        },
      },
      items.map((r, i) =>
        React.createElement(
          "figure",
          { key: i, className: "rv-card", style: { margin: 0 } },
          React.createElement(RvStars, { n: r.stars }),
          React.createElement(
            "blockquote",
            {
              style: {
                margin: 0,
                fontFamily: "var(--font-serif)",
                fontStyle: "italic",
                fontSize: 20,
                lineHeight: 1.4,
                color: "var(--text-strong)",
                overflowWrap: "anywhere",
              },
            },
            "“",
            r.text,
            "”",
          ),
          React.createElement(
            "figcaption",
            { style: { display: "flex", alignItems: "center", gap: 12, marginTop: "auto" } },
            React.createElement(
              "span",
              {
                "aria-hidden": "true",
                style: {
                  width: 40,
                  height: 40,
                  borderRadius: 999,
                  background: "var(--magenta-50)",
                  color: "var(--magenta-700)",
                  display: "grid",
                  placeItems: "center",
                  fontFamily: "var(--font-serif)",
                  fontWeight: 700,
                  fontSize: 19,
                  flex: "none",
                },
              },
              r.name[0],
            ),
            React.createElement(
              "span",
              { style: { fontSize: 14, minWidth: 0 } },
              React.createElement("b", { style: { color: "var(--text-strong)" } }, r.name),
              r.item
                ? React.createElement(
                    "span",
                    {
                      style: {
                        display: "block",
                        color: "var(--text-muted)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      },
                    },
                    "pediu ",
                    r.item,
                  )
                : null,
            ),
          ),
        ),
      ),
    ),
    page.n > 1
      ? React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: 14 } },
          React.createElement(
            "button",
            { type: "button", className: "rv-arrow", onClick: () => turn(-1), "aria-label": "Avaliações anteriores" },
            React.createElement(RvIcon, { name: "chevron-left", size: 18 }),
          ),
          React.createElement(
            "div",
            { style: { display: "flex", gap: 8 } },
            Array.from({ length: page.n }, (_, i) =>
              React.createElement("button", {
                key: i,
                type: "button",
                className: "rv-dot",
                "aria-label": `Página ${i + 1}`,
                "aria-current": page.i === i ? "true" : void 0,
                onClick: () => track.current.scrollTo({ left: i * track.current.clientWidth }),
              }),
            ),
          ),
          React.createElement(
            "button",
            { type: "button", className: "rv-arrow", onClick: () => turn(1), "aria-label": "Próximas avaliações" },
            React.createElement(RvIcon, { name: "chevron-right", size: 18 }),
          ),
        )
      : null,
  );
}
window.ReviewsSection = ReviewsSection;
const { Button: KitButton, Icon: KitIcon, GiftTag: KitGiftTag, Logo: KitLogo } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  HOME_CSS = `
.hm{display:flex;flex-direction:column;gap:clamp(56px,8vw,104px);padding:clamp(16px,3vw,32px) 0 clamp(56px,8vw,96px)}
.hm-sec{width:100%;max-width:var(--container-max);margin:0 auto;padding:0 var(--gutter);box-sizing:border-box}
.hm-hero{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:center;border-radius:28px;padding:clamp(20px,4vw,56px)}
.hm-hero-media{position:relative}.hm-hero-img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:20px;display:block;max-height:560px}
.hm-seal{position:absolute;left:-34px;bottom:-30px;filter:drop-shadow(0 12px 22px rgba(0,0,0,.3));transform:rotate(-8deg);animation:hmSeal .9s cubic-bezier(.16,1,.3,1) .2s both;pointer-events:none}
.hm-seal span{width:clamp(108px,12vw,150px)!important;height:auto!important}
@keyframes hmSeal{from{opacity:0;transform:rotate(-24deg) scale(.8)}to{opacity:1;transform:rotate(-8deg) scale(1)}}
@media (prefers-reduced-motion:reduce){.hm-seal{animation:none}}
.hm-h1{margin:0;font-family:var(--font-serif);font-weight:500;font-size:clamp(38px,5.4vw,64px);line-height:1.02;letter-spacing:-.01em;text-wrap:balance}
.hm-script{display:block;font-family:var(--font-script);font-weight:400;font-size:clamp(46px,6.6vw,80px);line-height:1.05;margin-top:2px}
.hm-h2{margin:0;font-family:var(--font-serif);font-weight:500;font-size:clamp(28px,3.4vw,40px);line-height:1.1;color:var(--text-strong)}
.hm-link{display:inline-flex;align-items:center;gap:6px;min-height:44px;border:0;background:none;padding:0;font:800 15px var(--font-sans);cursor:pointer;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1.5px}
.hm-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;counter-reset:st;position:relative}
.hm-steps li{position:relative;display:flex;flex-direction:column;gap:14px;padding:22px 22px 24px;border-radius:22px;background:var(--surface-card);box-shadow:0 1px 2px rgba(74,44,24,.05),0 8px 22px rgba(74,44,24,.06)}
.hm-steps li:not(:last-child)::after{content:"";position:absolute;top:44px;right:-16px;width:16px;border-top:1.5px dashed var(--border-strong)}
.hm-st-top{display:flex;align-items:center;justify-content:space-between}
.hm-st-ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--magenta-50);color:var(--magenta-500)}
.hm-num{font-family:var(--font-serif);font-size:15px;font-weight:600;letter-spacing:.08em;color:var(--text-muted)}
.hm-st-t{font-family:var(--font-serif);font-weight:600;font-size:21px;line-height:1.15;color:var(--text-strong)}
.hm-st-d{font-size:14.5px;line-height:1.5;color:var(--text-body);margin-top:-6px}
@media (max-width:860px){.hm-hero{grid-template-columns:1fr;border-radius:24px}.hm-hero-media{order:-1}.hm-hero-img{aspect-ratio:4/3}.hm-seal{left:auto;right:-6px;bottom:-26px}.hm-seal span{width:96px!important}.hm-steps{grid-template-columns:repeat(2,minmax(0,1fr))}.hm-steps li:nth-child(2)::after{display:none}}
@media (max-width:560px){.hm-steps{grid-template-columns:1fr;gap:0;background:var(--surface-card);border-radius:22px;padding:6px 18px;box-shadow:0 1px 2px rgba(74,44,24,.05),0 8px 22px rgba(74,44,24,.06)}
.hm-steps li{flex-direction:row;align-items:flex-start;gap:14px;padding:16px 0;border-radius:0;background:none;box-shadow:none}
.hm-steps li:not(:last-child){border-bottom:1px solid var(--border-soft)}
.hm-steps li::after{display:none}
.hm-st-top{flex-direction:column;gap:6px;flex:none}.hm-st-ic{width:40px;height:40px;border-radius:12px}.hm-num{display:none}
.hm-st-t{font-size:19px}.hm-st-d{margin-top:4px;font-size:14px}}
`;
function useHomeCss() {
  React.useEffect(() => {
    if (document.getElementById("hm-css")) return;
    const s = document.createElement("style");
    (s.id = "hm-css"), (s.textContent = HOME_CSS), document.head.appendChild(s);
  }, []);
}
function SectionHead({ title, text, action, onAction }) {
  return React.createElement(
    "div",
    { style: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginBottom: 28, flexWrap: "wrap" } },
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 8, maxWidth: 560 } },
      React.createElement("h2", { className: "hm-h2" }, title),
      text ? React.createElement("p", { style: { margin: 0, fontSize: 16, lineHeight: 1.55, color: "var(--text-body)" } }, text) : null,
    ),
    action
      ? React.createElement(
          "button",
          { type: "button", className: "hm-link", style: { color: "var(--magenta-500)" }, onClick: onAction },
          action,
          React.createElement(KitIcon, { name: "arrow-right", size: 16 }),
        )
      : null,
  );
}
function Hero({ season, go, photo, daysLeft }) {
  const natal = season === "natal",
    fg = natal ? "var(--creme-50)" : "var(--text-strong)",
    soft = natal ? "var(--creme-100)" : "var(--text-body)",
    accent = natal ? "var(--natal-dourado-500)" : "var(--magenta-500)";
  return React.createElement(
    "section",
    {
      className: "hm-hero",
      style: { background: natal ? "var(--natal-pinho-500)" : "var(--surface-brand-soft)" },
      "aria-label": natal ? "Natal 2026" : "Flor de Tangerina",
    },
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start", padding: "clamp(4px,1vw,12px)" } },
      React.createElement(
        "span",
        { style: { fontSize: 14, fontWeight: 700, color: accent } },
        natal ? "Natal 2026 · encomendas até 20/12" : "Confeitaria artesanal em Porto Velho",
      ),
      React.createElement(
        "h1",
        { className: "hm-h1", style: { color: fg } },
        natal ? "Uma ceia mais doce," : "Bolos, doces e sobremesas",
        React.createElement("span", { className: "hm-script", style: { color: accent } }, natal ? "feita à mão" : "feitos à mão"),
      ),
      React.createElement(
        "p",
        { style: { margin: 0, maxWidth: 440, fontSize: 17, lineHeight: 1.6, color: soft, textWrap: "pretty" } },
        natal
          ? "Panetone de tangerina com fermentação natural, sobremesas com especiarias e caixas de presente para a sua mesa de Natal."
          : "Ingrediente de verdade, acabamento caprichado e entrega na sua casa.",
      ),
      React.createElement(
        "div",
        { style: { display: "flex", gap: 20, flexWrap: "wrap", alignItems: "center" } },
        React.createElement(
          KitButton,
          { size: "lg", onClick: () => go("catalog", natal ? "Especial de Natal" : "Bolos") },
          natal ? "Ver cardápio de Natal" : "Ver cardápio",
        ),
        React.createElement(
          "button",
          { type: "button", className: "hm-link", style: { color: fg }, onClick: () => go("gift") },
          "Montar caixa de presente",
        ),
      ),
      natal && daysLeft > 0
        ? React.createElement(
            "span",
            { style: { fontSize: 14, color: soft, display: "inline-flex", alignItems: "center", gap: 8 } },
            React.createElement(KitIcon, { name: "clock", size: 16, color: accent }),
            "Encomendas de Natal fecham em ",
            daysLeft,
            " ",
            daysLeft === 1 ? "dia" : "dias",
          )
        : null,
    ),
    photo
      ? React.createElement(
          "div",
          { className: "hm-hero-media" },
          React.createElement("img", { className: "hm-hero-img", src: photo.image, alt: photo.name, fetchpriority: "high" }),
          natal
            ? React.createElement(
                "div",
                { className: "hm-seal", "aria-hidden": "true" },
                React.createElement(KitLogo, { variant: "selo-natal", height: 150 }),
              )
            : null,
        )
      : natal
        ? React.createElement(
            "div",
            { style: { display: "grid", placeItems: "center" } },
            React.createElement(
              "div",
              { style: { filter: "drop-shadow(0 12px 22px rgba(0,0,0,.3))", transform: "rotate(-6deg)" } },
              React.createElement(KitLogo, { variant: "selo-natal", height: 220 }),
            ),
          )
        : null,
  );
}
function HomeScreen({ go, addToCart, season }) {
  useHomeCss();
  const promos = window.useFdtStore().promos.filter((p) => p.active),
    P = window.FDT_PRODUCTS,
    natal = season === "natal",
    photoFirst = (a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0) || (a.soldOut ? 1 : 0) - (b.soldOut ? 1 : 0),
    natalItems = P.filter((p) => p.cat === "Especial de Natal" || p.cat === "Panetones").sort(photoFirst),
    photo = (natal ? natalItems : P).find((p) => p.image) || P.find((p) => p.image),
    shown = new Set(natal ? natalItems.slice(0, 4).map((p) => p.id) : []),
    featured = P.filter((p) => !shown.has(p.id) && p.badges.some((b) => b.variant === "mais-pedido"))
      .concat(P.filter((p) => !shown.has(p.id) && (p.cat === "Sobremesas" || p.cat === "Doces" || p.cat === "Bolos")))
      .filter((p, i, a) => a.findIndex((x) => x.id === p.id) === i)
      .sort(photoFirst)
      .slice(0, 4),
    daysLeft = Math.max(0, Math.floor((window.FDT_NATAL_DEADLINE - window.FDT_TODAY) / 864e5)),
    steps = [
      ["Escolha o dia", "Encomendas com 48 h de antecedência.", "calendar"],
      ["Monte o pedido", "Tamanho, sabor e mensagem no cartão.", "gift"],
      ["Pague com Pix ou cartão", "A confirmação chega no seu WhatsApp.", "check"],
      ["Retire ou receba", "No ateliê ou na sua casa, por motoboy do iFood, com o frete calculado pelo CEP.", "truck"],
    ];
  return React.createElement(
    "main",
    { className: "hm" },
    React.createElement(
      "div",
      { className: "hm-sec" },
      season === "natal" && window.NatalHero ? React.createElement(window.NatalHero, { go }) : React.createElement(Hero, { season, go, photo, daysLeft }),
    ),
    React.createElement(ReadyShelf, { go, addToCart }),
    natal && natalItems.length
      ? React.createElement(
          "div",
          { className: "hm-sec" },
          React.createElement(SectionHead, {
            title: "Especial de Natal",
            text: "Feito em pouca quantidade. Quando a agenda enche, as encomendas fecham.",
            action: "Ver tudo",
            onAction: () => go("catalog", "Especial de Natal"),
          }),
          React.createElement(ShopGrid, { products: natalItems.slice(0, 4), go, addToCart }),
        )
      : null,
    promos.length
      ? React.createElement(
          "div",
          { className: "hm-sec", style: { display: "flex", flexDirection: "column", gap: 18 } },
          promos.map((p) => React.createElement(PromoCombo, { key: p.id, promo: p, go, addToCart })),
        )
      : null,
    featured.length
      ? React.createElement(
          "div",
          { className: "hm-sec" },
          React.createElement(SectionHead, { title: "Mais pedidos", action: "Ver cardápio", onAction: () => go("catalog", "Bolos") }),
          React.createElement(ShopGrid, { products: featured, go, addToCart }),
        )
      : null,
    React.createElement(OccasionSection, { go }),
    React.createElement(ReviewsSection, null),
    React.createElement(
      "div",
      { className: "hm-sec" },
      React.createElement(SectionHead, { title: "Como encomendar", text: "Do pedido à sua mesa em quatro passos." }),
      React.createElement(
        "ol",
        { className: "hm-steps" },
        steps.map(([t, d, ic], i) =>
          React.createElement(
            "li",
            { key: t },
            React.createElement(
              "div",
              { className: "hm-st-top" },
              React.createElement("span", { className: "hm-st-ic", "aria-hidden": "true" }, React.createElement(KitIcon, { name: ic, size: 20 })),
              React.createElement("span", { className: "hm-num", "aria-hidden": "true" }, "0" + (i + 1)),
            ),
            React.createElement(
              "div",
              null,
              React.createElement("b", { className: "hm-st-t", style: { display: "block" } }, t),
              React.createElement("p", { className: "hm-st-d", style: { margin: "8px 0 0" } }, d),
            ),
          ),
        ),
      ),
    ),
    React.createElement(
      "div",
      { className: "hm-sec" },
      React.createElement(
        "div",
        {
          style: {
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
            gap: 32,
            alignItems: "center",
            background: "var(--surface-brand-soft)",
            borderRadius: 28,
            padding: "clamp(28px, 5vw, 56px)",
          },
        },
        React.createElement(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" } },
          React.createElement("h2", { className: "hm-h2" }, "Monte sua caixa de doces"),
          React.createElement(
            "p",
            { style: { margin: 0, fontSize: 17, lineHeight: 1.6, maxWidth: 440 } },
            "Para presentear, com tag e cartão escrito à mão. Ou só pra você, numa caixa simples.",
          ),
          React.createElement(
            "div",
            { style: { display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" } },
            React.createElement(KitButton, { icon: "gift", onClick: () => go("gift") }, "Montar minha caixa"),
            React.createElement(
              "button",
              { type: "button", className: "hm-link", style: { color: "var(--magenta-700)" }, onClick: () => go("custom") },
              "Bolo com tema? Peça um orçamento",
            ),
            window.FDT_CORPORATE && window.FDT_CORPORATE.enabled && (window.FDT_CORPORATE.kits || []).length
              ? React.createElement(
                  "button",
                  { type: "button", className: "hm-link", style: { color: "var(--magenta-700)" }, onClick: () => go("empresas") },
                  "Kits para empresas",
                )
              : null,
            !window.FDT_REWARDS || window.FDT_REWARDS.giftcard
              ? React.createElement(
                  "button",
                  { type: "button", className: "hm-link", style: { color: "var(--magenta-700)" }, onClick: () => go("vale") },
                  "Dar um vale-presente",
                )
              : null,
          ),
        ),
        React.createElement(
          "div",
          { style: { display: "flex", justifyContent: "center" } },
          React.createElement(KitGiftTag, { to: "Ana", from: "Bia", season, width: 150 }),
        ),
      ),
    ),
  );
}
window.HomeScreen = HomeScreen;
const { OptionChips: CatChips } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  CAT_CSS = `
.cat-subs{display:flex;gap:8px;flex-wrap:wrap}
.cat-sub{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--border-soft);background:var(--surface-card);font:700 14px var(--font-sans);color:var(--text-body);cursor:pointer;white-space:nowrap;transition:background .15s,border-color .15s,color .15s}
.cat-sub:hover{border-color:var(--magenta-200);color:var(--magenta-700)}
.cat-sub[aria-pressed=true]{background:var(--magenta-500);border-color:var(--magenta-500);color:#fff;box-shadow:0 6px 14px rgba(194,24,91,.22)}
.cat-sub small{font-size:12px;font-weight:800;opacity:.7}
@media (max-width:560px){.cat-subs{flex-wrap:nowrap;overflow-x:auto;margin:0 calc(-1 * var(--gutter));padding:2px var(--gutter) 6px;scrollbar-width:none}.cat-subs::-webkit-scrollbar{display:none}}
`;
function CatalogScreen({ category: arg, setCategory, go, addToCart, date, setDate }) {
  React.useEffect(() => {
    if (document.getElementById("cat-css")) return;
    const s = document.createElement("style");
    (s.id = "cat-css"), (s.textContent = CAT_CSS), document.head.appendChild(s);
  }, []);
  const [category, subArg] = String(arg || "Bolos").split("|"),
    cats = window.FDT_STORE.get().categories,
    subs = window.fdtSubcats()[category] || [],
    sub = subs.includes(subArg) ? subArg : "",
    lead = window.FDT_LEAD[category] || 2,
    fits = !date || daysFromToday(date) >= lead,
    inCat = window.FDT_PRODUCTS.filter((p) => p.cat === category && p.active !== !1),
    count = (x) => inCat.filter((p) => window.fdtSubOf(p) === x).length,
    list = inCat
      .filter((p) => !sub || window.fdtSubOf(p) === sub)
      .sort((a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0) || (a.soldOut ? 1 : 0) - (b.soldOut ? 1 : 0));
  return React.createElement(
    "main",
    { style: { maxWidth: "var(--container-max)", margin: "0 auto", padding: "16px var(--gutter) 80px", boxSizing: "border-box" } },
    React.createElement(BackBar, { go, to: "home" }),
    category === "Especial de Natal"
      ? React.createElement("div", { style: { marginBottom: 28 } }, React.createElement(NatalSection, { go }))
      : React.createElement(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 8, marginBottom: 24 } },
          React.createElement(
            "h1",
            {
              style: {
                margin: 0,
                fontFamily: "var(--font-serif)",
                fontWeight: 500,
                fontSize: "clamp(34px, 4.6vw, 48px)",
                lineHeight: 1.05,
                color: "var(--text-strong)",
              },
            },
            sub || category,
          ),
          React.createElement(
            "p",
            { style: { margin: 0, fontSize: 16, color: "var(--text-body)" } },
            sub ? category + " · " : "",
            "Pedem ",
            lead === 1 ? "24 h" : lead * 24 + " h",
            " de antecedência. Retirada no ateliê ou entrega em Porto Velho.",
          ),
        ),
    React.createElement("div", { style: { marginBottom: 16 } }, React.createElement(OrderDateCard, { date, setDate })),
    React.createElement(
      "div",
      { style: { marginBottom: subs.length ? 14 : 32 } },
      React.createElement(CatChips, { options: cats, value: category, onChange: setCategory }),
    ),
    subs.length
      ? React.createElement(
          "div",
          { className: "cat-subs", role: "group", "aria-label": "Tipos de " + category, style: { marginBottom: 28 } },
          React.createElement(
            "button",
            { type: "button", className: "cat-sub", "aria-pressed": !sub, onClick: () => setCategory(category) },
            "Todos ",
            React.createElement("small", null, inCat.length),
          ),
          subs.map((x) =>
            React.createElement(
              "button",
              { key: x, type: "button", className: "cat-sub", "aria-pressed": sub === x, onClick: () => setCategory(category + "|" + x) },
              x,
              " ",
              React.createElement("small", null, count(x)),
            ),
          ),
        )
      : null,
    fits
      ? null
      : React.createElement(
          "div",
          {
            style: {
              display: "flex",
              flexDirection: "column",
              gap: 6,
              padding: "18px 20px",
              borderRadius: 16,
              background: "var(--magenta-50)",
              marginBottom: 24,
            },
          },
          React.createElement(
            "b",
            { style: { color: "var(--magenta-800)" } },
            "Para ",
            fmtDay(date),
            " não dá tempo de fazer ",
            category.toLowerCase(),
            ".",
          ),
          React.createElement(
            "span",
            { style: { fontSize: 15 } },
            "Escolha um dia a partir de ",
            lead,
            " dias de hoje, ou veja os brownies, que ficam prontos em 24 h.",
          ),
        ),
    list.length
      ? React.createElement(ShopGrid, {
          products: list,
          go,
          addToCart,
          style: { opacity: fits ? 1 : 0.45, pointerEvents: fits ? "auto" : "none" },
        })
      : React.createElement(
          "div",
          {
            style: {
              display: "flex",
              flexDirection: "column",
              gap: 12,
              alignItems: "flex-start",
              margin: "8px 0",
              padding: 24,
              borderRadius: 20,
              background: "var(--surface-card)",
            },
          },
          React.createElement(
            "b",
            { style: { fontSize: 17, color: "var(--text-strong)" } },
            sub ? sub + ": em breve no cardápio." : "Nada nesta categoria por enquanto.",
          ),
          React.createElement(
            "span",
            { style: { fontSize: 15 } },
            "Quer encomendar assim mesmo? Peça um orçamento que a gente responde no WhatsApp.",
          ),
          React.createElement(
            "button",
            {
              type: "button",
              onClick: () => go("custom"),
              style: {
                border: 0,
                background: "none",
                padding: 0,
                minHeight: 44,
                font: "800 15px var(--font-sans)",
                color: "var(--magenta-700)",
                cursor: "pointer",
              },
            },
            "Pedir orçamento →",
          ),
        ),
  );
}
window.CatalogScreen = CatalogScreen;
const {
    Badge: PdBadge,
    OptionChips: PdChips,
    QuantityStepper: PdQty,
    Button: PdButton,
    Icon: PdIcon,
  } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  PD_CSS = `
.pd-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(24px,5vw,64px);align-items:start}.pd-grid>*{min-width:0}.pd-buy>button{min-width:0}
.pd-photo{position:sticky;top:96px;border-radius:24px;overflow:hidden;background:var(--creme-200);aspect-ratio:1/1}
.pd-photo img{width:100%;height:100%;object-fit:cover;display:block}
.pd-buy{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
@media (max-width:820px){.pd-grid{grid-template-columns:minmax(0,1fr)}.pd-photo{position:relative;top:0;aspect-ratio:4/3;margin:0 calc(-1 * var(--gutter));border-radius:0}
.pd-buy{flex-wrap:nowrap}.pd-buy>button{flex:1}
.pd-fixed{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;gap:12px;align-items:center;padding:12px var(--gutter) calc(12px + env(safe-area-inset-bottom));background:var(--surface-page);border-top:1px solid var(--border-soft);box-shadow:0 -6px 18px rgba(74,44,24,.08);animation:fdtUp .25s ease both}.pd-fixed>button{flex:1;min-width:0}}
@media (min-width:821px){.pd-fixed{display:none}}
`;
function Waitlist({ p, go }) {
  const [f, setF] = React.useState({ name: "", phone: "", consent: !1 }),
    [st, setSt] = React.useState(""),
    [err, setErr] = React.useState(""),
    inp = {
      height: 48,
      padding: "0 14px",
      borderRadius: 12,
      border: "1px solid var(--border-strong)",
      background: "var(--surface-card)",
      fontFamily: "var(--font-sans)",
      fontSize: 16,
      color: "var(--text-strong)",
      width: "100%",
      boxSizing: "border-box",
    },
    ok = f.name.trim().length >= 2 && f.phone.replace(/\D/g, "").length >= 10 && f.consent;
  return st === "ok"
    ? React.createElement(
        "div",
        {
          role: "status",
          style: {
            padding: 16,
            borderRadius: 16,
            background: "var(--oliva-100)",
            color: "var(--oliva-700)",
            fontWeight: 700,
            lineHeight: 1.5,
          },
        },
        "Pronto! Assim que o ",
        p.name,
        " voltar, a gente te chama no WhatsApp.",
      )
    : React.createElement(
        "form",
        {
          onSubmit: (e) => {
            e.preventDefault(),
              !(!ok || st === "busy") &&
                (setSt("busy"),
                setErr(""),
                window.FDT_SERVER.site
                  .lead({ kind: "waitlist", productId: p.id, ...f })
                  .then(() => setSt("ok"))
                  .catch((x) => {
                    setErr(x.message || "Não deu para enviar."), setSt("");
                  }));
          },
          style: {
            display: "flex",
            flexDirection: "column",
            gap: 12,
            padding: 16,
            borderRadius: 16,
            background: "var(--surface-card)",
            border: "1px solid var(--border-soft)",
          },
        },
        React.createElement(
          "b",
          { style: { color: "var(--text-strong)", fontSize: 16 } },
          "Esgotado por enquanto. Quer ser avisada quando voltar?",
        ),
        React.createElement(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 180px), 1fr))", gap: 10 } },
          React.createElement("input", {
            value: f.name,
            onChange: (e) => setF({ ...f, name: e.target.value }),
            placeholder: "Seu nome",
            "aria-label": "Seu nome",
            autoComplete: "name",
            maxLength: 80,
            style: inp,
          }),
          React.createElement("input", {
            value: f.phone,
            onChange: (e) => setF({ ...f, phone: e.target.value }),
            placeholder: "WhatsApp com DDD",
            "aria-label": "WhatsApp",
            inputMode: "tel",
            autoComplete: "tel",
            maxLength: 20,
            style: inp,
          }),
        ),
        React.createElement(
          "label",
          { style: { display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13.5, lineHeight: 1.45 } },
          React.createElement("input", {
            type: "checkbox",
            checked: f.consent,
            onChange: (e) => setF({ ...f, consent: e.target.checked }),
            style: { width: 20, height: 20, accentColor: "var(--magenta-500)", flex: "none" },
          }),
          React.createElement(
            "span",
            null,
            "Autorizo o aviso pelo WhatsApp (",
            React.createElement(
              "a",
              {
                href: "#",
                onClick: (e) => {
                  e.preventDefault(), go("privacy");
                },
                style: { color: "var(--magenta-700)" },
              },
              "privacidade",
            ),
            ").",
          ),
        ),
        err
          ? React.createElement("span", { role: "alert", style: { fontSize: 14, fontWeight: 700, color: "var(--magenta-700)" } }, err)
          : null,
        React.createElement(
          "div",
          null,
          React.createElement(
            PdButton,
            { type: "submit", disabled: !ok || st === "busy" },
            st === "busy" ? "Enviando…" : "Avise-me quando tiver",
          ),
        ),
      );
}
function ProductReviews({ id }) {
  const [items, setItems] = React.useState([]);
  React.useEffect(() => {
    setItems([]),
      window.FDT_SERVER &&
        window.FDT_SERVER.server &&
        fetch("/api/public/reviews?product=" + encodeURIComponent(id))
          .then((r2) => r2.json())
          .then((j) => setItems(j.items || []))
          .catch(() => {});
  }, [id]);
  const r = (window.FDT_RATINGS || {})[id];
  return items.length
    ? React.createElement(
        "section",
        {
          style: { marginTop: "clamp(32px, 6vw, 56px)", display: "flex", flexDirection: "column", gap: 16 },
          "aria-label": "Avaliações do produto",
        },
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap" } },
          React.createElement(
            "h2",
            {
              style: {
                margin: 0,
                fontFamily: "var(--font-serif)",
                fontWeight: 500,
                fontSize: "clamp(26px, 3.4vw, 34px)",
                color: "var(--text-strong)",
              },
            },
            "Quem provou",
          ),
          r
            ? React.createElement(
                "span",
                { style: { fontSize: 14, color: "var(--text-muted)" } },
                "nota ",
                String(r[0].toFixed(1)).replace(".", ","),
                " em ",
                r[1],
                " ",
                r[1] === 1 ? "avaliação" : "avaliações",
                " de pedidos entregues",
              )
            : null,
        ),
        React.createElement(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))", gap: 14 } },
          items.map((v, i) =>
            React.createElement(
              "figure",
              {
                key: i,
                style: {
                  margin: 0,
                  padding: 18,
                  borderRadius: 20,
                  background: "var(--surface-card)",
                  boxShadow: "0 1px 2px rgba(74,44,24,.05), 0 6px 18px rgba(74,44,24,.06)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                },
              },
              React.createElement(
                "span",
                { style: { color: "#E0A526", letterSpacing: 2, fontSize: 15 }, "aria-label": v.stars + " de 5 estrelas" },
                "★".repeat(v.stars),
                React.createElement("span", { style: { color: "var(--border-strong)" } }, "★".repeat(5 - v.stars)),
              ),
              React.createElement(
                "blockquote",
                { style: { margin: 0, fontSize: 15.5, lineHeight: 1.55, color: "var(--text-body)" } },
                "“",
                v.text,
                "”",
              ),
              React.createElement(
                "figcaption",
                { style: { fontSize: 13.5, fontWeight: 700, color: "var(--text-strong)" } },
                v.name,
                " ",
                React.createElement("span", { style: { fontWeight: 600, color: "var(--text-muted)" } }, "· compra verificada"),
              ),
            ),
          ),
        ),
      )
    : null;
}
function ProductScreen({ id, go, addToCart }) {
  React.useEffect(() => {
    if (document.getElementById("pd-css")) return;
    const s = document.createElement("style");
    (s.id = "pd-css"), (s.textContent = PD_CSS), document.head.appendChild(s);
  }, []);
  const p = window.FDT_PRODUCTS.find((x) => x.id === id) || window.FDT_PRODUCTS[0],
    lead = (window.FDT_LEAD || {})[p.cat] || 2,
    [size, setSize] = React.useState(p.sizes[0].label),
    [flavor, setFlavor] = React.useState(p.flavors[0]),
    [qty, setQty] = React.useState(1),
    [note, setNote] = React.useState(""),
    cur = p.sizes.find((s) => s.label === size) || p.sizes[0],
    badges = p.badges.filter((b) => b.variant !== "esgotado"),
    label = { fontSize: 14, fontWeight: 700, color: "var(--text-strong)" },
    buyRef = React.useRef(null),
    [pin, setPin] = React.useState(!1);
  React.useEffect(() => {
    let raf = 0;
    const f = () => {
      cancelAnimationFrame(raf),
        (raf = requestAnimationFrame(() => {
          const el = buyRef.current;
          el && setPin(el.getBoundingClientRect().bottom < 0);
        }));
    };
    return (
      window.addEventListener("scroll", f, { passive: !0 }),
      f(),
      () => {
        window.removeEventListener("scroll", f), cancelAnimationFrame(raf);
      }
    );
  }, []);
  const add = () => {
    addToCart({ id: p.id, name: p.name, size, flavor, price: cur.price, qty, note }), go("cart");
  };
  return React.createElement(
    "main",
    { style: { maxWidth: "var(--container-max)", margin: "0 auto", padding: "12px var(--gutter) 40px", boxSizing: "border-box" } },
    React.createElement(BackBar, { go, to: "catalog", arg: p.cat }),
    React.createElement(
      "div",
      { className: "pd-grid" },
      React.createElement(
        "div",
        { className: "pd-photo", style: p.image ? void 0 : { aspectRatio: "16 / 9" } },
        React.createElement(ShopPhoto, { src: p.image, alt: p.name }),
      ),
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 22 } },
        React.createElement(
          "div",
          { style: { display: "flex", flexDirection: "column", gap: 12 } },
          badges.length
            ? React.createElement(
                "div",
                { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
                badges.map((b, i) => React.createElement(PdBadge, { key: i, size: "sm", variant: b.variant, date: b.date })),
              )
            : null,
          React.createElement(
            "h1",
            {
              style: {
                margin: 0,
                fontFamily: "var(--font-serif)",
                fontWeight: 500,
                fontSize: "clamp(32px, 4.4vw, 48px)",
                lineHeight: 1.05,
                color: "var(--text-strong)",
                textWrap: "balance",
              },
            },
            p.name,
          ),
          React.createElement(ShopRating, { id: p.id, big: !0 }),
          React.createElement("p", { style: { margin: 0, fontSize: 17, lineHeight: 1.6, color: "var(--text-body)" } }, p.description),
        ),
        React.createElement(
          "div",
          { style: { fontFamily: "var(--font-sans)", fontWeight: 800, fontSize: 28, color: "var(--text-price)" } },
          shopBRL(cur.price * qty),
          cur.serves
            ? React.createElement(
                "span",
                { style: { fontWeight: 600, fontSize: 14, color: "var(--text-muted)", marginLeft: 10 } },
                cur.serves,
              )
            : null,
        ),
        p.sizes.length > 1
          ? React.createElement(PdChips, { label: "Tamanho", options: p.sizes.map((s) => s.label), value: size, onChange: setSize })
          : null,
        p.flavors.length > 1
          ? React.createElement(PdChips, { label: "Sabor", options: p.flavors, value: flavor, onChange: setFlavor })
          : null,
        React.createElement(
          "label",
          { style: { display: "flex", flexDirection: "column", gap: 8 } },
          React.createElement(
            "span",
            { style: label },
            "Mensagem no cartão ",
            React.createElement("span", { style: { fontWeight: 500, color: "var(--text-muted)" } }, "(opcional)"),
          ),
          React.createElement("input", {
            value: note,
            onChange: (e) => setNote(e.target.value),
            placeholder: "Ex.: Feliz Natal, vó Lúcia!",
            style: {
              height: 48,
              padding: "0 14px",
              borderRadius: 12,
              border: "1px solid var(--border-strong)",
              background: "var(--surface-card)",
              fontFamily: "var(--font-sans)",
              fontSize: 16,
              color: "var(--text-strong)",
            },
          }),
        ),
        React.createElement(ReadyPick, { productId: p.id, go, addToCart }),
        p.soldOut
          ? React.createElement(Waitlist, { p, go })
          : React.createElement(
              "div",
              { className: "pd-buy", ref: buyRef },
              React.createElement(PdQty, { value: qty, onChange: setQty }),
              React.createElement(PdButton, { size: "lg", icon: "shopping-bag", onClick: add }, "Adicionar · " + shopBRL(cur.price * qty)),
            ),
        !p.soldOut && window.FDT_WA
          ? React.createElement(
              "a",
              {
                href:
                  "https://wa.me/" +
                  window.FDT_WA +
                  "?text=" +
                  encodeURIComponent(
                    "Olá! Quero encomendar: " +
                      qty +
                      "× " +
                      p.name +
                      (p.sizes.length > 1 ? " · " + size : "") +
                      (p.flavors.length > 1 ? " · " + flavor : "") +
                      (note.trim()
                        ? `
Mensagem no cartão: ` + note.trim()
                        : "") +
                      `
Para qual dia vocês têm vaga?`,
                  ),
                target: "_blank",
                rel: "noopener",
                style: {
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  alignSelf: "flex-start",
                  minHeight: 44,
                  color: "var(--action-whatsapp)",
                  fontWeight: 800,
                  fontSize: 15,
                  textDecoration: "none",
                },
              },
              React.createElement(PdIcon, { name: "brand-whatsapp", size: 20 }),
              "Prefere pedir pelo WhatsApp?",
            )
          : null,
        React.createElement(
          "button",
          {
            type: "button",
            onClick: () => {
              const url = location.origin + "/p/" + encodeURIComponent(p.id),
                data = { title: p.name + " · Flor de Tangerina", text: p.name + " da Flor de Tangerina", url };
              navigator.share
                ? navigator.share(data).catch(() => {})
                : navigator.clipboard
                  ? navigator.clipboard
                      .writeText(url)
                      .then(() =>
                        window.FDT_SERVER && window.FDT_SERVER.toast ? window.FDT_SERVER.toast("Link copiado.") : alert("Link copiado."),
                      )
                      .catch(() => prompt("Copie o link:", url))
                  : prompt("Copie o link:", url);
            },
            style: {
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              alignSelf: "flex-start",
              minHeight: 44,
              padding: 0,
              border: 0,
              background: "none",
              color: "var(--magenta-700)",
              fontWeight: 800,
              fontSize: 15,
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
            },
          },
          React.createElement(
            "svg",
            {
              width: "18",
              height: "18",
              viewBox: "0 0 24 24",
              fill: "none",
              stroke: "currentColor",
              strokeWidth: "2",
              strokeLinecap: "round",
              strokeLinejoin: "round",
              "aria-hidden": "true",
            },
            React.createElement("circle", { cx: "18", cy: "5", r: "3" }),
            React.createElement("circle", { cx: "6", cy: "12", r: "3" }),
            React.createElement("circle", { cx: "18", cy: "19", r: "3" }),
            React.createElement("path", { d: "m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" }),
          ),
          "Compartilhar",
        ),
        pin && !p.soldOut
          ? React.createElement(
              "div",
              { className: "pd-fixed" },
              React.createElement(PdQty, { value: qty, onChange: setQty }),
              React.createElement(PdButton, { size: "lg", icon: "shopping-bag", onClick: add }, "Adicionar · " + shopBRL(cur.price * qty)),
            )
          : null,
        React.createElement(
          "ul",
          {
            style: {
              listStyle: "none",
              margin: 0,
              padding: "18px 0 0",
              borderTop: "1px solid var(--border-soft)",
              display: "flex",
              flexDirection: "column",
              gap: 10,
              fontSize: 15,
              color: "var(--text-body)",
            },
          },
          React.createElement(
            "li",
            { style: { display: "flex", gap: 10, alignItems: "center" } },
            React.createElement(PdIcon, { name: "clock", size: 18, color: "var(--magenta-500)" }),
            "Encomenda com ",
            lead * 24,
            " h de antecedência",
          ),
          React.createElement(
            "li",
            { style: { display: "flex", gap: 10, alignItems: "center" } },
            React.createElement(PdIcon, { name: "truck", size: 18, color: "var(--magenta-500)" }),
            "Entrega em Porto Velho por motoboy do iFood, frete pelo CEP",
          ),
          React.createElement(
            "li",
            { style: { display: "flex", gap: 10, alignItems: "center" } },
            React.createElement(PdIcon, { name: "gift", size: 18, color: "var(--magenta-500)" }),
            "Vai com etiqueta e tag de presente",
          ),
        ),
      ),
    ),
    React.createElement(ProductReviews, { id: p.id }),
  );
}
window.ProductScreen = ProductScreen;
const {
    QuantityStepper: GbQty,
    OptionChips: GbChips,
    Button: GbButton,
    GiftTag: GbTag,
    ProductPhoto: GbPhoto,
    Icon: GbIcon,
  } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  GB_ITEMS = window.FDT_GIFTBOX.items,
  GB_BOXES = window.FDT_GIFTBOX.boxes;
function GbStep({ n, title, children }) {
  return React.createElement(
    "section",
    {
      className: "fdt-reveal",
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 14,
        padding: 20,
        background: "var(--surface-card)",
        border: "1px solid var(--border-soft)",
        borderRadius: "var(--radius-lg)",
      },
    },
    React.createElement(
      "div",
      { style: { display: "flex", alignItems: "center", gap: 10 } },
      React.createElement(
        "span",
        {
          style: {
            width: 28,
            height: 28,
            borderRadius: 999,
            background: "var(--magenta-500)",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            fontWeight: 800,
            fontSize: 14,
          },
        },
        n,
      ),
      React.createElement(
        "h2",
        { style: { margin: 0, fontFamily: "var(--font-serif)", fontWeight: 600, fontSize: 23, color: "var(--text-strong)" } },
        title,
      ),
    ),
    children,
  );
}
function GiftBoxScreen({ go, addToCart, season }) {
  const [forWho, setForWho] = React.useState("Para presentear"),
    gift = forWho === "Para presentear",
    [box, setBox] = React.useState("Média · 6"),
    [qty, setQty] = React.useState({ brownie: 2, brigadeiro: 1 }),
    [to, setTo] = React.useState(""),
    [from, setFrom] = React.useState(""),
    [msg, setMsg] = React.useState(season === "natal" ? "Um Natal com cheiro de tangerina." : "Feito à mão, com carinho."),
    [card, setCard] = React.useState(!0),
    slots = GB_BOXES[box].slots,
    used = Object.values(qty).reduce((s, n) => s + n, 0),
    cardPrice = gift && card ? window.FDT_GIFTBOX.cardPrice : 0,
    total = GB_BOXES[box].price + cardPrice + GB_ITEMS.reduce((s, it) => s + (qty[it.id] || 0) * it.price, 0),
    setItem = (id, n) => setQty((q) => ({ ...q, [id]: n })),
    add = () => {
      const contents = GB_ITEMS.filter((i) => qty[i.id])
        .map((i) => qty[i.id] + "× " + i.name.split(" (")[0])
        .join(", ");
      addToCart({
        id: "caixa",
        name: gift ? "Caixa de presente" : "Caixa de doces",
        size: box,
        flavor: contents,
        price: total,
        qty: 1,
        gift: gift ? { to, from, msg: card ? msg : "" } : null,
        giftbox: { box, qty: Object.fromEntries(Object.entries(qty).filter(([, n]) => n > 0)), card: !!(gift && card), gift },
      }),
        go("cart");
    };
  return React.createElement(
    "main",
    { style: { maxWidth: "var(--container-max)", margin: "0 auto", padding: "16px var(--gutter) 80px", boxSizing: "border-box" } },
    React.createElement(BackBar, { go, to: "home" }),
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 } },
      React.createElement(
        "h1",
        {
          style: {
            margin: 0,
            fontFamily: "var(--font-serif)",
            fontWeight: 500,
            fontSize: "clamp(34px, 4.6vw, 48px)",
            lineHeight: 1.05,
            color: "var(--text-strong)",
          },
        },
        "Sua caixa de doces, do seu jeito",
      ),
    ),
    React.createElement(
      "div",
      { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 32, alignItems: "start" } },
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 16 } },
        React.createElement(
          GbStep,
          { n: "1", title: "Para quem é?" },
          React.createElement(
            "div",
            { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 10 } },
            [
              ["Para presentear", "gift", "Com tag, laço e cartão escrito à mão"],
              ["Para mim", "heart", "Caixa simples, sem cartão"],
            ].map(([v, ic, d]) =>
              React.createElement(
                "button",
                {
                  key: v,
                  onClick: () => setForWho(v),
                  className: "fdt-press",
                  style: {
                    textAlign: "left",
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                    padding: 14,
                    borderRadius: "var(--radius-md)",
                    cursor: "pointer",
                    fontFamily: "var(--font-sans)",
                    border: forWho === v ? "1.5px solid var(--magenta-500)" : "1px solid var(--border-soft)",
                    background: forWho === v ? "var(--magenta-50)" : "var(--surface-page)",
                    transition: "all var(--dur-base) var(--ease-out)",
                  },
                },
                React.createElement(GbIcon, { name: ic, size: 22, color: "var(--magenta-500)" }),
                React.createElement("b", { style: { color: "var(--text-strong)", fontSize: 15 } }, v),
                React.createElement("span", { style: { fontSize: 13, color: "var(--text-muted)" } }, d),
              ),
            ),
          ),
        ),
        React.createElement(
          GbStep,
          { n: "2", title: "Tamanho da caixa" },
          React.createElement(GbChips, {
            options: Object.keys(GB_BOXES).map((k) => ({ value: k, label: k + " espaços · " + window.FDT_brl(GB_BOXES[k].price) })),
            value: box,
            onChange: setBox,
          }),
        ),
        React.createElement(
          GbStep,
          { n: "3", title: "Escolha os doces" },
          React.createElement(
            "div",
            {
              style: {
                display: "flex",
                justifyContent: "space-between",
                fontSize: 13,
                fontWeight: 800,
                color: used > slots ? "var(--magenta-700)" : "var(--text-leaf)",
              },
            },
            React.createElement("span", null, used, " de ", slots, " espaços"),
            used === slots ? React.createElement("span", null, "Caixa completa") : null,
          ),
          React.createElement(
            "div",
            { style: { height: 6, borderRadius: 999, background: "var(--creme-200)", overflow: "hidden" } },
            React.createElement("div", {
              style: {
                width: Math.min(100, (used / slots) * 100) + "%",
                height: "100%",
                background: "var(--oliva-500)",
                transition: "width var(--dur-slow) var(--ease-out)",
              },
            }),
          ),
          React.createElement(
            "div",
            null,
            GB_ITEMS.map((it) =>
              React.createElement(
                "div",
                {
                  key: it.id,
                  style: {
                    display: "grid",
                    gridTemplateColumns: "minmax(0,1fr) auto",
                    gap: 12,
                    alignItems: "center",
                    padding: "10px 0",
                    borderBottom: "1px solid var(--border-soft)",
                  },
                },
                React.createElement(
                  "span",
                  { style: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 } },
                  React.createElement(
                    "span",
                    { style: { fontSize: 15, color: "var(--text-strong)", fontWeight: 600, lineHeight: 1.3 } },
                    it.name,
                  ),
                  React.createElement("span", { style: { fontSize: 13, color: "var(--text-muted)" } }, window.FDT_brl(it.price)),
                ),
                React.createElement(GbQty, {
                  value: qty[it.id] || 0,
                  min: 0,
                  max: slots,
                  onChange: (n) => (n <= (qty[it.id] || 0) || used < slots) && setItem(it.id, n),
                }),
              ),
            ),
          ),
        ),
        gift
          ? React.createElement(
              GbStep,
              { n: "4", title: "Tag e cartão" },
              React.createElement(
                "div",
                { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 } },
                React.createElement(
                  "label",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  React.createElement("span", { style: ctLabel }, "Para"),
                  React.createElement("input", {
                    style: ctInput,
                    value: to,
                    onChange: (e) => setTo(e.target.value),
                    placeholder: "Ana",
                    maxLength: 18,
                  }),
                ),
                React.createElement(
                  "label",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  React.createElement("span", { style: ctLabel }, "De"),
                  React.createElement("input", {
                    style: ctInput,
                    value: from,
                    onChange: (e) => setFrom(e.target.value),
                    placeholder: "Bia",
                    maxLength: 18,
                  }),
                ),
              ),
              React.createElement(
                "label",
                { style: { display: "flex", gap: 10, alignItems: "center", fontSize: 14 } },
                React.createElement("input", {
                  type: "checkbox",
                  checked: card,
                  onChange: (e) => setCard(e.target.checked),
                  style: { width: 20, height: 20, accentColor: "var(--magenta-500)" },
                }),
                "Incluir cartão escrito à mão (+ ",
                window.FDT_brl(4),
                ")",
              ),
              card
                ? React.createElement(
                    "label",
                    { style: { display: "flex", flexDirection: "column", gap: 6 } },
                    React.createElement("span", { style: ctLabel }, "Mensagem (", 60 - msg.length, ")"),
                    React.createElement("input", { style: ctInput, value: msg, maxLength: 60, onChange: (e) => setMsg(e.target.value) }),
                  )
                : null,
            )
          : null,
      ),
      React.createElement(
        "aside",
        {
          style: {
            position: "sticky",
            top: 120,
            display: "flex",
            flexDirection: "column",
            gap: 18,
            alignItems: "center",
            background: "var(--surface-card)",
            border: "1px solid var(--border-soft)",
            borderRadius: "var(--radius-lg)",
            padding: 24,
            boxShadow: "var(--shadow-sm)",
          },
        },
        React.createElement("span", { style: ctLabel }, "Prévia"),
        React.createElement(
          "div",
          { style: { display: "flex", gap: 20, alignItems: "flex-end", justifyContent: "center", flexWrap: "wrap" } },
          React.createElement(
            "div",
            { style: { width: gift ? 190 : 240, transition: "width var(--dur-slow) var(--ease-out)" } },
            React.createElement(GbPhoto, { ratio: "1 / 1", label: gift ? "caixa com laço" : "caixa simples" }),
          ),
          gift
            ? React.createElement(
                "div",
                { className: "fdt-pop" },
                React.createElement(GbTag, { to, from, message: card ? msg : "", season, width: 140 }),
              )
            : null,
        ),
        React.createElement(
          "div",
          { style: { width: "100%", fontSize: 14, display: "flex", flexDirection: "column", gap: 4 } },
          React.createElement(
            "div",
            { style: { display: "flex", justifyContent: "space-between" } },
            React.createElement("span", null, "Caixa ", box),
            React.createElement("span", null, window.FDT_brl(GB_BOXES[box].price)),
          ),
          cardPrice
            ? React.createElement(
                "div",
                { style: { display: "flex", justifyContent: "space-between" } },
                React.createElement("span", null, "Cartão à mão"),
                React.createElement("span", null, window.FDT_brl(cardPrice)),
              )
            : null,
        ),
        React.createElement(
          "div",
          {
            style: {
              display: "flex",
              justifyContent: "space-between",
              width: "100%",
              fontWeight: 800,
              fontSize: 22,
              color: "var(--text-price)",
              paddingTop: 12,
              borderTop: "1px solid var(--border-soft)",
            },
          },
          React.createElement("span", null, "Total"),
          React.createElement("span", null, window.FDT_brl(total)),
        ),
        React.createElement(
          GbButton,
          { size: "lg", fullWidth: !0, icon: gift ? "gift" : "shopping-bag", disabled: !used || used > slots, onClick: add },
          used ? "Adicionar à sacola" : "Escolha ao menos 1 doce",
        ),
      ),
    ),
  );
}
window.GiftBoxScreen = GiftBoxScreen;
const { QuantityStepper: CtQty, Button: CtButton, Icon: CtIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  ctLabel = { fontSize: 14, fontWeight: 700, color: "var(--text-strong)" },
  ctInput = {
    height: 46,
    padding: "0 12px",
    borderRadius: "var(--radius-sm)",
    border: "1px solid var(--border-strong)",
    background: "var(--surface-page)",
    fontFamily: "var(--font-sans)",
    fontSize: 15,
    color: "var(--text-strong)",
    width: "100%",
    boxSizing: "border-box",
  },
  CT_CSS = `
.ct-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(320px,400px);gap:28px;align-items:start}
@media (max-width:900px){.ct-grid{grid-template-columns:minmax(0,1fr);gap:16px}}
.ct-card{background:var(--surface-card);border-radius:24px;padding:18px;box-shadow:0 1px 2px rgba(74,44,24,.05),0 8px 24px rgba(74,44,24,.06)}
.ct-items{display:flex;flex-direction:column;gap:12px}
.ct-item{display:grid;grid-template-columns:92px minmax(0,1fr);gap:14px;align-items:stretch;background:var(--surface-card);border-radius:22px;padding:10px;box-shadow:0 1px 2px rgba(74,44,24,.05),0 8px 24px rgba(74,44,24,.06);animation:fdtUp .3s ease both}
.ct-ph{width:92px;height:92px;border-radius:16px;overflow:hidden;background:var(--creme-200);display:block;cursor:pointer;border:0;padding:0}
.ct-ph img{width:100%;height:100%;object-fit:cover;display:block}
.ct-info{display:flex;flex-direction:column;gap:4px;min-width:0;padding:2px 4px 0 0}
.ct-name{font-family:var(--font-serif);font-weight:600;font-size:18px;line-height:1.2;color:var(--text-strong);text-wrap:balance}
.ct-meta{font-size:13.5px;color:var(--text-muted);line-height:1.35}
.ct-act{margin-top:auto;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding-top:6px}
.ct-del{border:0;background:none;color:var(--text-muted);cursor:pointer;width:40px;height:40px;border-radius:999px;display:grid;place-items:center;transition:background .2s,color .2s}
.ct-del:hover{background:var(--magenta-50);color:var(--magenta-700)}
.ct-price{margin-left:auto;font-weight:800;font-size:17px;color:var(--text-strong);white-space:nowrap;font-variant-numeric:tabular-nums}
.ct-ready{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;padding:3px 9px;border-radius:999px;background:rgba(63,155,79,.12);color:#2f6b37;font-size:12px;font-weight:800}
.ct-ready i{width:7px;height:7px;border-radius:999px;background:#3f9b4f}
.ct-side{position:sticky;top:92px;display:flex;flex-direction:column;gap:18px}
@media (max-width:900px){.ct-side{position:static}}
.ct-seg{position:relative;display:grid;grid-template-columns:1fr 1fr;padding:4px;border-radius:16px;background:var(--creme-200)}
.ct-seg span.pill{position:absolute;top:4px;bottom:4px;left:4px;width:calc(50% - 4px);border-radius:12px;background:var(--surface-card);box-shadow:0 2px 8px rgba(74,44,24,.12);transition:transform .35s cubic-bezier(.16,1,.3,1)}
.ct-seg button{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border:0;background:none;font:700 14.5px var(--font-sans);color:var(--text-muted);cursor:pointer;border-radius:12px;white-space:nowrap}
.ct-seg button[aria-checked=true]{color:var(--text-strong)}
.ct-seg button:focus-visible{outline:3px solid var(--magenta-500);outline-offset:-3px}
.ct-note{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:var(--surface-page);font-size:14px;line-height:1.45}
.ct-row{display:flex;justify-content:space-between;gap:12px;font-size:15px;color:var(--text-body)}
.ct-row span:last-child{font-variant-numeric:tabular-nums;white-space:nowrap}
.ct-link{border:0;background:none;padding:0;min-height:40px;display:inline-flex;align-items:center;gap:8px;font:700 14.5px var(--font-sans);color:var(--magenta-700);cursor:pointer}
.ct-chip{display:flex;align-items:center;gap:10px;justify-content:space-between;padding:10px 12px;border-radius:14px;background:rgba(63,155,79,.1);color:#2f6b37;font-weight:700;font-size:14px}
.ct-trust{display:flex;align-items:center;justify-content:center;gap:8px;font-size:12.5px;color:var(--text-muted);text-align:center}
.ct-bar{display:none}
@media (max-width:900px){.ct-bar{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;align-items:center;gap:12px;padding:10px var(--gutter) calc(10px + env(safe-area-inset-bottom));background:var(--surface-page);border-top:1px solid var(--border-soft);box-shadow:0 -6px 18px rgba(74,44,24,.08);animation:fdtUp .25s ease both}.ct-bar>button{flex:1;min-width:0}.ct-bar.is-hidden{display:none}}
@media (max-width:420px){.ct-item{grid-template-columns:76px minmax(0,1fr);gap:12px}.ct-ph{width:76px;height:76px;border-radius:14px}.ct-name{font-size:16.5px}.ct-card{padding:16px}}
`;
function useCtCss() {
  React.useEffect(() => {
    if (document.getElementById("ct-css")) return;
    const s = document.createElement("style");
    (s.id = "ct-css"), (s.textContent = CT_CSS), document.head.appendChild(s);
  }, []);
}
const CT_LOCK = React.createElement(
    "svg",
    {
      width: "14",
      height: "14",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
    },
    React.createElement("rect", { x: "4", y: "11", width: "16", height: "10", rx: "2" }),
    React.createElement("path", { d: "M8 11V7a4 4 0 0 1 8 0v4" }),
  ),
  CT_TICKET = React.createElement(
    "svg",
    {
      width: "18",
      height: "18",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
    },
    React.createElement("path", {
      d: "M3 9a3 3 0 0 0 0 6v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3a3 3 0 0 0 0-6V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z",
    }),
    React.createElement("path", { d: "M13 5v2M13 11v2M13 17v2" }),
  );
function CartScreen({ cart, setQty, remove, go, date, setDate, checkout, setCheckout }) {
  useCtCss();
  const brl = window.FDT_brl,
    [mode, setMode] = React.useState(checkout.mode || "Entrega"),
    [address, setAddress] = React.useState(checkout.address || ""),
    [quote, setQuote] = React.useState(checkout.delivery || null),
    [quoting, setQuoting] = React.useState(!1),
    [cep, setCep] = React.useState(checkout.cep || ""),
    [code, setCode] = React.useState(checkout.coupon || ""),
    [cp, setCp] = React.useState(null),
    [couponOpen, setCouponOpen] = React.useState(!!checkout.coupon),
    [applying, setApplying] = React.useState(!1),
    ctaRef = React.useRef(null),
    [ctaSeen, setCtaSeen] = React.useState(!0),
    cepOk = cep.replace(/\D/g, "").length === 8,
    addrOk = address.trim().length >= 5;
  React.useEffect(() => {
    if (mode !== "Entrega" || !cepOk || !addrOk) {
      setQuote(null), setQuoting(!1);
      return;
    }
    let alive = !0;
    setQuoting(!0);
    const t = setTimeout(
      () =>
        window.FDT_IFOOD.quote({ cep, address }).then((q) => {
          alive && (setQuote(q), setQuoting(!1));
        }),
      500,
    );
    return () => {
      (alive = !1), clearTimeout(t);
    };
  }, [mode, cep, address]),
    React.useEffect(() => {
      const el = ctaRef.current;
      if (!el || !("IntersectionObserver" in window)) return;
      const io = new IntersectionObserver(([e]) => setCtaSeen(e.isIntersecting), { threshold: 0.2 });
      return io.observe(el), () => io.disconnect();
    }, [cart.length]);
  const allReady = cart.length > 0 && cart.every((i) => i.ready),
    P = window.FDT_PRODUCTS || [],
    minLead = cart
      .filter((i) => !i.ready)
      .reduce((m, i) => {
        const p = P.find((x) => x.id === i.id),
          l = i.id === "caixa" ? window.FDT_LEAD.caixa || 2 : (p && window.FDT_LEAD[p.cat]) || 2;
        return Math.max(m, l);
      }, 0),
    dateOk = !!date && (allReady ? !0 : daysFromToday(date) >= minLead);
  React.useEffect(() => {
    date && !dateOk && setDate(null);
  }, [allReady, minLead]);
  const baseFee = mode === "Entrega" && quote && quote.available ? quote.final : 0,
    sub = cart.reduce((s, i) => s + i.price * i.qty, 0),
    count = cart.reduce((s, i) => s + i.qty, 0),
    srv = !!(window.FDT_SERVER && window.FDT_SERVER.server),
    res =
      cp && cp.ok
        ? srv
          ? { ok: !0, discount: cp.discount, coupon: { code: cp.code } }
          : window.FDT_STORE.applyCoupon(cp.coupon.code, sub, baseFee)
        : null,
    discount = res && res.ok ? res.discount : 0,
    total = Math.max(0, sub + baseFee - discount),
    ready = dateOk && (mode !== "Entrega" || (quote && quote.available && !quoting)),
    next = () => {
      setCheckout({
        mode,
        cep,
        address,
        delivery: mode === "Entrega" ? quote : null,
        quoteToken: quote && quote.quoteToken,
        coupon: res && res.ok ? res.coupon.code : "",
        fee: baseFee,
        discount,
        subtotal: sub,
        total,
      }),
        go("checkout");
    },
    apply = () => {
      if (code.trim()) {
        if (!srv) {
          setCp(window.FDT_STORE.applyCoupon(code, sub, baseFee));
          return;
        }
        setApplying(!0),
          window.FDT_SERVER.site
            .applyCoupon({
              coupon: code,
              items: window.FDT_SERVER.site.items(cart),
              mode,
              cep,
              address,
              quoteToken: quote && quote.quoteToken,
            })
            .then((r) => setCp(r.ok ? r : { ok: !1, msg: r.msg }))
            .catch((e) => setCp({ ok: !1, msg: e.message }))
            .finally(() => setApplying(!1));
      }
    },
    ctaLabel = date ? (dateOk ? (ready ? "Continuar" : "Informe o endereço") : "Escolha outro dia") : "Escolha o dia";
  return cart.length
    ? React.createElement(
        "main",
        { style: { maxWidth: "var(--container-max)", margin: "0 auto", padding: "16px var(--gutter) 96px", boxSizing: "border-box" } },
        React.createElement(BackBar, { go, to: "home" }),
        React.createElement(CheckoutSteps, { step: 1 }),
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "baseline", gap: 12, flexWrap: "wrap", margin: "0 0 20px" } },
          React.createElement(
            "h1",
            {
              style: {
                margin: 0,
                fontFamily: "var(--font-serif)",
                fontWeight: 500,
                fontSize: "clamp(34px, 4.6vw, 48px)",
                color: "var(--text-strong)",
              },
            },
            "Sua sacola",
          ),
          React.createElement(
            "span",
            { style: { fontSize: 14, fontWeight: 700, color: "var(--text-muted)" } },
            count,
            " ",
            count === 1 ? "item" : "itens",
          ),
        ),
        React.createElement(
          "div",
          { className: "ct-grid" },
          React.createElement(
            "div",
            { style: { display: "flex", flexDirection: "column", gap: 16, minWidth: 0 } },
            React.createElement(
              "div",
              { className: "ct-items" },
              cart.map((it, i) => {
                const src = it.id === "caixa" ? null : fdtImg(it.id, it.name),
                  meta = [it.size, it.flavor].filter(Boolean).join(" · ");
                return React.createElement(
                  "article",
                  { key: i, className: "ct-item" },
                  React.createElement(
                    "button",
                    {
                      type: "button",
                      className: "ct-ph",
                      onClick: () => it.id !== "caixa" && go("product", it.id),
                      "aria-label": "Ver " + it.name,
                      tabIndex: it.id === "caixa" ? -1 : 0,
                    },
                    src ? React.createElement("img", { src, alt: "" }) : React.createElement(ShopPhoto, { alt: "" }),
                  ),
                  React.createElement(
                    "div",
                    { className: "ct-info" },
                    it.ready
                      ? React.createElement(
                          "span",
                          { className: "ct-ready" },
                          React.createElement("i", { "aria-hidden": "true" }),
                          "Pronta entrega",
                        )
                      : null,
                    React.createElement("span", { className: "ct-name" }, it.name),
                    meta ? React.createElement("span", { className: "ct-meta" }, meta) : null,
                    it.note ? React.createElement("span", { className: "ct-meta" }, "Cartão: “", it.note, "”") : null,
                    React.createElement(
                      "div",
                      { className: "ct-act" },
                      React.createElement(CtQty, { value: it.qty, max: it.ready ? it.max || it.qty : 20, onChange: (q) => setQty(i, q) }),
                      React.createElement(
                        "button",
                        { type: "button", className: "ct-del", onClick: () => remove(i), "aria-label": "Remover " + it.name },
                        React.createElement(CtIcon, { name: "trash-2", size: 18 }),
                      ),
                      React.createElement("b", { className: "ct-price" }, brl(it.price * it.qty)),
                    ),
                  ),
                );
              }),
            ),
            React.createElement(
              "button",
              { type: "button", className: "ct-link", onClick: () => go("catalog", "Bolos"), style: { alignSelf: "flex-start" } },
              React.createElement(CtIcon, { name: "plus", size: 16 }),
              "Adicionar mais doces",
            ),
            React.createElement(
              "div",
              { className: "ct-card" },
              React.createElement(OrderDateBar, { date, setDate, fromToday: allReady, minLead }),
              date && !dateOk
                ? React.createElement(
                    "div",
                    { role: "alert", style: { marginTop: 10, fontSize: 13.5, fontWeight: 700, color: "var(--magenta-700)" } },
                    "Esse dia não dá tempo para todos os itens. Escolha a partir de ",
                    minLead,
                    " dias.",
                  )
                : null,
              !allReady && cart.some((i) => i.ready)
                ? React.createElement(
                    "div",
                    { className: "ct-note", style: { marginTop: 12 } },
                    React.createElement("span", {
                      style: { width: 8, height: 8, borderRadius: 999, background: "#3f9b4f", marginTop: 7, flex: "none" },
                    }),
                    React.createElement(
                      "span",
                      null,
                      "Os itens de pronta entrega ficam guardados e vão junto com a encomenda. Quer levar hoje? Faça um pedido só com eles.",
                    ),
                  )
                : null,
            ),
          ),
          React.createElement(
            "aside",
            { className: "ct-side" },
            React.createElement(
              "div",
              { className: "ct-card", style: { display: "flex", flexDirection: "column", gap: 18 } },
              React.createElement(
                "div",
                { style: { display: "flex", flexDirection: "column", gap: 10 } },
                React.createElement("span", { style: ctLabel }, "Como receber"),
                React.createElement(
                  "div",
                  { className: "ct-seg", role: "radiogroup", "aria-label": "Como receber" },
                  React.createElement("span", {
                    className: "pill",
                    "aria-hidden": "true",
                    style: { transform: mode === "Entrega" ? "translateX(0)" : "translateX(100%)" },
                  }),
                  React.createElement(
                    "button",
                    { type: "button", role: "radio", "aria-checked": mode === "Entrega", onClick: () => setMode("Entrega") },
                    React.createElement(CtIcon, { name: "truck", size: 18 }),
                    "Entrega",
                  ),
                  React.createElement(
                    "button",
                    { type: "button", role: "radio", "aria-checked": mode !== "Entrega", onClick: () => setMode("Retirada no ateliê") },
                    React.createElement(CtIcon, { name: "store", size: 18 }),
                    "Retirada",
                  ),
                ),
              ),
              mode === "Entrega"
                ? React.createElement(
                    "div",
                    { style: { display: "flex", flexDirection: "column", gap: 10 } },
                    React.createElement(
                      "div",
                      { style: { display: "grid", gridTemplateColumns: "minmax(104px, 120px) minmax(0, 1fr)", gap: 10 } },
                      React.createElement(
                        "label",
                        { style: { display: "flex", flexDirection: "column", gap: 6, minWidth: 0 } },
                        React.createElement("span", { style: ctLabel }, "CEP"),
                        React.createElement("input", {
                          value: cep,
                          onChange: (e) =>
                            setCep(
                              e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 8)
                                .replace(/^(\d{5})(\d)/, "$1-$2"),
                            ),
                          inputMode: "numeric",
                          autoComplete: "postal-code",
                          placeholder: "76800-000",
                          style: ctInput,
                        }),
                      ),
                      React.createElement(
                        "label",
                        { style: { display: "flex", flexDirection: "column", gap: 6, minWidth: 0 } },
                        React.createElement("span", { style: ctLabel }, "Rua e número"),
                        React.createElement("input", {
                          value: address,
                          onChange: (e) => setAddress(e.target.value),
                          autoComplete: "street-address",
                          placeholder: "Av. Jorge Teixeira, 1200",
                          style: ctInput,
                        }),
                      ),
                    ),
                    React.createElement(
                      "div",
                      { className: "ct-note", "aria-live": "polite" },
                      React.createElement(CtIcon, {
                        name: "truck",
                        size: 18,
                        color: quote && quote.available ? "var(--oliva-500)" : "var(--text-muted)",
                      }),
                      quoting
                        ? React.createElement("span", { style: { color: "var(--text-muted)" } }, "Consultando o motoboy do iFood…")
                        : quote && quote.available
                          ? React.createElement(
                              "span",
                              null,
                              React.createElement("b", { style: { color: "var(--text-strong)" } }, "Motoboy do iFood · ", brl(baseFee)),
                              React.createElement("br", null),
                              React.createElement(
                                "span",
                                { style: { color: "var(--text-muted)" } },
                                "Chega em ",
                                quote.eta[0],
                                "–",
                                quote.eta[1],
                                " min depois de sair do ateliê",
                              ),
                            )
                          : quote
                            ? React.createElement("span", { style: { fontWeight: 700, color: "var(--magenta-700)" } }, quote.reason)
                            : React.createElement(
                                "span",
                                { style: { color: "var(--text-muted)" } },
                                "Informe CEP e endereço: o frete vem do iFood, na hora.",
                              ),
                    ),
                  )
                : React.createElement(
                    "div",
                    { className: "ct-note" },
                    React.createElement(CtIcon, { name: "map-pin", size: 18, color: "var(--magenta-500)" }),
                    React.createElement(
                      "span",
                      null,
                      React.createElement("b", { style: { color: "var(--text-strong)" } }, "Retirada grátis"),
                      React.createElement("br", null),
                      window.FDT_ATELIE.nome,
                      ", ",
                      window.FDT_ATELIE.endereco,
                    ),
                  ),
              res && res.ok
                ? React.createElement(
                    "div",
                    { className: "ct-chip" },
                    React.createElement(
                      "span",
                      { style: { display: "flex", alignItems: "center", gap: 8, minWidth: 0 } },
                      CT_TICKET,
                      React.createElement(
                        "span",
                        { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } },
                        res.coupon.code,
                        " aplicado",
                      ),
                    ),
                    React.createElement(
                      "button",
                      {
                        type: "button",
                        onClick: () => {
                          setCp(null), setCode("");
                        },
                        "aria-label": "Tirar cupom",
                        style: {
                          border: 0,
                          background: "none",
                          color: "inherit",
                          cursor: "pointer",
                          width: 32,
                          height: 32,
                          display: "grid",
                          placeItems: "center",
                          flex: "none",
                        },
                      },
                      React.createElement(CtIcon, { name: "x", size: 16 }),
                    ),
                  )
                : couponOpen
                  ? React.createElement(
                      "div",
                      { style: { display: "flex", flexDirection: "column", gap: 6 } },
                      React.createElement("span", { style: ctLabel }, "Cupom, vale-presente ou código de amiga"),
                      React.createElement(
                        "form",
                        {
                          style: { display: "flex", gap: 8 },
                          onSubmit: (e) => {
                            e.preventDefault(), apply();
                          },
                        },
                        React.createElement("input", {
                          value: code,
                          onChange: (e) => {
                            setCode(e.target.value.toUpperCase()), setCp(null);
                          },
                          placeholder: "EX.: BEMVINDA",
                          "aria-label": "Código do cupom",
                          autoCapitalize: "characters",
                          style: { ...ctInput, flex: "1 1 auto", minWidth: 0, letterSpacing: ".04em" },
                        }),
                        React.createElement(
                          CtButton,
                          { type: "submit", variant: "secondary", disabled: !code.trim() || applying },
                          applying ? "…" : "Aplicar",
                        ),
                      ),
                      cp
                        ? React.createElement(
                            "span",
                            {
                              role: "status",
                              style: { fontSize: 13, fontWeight: 700, color: cp.ok ? "var(--oliva-700)" : "var(--magenta-700)" },
                            },
                            cp.msg,
                            cp.ok && cp.pendingFirst ? " Válido na primeira compra: confirmamos com seu CPF no próximo passo." : "",
                            cp.ok && cp.pendingOwner ? " Cupom pessoal: confirmamos com o seu WhatsApp no próximo passo." : "",
                          )
                        : null,
                    )
                  : React.createElement(
                      "button",
                      { type: "button", className: "ct-link", onClick: () => setCouponOpen(!0) },
                      CT_TICKET,
                      "Tem cupom ou vale-presente?",
                    ),
              res && res.ok && (cp.pendingFirst || cp.pendingOwner)
                ? React.createElement(
                    "span",
                    { style: { fontSize: 12.5, color: "var(--text-muted)", marginTop: -10 } },
                    cp.pendingFirst ? "Confirmamos com seu CPF no próximo passo." : "Confirmamos com o seu WhatsApp no próximo passo.",
                  )
                : null,
              React.createElement(
                "div",
                {
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    padding: 16,
                    margin: "0 -4px",
                    borderRadius: 18,
                    background: "var(--surface-page)",
                  },
                },
                React.createElement(
                  "div",
                  { className: "ct-row" },
                  React.createElement("span", null, "Subtotal"),
                  React.createElement("span", null, brl(sub)),
                ),
                React.createElement(
                  "div",
                  { className: "ct-row" },
                  React.createElement("span", null, mode === "Entrega" ? "Entrega" : "Retirada"),
                  React.createElement(
                    "span",
                    null,
                    mode === "Entrega" ? (quote && quote.available ? brl(baseFee) : quoting ? "consultando…" : "—") : "grátis",
                  ),
                ),
                discount
                  ? React.createElement(
                      "div",
                      { className: "ct-row", style: { color: "var(--oliva-700)", fontWeight: 700 } },
                      React.createElement("span", null, "Desconto"),
                      React.createElement("span", null, "− ", brl(discount)),
                    )
                  : null,
                React.createElement(
                  "div",
                  {
                    className: "ct-row",
                    style: { alignItems: "baseline", marginTop: 4, paddingTop: 10, borderTop: "1px dashed var(--border-soft)" },
                  },
                  React.createElement("b", { style: { fontSize: 16, color: "var(--text-strong)" } }, "Total"),
                  React.createElement("b", { style: { fontSize: 24, color: "var(--text-strong)", letterSpacing: "-.02em" } }, brl(total)),
                ),
                date && dateOk
                  ? React.createElement(
                      "span",
                      { style: { fontSize: 13, color: "var(--text-muted)" } },
                      mode === "Entrega" ? "Entrega" : "Retirada",
                      " ",
                      daysFromToday(date) === 0 ? "hoje" : "em " + fmtDay(date),
                    )
                  : null,
              ),
              React.createElement(
                "div",
                { ref: ctaRef, style: { display: "flex", flexDirection: "column", gap: 10 } },
                React.createElement(
                  CtButton,
                  { size: "lg", fullWidth: !0, iconRight: "arrow-right", disabled: !ready, onClick: next },
                  ctaLabel,
                ),
                React.createElement("span", { className: "ct-trust" }, CT_LOCK, "Pagamento seguro com Pix ou cartão"),
              ),
            ),
          ),
        ),
        React.createElement(
          "div",
          { className: "ct-bar" + (ctaSeen ? " is-hidden" : "") },
          React.createElement(
            "span",
            { style: { display: "flex", flexDirection: "column", minWidth: 0 } },
            React.createElement("small", { style: { fontSize: 12, color: "var(--text-muted)", fontWeight: 700 } }, "Total"),
            React.createElement("b", { style: { fontSize: 19, color: "var(--text-strong)", whiteSpace: "nowrap" } }, brl(total)),
          ),
          React.createElement(
            CtButton,
            {
              size: "lg",
              iconRight: "arrow-right",
              disabled: !ready,
              onClick: ready ? next : () => ctaRef.current && ctaRef.current.scrollIntoView({ behavior: "smooth", block: "center" }),
            },
            ctaLabel,
          ),
        ),
      )
    : React.createElement(
        "main",
        {
          style: {
            maxWidth: "var(--container-max)",
            margin: "0 auto",
            padding: "16px var(--gutter) 80px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          },
        },
        React.createElement(BackBar, { go, to: "home" }),
        React.createElement(
          "div",
          {
            className: "ct-card",
            style: {
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 14,
              padding: "clamp(28px, 6vw, 56px) 20px",
            },
          },
          React.createElement(
            "span",
            {
              style: {
                width: 72,
                height: 72,
                borderRadius: 999,
                background: "var(--magenta-50)",
                color: "var(--magenta-500)",
                display: "grid",
                placeItems: "center",
              },
            },
            React.createElement(CtIcon, { name: "shopping-bag", size: 32 }),
          ),
          React.createElement(
            "h1",
            {
              style: {
                margin: 0,
                fontFamily: "var(--font-serif)",
                fontWeight: 500,
                fontSize: "clamp(30px, 4.6vw, 42px)",
                color: "var(--text-strong)",
              },
            },
            "Sua sacola está vazia",
          ),
          React.createElement(
            "p",
            { style: { margin: 0, fontSize: 16, maxWidth: 420 } },
            "Que tal começar por um bolo? Ou veja o que já está pronto para hoje.",
          ),
          React.createElement(
            "div",
            { style: { display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" } },
            React.createElement(CtButton, { onClick: () => go("catalog", "Bolos") }, "Ver cardápio"),
            window.fdtReady && window.fdtReady().length
              ? React.createElement(CtButton, { variant: "secondary", onClick: () => go("pronta") }, "Pronta entrega")
              : null,
          ),
        ),
      );
}
function CheckoutSteps({ step }) {
  const s = ["Sacola", "Seus dados", "Confirmação"];
  return React.createElement(
    "div",
    { style: { display: "flex", gap: "clamp(6px, 2vw, 10px)", alignItems: "center", marginBottom: 18 } },
    s.map((t, i) =>
      React.createElement(
        React.Fragment,
        { key: t },
        React.createElement(
          "span",
          {
            style: {
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 13,
              fontWeight: 800,
              whiteSpace: "nowrap",
              color: i + 1 <= step ? "var(--magenta-500)" : "var(--text-muted)",
            },
          },
          React.createElement(
            "span",
            {
              style: {
                width: 22,
                height: 22,
                borderRadius: 999,
                display: "grid",
                placeItems: "center",
                fontSize: 12,
                flex: "none",
                background: i + 1 <= step ? "var(--magenta-500)" : "var(--creme-200)",
                color: i + 1 <= step ? "#fff" : "var(--text-muted)",
              },
            },
            i + 1,
          ),
          React.createElement("span", { className: i + 1 === step ? "" : "ck-step-other" }, t),
        ),
        i < s.length - 1
          ? React.createElement("span", {
              style: { flex: "1 1 0", minWidth: 8, maxWidth: 40, height: 1, background: "var(--border-strong)" },
            })
          : null,
      ),
    ),
  );
}
Object.assign(window, { CartScreen, CheckoutSteps, ctLabel, ctInput });
const {
    Button: CkButton,
    OptionChips: CkChips,
    Icon: CkIcon,
    Logo: CkLogo,
    PaymentBrands: CkBrands,
  } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  ckBdMask = (v) => {
    const d = v.replace(/\D/g, "").slice(0, 4);
    return d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d;
  },
  ckBdOk = (v) => {
    const m = /^(\d{2})\/(\d{2})$/.exec(v || "");
    if (!m) return !1;
    const dt = new Date(Date.UTC(2e3, +m[2] - 1, +m[1]));
    return dt.getUTCMonth() === +m[2] - 1 && dt.getUTCDate() === +m[1];
  };
function CheckoutScreen({ cart, date, checkout, go, onPlaced }) {
  const brl = window.FDT_brl,
    [f, setF] = React.useState({
      name: "",
      cpf: "",
      whatsapp: "",
      email: "",
      complement: "",
      notes: "",
      pay: "Pix",
      split: !1,
      optin: !0,
      marketing: !1,
      help: !1,
      birthday: "",
      cc: "",
      ccName: "",
      ccExp: "",
      ccCvv: "",
      inst: 1,
    }),
    [paying, setPaying] = React.useState(!1),
    P = window.FDT_PAY,
    isCard = f.pay === "Cartão de crédito",
    ccBrand = P.brand(f.cc),
    ccOk =
      !isCard ||
      (f.cc.replace(/\D/g, "").length >= 15 && f.ccName.trim().length > 3 && /^\d{2}\/\d{2}$/.test(f.ccExp) && f.ccCvv.length >= 3),
    fmtCc = (v) =>
      v
        .replace(/\D/g, "")
        .slice(0, 16)
        .replace(/(\d{4})(?=\d)/g, "$1 "),
    fmtExp = (v) =>
      v
        .replace(/\D/g, "")
        .slice(0, 4)
        .replace(/^(\d{2})(\d)/, "$1/$2"),
    set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }),
    cpfMask = (v) =>
      v
        .replace(/\D/g, "")
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d)/, "$1.$2")
        .replace(/(\d{3})(\d{1,2})$/, "$1-$2"),
    cpfOk = ((v) => {
      const n = v.replace(/\D/g, "");
      if (n.length !== 11 || /^(\d)\1+$/.test(n)) return !1;
      const dv = (len) => {
        let s = 0;
        for (let i = 0; i < len; i++) s += +n[i] * (len + 1 - i);
        const r = (s * 10) % 11;
        return r === 10 ? 0 : r;
      };
      return dv(9) === +n[9] && dv(10) === +n[10];
    })(f.cpf),
    phone = (v) =>
      v
        .replace(/\D/g, "")
        .slice(0, 11)
        .replace(/^(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{5})(\d{1,4})$/, "$1-$2"),
    cartSid = React.useMemo(() => {
      try {
        let x = sessionStorage.getItem("fdt-cart-sid");
        return (
          /^[a-f0-9]{32}$/.test(x || "") ||
            ((x = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("")),
            sessionStorage.setItem("fdt-cart-sid", x)),
          x
        );
      } catch {
        return null;
      }
    }, []),
    sentHelp = React.useRef(!1);
  React.useEffect(() => {
    if (!srv || !cartSid || digital) return;
    const ok = f.help && f.name.trim().length > 2 && f.whatsapp.replace(/\D/g, "").length >= 10;
    if (!ok && !sentHelp.current) return;
    const t = setTimeout(() => {
      fetch("/api/public/cart-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session: cartSid,
          consent: !!ok,
          name: f.name,
          phone: f.whatsapp,
          items: window.FDT_SERVER.site.items(cart),
          mode: checkout.mode,
          date: date ? fmtDay(date) : "",
        }),
      }).catch(() => {}),
        (sentHelp.current = !!ok);
    }, 1200);
    return () => clearTimeout(t);
  }, [f.help, f.name, f.whatsapp]);
  const bdBad = !!f.birthday && f.birthday.length >= 5 && !ckBdOk(f.birthday),
    valid =
      (!f.birthday || ckBdOk(f.birthday)) &&
      f.name.trim().length > 2 &&
      cpfOk &&
      f.whatsapp.replace(/\D/g, "").length >= 10 &&
      /.+@.+\..+/.test(f.email) &&
      ccOk,
    srv = !!(window.FDT_SERVER && window.FDT_SERVER.server),
    [err, setErr] = React.useState(null),
    recheck =
      checkout.coupon && !srv
        ? window.FDT_STORE.applyCoupon(checkout.coupon, checkout.subtotal, checkout.fee, { cpf: f.cpf, whatsapp: f.whatsapp })
        : null,
    lost = recheck && !recheck.ok,
    discount = lost ? 0 : checkout.discount,
    total = lost ? Math.round((checkout.subtotal + checkout.fee) * 100) / 100 : checkout.total,
    digital = checkout.mode === "Digital",
    canSplit = !digital && total >= 300,
    split = canSplit && f.split,
    dueNow = split ? Math.round(total * 50) / 100 : total,
    place = () => {
      setErr(null), setPaying(!0), setTimeout(srv ? placeOnServer : placeNow, 1400);
    },
    placeOnServer = async () => {
      try {
        const order = await window.FDT_SERVER.site.placeOrder({
          customer: {
            name: f.name,
            cpf: f.cpf,
            whatsapp: f.whatsapp,
            email: f.email,
            optin: !!f.optin,
            marketing: !!f.marketing,
            ...(ckBdOk(f.birthday) ? { birthday: f.birthday } : {}),
          },
          items: window.FDT_SERVER.site.items(cart),
          mode: checkout.mode,
          date: digital ? void 0 : window.FDT_AGENDA.iso(date),
          cep: checkout.cep,
          address: checkout.address,
          complement: f.complement,
          quoteToken: checkout.quoteToken || (checkout.delivery && checkout.delivery.quoteToken),
          coupon: checkout.coupon || "",
          pay: f.pay,
          split: !!f.split,
          installments: f.inst,
          card: isCard ? { brand: ccBrand, last4: f.cc.replace(/\D/g, "").slice(-4) } : void 0,
          notes: f.notes,
        });
        try {
          sessionStorage.removeItem("fdt-cart-sid");
        } catch {}
        onPlaced(order);
      } catch (e) {
        setPaying(!1), setErr({ msg: e.message, back: ["QUOTE", "DATE", "COUPON", "NATAL"].includes(e.code) || e.status === 409 });
      }
    },
    placeNow = () => {
      const code = window.FDT_STORE.newCode(),
        gift = cart.find((i) => i.gift) ? cart.find((i) => i.gift).gift : null,
        order = {
          code,
          createdAt: new Date().toISOString().slice(0, 16),
          customer: { name: f.name, cpf: f.cpf, whatsapp: f.whatsapp, email: f.email, optin: !!f.optin },
          items: cart.map(({ id, name, size, flavor, price, qty, note }) => ({ id, name, size, flavor, price, qty, note })),
          mode: checkout.mode,
          cep: checkout.cep,
          address: checkout.mode === "Entrega" ? checkout.address + (f.complement.trim() ? " · " + f.complement.trim() : "") : "",
          delivery:
            checkout.mode === "Entrega" && checkout.delivery
              ? {
                  provider: "iFood",
                  quoteId: checkout.delivery.quoteId,
                  km: checkout.delivery.km,
                  eta: checkout.delivery.eta,
                  quote: {
                    original: checkout.delivery.original,
                    discount: checkout.delivery.discount,
                    final: checkout.delivery.final,
                    eta: checkout.delivery.eta,
                    km: checkout.delivery.km,
                  },
                }
              : null,
          fee: checkout.fee,
          discount,
          coupon: lost ? "" : checkout.coupon,
          total,
          deposit: split ? dueNow : null,
          date: fmtDay(date),
          pay: f.pay,
          payment: {
            gateway: P.provider,
            method: isCard ? "CREDIT_CARD" : "PIX",
            installments: isCard ? f.inst : 1,
            brand: isCard ? ccBrand : "",
            last4: isCard ? f.cc.replace(/\D/g, "").slice(-4) : "",
            fee: P.fee(total, isCard ? "card" : "pix", f.inst),
            status: isCard ? "CONFIRMED" : "PENDING",
          },
          notes: f.notes,
          status: isCard ? "confirmado" : "recebido",
          gift,
          deliveryCode: String(Math.floor(1e3 + Math.random() * 9e3)),
        };
      window.FDT_STORE.save((s) => ({
        ...s,
        orders: [order, ...s.orders],
        coupons: order.coupon ? s.coupons.map((x) => (x.code === order.coupon ? { ...x, used: (x.used || 0) + 1 } : x)) : s.coupons,
      })),
        onPlaced(order);
    },
    RW = window.FDT_REWARDS || {},
    NV = RW.niver || {},
    niver = RW.birthday ? (NV.type === "pct" ? NV.value + "% de desconto" : "R$ " + NV.value + " de desconto") : "",
    field = (k, label, props = {}) =>
      React.createElement(
        "label",
        { style: { display: "flex", flexDirection: "column", gap: 6 } },
        React.createElement("span", { style: ctLabel }, label),
        React.createElement("input", {
          value: f[k],
          onChange: k === "whatsapp" ? (e) => setF({ ...f, whatsapp: phone(e.target.value) }) : set(k),
          style: ctInput,
          ...props,
        }),
      );
  return React.createElement(
    "main",
    { style: { maxWidth: "var(--container-max)", margin: "0 auto", padding: "16px var(--gutter) 80px", boxSizing: "border-box" } },
    React.createElement(BackBar, { go, to: digital ? "vale" : "cart", label: digital ? "Voltar para o vale" : "Voltar para a sacola" }),
    React.createElement(CheckoutSteps, { step: 2 }),
    React.createElement(
      "h1",
      {
        style: {
          margin: "0 0 24px",
          fontFamily: "var(--font-serif)",
          fontWeight: 500,
          fontSize: "clamp(34px, 4.6vw, 48px)",
          lineHeight: 1.05,
          color: "var(--text-strong)",
        },
      },
      "Seus dados",
    ),
    React.createElement(
      "div",
      { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 40, alignItems: "start" } },
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 16 } },
        React.createElement(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 12 } },
          field("name", "Nome completo", { placeholder: "Como está no documento", autoComplete: "name" }),
          React.createElement(
            "label",
            { style: { display: "flex", flexDirection: "column", gap: 6 } },
            React.createElement("span", { style: ctLabel }, "CPF de quem paga"),
            React.createElement("input", {
              value: f.cpf,
              onChange: (e) => setF({ ...f, cpf: cpfMask(e.target.value) }),
              placeholder: "000.000.000-00",
              inputMode: "numeric",
              style: { ...ctInput, borderColor: f.cpf.length === 14 && !cpfOk ? "var(--magenta-700)" : void 0 },
            }),
            f.cpf.length === 14 && !cpfOk
              ? React.createElement(
                  "span",
                  { style: { fontSize: 12.5, fontWeight: 700, color: "var(--magenta-700)" } },
                  "CPF inválido. Confira os números.",
                )
              : React.createElement(
                  "span",
                  { style: { fontSize: 12, color: "var(--text-muted)" } },
                  "Exigido pelo banco para Pix e cartão.",
                ),
          ),
        ),
        React.createElement(
          "div",
          { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 12 } },
          field("whatsapp", "WhatsApp", { placeholder: "(69) 99999-0000", inputMode: "tel" }),
          field("email", "E-mail", { placeholder: "voce@email.com", type: "email" }),
        ),
        srv && !digital && niver
          ? React.createElement(
              "label",
              { style: { display: "flex", flexDirection: "column", gap: 6, maxWidth: 360 } },
              React.createElement(
                "span",
                { style: ctLabel },
                "Seu aniversário ",
                React.createElement("span", { style: { fontWeight: 500, color: "var(--text-muted)" } }, "(opcional)"),
              ),
              React.createElement("input", {
                value: f.birthday,
                onChange: (e) => setF({ ...f, birthday: ckBdMask(e.target.value) }),
                placeholder: "dia/mês, ex.: 25/08",
                inputMode: "numeric",
                "aria-describedby": "ck-bd-hint",
                style: { ...ctInput, borderColor: bdBad ? "var(--magenta-500)" : void 0 },
              }),
              React.createElement(
                "span",
                { id: "ck-bd-hint", style: { fontSize: 12.5, lineHeight: 1.4, color: bdBad ? "var(--magenta-700)" : "var(--text-muted)" } },
                bdBad ? "Use dia/mês, por exemplo 25/08." : "No mês do seu aniversário você ganha " + niver + ". Só dia e mês, sem o ano.",
              ),
            )
          : null,
        srv && !digital
          ? React.createElement(
              "label",
              {
                style: { display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13.5, lineHeight: 1.45, color: "var(--text-body)" },
              },
              React.createElement("input", {
                type: "checkbox",
                checked: f.help,
                onChange: (e) => setF({ ...f, help: e.target.checked }),
                style: { width: 20, height: 20, accentColor: "var(--magenta-500)", flex: "none" },
              }),
              React.createElement(
                "span",
                null,
                "Se eu não terminar o pedido, podem me chamar no WhatsApp para ajudar. ",
                React.createElement(
                  "span",
                  { style: { color: "var(--text-muted)" } },
                  "(opcional; guardamos só nome, WhatsApp e a sacola, por até 30 dias)",
                ),
              ),
            )
          : null,
        checkout.mode === "Entrega"
          ? React.createElement(
              React.Fragment,
              null,
              React.createElement(
                "div",
                {
                  style: {
                    fontSize: 15,
                    padding: "12px 14px",
                    borderRadius: "var(--radius-md)",
                    background: "var(--surface-card)",
                    border: "1px solid var(--border-soft)",
                  },
                },
                React.createElement("b", { style: { color: "var(--text-strong)" } }, "Entrega em"),
                React.createElement("br", null),
                checkout.address,
                " · CEP ",
                checkout.cep,
                React.createElement("br", null),
                React.createElement(
                  "button",
                  {
                    type: "button",
                    onClick: () => go("cart"),
                    style: {
                      border: "none",
                      background: "none",
                      padding: 0,
                      color: "var(--magenta-500)",
                      fontWeight: 700,
                      fontSize: 13,
                      textDecoration: "underline",
                      cursor: "pointer",
                    },
                  },
                  "Mudar endereço",
                ),
              ),
              field("complement", "Complemento ou ponto de referência (opcional)", { placeholder: "Ex.: casa azul, portão preto" }),
            )
          : null,
        canSplit
          ? React.createElement(
              "div",
              { style: { display: "flex", flexDirection: "column", gap: 8 } },
              React.createElement("span", { style: ctLabel }, "Encomenda grande"),
              React.createElement(
                "div",
                { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 8 } },
                [
                  [!1, "Pagar tudo agora", brl(total)],
                  [
                    !0,
                    "Sinal de 50% agora",
                    brl(Math.round(total * 50) / 100) + " agora + " + brl(total - Math.round(total * 50) / 100) + " até a véspera",
                  ],
                ].map(([v, t, d]) =>
                  React.createElement(
                    "button",
                    {
                      key: t,
                      type: "button",
                      onClick: () => setF({ ...f, split: v }),
                      style: {
                        textAlign: "left",
                        padding: 14,
                        borderRadius: 14,
                        cursor: "pointer",
                        fontFamily: "var(--font-sans)",
                        border: f.split === v ? "1.5px solid var(--magenta-500)" : "1px solid var(--border-soft)",
                        background: f.split === v ? "var(--magenta-50)" : "var(--surface-card)",
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                      },
                    },
                    React.createElement("b", { style: { fontSize: 15, color: "var(--text-strong)" } }, t),
                    React.createElement("span", { style: { fontSize: 13 } }, d),
                  ),
                ),
              ),
              split
                ? React.createElement(
                    "span",
                    { style: { fontSize: 12.5, color: "var(--text-muted)" } },
                    "O sinal garante a data na agenda. O restante vai por Pix no WhatsApp 2 dias antes.",
                  )
                : null,
            )
          : null,
        React.createElement(CkChips, {
          label: "Pagamento",
          options: ["Pix", "Cartão de crédito"],
          value: f.pay,
          onChange: (v) => setF({ ...f, pay: v }),
        }),
        React.createElement(
          "div",
          { style: { display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" } },
          React.createElement("span", { style: { fontSize: 12.5, color: "var(--text-muted)" } }, "Aceitamos"),
          CkBrands ? React.createElement(CkBrands, { tone: "color", marks: ["pix", "visa", "mastercard", "elo"], height: 24 }) : null,
        ),
        isCard
          ? React.createElement(
              "div",
              {
                className: "fdt-pop",
                style: {
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  padding: 16,
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-soft)",
                  background: "var(--surface-card)",
                },
              },
              React.createElement(
                "label",
                { style: { display: "flex", flexDirection: "column", gap: 6 } },
                React.createElement("span", { style: ctLabel }, "Número do cartão"),
                React.createElement(
                  "div",
                  { style: { position: "relative" } },
                  React.createElement("input", {
                    value: f.cc,
                    onChange: (e) => setF({ ...f, cc: fmtCc(e.target.value) }),
                    placeholder: "0000 0000 0000 0000",
                    inputMode: "numeric",
                    autoComplete: "cc-number",
                    style: ctInput,
                  }),
                  ccBrand
                    ? React.createElement(
                        "span",
                        {
                          className: "fdt-pop",
                          style: {
                            position: "absolute",
                            right: 10,
                            top: 11,
                            fontSize: 12,
                            fontWeight: 800,
                            color: "var(--magenta-700)",
                            background: "var(--magenta-50)",
                            padding: "3px 8px",
                            borderRadius: 999,
                          },
                        },
                        ccBrand,
                      )
                    : null,
                ),
              ),
              React.createElement(
                "label",
                { style: { display: "flex", flexDirection: "column", gap: 6 } },
                React.createElement("span", { style: ctLabel }, "Nome impresso"),
                React.createElement("input", {
                  value: f.ccName,
                  onChange: (e) => setF({ ...f, ccName: e.target.value.toUpperCase() }),
                  autoComplete: "cc-name",
                  style: ctInput,
                }),
              ),
              React.createElement(
                "div",
                { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1.4fr", gap: 10 } },
                React.createElement(
                  "label",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  React.createElement("span", { style: ctLabel }, "Validade"),
                  React.createElement("input", {
                    value: f.ccExp,
                    onChange: (e) => setF({ ...f, ccExp: fmtExp(e.target.value) }),
                    placeholder: "MM/AA",
                    inputMode: "numeric",
                    autoComplete: "cc-exp",
                    style: ctInput,
                  }),
                ),
                React.createElement(
                  "label",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  React.createElement("span", { style: ctLabel }, "CVV"),
                  React.createElement("input", {
                    value: f.ccCvv,
                    onChange: (e) => setF({ ...f, ccCvv: e.target.value.replace(/\D/g, "").slice(0, 4) }),
                    inputMode: "numeric",
                    autoComplete: "cc-csc",
                    style: ctInput,
                  }),
                ),
                React.createElement(
                  "label",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  React.createElement("span", { style: ctLabel }, "Parcelas"),
                  React.createElement(
                    "select",
                    { value: f.inst, onChange: (e) => setF({ ...f, inst: Number(e.target.value) }), style: ctInput },
                    P.installmentsFor(total).map((n) =>
                      React.createElement("option", { key: n, value: n }, n, "× de ", brl(total / n), n > 1 ? " sem juros" : ""),
                    ),
                  ),
                ),
              ),
              React.createElement(
                "span",
                { style: { display: "grid", gap: 4, fontSize: 12.5, color: "var(--text-muted)" } },
                React.createElement(
                  "span",
                  { style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" } },
                  React.createElement(CkIcon, { name: "check", size: 14 }),
                  "Pagamento processado com segurança pelo ",
                  CkBrands ? React.createElement(CkBrands, { marks: ["efi"], height: 18, label: "Processador de pagamento" }) : P.provider,
                ),
                React.createElement("span", { style: { paddingLeft: 22 } }, "Os dados do cartão não ficam com a gente."),
              ),
            )
          : React.createElement(
              "span",
              { style: { fontSize: 13, color: "var(--text-muted)" } },
              "O QR Code e o Pix copia e cola aparecem na próxima tela. Aprovação automática.",
            ),
        field("notes", "Observações (opcional)", { placeholder: "Ex.: sem castanhas, portão azul" }),
        React.createElement(
          "label",
          { style: { display: "flex", gap: 10, alignItems: "center", fontSize: 14 } },
          React.createElement("input", {
            type: "checkbox",
            checked: f.optin,
            onChange: set("optin"),
            style: { width: 20, height: 20, accentColor: "var(--magenta-500)" },
          }),
          "Quero receber o andamento do pedido no WhatsApp e no e-mail. Posso parar quando quiser (é só responder PARAR)",
        ),
        srv
          ? React.createElement(
              "label",
              { style: { display: "flex", gap: 10, alignItems: "center", fontSize: 14 } },
              React.createElement("input", {
                type: "checkbox",
                checked: f.marketing,
                onChange: set("marketing"),
                style: { width: 20, height: 20, accentColor: "var(--magenta-500)", flex: "none" },
              }),
              "Quero receber novidades e promoções por e-mail e WhatsApp (opcional; posso sair quando quiser)",
            )
          : null,
      ),
      React.createElement(
        "aside",
        {
          style: {
            background: "var(--surface-card)",
            border: "1px solid var(--border-soft)",
            borderRadius: "var(--radius-lg)",
            padding: 24,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            boxShadow: "var(--shadow-sm)",
          },
        },
        React.createElement("span", { style: ctLabel }, "Resumo"),
        cart.map((i, k) => React.createElement(ItemLine, { key: k, item: i, size: 52 })),
        digital
          ? null
          : React.createElement(
              "div",
              { style: { display: "flex", justifyContent: "space-between", fontSize: 14 } },
              React.createElement("span", null, checkout.mode === "Entrega" ? "Entrega (motoboy iFood)" : "Retirada"),
              React.createElement("span", null, checkout.fee ? brl(checkout.fee) : "grátis"),
            ),
        lost
          ? React.createElement(
              "div",
              {
                style: {
                  fontSize: 13,
                  fontWeight: 700,
                  color: "var(--magenta-700)",
                  background: "var(--magenta-50)",
                  padding: "8px 10px",
                  borderRadius: 10,
                },
              },
              "Cupom ",
              checkout.coupon,
              " removido: ",
              recheck.msg.toLowerCase(),
            )
          : null,
        discount
          ? React.createElement(
              "div",
              { style: { display: "flex", justifyContent: "space-between", fontSize: 14, color: "var(--oliva-700)", fontWeight: 700 } },
              React.createElement("span", null, "Cupom ", checkout.coupon),
              React.createElement("span", null, "− ", brl(discount)),
            )
          : null,
        React.createElement(
          "div",
          {
            style: {
              display: "flex",
              justifyContent: "space-between",
              fontWeight: 800,
              fontSize: 20,
              color: "var(--text-price)",
              paddingTop: 10,
              borderTop: "1px solid var(--border-soft)",
            },
          },
          React.createElement("span", null, "Total"),
          React.createElement("span", null, brl(total)),
        ),
        digital
          ? React.createElement(
              "span",
              { style: { display: "flex", gap: 8, fontSize: 14 } },
              React.createElement(CkIcon, { name: "gift", size: 18, color: "var(--magenta-500)" }),
              "Vale digital: o código aparece assim que o pagamento confirmar",
            )
          : React.createElement(
              "span",
              { style: { display: "flex", gap: 8, fontSize: 14 } },
              React.createElement(CkIcon, { name: "calendar", size: 18, color: "var(--magenta-500)" }),
              checkout.mode === "Entrega" ? "Entrega" : "Retirada",
              " ",
              daysFromToday(date) === 0 ? "hoje, " + fmtDay(date) + " (pronta entrega)" : "em " + fmtDay(date),
            ),
        err
          ? React.createElement(
              "div",
              {
                role: "alert",
                style: {
                  fontSize: 14,
                  fontWeight: 700,
                  color: "var(--magenta-700)",
                  background: "var(--magenta-50)",
                  padding: "10px 12px",
                  borderRadius: 12,
                },
              },
              err.msg,
              err.back
                ? React.createElement(
                    React.Fragment,
                    null,
                    " ",
                    React.createElement(
                      "button",
                      {
                        type: "button",
                        onClick: () => go("cart"),
                        style: {
                          border: "none",
                          background: "none",
                          padding: 0,
                          color: "var(--magenta-700)",
                          textDecoration: "underline",
                          fontWeight: 800,
                          cursor: "pointer",
                          fontSize: 14,
                        },
                      },
                      "Voltar para a sacola",
                    ),
                  )
                : null,
            )
          : null,
        React.createElement(
          CkButton,
          { size: "lg", fullWidth: !0, disabled: !valid || paying, onClick: place },
          paying
            ? isCard
              ? "Processando pagamento…"
              : "Gerando Pix…"
            : isCard
              ? "Pagar " + brl(dueNow) + (split ? " de sinal" : "")
              : "Fazer pedido e pagar com Pix",
        ),
        React.createElement(
          "span",
          { style: { fontSize: 12.5, color: "var(--text-muted)", textAlign: "center" } },
          "Você recebe a confirmação no WhatsApp e no e-mail na hora.",
        ),
        digital
          ? null
          : React.createElement(
              "button",
              {
                onClick: () => go("cart"),
                style: {
                  border: "none",
                  background: "none",
                  color: "var(--magenta-500)",
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: "pointer",
                },
              },
              "Voltar para a sacola",
            ),
      ),
    ),
  );
}
function ConfirmationScreen({ order, go }) {
  const live = window.useFdtStore().orders.find((o) => o.code === order.code) || order,
    paid = live.status !== "recebido",
    simulatePix = () =>
      window.FDT_STORE.save((s) => ({
        ...s,
        orders: s.orders.map((o) =>
          o.code === order.code ? { ...o, status: "confirmado", payment: { ...o.payment, status: "RECEIVED" } } : o,
        ),
      })),
    [copied, setCopied] = React.useState(!1);
  return React.createElement(
    "main",
    { style: { maxWidth: "var(--container-max)", margin: "0 auto", padding: "40px var(--gutter) 80px", boxSizing: "border-box" } },
    React.createElement(CheckoutSteps, { step: 3 }),
    React.createElement(
      "div",
      { style: { display: "grid", maxWidth: 640, margin: "0 auto" } },
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" } },
        React.createElement(CkLogo, { variant: "selo-mini", height: 84 }),
        React.createElement(
          "h1",
          {
            style: {
              margin: 0,
              fontFamily: "var(--font-serif)",
              fontWeight: 500,
              fontSize: "clamp(32px, 4.6vw, 42px)",
              lineHeight: 1.1,
              color: "var(--text-strong)",
            },
          },
          order.mode === "Digital"
            ? "Vale-presente comprado!"
            : React.createElement(
                React.Fragment,
                null,
                "Pedido ",
                React.createElement("span", { style: { whiteSpace: "nowrap" } }, order.code),
                " recebido!",
              ),
        ),
        React.createElement(
          "p",
          { style: { margin: 0, fontSize: 17 } },
          "Mandamos a confirmação para o seu WhatsApp ",
          order.customer.whatsapp,
          " e para ",
          order.customer.email,
          ".",
        ),
        order.pay === "Cartão de crédito"
          ? React.createElement(
              "div",
              {
                className: "fdt-pop",
                style: {
                  display: "flex",
                  gap: 10,
                  alignItems: "center",
                  padding: "12px 16px",
                  borderRadius: "var(--radius-md)",
                  background: "var(--oliva-100)",
                  color: "var(--oliva-700)",
                  fontWeight: 800,
                },
              },
              React.createElement(CkIcon, { name: "check", size: 18, strokeWidth: 2.4 }),
              "Pagamento aprovado",
              order.payment.brand ? " · " + order.payment.brand : "",
              order.payment.last4 ? " final " + order.payment.last4 : "",
              order.payment.installments > 1 ? " · " + order.payment.installments + "×" : "",
            )
          : paid
            ? React.createElement(
                "div",
                {
                  className: "fdt-pop",
                  style: {
                    display: "flex",
                    gap: 10,
                    alignItems: "center",
                    padding: "12px 16px",
                    borderRadius: "var(--radius-md)",
                    background: "var(--oliva-100)",
                    color: "var(--oliva-700)",
                    fontWeight: 800,
                  },
                },
                React.createElement(CkIcon, { name: "check", size: 18, strokeWidth: 2.4 }),
                "Pix recebido. Pedido confirmado na agenda.",
              )
            : order.pay === "Pix"
              ? React.createElement(
                  "div",
                  {
                    style: {
                      width: "100%",
                      boxSizing: "border-box",
                      background: "var(--surface-card)",
                      border: "1px solid var(--border-soft)",
                      borderRadius: "var(--radius-lg)",
                      padding: 20,
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    },
                  },
                  React.createElement(
                    "span",
                    { style: ctLabel },
                    "Pague com Pix · ",
                    window.FDT_brl(order.deposit || order.total),
                    order.deposit ? " (sinal de 50%)" : "",
                  ),
                  React.createElement(
                    "div",
                    { style: { display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" } },
                    React.createElement("div", {
                      "aria-label": "QR Code Pix",
                      style: {
                        width: 132,
                        height: 132,
                        borderRadius: 12,
                        background: "repeating-conic-gradient(var(--marrom-900) 0 25%, #fff 0 50%) 0 0/12px 12px",
                        border: "8px solid #fff",
                        boxShadow: "var(--shadow-sm)",
                      },
                    }),
                    React.createElement(
                      "span",
                      { style: { fontSize: 13, color: "var(--text-muted)", maxWidth: 220 } },
                      "Abra o app do banco, escolha Pix e aponte a câmera. O QR vale por 30 minutos.",
                    ),
                  ),
                  React.createElement(
                    "code",
                    {
                      style: {
                        fontSize: 12,
                        background: "var(--creme-200)",
                        padding: 10,
                        borderRadius: 8,
                        wordBreak: "break-all",
                        color: "var(--text-strong)",
                      },
                    },
                    "00020126580014br.gov.bcb.pix0136flordetangerina-chave-exemplo520400005303986",
                  ),
                  React.createElement(
                    CkButton,
                    { variant: "secondary", icon: copied ? "check" : null, onClick: () => setCopied(!0) },
                    copied ? "Copiado" : "Copiar código Pix",
                  ),
                  React.createElement(
                    "span",
                    { style: { fontSize: 13, color: "var(--text-muted)" } },
                    "Assim que o pagamento cair, o pedido é confirmado automaticamente.",
                  ),
                  window.FDT_DEMO && (!window.FDT_SERVER.server || window.FDT_PAYMENTS_SIMULATED)
                    ? React.createElement(
                        "button",
                        {
                          onClick: () =>
                            window.FDT_SERVER.server
                              ? window.FDT_SERVER.site.demoPay(order.code).catch((e) => window.FDT_SERVER.toast(e.message, !0))
                              : simulatePix(),
                          style: {
                            alignSelf: "flex-start",
                            border: "none",
                            background: "none",
                            color: "var(--magenta-500)",
                            fontWeight: 700,
                            fontSize: 13,
                            cursor: "pointer",
                            padding: 0,
                            textDecoration: "underline",
                          },
                        },
                        "Simular Pix recebido (protótipo)",
                      )
                    : null,
                )
              : null,
        React.createElement(GiftCodes, { order: live }),
        order.items && order.items.length
          ? React.createElement(
              "div",
              {
                style: {
                  width: "100%",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  padding: 16,
                  borderRadius: 16,
                  background: "var(--surface-card)",
                  border: "1px solid var(--border-soft)",
                },
              },
              order.items.map((it, k) => React.createElement(ItemLine, { key: k, item: it, size: 48 })),
            )
          : null,
        React.createElement(
          "div",
          { style: { display: "flex", gap: 12, flexWrap: "wrap" } },
          React.createElement(CkButton, { icon: "package", onClick: () => go("tracking", order.code) }, "Acompanhar pedido"),
          React.createElement(CkButton, { variant: "ghost", onClick: () => go("home") }, "Voltar ao início"),
        ),
      ),
    ),
  );
}
Object.assign(window, { CheckoutScreen, ConfirmationScreen });
const { Button: TkButton, Icon: TkIcon, ProductPhoto: TkPhoto } = window.FlorDeTangerinaDesignSystem_d2b2d4;
function RouteMap({ progress = 0 }) {
  const d = "M40 190 C 120 180, 120 90, 210 100 S 330 160, 380 70 S 470 40, 520 50",
    ref = React.useRef(null),
    [pt, setPt] = React.useState({ x: 40, y: 190 });
  return (
    React.useEffect(() => {
      const p = ref.current;
      if (!p) return;
      const L = p.getTotalLength(),
        q = p.getPointAtLength(L * Math.min(1, Math.max(0, progress)));
      setPt({ x: q.x, y: q.y });
    }, [progress]),
    React.createElement(
      "svg",
      {
        viewBox: "0 0 560 240",
        style: { display: "block", width: "100%", height: "auto", background: "var(--creme-200)", backgroundImage: "var(--texture-paper)" },
        "aria-label": "Mapa do trajeto",
      },
      React.createElement(
        "g",
        { stroke: "#E4D3BA", strokeWidth: "10", fill: "none", strokeLinecap: "round" },
        React.createElement("path", { d: "M0 60 H560" }),
        React.createElement("path", { d: "M0 150 H560" }),
        React.createElement("path", { d: "M90 0 V240" }),
        React.createElement("path", { d: "M300 0 V240" }),
        React.createElement("path", { d: "M450 0 V240" }),
      ),
      React.createElement("path", {
        ref,
        d,
        fill: "none",
        stroke: "var(--magenta-200)",
        strokeWidth: "5",
        strokeLinecap: "round",
        strokeDasharray: "2 9",
      }),
      React.createElement("path", {
        d,
        fill: "none",
        stroke: "var(--magenta-500)",
        strokeWidth: "5",
        strokeLinecap: "round",
        pathLength: "1",
        strokeDasharray: "1",
        strokeDashoffset: 1 - progress,
        style: { transition: "stroke-dashoffset 1.2s cubic-bezier(.22,.8,.32,1)" },
      }),
      React.createElement(
        "g",
        { transform: "translate(40 190)" },
        React.createElement("circle", { r: "9", fill: "var(--oliva-500)" }),
        React.createElement("circle", { r: "3.5", fill: "#fff" }),
      ),
      React.createElement(
        "g",
        { transform: "translate(520 50)" },
        React.createElement(
          "circle",
          { r: "14", fill: "var(--magenta-500)", opacity: ".18" },
          React.createElement("animate", { attributeName: "r", values: "10;18;10", dur: "2.6s", repeatCount: "indefinite" }),
        ),
        React.createElement("circle", { r: "8", fill: "var(--magenta-500)" }),
      ),
      React.createElement(
        "g",
        { style: { transform: "translate(" + pt.x + "px," + pt.y + "px)", transition: "transform 1.2s cubic-bezier(.22,.8,.32,1)" } },
        React.createElement("circle", { r: "13", fill: "#fff", stroke: "var(--magenta-500)", strokeWidth: "3" }),
        React.createElement("circle", { r: "5", fill: "var(--magenta-500)" }),
      ),
    )
  );
}
function TrackingScreen({ code, go, reorder }) {
  const store = window.useFdtStore(),
    order = store.orders.find((o) => o.code === code),
    [q, setQ] = React.useState(""),
    [stars, setStars] = React.useState(0),
    [sent, setSent] = React.useState(!!(order && order.review)),
    [text, setText] = React.useState(""),
    [revErr, setRevErr] = React.useState(""),
    [show, setShow] = React.useState(!1),
    srv = !!(window.FDT_SERVER && window.FDT_SERVER.server);
  if (!order) {
    const found = srv
      ? store.orders
      : q.replace(/\D/g, "").length >= 8
        ? store.orders.filter((o) => o.customer.whatsapp.replace(/\D/g, "").endsWith(q.replace(/\D/g, "").slice(-8)))
        : [];
    return React.createElement(
      "main",
      { style: { maxWidth: 640, margin: "0 auto", padding: "16px var(--gutter) 80px", display: "flex", flexDirection: "column", gap: 16 } },
      React.createElement("div", null, React.createElement(BackBar, { go, to: "home" })),
      React.createElement(
        "h1",
        {
          style: {
            margin: 0,
            fontFamily: "var(--font-serif)",
            fontWeight: 500,
            fontSize: "clamp(34px, 4.6vw, 44px)",
            color: "var(--text-strong)",
          },
        },
        "Meus pedidos",
      ),
      srv
        ? React.createElement(
            "p",
            { style: { margin: 0, fontSize: 16 } },
            store.orders.length ? "Os pedidos feitos neste aparelho ficam aqui." : "Você ainda não tem pedidos neste aparelho.",
            " Para ver um pedido feito em outro aparelho, abra o link que a gente mandou no seu WhatsApp ou e-mail.",
          )
        : React.createElement(
            React.Fragment,
            null,
            React.createElement(
              "p",
              { style: { margin: 0, fontSize: 16 } },
              "Digite o WhatsApp usado no pedido ou o código (ex.: FT-1041).",
            ),
            React.createElement(
              "div",
              { style: { display: "flex", gap: 8 } },
              React.createElement("input", {
                value: q,
                onChange: (e) => setQ(e.target.value),
                placeholder: "(69) 99999-0000 ou FT-1041",
                style: ctInput,
              }),
              React.createElement(
                TkButton,
                {
                  onClick: () => {
                    const o = store.orders.find((x) => x.code === q.trim().toUpperCase());
                    o && go("tracking", o.code);
                  },
                },
                "Buscar",
              ),
            ),
          ),
      found.map((o) =>
        React.createElement(
          "button",
          {
            key: o.code,
            onClick: () => go("tracking", o.code),
            style: {
              textAlign: "left",
              display: "flex",
              justifyContent: "space-between",
              gap: 12,
              padding: 16,
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border-soft)",
              background: "var(--surface-card)",
              cursor: "pointer",
              fontFamily: "var(--font-sans)",
            },
          },
          React.createElement("span", null, React.createElement("b", { style: { color: "var(--text-strong)" } }, o.code), " · ", o.date),
          React.createElement(
            "span",
            { style: { color: "var(--magenta-700)", fontWeight: 700 } },
            window.FDT_STORE.statusesFor(o).find((s) => s.id === o.status).label,
          ),
        ),
      ),
      srv && store.orders.length ? React.createElement(BenefitsPanel, null) : null,
    );
  }
  const steps = window.FDT_STORE.statusesFor(order),
    idx = steps.findIndex((s) => s.id === order.status),
    st = steps[idx],
    onRoute = order.status === "a_caminho" || order.status === "chegando",
    done = order.status === "entregue",
    advance = () =>
      idx < steps.length - 1 &&
      window.FDT_STORE.save((s) => ({ ...s, orders: s.orders.map((o) => (o.code === code ? { ...o, status: steps[idx + 1].id } : o)) }));
  return React.createElement(
    "main",
    { style: { maxWidth: "var(--container-max)", margin: "0 auto", padding: "16px var(--gutter) 80px", boxSizing: "border-box" } },
    React.createElement(BackBar, { go, to: "tracking", label: "Meus pedidos" }),
    React.createElement("span", { style: { fontSize: 14, fontWeight: 700, color: "var(--text-muted)" } }, "Pedido ", order.code),
    React.createElement(
      "h1",
      { style: { margin: "8px 0 24px", fontFamily: "var(--font-serif)", fontWeight: 500, fontSize: 42, color: "var(--text-strong)" } },
      st.label,
    ),
    React.createElement(
      "div",
      { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 40, alignItems: "start" } },
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 20 } },
        onRoute
          ? React.createElement(
              "div",
              {
                style: {
                  position: "relative",
                  borderRadius: "var(--radius-lg)",
                  overflow: "hidden",
                  border: "1px solid var(--border-soft)",
                },
              },
              React.createElement(RouteMap, { progress: (order.track && order.track.progress) || 0 }),
              React.createElement(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: 14,
                    bottom: 14,
                    right: 14,
                    background: "var(--surface-card)",
                    borderRadius: 14,
                    padding: "12px 14px",
                    display: "flex",
                    gap: 12,
                    alignItems: "center",
                    boxShadow: "var(--shadow-md)",
                  },
                },
                React.createElement(
                  "span",
                  {
                    style: {
                      width: 40,
                      height: 40,
                      borderRadius: 999,
                      background: "var(--magenta-50)",
                      display: "grid",
                      placeItems: "center",
                      color: "var(--magenta-500)",
                    },
                  },
                  React.createElement(TkIcon, { name: "truck", size: 20 }),
                ),
                React.createElement(
                  "div",
                  { style: { flex: 1 } },
                  React.createElement(
                    "b",
                    { style: { color: "var(--text-strong)" } },
                    order.track
                      ? (order.status === "chegando" ? "Chegando · " : "A caminho · ") +
                          order.track.eta +
                          " min · " +
                          String(order.track.km).replace(".", ",") +
                          " km"
                      : order.status === "chegando"
                        ? "Chegando"
                        : "A caminho",
                  ),
                  React.createElement(
                    "div",
                    { style: { fontSize: 13, color: "var(--text-muted)" } },
                    "Saindo do ateliê para ",
                    order.bairro,
                  ),
                ),
              ),
            )
          : null,
        onRoute
          ? React.createElement(
              "div",
              {
                style: {
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  padding: "14px 18px",
                  borderRadius: "var(--radius-md)",
                  background: "var(--surface-card)",
                  border: "1px solid var(--magenta-100)",
                },
              },
              React.createElement("span", { style: { fontSize: 13, fontWeight: 700, color: "var(--text-muted)" } }, "Código de entrega"),
              React.createElement(
                "b",
                {
                  style: {
                    fontFamily: "var(--font-sans)",
                    fontWeight: 800,
                    fontSize: 26,
                    letterSpacing: ".18em",
                    color: "var(--magenta-700)",
                    fontVariantNumeric: "tabular-nums",
                  },
                },
                window.FDT_STORE.codeOf(order),
              ),
              React.createElement("span", { style: { fontSize: 13, color: "var(--text-muted)" } }, "Diga ao motoboy na hora de receber."),
            )
          : null,
        React.createElement(StatusTimeline, { order }),
        window.FDT_DEMO
          ? React.createElement(
              TkButton,
              { variant: "ghost", icon: "arrow-right", onClick: advance, disabled: done },
              "Simular próximo status (protótipo)",
            )
          : null,
        done
          ? React.createElement(
              "div",
              {
                style: {
                  background: "var(--surface-brand-soft)",
                  border: "1px solid var(--magenta-100)",
                  borderRadius: "var(--radius-lg)",
                  padding: 22,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                },
              },
              React.createElement(
                "b",
                { style: { fontFamily: "var(--font-serif)", fontSize: 24, fontWeight: 600, color: "var(--text-strong)" } },
                sent ? "Obrigada pela avaliação!" : "Como foi?",
              ),
              sent
                ? React.createElement(
                    "span",
                    { style: { fontSize: 15 } },
                    "Seu cupom ",
                    React.createElement("b", null, "VOLTEI10"),
                    " (10% na próxima encomenda) já está no seu WhatsApp.",
                  )
                : React.createElement(
                    React.Fragment,
                    null,
                    React.createElement(
                      "div",
                      { style: { display: "flex", gap: 6 } },
                      [1, 2, 3, 4, 5].map((n) =>
                        React.createElement(
                          "button",
                          {
                            key: n,
                            onClick: () => setStars(n),
                            "aria-label": n + " estrelas",
                            style: {
                              border: "none",
                              background: "none",
                              cursor: "pointer",
                              width: 44,
                              height: 44,
                              display: "grid",
                              placeItems: "center",
                              color: n <= stars ? "var(--tangerina-500)" : "var(--marrom-300)",
                            },
                          },
                          React.createElement(TkIcon, { name: "star", size: 28 }),
                        ),
                      ),
                    ),
                    React.createElement("textarea", {
                      value: text,
                      onChange: (e) => setText(e.target.value.slice(0, 500)),
                      placeholder: "Conta pra gente (opcional)",
                      style: { ...ctInput, height: 80, padding: 12, resize: "vertical" },
                    }),
                    srv
                      ? React.createElement(
                          "label",
                          { style: { display: "flex", gap: 10, alignItems: "flex-start", fontSize: 14 } },
                          React.createElement("input", {
                            type: "checkbox",
                            checked: show,
                            onChange: (e) => setShow(e.target.checked),
                            style: { marginTop: 3, width: 18, height: 18 },
                          }),
                          React.createElement(
                            "span",
                            null,
                            "Pode mostrar minha avaliação no site da Flor de Tangerina (só com meu primeiro nome).",
                          ),
                        )
                      : null,
                    revErr
                      ? React.createElement(
                          "span",
                          { role: "alert", style: { fontSize: 13, fontWeight: 700, color: "var(--magenta-700)" } },
                          revErr,
                        )
                      : null,
                    React.createElement(
                      "div",
                      null,
                      React.createElement(
                        TkButton,
                        {
                          disabled: !stars,
                          onClick: () =>
                            srv
                              ? window.FDT_SERVER.site
                                  .review(order.code, stars, text, show)
                                  .then(() => setSent(!0))
                                  .catch((e) => setRevErr(e.message))
                              : setSent(!0),
                        },
                        "Enviar avaliação",
                      ),
                    ),
                  ),
              React.createElement(
                "div",
                { style: { display: "flex", gap: 10, flexWrap: "wrap" } },
                order.mode === "Digital"
                  ? null
                  : React.createElement(
                      TkButton,
                      { variant: "secondary", icon: "shopping-bag", onClick: () => reorder(order) },
                      "Pedir de novo",
                    ),
                window.FDT_CONFIG.instagram
                  ? React.createElement(TkButton, { variant: "ghost", icon: "brand-instagram" }, "Marcar no Instagram")
                  : null,
              ),
            )
          : null,
      ),
      React.createElement(
        "aside",
        {
          style: {
            display: "flex",
            flexDirection: "column",
            gap: 14,
            background: "var(--surface-card)",
            border: "1px solid var(--border-soft)",
            borderRadius: "var(--radius-lg)",
            padding: 22,
          },
        },
        React.createElement(GiftCodes, { order }),
        React.createElement("span", { style: ctLabel }, "Resumo do pedido"),
        order.items.map((it, i) => React.createElement(ItemLine, { key: i, item: it, size: 52 })),
        order.fee
          ? React.createElement(
              "div",
              { style: { display: "flex", justifyContent: "space-between", fontSize: 15 } },
              React.createElement("span", null, "Entrega", order.bairro ? " · " + order.bairro : ""),
              React.createElement("b", { style: { color: "var(--text-strong)" } }, window.FDT_brl(order.fee)),
            )
          : null,
        React.createElement(
          "div",
          {
            style: {
              display: "flex",
              justifyContent: "space-between",
              paddingTop: 12,
              borderTop: "1px solid var(--border-soft)",
              fontSize: 17,
            },
          },
          React.createElement("b", { style: { color: "var(--text-strong)" } }, "Total"),
          React.createElement("b", { style: { color: "var(--text-price)" } }, window.FDT_brl(order.total)),
        ),
        React.createElement(
          "div",
          { style: { fontSize: 14, color: "var(--text-muted)", lineHeight: 1.5 } },
          order.mode === "Digital"
            ? "Vale-presente digital"
            : (order.mode === "Entrega" ? "Entrega" : "Retirada no ateliê") + " em " + order.date,
          order.mode === "Entrega" && order.address ? " · " + order.address : "",
        ),
        window.FDT_WA
          ? React.createElement(TkButton, { variant: "whatsapp", href: "https://wa.me/" + window.FDT_WA }, "Falar com a gente")
          : null,
      ),
    ),
  );
}
window.TrackingScreen = TrackingScreen;
const { Button: InButton, Icon: InIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;
function InfoScreen({ go }) {
  const [open, setOpen] = React.useState(0),
    faq = [
      [
        "Com quanto tempo preciso encomendar?",
        "Brownies com 24 h, bolos e sobremesas com 48 h, panetones e docinhos com 72 h. No Natal, as encomendas fecham em 20/12.",
      ],
      ["Como pago?", "Pix ou cartão de crédito (até 3× sem juros) direto no site. O pedido só entra na agenda depois da confirmação."],
      [
        "Posso cancelar ou mudar a data?",
        "Até 48 h antes, sem custo. Depois disso o bolo já está em produção e não conseguimos devolver o valor, mas dá para trocar o endereço.",
      ],
      [
        "Como funciona a entrega?",
        "O bolo vai refrigerado e preso na base. Você recebe aviso no WhatsApp e no e-mail quando o motoboy do iFood sai e quando estiver chegando.",
      ],
      [
        "Tem opção sem lactose ou sem glúten?",
        "Alguns sabores sim. Escreva nas observações do pedido e a gente confirma antes de produzir.",
      ],
    ];
  return React.createElement(
    "main",
    {
      style: {
        maxWidth: "var(--container-max)",
        margin: "0 auto",
        padding: "16px var(--gutter) 80px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: 40,
      },
    },
    React.createElement("div", { style: { marginBottom: -32 } }, React.createElement(BackBar, { go, to: "home" })),
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 10 } },
      React.createElement(
        "h1",
        {
          style: {
            margin: 0,
            fontFamily: "var(--font-serif)",
            fontWeight: 500,
            fontSize: "clamp(34px, 4.6vw, 48px)",
            lineHeight: 1.05,
            color: "var(--text-strong)",
          },
        },
        "Encomendas, entregas e dúvidas",
      ),
    ),
    React.createElement(
      "div",
      { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 40, alignItems: "start" } },
      React.createElement(
        "section",
        { className: "fdt-reveal", style: { display: "flex", flexDirection: "column", gap: 14 } },
        React.createElement(
          "h2",
          { style: { margin: 0, fontFamily: "var(--font-serif)", fontWeight: 500, fontSize: 30, color: "var(--text-strong)" } },
          "Como funciona a entrega",
        ),
        React.createElement(
          "p",
          { style: { margin: 0, fontSize: 15 } },
          "A entrega é feita por motoboy do iFood, saindo do ",
          window.FDT_ATELIE.nome,
          ", no Aeroclube. Na sacola você informa o CEP e o endereço, e o iFood devolve na hora o valor e o tempo estimado para chegar. Esse valor é o que você paga, sem tabela de bairro.",
        ),
        [
          ["map-pin", "Informe CEP e endereço", "O iFood confirma se atende o seu endereço antes de você fechar o pedido."],
          ["clock", "Veja o valor e o tempo", "O preço e a janela de chegada aparecem na sacola."],
          ["truck", "Acompanhe pelo site", "Quando o motoboy sai, você recebe aviso e vê o trajeto em Acompanhar pedido."],
          ["gift", "Quer evitar a taxa?", "Retire grátis no ateliê, no dia combinado."],
        ].map(([ic, t, d]) =>
          React.createElement(
            "div",
            {
              key: t,
              style: {
                display: "flex",
                gap: 14,
                alignItems: "flex-start",
                padding: "14px 16px",
                border: "1px solid var(--border-soft)",
                borderRadius: "var(--radius-md)",
                background: "var(--surface-card)",
              },
            },
            React.createElement(
              "span",
              { style: { color: "var(--magenta-500)", display: "flex", paddingTop: 2 } },
              React.createElement(InIcon, { name: ic, size: 20 }),
            ),
            React.createElement(
              "div",
              null,
              React.createElement("b", { style: { color: "var(--text-strong)" } }, t),
              React.createElement("div", { style: { fontSize: 14.5 } }, d),
            ),
          ),
        ),
      ),
      React.createElement(
        "section",
        { className: "fdt-reveal", style: { display: "flex", flexDirection: "column", gap: 10 } },
        React.createElement(
          "h2",
          { style: { margin: 0, fontFamily: "var(--font-serif)", fontWeight: 500, fontSize: 30, color: "var(--text-strong)" } },
          "Perguntas frequentes",
        ),
        faq.map(([t, a], i) =>
          React.createElement(
            "div",
            {
              key: t,
              style: {
                border: "1px solid var(--border-soft)",
                borderRadius: "var(--radius-md)",
                background: "var(--surface-card)",
                overflow: "hidden",
              },
            },
            React.createElement(
              "button",
              {
                onClick: () => setOpen(open === i ? -1 : i),
                style: {
                  width: "100%",
                  minHeight: 52,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  padding: "0 16px",
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  fontFamily: "var(--font-sans)",
                  fontWeight: 800,
                  fontSize: 15,
                  color: "var(--text-strong)",
                  textAlign: "left",
                },
              },
              t,
              React.createElement(
                "span",
                {
                  style: {
                    display: "flex",
                    transform: open === i ? "rotate(90deg)" : "none",
                    transition: "transform var(--dur-base) var(--ease-out)",
                  },
                },
                React.createElement(InIcon, { name: "chevron-right", size: 18 }),
              ),
            ),
            React.createElement(
              "div",
              {
                style: {
                  display: "grid",
                  gridTemplateRows: open === i ? "1fr" : "0fr",
                  transition: "grid-template-rows var(--dur-slow) var(--ease-out)",
                },
              },
              React.createElement(
                "div",
                { style: { overflow: "hidden" } },
                React.createElement("p", { style: { margin: 0, padding: "0 16px 16px", fontSize: 15, lineHeight: 1.6 } }, a),
              ),
            ),
          ),
        ),
        window.FDT_WA
          ? React.createElement(
              "div",
              { style: { marginTop: 8 } },
              React.createElement(InButton, { variant: "whatsapp", href: "https://wa.me/" + window.FDT_WA }, "Tirar dúvida no WhatsApp"),
            )
          : React.createElement(
              "span",
              { style: { fontSize: 14, color: "var(--text-muted)" } },
              "Outra dúvida? Escreva para ",
              window.FDT_CONFIG.email,
              ".",
            ),
      ),
    ),
  );
}
window.InfoScreen = InfoScreen;
const { Button: CuButton, OptionChips: CuChips, Icon: CuIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  cuLabel = { fontSize: 14, fontWeight: 700, color: "var(--text-strong)" },
  cuInput = {
    height: 48,
    padding: "0 14px",
    borderRadius: 12,
    border: "1px solid var(--border-strong)",
    background: "var(--surface-card)",
    fontFamily: "var(--font-sans)",
    fontSize: 16,
    color: "var(--text-strong)",
    width: "100%",
    boxSizing: "border-box",
  },
  cuIso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
function waMessage(f) {
  return (
    `Olá! Pedi um orçamento pelo site da Flor de Tangerina.
` +
    [
      f.occasion && "Ocasião: " + f.occasion,
      "Data: " + f.date.split("-").reverse().join("/"),
      "Pessoas: " + f.people,
      "Ideia: " + f.details,
      f.budget && "Orçamento: " + f.budget,
      f.delivery,
    ].filter(Boolean).join(`
`)
  );
}
function CustomScreen({ go }) {
  const today = window.FDT_TODAY || new Date(),
    minDate = cuIso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3)),
    [f, setF] = React.useState({
      occasion: "Aniversário",
      date: "",
      people: "",
      details: "",
      budget: "",
      delivery: "Retirada",
      name: "",
      phone: "",
      email: "",
      consent: !1,
    }),
    [busy, setBusy] = React.useState(!1),
    [err, setErr] = React.useState(""),
    [done, setDone] = React.useState(!1),
    set = (k) => (e) => setF({ ...f, [k]: e && e.target ? (e.target.type === "checkbox" ? e.target.checked : e.target.value) : e }),
    phoneOk = f.phone.replace(/\D/g, "").length >= 10,
    ok = f.date >= minDate && Number(f.people) >= 1 && f.details.trim().length >= 10 && f.name.trim().length >= 2 && phoneOk && f.consent,
    submit = async (e) => {
      if ((e.preventDefault(), !(!ok || busy))) {
        setBusy(!0), setErr("");
        try {
          await window.FDT_SERVER.site.lead({ kind: "quote", ...f, people: Number(f.people) }), setDone(!0), window.scrollTo(0, 0);
        } catch (x) {
          setErr((x && x.message) || "Não deu para enviar agora. Tente de novo ou chame no WhatsApp.");
        } finally {
          setBusy(!1);
        }
      }
    };
  return done
    ? React.createElement(
        "main",
        {
          style: {
            maxWidth: 640,
            margin: "0 auto",
            padding: "16px var(--gutter) 80px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            alignItems: "flex-start",
          },
        },
        React.createElement(BackBar, { go, to: "home" }),
        React.createElement(
          "span",
          {
            style: {
              width: 56,
              height: 56,
              borderRadius: 999,
              background: "var(--oliva-100)",
              color: "var(--oliva-700)",
              display: "grid",
              placeItems: "center",
            },
          },
          React.createElement(CuIcon, { name: "check", size: 28 }),
        ),
        React.createElement(
          "h1",
          {
            style: {
              margin: 0,
              fontFamily: "var(--font-serif)",
              fontWeight: 500,
              fontSize: "clamp(30px, 4.4vw, 42px)",
              lineHeight: 1.1,
              color: "var(--text-strong)",
            },
          },
          "Pedido de orçamento enviado",
        ),
        React.createElement(
          "p",
          { style: { margin: 0, fontSize: 17, lineHeight: 1.6 } },
          "A gente responde pelo WhatsApp ",
          f.phone,
          " com o orçamento e as opções de sabor, normalmente no mesmo dia, no horário de atendimento.",
        ),
        window.FDT_WA
          ? React.createElement(
              "a",
              {
                href: "https://wa.me/" + window.FDT_WA + "?text=" + encodeURIComponent(waMessage(f)),
                target: "_blank",
                rel: "noopener",
                style: {
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  minHeight: 48,
                  padding: "0 20px",
                  borderRadius: 999,
                  background: "var(--action-whatsapp)",
                  color: "#fff",
                  fontWeight: 800,
                  textDecoration: "none",
                },
              },
              React.createElement(CuIcon, { name: "brand-whatsapp", size: 20 }),
              "Adiantar pelo WhatsApp",
            )
          : null,
        React.createElement(CuButton, { variant: "ghost", onClick: () => go("home") }, "Voltar ao início"),
      )
    : React.createElement(
        "main",
        { style: { maxWidth: 720, margin: "0 auto", padding: "16px var(--gutter) 80px", boxSizing: "border-box" } },
        React.createElement(BackBar, { go, to: "home" }),
        React.createElement(
          "h1",
          {
            style: {
              margin: "0 0 8px",
              fontFamily: "var(--font-serif)",
              fontWeight: 500,
              fontSize: "clamp(32px, 4.6vw, 48px)",
              lineHeight: 1.05,
              color: "var(--text-strong)",
            },
          },
          "Encomenda especial",
        ),
        React.createElement(
          "p",
          { style: { margin: "0 0 24px", fontSize: 17, lineHeight: 1.6, color: "var(--text-body)" } },
          "Bolo de aniversário com tema, mesa de doces, casamento ou kit para empresa. Conta o que você imagina e a gente manda o orçamento pelo WhatsApp.",
        ),
        React.createElement(
          "form",
          { onSubmit: submit, style: { display: "flex", flexDirection: "column", gap: 20 } },
          React.createElement(CuChips, {
            label: "Ocasião",
            options: ["Aniversário", "Casamento", "Chá de bebê", "Empresa", "Outra"],
            value: f.occasion,
            onChange: set("occasion"),
          }),
          React.createElement(
            "div",
            { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 14 } },
            React.createElement(
              "label",
              { style: { display: "flex", flexDirection: "column", gap: 6 } },
              React.createElement("span", { style: cuLabel }, "Data do evento"),
              React.createElement("input", {
                type: "date",
                min: minDate,
                value: f.date,
                onChange: set("date"),
                style: cuInput,
                required: !0,
              }),
              React.createElement(
                "span",
                { style: { fontSize: 13, color: "var(--text-muted)" } },
                "A partir de ",
                minDate.split("-").reverse().join("/"),
              ),
            ),
            React.createElement(
              "label",
              { style: { display: "flex", flexDirection: "column", gap: 6 } },
              React.createElement("span", { style: cuLabel }, "Para quantas pessoas"),
              React.createElement("input", {
                inputMode: "numeric",
                value: f.people,
                onChange: (e) => setF({ ...f, people: e.target.value.replace(/\D/g, "").slice(0, 3) }),
                placeholder: "Ex.: 30",
                style: cuInput,
                required: !0,
              }),
            ),
          ),
          React.createElement(
            "label",
            { style: { display: "flex", flexDirection: "column", gap: 6 } },
            React.createElement("span", { style: cuLabel }, "O que você imagina"),
            React.createElement("textarea", {
              value: f.details,
              onChange: set("details"),
              maxLength: 1200,
              rows: 5,
              placeholder:
                "Sabor, recheio, tema, cores, se precisa de doces junto… Se tiver uma foto de referência, manda depois no WhatsApp.",
              style: { ...cuInput, height: "auto", padding: 14, lineHeight: 1.5, resize: "vertical" },
              required: !0,
            }),
          ),
          React.createElement(
            "div",
            { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 14 } },
            React.createElement(
              "label",
              { style: { display: "flex", flexDirection: "column", gap: 6 } },
              React.createElement(
                "span",
                { style: cuLabel },
                "Quanto pensa em investir ",
                React.createElement("span", { style: { fontWeight: 500, color: "var(--text-muted)" } }, "(opcional)"),
              ),
              React.createElement(
                "select",
                { value: f.budget, onChange: set("budget"), style: cuInput },
                React.createElement("option", { value: "" }, "Prefiro ver o orçamento"),
                React.createElement("option", null, "Até R$ 200"),
                React.createElement("option", null, "R$ 200 a R$ 400"),
                React.createElement("option", null, "R$ 400 a R$ 800"),
                React.createElement("option", null, "Acima de R$ 800"),
              ),
            ),
            React.createElement(CuChips, {
              label: "Retirada ou entrega",
              options: ["Retirada", "Entrega"],
              value: f.delivery,
              onChange: set("delivery"),
            }),
          ),
          React.createElement(
            "div",
            {
              style: {
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
                gap: 14,
                paddingTop: 16,
                borderTop: "1px solid var(--border-soft)",
              },
            },
            React.createElement(
              "label",
              { style: { display: "flex", flexDirection: "column", gap: 6 } },
              React.createElement("span", { style: cuLabel }, "Seu nome"),
              React.createElement("input", {
                value: f.name,
                onChange: set("name"),
                maxLength: 80,
                autoComplete: "name",
                style: cuInput,
                required: !0,
              }),
            ),
            React.createElement(
              "label",
              { style: { display: "flex", flexDirection: "column", gap: 6 } },
              React.createElement("span", { style: cuLabel }, "WhatsApp"),
              React.createElement("input", {
                inputMode: "tel",
                autoComplete: "tel",
                value: f.phone,
                onChange: set("phone"),
                placeholder: "(69) 99999-0000",
                maxLength: 20,
                style: cuInput,
                required: !0,
              }),
            ),
            React.createElement(
              "label",
              { style: { display: "flex", flexDirection: "column", gap: 6 } },
              React.createElement(
                "span",
                { style: cuLabel },
                "E-mail ",
                React.createElement("span", { style: { fontWeight: 500, color: "var(--text-muted)" } }, "(opcional)"),
              ),
              React.createElement("input", {
                type: "email",
                autoComplete: "email",
                value: f.email,
                onChange: set("email"),
                maxLength: 120,
                style: cuInput,
              }),
            ),
          ),
          React.createElement(
            "label",
            { style: { display: "flex", gap: 10, alignItems: "flex-start", fontSize: 14, lineHeight: 1.5 } },
            React.createElement("input", {
              type: "checkbox",
              checked: f.consent,
              onChange: set("consent"),
              style: { width: 20, height: 20, marginTop: 1, accentColor: "var(--magenta-500)", flex: "none" },
            }),
            React.createElement(
              "span",
              null,
              "Autorizo a Flor de Tangerina a me chamar no WhatsApp sobre este orçamento. Veja a ",
              React.createElement(
                "a",
                {
                  href: "#",
                  onClick: (e) => {
                    e.preventDefault(), go("privacy");
                  },
                  style: { color: "var(--magenta-700)" },
                },
                "política de privacidade",
              ),
              ".",
            ),
          ),
          err
            ? React.createElement(
                "div",
                {
                  role: "alert",
                  style: {
                    fontSize: 14,
                    fontWeight: 700,
                    color: "var(--magenta-700)",
                    background: "var(--magenta-50)",
                    padding: "10px 12px",
                    borderRadius: 12,
                  },
                },
                err,
              )
            : null,
          React.createElement(
            "div",
            null,
            React.createElement(CuButton, { type: "submit", size: "lg", disabled: !ok || busy }, busy ? "Enviando…" : "Pedir orçamento"),
          ),
        ),
      );
}
window.CustomScreen = CustomScreen;
const { Button: CoButton, Icon: CoIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  CO_CSS = `
.co-kits{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px}
.co-kit{display:flex;flex-direction:column;gap:14px;padding:20px;border-radius:22px;background:var(--surface-card);border:1px solid var(--border-soft);box-shadow:var(--shadow-sm);cursor:pointer;text-align:left;font-family:var(--font-sans);color:var(--text-body);transition:border-color .2s,box-shadow .2s}
.co-kit[aria-pressed=true]{border-color:var(--magenta-500);box-shadow:0 0 0 3px rgba(194,24,91,.14)}
.co-tiers{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:8px}
.co-tier{padding:10px;border-radius:14px;background:var(--creme-100,#FBF1E2);display:flex;flex-direction:column;gap:2px}
.co-tier.is-on{background:var(--magenta-50);outline:2px solid var(--magenta-200)}
.co-benefits{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:12px}
`;
function useCoCss() {
  React.useEffect(() => {
    if (document.getElementById("co-css")) return;
    const s = document.createElement("style");
    (s.id = "co-css"), (s.textContent = CO_CSS), document.head.appendChild(s);
  }, []);
}
const coBRL = (n) =>
    "R$ " +
    Number(n)
      .toFixed(2)
      .replace(".", ",")
      .replace(/\B(?=(\d{3})+(?!\d))/g, "."),
  coIso = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"),
  coLabel = { fontSize: 14, fontWeight: 700, color: "var(--text-strong)" },
  coInput = {
    height: 48,
    padding: "0 14px",
    borderRadius: 12,
    border: "1px solid var(--border-strong)",
    background: "var(--surface-card)",
    fontFamily: "var(--font-sans)",
    fontSize: 16,
    color: "var(--text-strong)",
    width: "100%",
    boxSizing: "border-box",
  },
  coPrice = (kit, qty) => {
    const q = Math.round(Number(qty));
    if (!kit || !(q >= kit.minQty)) return null;
    const t = kit.tiers.filter((x) => q >= x.min).pop() || kit.tiers[0];
    return { unit: t.price, min: t.min, total: t.price * q };
  };
function CorporateScreen({ go }) {
  useCoCss();
  const cfg = window.FDT_CORPORATE,
    kits = (cfg && cfg.kits) || [],
    [kitId, setKitId] = React.useState(kits[0] ? kits[0].id : ""),
    kit = kits.find((k) => k.id === kitId),
    today = window.FDT_TODAY || new Date(),
    minDate = kit ? coIso(new Date(today.getFullYear(), today.getMonth(), today.getDate() + kit.leadDays)) : "",
    [f, setF] = React.useState({
      qty: kits[0] ? String(Math.max(kits[0].minQty, 20)) : "",
      company: "",
      cnpj: "",
      name: "",
      phone: "",
      email: "",
      date: "",
      address: "",
      custom: [],
      details: "",
      consent: !1,
    }),
    [busy, setBusy] = React.useState(!1),
    [err, setErr] = React.useState(""),
    [done, setDone] = React.useState(null),
    set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }),
    est = coPrice(kit, f.qty),
    ok =
      !!est &&
      f.company.trim().length >= 2 &&
      f.name.trim().length >= 2 &&
      f.phone.replace(/\D/g, "").length >= 10 &&
      f.date >= minDate &&
      f.consent &&
      (!f.cnpj || f.cnpj.replace(/\D/g, "").length === 14),
    submit = async (e) => {
      if ((e.preventDefault(), !(!ok || busy))) {
        setBusy(!0), setErr("");
        try {
          await window.FDT_SERVER.site.lead({
            kind: "empresa",
            kitId,
            qty: Number(f.qty),
            company: f.company,
            cnpj: f.cnpj,
            name: f.name,
            phone: f.phone,
            email: f.email,
            date: f.date,
            address: f.address,
            custom: f.custom,
            details: f.details,
            consent: f.consent,
          }),
            setDone({ kit: kit.name, qty: Number(f.qty), est }),
            window.scrollTo(0, 0);
        } catch (x) {
          setErr((x && x.message) || "Não deu para enviar agora. Tente de novo ou chame no WhatsApp.");
        } finally {
          setBusy(!1);
        }
      }
    };
  return !cfg || !cfg.enabled || !kits.length
    ? React.createElement(
        "main",
        {
          style: {
            maxWidth: 720,
            margin: "0 auto",
            padding: "16px var(--gutter) 80px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          },
        },
        React.createElement(BackBar, { go, to: "home" }),
        React.createElement(
          "h1",
          {
            style: {
              margin: 0,
              fontFamily: "var(--font-serif)",
              fontWeight: 500,
              fontSize: "clamp(32px, 4.6vw, 48px)",
              color: "var(--text-strong)",
            },
          },
          "Para empresas",
        ),
        React.createElement(
          "p",
          { style: { margin: 0, fontSize: 17, lineHeight: 1.6 } },
          "Os kits corporativos estão em preparação. Para um orçamento, use a encomenda especial.",
        ),
        React.createElement("div", null, React.createElement(CoButton, { onClick: () => go("custom") }, "Pedir orçamento")),
      )
    : done
      ? React.createElement(
          "main",
          {
            style: {
              maxWidth: 640,
              margin: "0 auto",
              padding: "16px var(--gutter) 80px",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              gap: 16,
              alignItems: "flex-start",
            },
          },
          React.createElement(BackBar, { go, to: "home" }),
          React.createElement(
            "span",
            {
              style: {
                width: 56,
                height: 56,
                borderRadius: 999,
                background: "var(--oliva-100)",
                color: "var(--oliva-700)",
                display: "grid",
                placeItems: "center",
              },
            },
            React.createElement(CoIcon, { name: "check", size: 28 }),
          ),
          React.createElement(
            "h1",
            {
              style: {
                margin: 0,
                fontFamily: "var(--font-serif)",
                fontWeight: 500,
                fontSize: "clamp(30px, 4.4vw, 42px)",
                lineHeight: 1.1,
                color: "var(--text-strong)",
              },
            },
            "Pedido de orçamento enviado",
          ),
          React.createElement(
            "p",
            { style: { margin: 0, fontSize: 17, lineHeight: 1.6 } },
            done.qty,
            " × ",
            done.kit,
            ", estimado em ",
            React.createElement("b", null, coBRL(done.est.total)),
            " (",
            coBRL(done.est.unit),
            " por kit). A gente confirma o valor, a personalização e a data pelo WhatsApp ",
            f.phone,
            ", normalmente no mesmo dia útil.",
          ),
          React.createElement(CoButton, { variant: "ghost", onClick: () => go("home") }, "Voltar ao início"),
        )
      : React.createElement(
          "main",
          {
            style: {
              maxWidth: "var(--container-max)",
              margin: "0 auto",
              padding: "16px var(--gutter) 80px",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              gap: 28,
            },
          },
          React.createElement(BackBar, { go, to: "home" }),
          React.createElement(
            "section",
            { style: { display: "flex", flexDirection: "column", gap: 12, maxWidth: 760 } },
            React.createElement(
              "span",
              { style: { fontSize: 13, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--magenta-700)" } },
              "Para empresas",
            ),
            React.createElement(
              "h1",
              {
                style: {
                  margin: 0,
                  fontFamily: "var(--font-serif)",
                  fontWeight: 500,
                  fontSize: "clamp(34px, 5vw, 54px)",
                  lineHeight: 1.05,
                  color: "var(--text-strong)",
                },
              },
              "Kits de doces para presentear",
            ),
            React.createElement("p", { style: { margin: 0, fontSize: 17, lineHeight: 1.6, color: "var(--text-body)" } }, cfg.intro),
          ),
          React.createElement(
            "div",
            { className: "co-benefits" },
            [
              ["gift", "Personalizado", "Cartão com a sua logo e fita na cor da empresa."],
              ["package", "Pronto para entregar", "Embalado um a um, com entrega em Porto Velho."],
              ["star", "Feito à mão", "Os mesmos doces da confeitaria, em escala."],
            ].map(([ic, t, d]) =>
              React.createElement(
                "div",
                {
                  key: t,
                  style: {
                    display: "flex",
                    gap: 12,
                    alignItems: "flex-start",
                    padding: 16,
                    borderRadius: 18,
                    background: "var(--surface-card)",
                    border: "1px solid var(--border-soft)",
                  },
                },
                React.createElement(
                  "span",
                  {
                    style: {
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      background: "var(--magenta-50)",
                      color: "var(--magenta-700)",
                      display: "grid",
                      placeItems: "center",
                      flex: "none",
                    },
                  },
                  React.createElement(CoIcon, { name: ic, size: 20 }),
                ),
                React.createElement(
                  "span",
                  { style: { display: "flex", flexDirection: "column", gap: 2 } },
                  React.createElement("b", { style: { color: "var(--text-strong)" } }, t),
                  React.createElement("span", { style: { fontSize: 14.5, lineHeight: 1.5 } }, d),
                ),
              ),
            ),
          ),
          React.createElement(
            "section",
            { "aria-label": "Kits", style: { display: "flex", flexDirection: "column", gap: 14 } },
            React.createElement(
              "h2",
              {
                style: {
                  margin: 0,
                  fontFamily: "var(--font-serif)",
                  fontWeight: 500,
                  fontSize: "clamp(26px, 3.4vw, 34px)",
                  color: "var(--text-strong)",
                },
              },
              "Escolha o kit",
            ),
            React.createElement(
              "div",
              { className: "co-kits" },
              kits.map((k) => {
                const p = coPrice(k, k.id === kitId ? f.qty : 0);
                return React.createElement(
                  "button",
                  {
                    key: k.id,
                    type: "button",
                    className: "co-kit",
                    "aria-pressed": k.id === kitId,
                    onClick: () => {
                      setKitId(k.id),
                        Number(f.qty) >= k.minQty ? setF({ ...f, custom: [] }) : setF({ ...f, qty: String(k.minQty), custom: [] });
                    },
                  },
                  k.image
                    ? React.createElement("img", {
                        src: k.image,
                        alt: "",
                        style: { width: "100%", aspectRatio: "4/3", objectFit: "cover", borderRadius: 14 },
                      })
                    : null,
                  React.createElement(
                    "span",
                    { style: { display: "flex", justifyContent: "space-between", gap: 10, alignItems: "baseline" } },
                    React.createElement("b", { style: { fontSize: 19, color: "var(--text-strong)" } }, k.name),
                    React.createElement(
                      "span",
                      { style: { fontSize: 13, color: "var(--text-muted)", whiteSpace: "nowrap" } },
                      "mín. ",
                      k.minQty,
                      " un",
                    ),
                  ),
                  React.createElement("span", { style: { fontSize: 15, lineHeight: 1.5 } }, k.includes),
                  React.createElement(
                    "span",
                    { className: "co-tiers" },
                    k.tiers.map((t, i) => {
                      const next = k.tiers[i + 1];
                      return React.createElement(
                        "span",
                        { key: t.min, className: "co-tier" + (p && p.min === t.min ? " is-on" : "") },
                        React.createElement(
                          "span",
                          { style: { fontSize: 12, fontWeight: 700, color: "var(--text-muted)" } },
                          next ? t.min + "–" + (next.min - 1) : t.min + "+",
                          " un",
                        ),
                        React.createElement("b", { style: { fontSize: 16, color: "var(--text-strong)" } }, coBRL(t.price)),
                        React.createElement("span", { style: { fontSize: 11.5, color: "var(--text-muted)" } }, "por kit"),
                      );
                    }),
                  ),
                );
              }),
            ),
          ),
          React.createElement(
            "form",
            {
              onSubmit: submit,
              style: {
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
                gap: 24,
                alignItems: "start",
              },
            },
            React.createElement(
              "div",
              { style: { display: "flex", flexDirection: "column", gap: 16 } },
              React.createElement(
                "h2",
                {
                  style: {
                    margin: 0,
                    fontFamily: "var(--font-serif)",
                    fontWeight: 500,
                    fontSize: "clamp(26px, 3.4vw, 34px)",
                    color: "var(--text-strong)",
                  },
                },
                "Pedir orçamento",
              ),
              React.createElement(
                "div",
                { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 12 } },
                React.createElement(
                  "label",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  React.createElement("span", { style: coLabel }, "Quantidade de kits"),
                  React.createElement("input", {
                    type: "number",
                    inputMode: "numeric",
                    min: kit ? kit.minQty : 1,
                    value: f.qty,
                    onChange: set("qty"),
                    style: coInput,
                  }),
                ),
                React.createElement(
                  "label",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  React.createElement("span", { style: coLabel }, "Data de entrega"),
                  React.createElement("input", { type: "date", min: minDate, value: f.date, onChange: set("date"), style: coInput }),
                  React.createElement(
                    "span",
                    { style: { fontSize: 12.5, color: "var(--text-muted)" } },
                    "Pelo menos ",
                    kit ? kit.leadDays : 7,
                    " dias de antecedência.",
                  ),
                ),
              ),
              kit && kit.options.length
                ? React.createElement(
                    "fieldset",
                    { style: { border: 0, padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 8 } },
                    React.createElement("legend", { style: { ...coLabel, marginBottom: 8 } }, "Personalização"),
                    kit.options.map((o) =>
                      React.createElement(
                        "label",
                        { key: o, style: { display: "flex", gap: 10, alignItems: "center", fontSize: 15 } },
                        React.createElement("input", {
                          type: "checkbox",
                          checked: f.custom.includes(o),
                          onChange: (e) => setF({ ...f, custom: e.target.checked ? [...f.custom, o] : f.custom.filter((x) => x !== o) }),
                          style: { width: 20, height: 20, accentColor: "var(--magenta-500)" },
                        }),
                        o,
                      ),
                    ),
                  )
                : null,
              React.createElement(
                "div",
                { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: 12 } },
                React.createElement(
                  "label",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  React.createElement("span", { style: coLabel }, "Empresa"),
                  React.createElement("input", {
                    value: f.company,
                    onChange: set("company"),
                    autoComplete: "organization",
                    style: coInput,
                  }),
                ),
                React.createElement(
                  "label",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  React.createElement(
                    "span",
                    { style: coLabel },
                    "CNPJ ",
                    React.createElement("span", { style: { fontWeight: 500, color: "var(--text-muted)" } }, "(opcional)"),
                  ),
                  React.createElement("input", {
                    value: f.cnpj,
                    onChange: set("cnpj"),
                    inputMode: "numeric",
                    placeholder: "00.000.000/0000-00",
                    style: coInput,
                  }),
                ),
                React.createElement(
                  "label",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  React.createElement("span", { style: coLabel }, "Seu nome"),
                  React.createElement("input", { value: f.name, onChange: set("name"), autoComplete: "name", style: coInput }),
                ),
                React.createElement(
                  "label",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  React.createElement("span", { style: coLabel }, "WhatsApp"),
                  React.createElement("input", {
                    value: f.phone,
                    onChange: set("phone"),
                    inputMode: "tel",
                    placeholder: "(69) 99999-0000",
                    autoComplete: "tel",
                    style: coInput,
                  }),
                ),
                React.createElement(
                  "label",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  React.createElement(
                    "span",
                    { style: coLabel },
                    "E-mail ",
                    React.createElement("span", { style: { fontWeight: 500, color: "var(--text-muted)" } }, "(opcional)"),
                  ),
                  React.createElement("input", {
                    type: "email",
                    value: f.email,
                    onChange: set("email"),
                    autoComplete: "email",
                    style: coInput,
                  }),
                ),
                React.createElement(
                  "label",
                  { style: { display: "flex", flexDirection: "column", gap: 6 } },
                  React.createElement("span", { style: coLabel }, "Bairro / endereço de entrega"),
                  React.createElement("input", { value: f.address, onChange: set("address"), style: coInput }),
                ),
              ),
              React.createElement(
                "label",
                { style: { display: "flex", flexDirection: "column", gap: 6 } },
                React.createElement(
                  "span",
                  { style: coLabel },
                  "Observações ",
                  React.createElement("span", { style: { fontWeight: 500, color: "var(--text-muted)" } }, "(opcional)"),
                ),
                React.createElement("textarea", {
                  value: f.details,
                  onChange: set("details"),
                  rows: 3,
                  placeholder: "Ex.: entrega em 2 endereços, mensagem do cartão, cores",
                  style: { ...coInput, height: "auto", padding: 12, resize: "vertical" },
                }),
              ),
              React.createElement(
                "label",
                { style: { display: "flex", gap: 10, alignItems: "flex-start", fontSize: 14, lineHeight: 1.45 } },
                React.createElement("input", {
                  type: "checkbox",
                  checked: f.consent,
                  onChange: set("consent"),
                  style: { width: 20, height: 20, accentColor: "var(--magenta-500)", flex: "none", marginTop: 1 },
                }),
                "Autorizo a Flor de Tangerina a entrar em contato pelo WhatsApp e e-mail sobre este orçamento.",
              ),
            ),
            React.createElement(
              "aside",
              {
                style: {
                  position: "sticky",
                  top: 90,
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  padding: 22,
                  borderRadius: 22,
                  background: "var(--surface-card)",
                  border: "1px solid var(--border-soft)",
                  boxShadow: "var(--shadow-sm)",
                },
              },
              React.createElement(
                "span",
                {
                  style: { fontSize: 13, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase", color: "var(--text-muted)" },
                },
                "Estimado",
              ),
              est
                ? React.createElement(
                    React.Fragment,
                    null,
                    React.createElement(
                      "b",
                      { style: { fontSize: "clamp(30px, 4vw, 38px)", color: "var(--text-strong)", fontVariantNumeric: "tabular-nums" } },
                      coBRL(est.total),
                    ),
                    React.createElement("span", { style: { fontSize: 15 } }, f.qty, " × ", kit.name, " a ", coBRL(est.unit), " cada"),
                    (() => {
                      const nx = kit.tiers.find((t) => t.min > Number(f.qty));
                      return nx
                        ? React.createElement(
                            "span",
                            { style: { fontSize: 13.5, color: "var(--magenta-700)", fontWeight: 700 } },
                            "A partir de ",
                            nx.min,
                            " kits sai ",
                            coBRL(nx.price),
                            " cada.",
                          )
                        : null;
                    })(),
                  )
                : React.createElement(
                    "span",
                    { style: { fontSize: 15 } },
                    kit ? "O " + kit.name + " é a partir de " + kit.minQty + " kits." : "Escolha um kit.",
                  ),
              React.createElement(
                "span",
                { style: { fontSize: 12.5, lineHeight: 1.45, color: "var(--text-muted)" } },
                "Valor de referência. A confeitaria confirma o preço final, a personalização e a entrega antes de cobrar.",
              ),
              err
                ? React.createElement("span", { role: "alert", style: { fontSize: 14, fontWeight: 700, color: "var(--magenta-700)" } }, err)
                : null,
              React.createElement(
                CoButton,
                { type: "submit", size: "lg", fullWidth: !0, disabled: !ok || busy },
                busy ? "Enviando…" : "Pedir orçamento",
              ),
            ),
          ),
        );
}
window.CorporateScreen = CorporateScreen;
const { Icon: IpIcon, Button: IpButton } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  ipH1 = {
    margin: "0 0 12px",
    fontFamily: "var(--font-serif)",
    fontWeight: 500,
    fontSize: "clamp(32px, 4.6vw, 48px)",
    lineHeight: 1.05,
    color: "var(--text-strong)",
  },
  ipH2 = { margin: "28px 0 8px", fontFamily: "var(--font-serif)", fontWeight: 600, fontSize: 24, color: "var(--text-strong)" },
  ipP = { margin: "0 0 10px", fontSize: 16.5, lineHeight: 1.65, color: "var(--text-body)" },
  ABOUT_DEFAULT = `A Flor de Tangerina é uma confeitaria artesanal de Porto Velho. Cada bolo, doce e panetone é feito à mão, sob encomenda, em pouca quantidade, com ingrediente de verdade.

A tangerina dá nome à casa e aparece em muitas receitas: na casca cristalizada do panetone, no creme do bolo, no brownie. Trabalhamos com agenda: assim cada encomenda sai fresca, no dia em que você precisa.`;
function AboutScreen({ go }) {
  const shop = window.useFdtStore().shop || {},
    text = String(shop.about || ABOUT_DEFAULT),
    photo = (window.FDT_PRODUCTS || []).find((p) => p.image);
  return React.createElement(
    "main",
    { style: { maxWidth: "var(--container-max)", margin: "0 auto", padding: "16px var(--gutter) 80px", boxSizing: "border-box" } },
    React.createElement(BackBar, { go, to: "home" }),
    React.createElement(
      "div",
      {
        style: {
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
          gap: "clamp(24px, 5vw, 56px)",
          alignItems: "start",
        },
      },
      React.createElement(
        "div",
        null,
        React.createElement("h1", { style: ipH1 }, "Sobre a Flor de Tangerina"),
        text.split(/\n\s*\n/).map((t, i) => React.createElement("p", { key: i, style: ipP }, t)),
        React.createElement(
          "ul",
          {
            style: {
              listStyle: "none",
              margin: "20px 0 24px",
              padding: 0,
              display: "flex",
              flexDirection: "column",
              gap: 10,
              fontSize: 15.5,
            },
          },
          React.createElement(
            "li",
            { style: { display: "flex", gap: 10 } },
            React.createElement(IpIcon, { name: "map-pin", size: 20, color: "var(--magenta-500)" }),
            "Ateliê: ",
            window.FDT_ATELIE ? window.FDT_ATELIE.nome + ", " + window.FDT_ATELIE.endereco : "Porto Velho (RO)",
          ),
          React.createElement(
            "li",
            { style: { display: "flex", gap: 10 } },
            React.createElement(IpIcon, { name: "clock", size: 20, color: "var(--magenta-500)" }),
            "Atendimento: ",
            shop.hours || "9h às 18h",
          ),
          React.createElement(
            "li",
            { style: { display: "flex", gap: 10 } },
            React.createElement(IpIcon, { name: "calendar", size: 20, color: "var(--magenta-500)" }),
            "Encomendas com 48 h de antecedência",
          ),
        ),
        React.createElement(
          "div",
          { style: { display: "flex", gap: 12, flexWrap: "wrap" } },
          React.createElement(IpButton, { onClick: () => go("catalog", "Bolos") }, "Ver cardápio"),
          React.createElement(IpButton, { variant: "secondary", onClick: () => go("custom") }, "Encomenda especial"),
        ),
      ),
      photo
        ? React.createElement("img", {
            src: photo.image,
            alt: photo.name,
            style: { width: "100%", aspectRatio: "4 / 5", objectFit: "cover", borderRadius: 24, display: "block" },
          })
        : null,
    ),
  );
}
function PrivacyScreen({ go }) {
  const email = (window.FDT_CONFIG && window.FDT_CONFIG.email) || "contato@flordetangerina.com.br",
    sec = (t, items) =>
      React.createElement(
        React.Fragment,
        null,
        React.createElement("h2", { style: ipH2 }, t),
        items.map((x, i) => React.createElement("p", { key: i, style: ipP }, x)),
      );
  return React.createElement(
    "main",
    { style: { maxWidth: 760, margin: "0 auto", padding: "16px var(--gutter) 80px", boxSizing: "border-box" } },
    React.createElement(BackBar, { go, to: "home" }),
    React.createElement("h1", { style: ipH1 }, "Privacidade e termos"),
    React.createElement(
      "p",
      { style: { ...ipP, color: "var(--text-muted)", fontSize: 14 } },
      "Atualizado em dezembro de 2026. Em linguagem simples, como a gente cuida dos seus dados (Lei Geral de Proteção de Dados, LGPD) e como funcionam as encomendas.",
    ),
    sec("Quais dados a gente pede e por quê", [
      "Nome, WhatsApp e e-mail: para confirmar o pedido e avisar cada etapa. CPF: o banco exige para pagamento por Pix e cartão. Endereço e CEP: só quando você escolhe entrega, para calcular o frete e entregar.",
      "Pedidos de orçamento e lista de espera: nome e WhatsApp, só para responder o que você pediu, com a sua autorização.",
      'Novidades e promoções: só se você marcar a caixinha no pedido ou ligar em "Meus pedidos". Mandamos o cardápio das datas especiais e promoções por e-mail e WhatsApp, poucas vezes por mês. Para sair, use o link no rodapé do e-mail, responda PARAR no WhatsApp ou desligue em "Meus pedidos". Não vendemos nem passamos seus dados para ninguém.',
      "Empresas (kits corporativos): nome da empresa, contato, WhatsApp e e-mail, só para preparar e responder o orçamento.",
      "Chat do site: as mensagens que você escreve, para a atendente virtual responder e para a equipe melhorar o atendimento. Não escreva dados de cartão no chat.",
    ]),
    sec("Com quem compartilhamos", [
      "Só com quem precisa para o pedido acontecer: Efí Bank (pagamento por Pix e cartão; os dados do cartão vão direto para o banco, a gente não vê nem guarda), iFood (entrega por motoboy: nome, telefone e endereço), Anthropic (processa as mensagens do chat para gerar as respostas) e os serviços que hospedam o site e o banco de dados (Vercel e Supabase). Não vendemos nem alugamos seus dados.",
    ]),
    sec("Por quanto tempo guardamos", [
      "Pedidos: pelo prazo exigido pela lei fiscal e de defesa do consumidor. Conversas do chat: apagadas automaticamente depois de 180 dias sem movimento. Orçamentos e lista de espera encerrados: apagados depois de 1 ano.",
    ]),
    sec("Seus direitos", [
      "Você pode pedir para ver, corrigir ou apagar seus dados, e retirar uma autorização a qualquer momento. Para parar de receber mensagens do pedido, responda PARAR no WhatsApp ou use o link no rodapé do e-mail. Para os outros pedidos, fale com a gente pelo WhatsApp ou pelo e-mail " +
        email +
        ".",
    ]),
    sec("Cookies e dados no seu aparelho", [
      'Usamos só o necessário para o site funcionar: um cookie de sessão do chat e, no seu navegador, a lista dos pedidos feitos neste aparelho (para aparecer em "Meus pedidos"). Não usamos cookies de publicidade.',
    ]),
    sec("Como funcionam as encomendas", [
      "Os produtos são feitos sob encomenda. O pedido entra na agenda depois que o pagamento é confirmado. O prazo mínimo aparece em cada produto (em geral 48 h).",
      "Troca de data ou cancelamento: até 48 h antes do dia marcado, sem custo. Com menos tempo, fale com a gente pelo WhatsApp.",
      "Entrega: feita por motoboy do iFood, com o valor calculado pelo CEP na hora do pedido. Retirada no ateliê é grátis, no dia e horário combinados.",
      "Alergias: nossa cozinha trabalha com leite, ovos, trigo e castanhas. Se você tem alergia ou restrição, fale com a gente antes de pedir.",
    ]),
    React.createElement(
      "div",
      { style: { marginTop: 24 } },
      React.createElement(IpButton, { variant: "secondary", onClick: () => go("info") }, "Dúvidas sobre pedido e entrega"),
    ),
  );
}
Object.assign(window, { AboutScreen, PrivacyScreen, ABOUT_DEFAULT });
const { Button: RwButton, OptionChips: RwChips, Icon: RwIcon, Logo: RwLogo } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  RW_VALUES = [50, 100, 150, 300],
  rwBRL = (n) => "R$ " + Number(n).toFixed(2).replace(".", ","),
  rwSite = () => location.origin + "/",
  rwCopy = (t, ok) => {
    try {
      navigator.clipboard.writeText(t), window.FDT_SERVER.toast(ok || "Copiado.");
    } catch {
      window.FDT_SERVER.toast("Não consegui copiar. Selecione e copie.", !0);
    }
  },
  rwShare = (text) => "https://wa.me/?text=" + encodeURIComponent(text),
  rwInput = {
    height: 48,
    padding: "0 14px",
    borderRadius: 12,
    border: "1px solid var(--border-strong)",
    background: "var(--surface-card)",
    fontFamily: "var(--font-sans)",
    fontSize: 16,
    color: "var(--text-strong)",
    width: "100%",
    boxSizing: "border-box",
  };
function GiftCardVisual({ value, to, msg }) {
  return React.createElement(
    "div",
    {
      "aria-label": "Prévia do vale-presente",
      style: {
        position: "relative",
        borderRadius: 22,
        padding: "clamp(20px, 4vw, 28px)",
        background: "var(--magenta-500)",
        color: "#fff",
        aspectRatio: "1.6 / 1",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        boxShadow: "var(--shadow-md)",
      },
    },
    React.createElement(
      "div",
      { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 } },
      React.createElement(RwLogo, { variant: "logotipo", tone: "branco", height: 26 }),
      React.createElement("span", { style: { fontSize: 12, fontWeight: 800, letterSpacing: ".04em", opacity: 0.9 } }, "Vale-presente"),
    ),
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: 4 } },
      React.createElement(
        "span",
        { style: { fontFamily: "var(--font-serif)", fontSize: "clamp(34px, 7vw, 46px)", lineHeight: 1 } },
        rwBRL(value),
      ),
      React.createElement(
        "span",
        { style: { fontSize: 14, opacity: 0.95, minHeight: 20, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } },
        to ? "Para " + to : "Para quem você quiser",
        msg ? " · “" + msg + "”" : "",
      ),
    ),
  );
}
function GiftCardScreen({ go, onBuy }) {
  const [value, setValue] = React.useState(100),
    [to, setTo] = React.useState(""),
    [msg, setMsg] = React.useState(""),
    srv = !!(window.FDT_SERVER && window.FDT_SERVER.server);
  return React.createElement(
    "main",
    { style: { maxWidth: "var(--container-max)", margin: "0 auto", padding: "16px var(--gutter) 80px", boxSizing: "border-box" } },
    React.createElement(BackBar, { go, to: "home" }),
    React.createElement(
      "div",
      {
        style: {
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))",
          gap: "clamp(24px, 5vw, 56px)",
          alignItems: "start",
        },
      },
      React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 20 } },
        React.createElement(
          "div",
          null,
          React.createElement(
            "h1",
            {
              style: {
                margin: "0 0 10px",
                fontFamily: "var(--font-serif)",
                fontWeight: 500,
                fontSize: "clamp(32px, 4.6vw, 48px)",
                lineHeight: 1.05,
                color: "var(--text-strong)",
              },
            },
            "Vale-presente",
          ),
          React.createElement(
            "p",
            { style: { margin: 0, fontSize: 17, lineHeight: 1.6 } },
            "Presenteie com doce. Quem recebe escolhe o que quiser no site e usa o código na hora de pagar. Vale por 1 ano e pode ser usado em mais de um pedido até acabar o saldo.",
          ),
        ),
        React.createElement(RwChips, {
          label: "Valor",
          options: RW_VALUES.map((v) => ({ value: v, label: rwBRL(v).replace(",00", "") })),
          value,
          onChange: setValue,
        }),
        React.createElement(
          "label",
          { style: { display: "flex", flexDirection: "column", gap: 6 } },
          React.createElement("span", { style: { fontSize: 14, fontWeight: 700, color: "var(--text-strong)" } }, "Para quem é"),
          React.createElement("input", {
            value: to,
            onChange: (e) => setTo(e.target.value.slice(0, 40)),
            placeholder: "Ex.: Ana",
            style: rwInput,
          }),
        ),
        React.createElement(
          "label",
          { style: { display: "flex", flexDirection: "column", gap: 6 } },
          React.createElement(
            "span",
            { style: { fontSize: 14, fontWeight: 700, color: "var(--text-strong)" } },
            "Mensagem ",
            React.createElement("span", { style: { fontWeight: 500, color: "var(--text-muted)" } }, "(opcional)"),
          ),
          React.createElement("textarea", {
            value: msg,
            onChange: (e) => setMsg(e.target.value.slice(0, 200)),
            rows: 3,
            placeholder: "Ex.: Feliz aniversário! Escolhe o seu bolo preferido.",
            style: { ...rwInput, height: "auto", padding: 14, lineHeight: 1.5, resize: "vertical" },
          }),
        ),
        srv
          ? React.createElement(
              "div",
              null,
              React.createElement(
                RwButton,
                {
                  size: "lg",
                  icon: "gift",
                  onClick: () =>
                    onBuy({
                      id: "vale",
                      name: "Vale-presente",
                      size: rwBRL(value),
                      price: value,
                      value,
                      qty: 1,
                      giftcard: { to: to.trim(), msg: msg.trim() },
                    }),
                },
                "Comprar vale de ",
                rwBRL(value),
              ),
            )
          : React.createElement(
              "p",
              { style: { margin: 0, fontSize: 14, color: "var(--magenta-700)" } },
              "O vale-presente fica disponível com o site publicado.",
            ),
        React.createElement(
          "ul",
          {
            style: {
              listStyle: "none",
              margin: 0,
              padding: "16px 0 0",
              borderTop: "1px solid var(--border-soft)",
              display: "flex",
              flexDirection: "column",
              gap: 8,
              fontSize: 15,
            },
          },
          React.createElement(
            "li",
            { style: { display: "flex", gap: 10 } },
            React.createElement(RwIcon, { name: "check", size: 18, color: "var(--magenta-500)" }),
            "Pagamento por Pix ou cartão, como um pedido normal",
          ),
          React.createElement(
            "li",
            { style: { display: "flex", gap: 10 } },
            React.createElement(RwIcon, { name: "check", size: 18, color: "var(--magenta-500)" }),
            'O código aparece aqui e em "Meus pedidos" assim que o pagamento confirma',
          ),
          React.createElement(
            "li",
            { style: { display: "flex", gap: 10 } },
            React.createElement(RwIcon, { name: "check", size: 18, color: "var(--magenta-500)" }),
            "Você manda para a pessoa pelo WhatsApp com um toque",
          ),
        ),
      ),
      React.createElement(
        "div",
        { style: { position: "sticky", top: 110 } },
        React.createElement(GiftCardVisual, { value, to: to.trim(), msg: msg.trim() }),
      ),
    ),
  );
}
function GiftCodes({ order }) {
  const [cards, setCards] = React.useState(null),
    paid = order && order.status !== "recebido";
  return (
    React.useEffect(() => {
      if (!order || order.mode !== "Digital" || !paid || !window.FDT_SERVER.server) return;
      let alive = !0;
      return (
        window.FDT_SERVER.site
          .rewards(order.code)
          .then((r) => {
            alive && r && setCards(r.giftcards.filter((g) => g.order === order.code));
          })
          .catch(() => {}),
        () => {
          alive = !1;
        }
      );
    }, [order && order.code, paid]),
    !order || order.mode !== "Digital"
      ? null
      : paid
        ? cards
          ? React.createElement(
              "div",
              { style: { display: "flex", flexDirection: "column", gap: 12, width: "100%" } },
              cards.map((g) => {
                const text = `${g.to ? g.to + ", você" : "Você"} ganhou um vale-presente de ${rwBRL(g.value)} da Flor de Tangerina!${
                  g.msg
                    ? `
“` +
                      g.msg +
                      "”"
                    : ""
                }
Código: ${g.code}
Escolha seus doces em ${rwSite()} e use o código na hora de pagar. Vale até ${g.until.split("-").reverse().join("/")}.`;
                return React.createElement(
                  "div",
                  {
                    key: g.code,
                    style: {
                      display: "flex",
                      flexDirection: "column",
                      gap: 12,
                      padding: 16,
                      borderRadius: 18,
                      background: "var(--surface-card)",
                      border: "1px solid var(--border-soft)",
                    },
                  },
                  React.createElement(GiftCardVisual, { value: g.value, to: g.to, msg: g.msg }),
                  React.createElement(
                    "div",
                    { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" } },
                    React.createElement(
                      "b",
                      { style: { fontSize: 20, letterSpacing: ".06em", color: "var(--text-strong)", fontVariantNumeric: "tabular-nums" } },
                      g.code,
                    ),
                    React.createElement("span", { style: { fontSize: 14, color: "var(--text-muted)" } }, "Saldo ", rwBRL(g.balance)),
                  ),
                  React.createElement(
                    "div",
                    { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
                    React.createElement(
                      "a",
                      {
                        href: rwShare(text),
                        target: "_blank",
                        rel: "noopener",
                        style: {
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          minHeight: 44,
                          padding: "0 18px",
                          borderRadius: 999,
                          background: "var(--action-whatsapp)",
                          color: "#fff",
                          fontWeight: 800,
                          fontSize: 14,
                          textDecoration: "none",
                        },
                      },
                      React.createElement(RwIcon, { name: "brand-whatsapp", size: 18 }),
                      "Enviar pelo WhatsApp",
                    ),
                    React.createElement(
                      RwButton,
                      { variant: "secondary", onClick: () => rwCopy(g.code, "Código copiado.") },
                      "Copiar código",
                    ),
                  ),
                );
              }),
            )
          : React.createElement("span", { style: { fontSize: 14, color: "var(--text-muted)" } }, "Gerando o código do vale…")
        : React.createElement(
            "div",
            {
              style: {
                padding: 16,
                borderRadius: 16,
                background: "var(--surface-card)",
                border: "1px solid var(--border-soft)",
                fontSize: 15,
              },
            },
            "O código do vale aparece aqui assim que o pagamento for confirmado.",
          )
  );
}
function RwMarketing({ initial, card }) {
  const [on, setOn] = React.useState(initial),
    [busy, setBusy] = React.useState(!1),
    flip = async () => {
      setBusy(!0);
      try {
        const r = await window.FDT_SERVER.site.marketing(!on);
        setOn(!!(r && r.marketing));
      } catch {
      } finally {
        setBusy(!1);
      }
    };
  return React.createElement(
    "div",
    { style: { ...card, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap" } },
    React.createElement(
      "span",
      { style: { display: "flex", flexDirection: "column", gap: 4, minWidth: 0, flex: "1 1 220px" } },
      React.createElement("b", { style: { color: "var(--text-strong)" } }, "Novidades e promoções"),
      React.createElement(
        "span",
        { style: { fontSize: 14, lineHeight: 1.5 } },
        on
          ? "Você recebe o cardápio das datas especiais e promoções por e-mail e WhatsApp. Pode sair quando quiser."
          : "Quer saber primeiro do cardápio de Natal, Páscoa e das promoções? Só com a sua permissão.",
      ),
    ),
    React.createElement(
      "button",
      {
        type: "button",
        role: "switch",
        "aria-checked": on,
        disabled: busy,
        onClick: flip,
        style: {
          minHeight: 44,
          padding: "0 18px",
          borderRadius: 999,
          border: "1px solid " + (on ? "var(--border-strong)" : "var(--magenta-500)"),
          background: on ? "transparent" : "var(--magenta-500)",
          color: on ? "var(--text-body)" : "#fff",
          font: "700 14px var(--font-sans)",
          cursor: "pointer",
        },
      },
      on ? "Não quero mais" : "Quero receber",
    ),
  );
}
function BenefitsPanel() {
  const [r, setR] = React.useState(void 0);
  if (
    (React.useEffect(() => {
      if (!window.FDT_SERVER.server) {
        setR(null);
        return;
      }
      window.FDT_SERVER.site
        .rewards()
        .then(setR)
        .catch(() => setR(null));
    }, []),
    !r)
  )
    return null;
  const card = {
      display: "flex",
      flexDirection: "column",
      gap: 10,
      padding: 18,
      borderRadius: 18,
      background: "var(--surface-card)",
      border: "1px solid var(--border-soft)",
    },
    pct = Math.min(100, Math.round(((r.rules.loyaltyBlock - r.loyalty.toNext) / r.rules.loyaltyBlock) * 100)),
    shareText = r.referralCode
      ? `Conhece a Flor de Tangerina? Doces feitos à mão em Porto Velho. Use meu código ${r.referralCode} e ganhe ${r.rules.friendPct}% de desconto na primeira compra: ${rwSite()}`
      : "";
  return React.createElement(
    "section",
    { "aria-label": "Seus benefícios", style: { display: "flex", flexDirection: "column", gap: 12 } },
    React.createElement(
      "h2",
      { style: { margin: "8px 0 0", fontFamily: "var(--font-serif)", fontWeight: 500, fontSize: 28, color: "var(--text-strong)" } },
      "Seus benefícios",
    ),
    r.enabled.loyalty
      ? React.createElement(
          "div",
          { style: card },
          React.createElement("b", { style: { color: "var(--text-strong)" } }, "Cartão fidelidade"),
          React.createElement(
            "span",
            { style: { fontSize: 14 } },
            "A cada ",
            rwBRL(r.rules.loyaltyBlock).replace(",00", ""),
            " em pedidos, você ganha um cupom de ",
            rwBRL(r.rules.loyaltyReward).replace(",00", ""),
            ".",
          ),
          React.createElement(
            "div",
            {
              style: { height: 10, borderRadius: 999, background: "var(--creme-200)", overflow: "hidden" },
              role: "progressbar",
              "aria-valuenow": pct,
              "aria-valuemin": 0,
              "aria-valuemax": 100,
            },
            React.createElement("div", { style: { width: pct + "%", height: "100%", background: "var(--magenta-500)" } }),
          ),
          React.createElement(
            "span",
            { style: { fontSize: 13.5, color: "var(--text-muted)" } },
            "Faltam ",
            rwBRL(r.loyalty.toNext),
            " para o próximo cupom.",
          ),
        )
      : null,
    React.createElement(RwMarketing, { initial: !!r.marketing, card }),
    r.birthday && r.birthday.gift
      ? React.createElement(
          "div",
          { style: card },
          React.createElement("b", { style: { color: "var(--text-strong)" } }, "Presente de aniversário"),
          React.createElement(
            "span",
            { style: { fontSize: 14, lineHeight: 1.5 } },
            r.birthday.saved
              ? "Seu aniversário está anotado (" +
                  r.birthday.saved +
                  "). No seu mês você ganha " +
                  r.birthday.gift +
                  ", com o cupom aparecendo aqui."
              : "Informe seu aniversário (só dia e mês) no próximo pedido e ganhe " + r.birthday.gift + " no seu mês.",
          ),
        )
      : null,
    r.coupons.length
      ? React.createElement(
          "div",
          { style: card },
          React.createElement("b", { style: { color: "var(--text-strong)" } }, "Seus cupons"),
          r.coupons.map((c) =>
            React.createElement(
              "div",
              {
                key: c.code,
                style: {
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  flexWrap: "wrap",
                  paddingTop: 8,
                  borderTop: "1px solid var(--border-soft)",
                },
              },
              React.createElement(
                "span",
                { style: { display: "flex", flexDirection: "column", gap: 2 } },
                React.createElement("b", { style: { letterSpacing: ".04em" } }, c.code),
                React.createElement(
                  "span",
                  { style: { fontSize: 13, color: "var(--text-muted)" } },
                  c.pct ? c.pct + "% de desconto" : rwBRL(c.value),
                  " · ",
                  c.label || (c.kind === "fidelidade" ? "fidelidade" : "indicação"),
                  c.min ? " · pedidos a partir de " + rwBRL(c.min) : "",
                  " · até ",
                  c.until.split("-").reverse().join("/"),
                ),
              ),
              React.createElement(
                RwButton,
                { size: "sm", variant: "secondary", onClick: () => rwCopy(c.code, "Cupom copiado. Cole na sacola, no campo de cupom.") },
                "Copiar",
              ),
            ),
          ),
        )
      : null,
    r.referralCode
      ? React.createElement(
          "div",
          { style: card },
          React.createElement("b", { style: { color: "var(--text-strong)" } }, "Indique uma amiga"),
          React.createElement(
            "span",
            { style: { fontSize: 14, lineHeight: 1.5 } },
            "Ela ganha ",
            r.rules.friendPct,
            "% na primeira compra e você ganha um cupom de ",
            rwBRL(r.rules.referralReward).replace(",00", ""),
            " quando o pedido dela for pago.",
          ),
          React.createElement("b", { style: { fontSize: 20, letterSpacing: ".06em", color: "var(--magenta-700)" } }, r.referralCode),
          React.createElement(
            "div",
            { style: { display: "flex", gap: 8, flexWrap: "wrap" } },
            React.createElement(
              "a",
              {
                href: rwShare(shareText),
                target: "_blank",
                rel: "noopener",
                style: {
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  minHeight: 44,
                  padding: "0 18px",
                  borderRadius: 999,
                  background: "var(--action-whatsapp)",
                  color: "#fff",
                  fontWeight: 800,
                  fontSize: 14,
                  textDecoration: "none",
                },
              },
              React.createElement(RwIcon, { name: "brand-whatsapp", size: 18 }),
              "Mandar para uma amiga",
            ),
            React.createElement(
              RwButton,
              { variant: "secondary", onClick: () => rwCopy(r.referralCode, "Código copiado.") },
              "Copiar código",
            ),
          ),
        )
      : null,
    r.giftcards.length
      ? React.createElement(
          "div",
          { style: card },
          React.createElement("b", { style: { color: "var(--text-strong)" } }, "Vales que você comprou"),
          r.giftcards.map((g) =>
            React.createElement(
              "div",
              {
                key: g.code,
                style: {
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 10,
                  flexWrap: "wrap",
                  fontSize: 14,
                  paddingTop: 8,
                  borderTop: "1px solid var(--border-soft)",
                },
              },
              React.createElement("span", null, React.createElement("b", null, g.code), g.to ? " · para " + g.to : ""),
              React.createElement("span", null, "saldo ", rwBRL(g.balance), " de ", rwBRL(g.value)),
            ),
          ),
        )
      : null,
  );
}
Object.assign(window, { GiftCardScreen, GiftCodes, BenefitsPanel, GiftCardVisual });
const { Icon: CwIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4,
  CW_CSS = `
.cw-fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:55;display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:0 18px 0 14px;border:0;border-radius:999px;background:var(--magenta-500);color:#fff;font:800 15px var(--font-sans);box-shadow:var(--shadow-lg);cursor:pointer}
.cw-panel{position:fixed;right:16px;bottom:16px;z-index:70;width:min(380px,calc(100vw - 32px));height:min(580px,calc(100vh - 32px));display:flex;flex-direction:column;background:var(--surface-card);border:1px solid var(--border-soft);border-radius:20px;box-shadow:var(--shadow-lg);overflow:hidden;animation:fdtPop .25s cubic-bezier(.16,1,.3,1) both}
@media (max-width:560px){.cw-panel{inset:0;width:100%;height:100%;border-radius:0;border:0}.cw-fab span{display:none}.cw-fab{padding:0;width:56px;justify-content:center}}
.cw-msgs{flex:1;overflow-y:auto;padding:20px 16px 24px;display:flex;flex-direction:column;gap:6px;background:var(--surface-page)}
.cw-b{max-width:84%;padding:11px 15px;border-radius:18px;font-size:15px;line-height:1.5;white-space:pre-wrap;overflow-wrap:break-word}
.cw-me+.cw-ai,.cw-ai+.cw-me{margin-top:12px}
.cw-b a{color:inherit;font-weight:800;text-decoration:underline;text-underline-offset:3px}
.cw-hand{align-self:stretch;margin-top:8px;padding:14px;border-radius:16px;background:#E9F7EF;border:1px solid #BfE5CD;display:flex;flex-direction:column;gap:10px}
.cw-hand p{margin:0;font-size:14.5px;line-height:1.5;color:#1D4D33}
.cw-hand a{display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border-radius:12px;background:var(--action-whatsapp,#25D366);color:#fff;font:800 15px var(--font-sans);text-decoration:none}
.cw-me{align-self:flex-end;background:var(--magenta-500);color:#fff;border-bottom-right-radius:6px}
.cw-ai{align-self:flex-start;background:var(--surface-card);color:var(--text-strong);border:1px solid var(--border-soft);border-bottom-left-radius:6px}
.cw-chip{min-height:40px;padding:0 14px;border-radius:999px;border:1px solid var(--magenta-200,var(--border-strong));background:var(--surface-card);color:var(--magenta-700);font:700 14px var(--font-sans);cursor:pointer;text-align:left}
`,
  CW_KEY = "fdt-chat-msgs",
  cwLoad = () => {
    try {
      return JSON.parse(sessionStorage.getItem(CW_KEY) || "[]");
    } catch {
      return [];
    }
  },
  cwSave = (m) => {
    try {
      sessionStorage.setItem(CW_KEY, JSON.stringify(m.slice(-40)));
    } catch {}
  };
// links longos viram texto curto clicável; o endereço do próprio site vira "abrir o site"
function cwRich(t) {
  return String(t)
    .split(/(https?:\/\/[^\s)]+)/g)
    .map((part, i) => {
      if (!/^https?:\/\//.test(part)) return part;
      const url = part.replace(/[.,;:!?]+$/, ""),
        tail = part.slice(url.length),
        own = url.indexOf(location.host) >= 0 || /flor-de-tangerina/.test(url),
        label = own ? "abrir o site" : /wa\.me|whatsapp/.test(url) ? "abrir o WhatsApp" : url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
      return React.createElement(React.Fragment, { key: i }, React.createElement("a", { href: url, target: own ? void 0 : "_blank", rel: "noopener" }, label), tail);
    });
}
// resposta que fecha a porta (data sem prazo, sem vaga, esgotado): orientar a falar com a confeiteira
const CW_HANDOFF = /não dá tempo|não daria tempo|não (temos|tem|há) (mais )?vaga|sem vaga|esgotad|lotad|agenda (está |já está )?(cheia|fechada|lotada)|não (conseguimos|consigo|vamos conseguir) atender|não atendemos|encomendas (de natal )?(estão |já estão )?encerradas|primeira data possível/i;
function ChatWidget({ hidden }) {
  React.useEffect(() => {
    if (document.getElementById("cw-css")) return;
    const s = document.createElement("style");
    (s.id = "cw-css"), (s.textContent = CW_CSS), document.head.appendChild(s);
  }, []);
  const [open, setOpen] = React.useState(!1),
    [msgs, setMsgs] = React.useState(cwLoad),
    [text, setText] = React.useState(""),
    [busy, setBusy] = React.useState(!1),
    [wa, setWa] = React.useState(null),
    box = React.useRef(null),
    input = React.useRef(null);
  if (
    (React.useEffect(() => {
      cwSave(msgs), box.current && (box.current.scrollTop = box.current.scrollHeight);
    }, [msgs, open, busy]),
    React.useEffect(() => {
      open && input.current && window.innerWidth > 560 && input.current.focus();
    }, [open]),
    React.useEffect(() => {
      if (!open) return;
      const k = (e) => {
        e.key === "Escape" && setOpen(!1);
      };
      return (
        window.addEventListener("keydown", k),
        window.innerWidth <= 560 && (document.body.style.overflow = "hidden"),
        () => {
          window.removeEventListener("keydown", k), (document.body.style.overflow = "");
        }
      );
    }, [open]),
    !window.FDT_CHAT || !(window.FDT_SERVER && window.FDT_SERVER.server))
  )
    return null;
  const send = async (t) => {
      const body = String(t || "").trim();
      if (!(!body || busy)) {
        setText(""), setMsgs((m) => [...m, { me: !0, t: body }]), setBusy(!0);
        try {
          const r = await window.FDT_SERVER.site.chat(body);
          const waUrl =
              r.whatsapp ||
              (window.FDT_WA
                ? "https://wa.me/" +
                  window.FDT_WA +
                  "?text=" +
                  encodeURIComponent("Olá! Falei com a atendente do site e queria ver com a confeiteira: " + body)
                : null),
            closed = !!r.handoff || CW_HANDOFF.test(r.text || "");
          setMsgs((m) => [...m, { t: r.text, hand: closed }]), waUrl && setWa({ url: waUrl, strong: closed });
        } catch (e) {
          setMsgs((m) => [
            ...m,
            { t: (e && e.message) || "Não consegui responder agora. Tente de novo ou fale com a gente pelo WhatsApp." },
          ]);
        } finally {
          setBusy(!1);
        }
      }
    },
    chips = ["O que tem para o Natal?", "Até quando posso encomendar?", "Quanto custa a entrega?"];
  return open
    ? React.createElement(
        "section",
        { className: "cw-panel", role: "dialog", "aria-modal": "true", "aria-label": "Chat com a atendente da Flor de Tangerina" },
        React.createElement(
          "header",
          {
            style: {
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 8px 12px 16px",
              borderBottom: "1px solid var(--border-soft)",
              background: "var(--surface-card)",
            },
          },
          React.createElement(
            "div",
            { style: { flex: 1, minWidth: 0 } },
            React.createElement(
              "b",
              { style: { display: "block", fontSize: 16, color: "var(--text-strong)" } },
              "Flor · atendente virtual",
            ),
            React.createElement(
              "span",
              { style: { display: "block", marginTop: 2, fontSize: 12.5, lineHeight: 1.4, color: "var(--text-muted)" } },
              "Responde na hora com o cardápio e a agenda. Usa IA e pode errar.",
            ),
          ),
          React.createElement(
            "button",
            {
              type: "button",
              onClick: () => setOpen(!1),
              "aria-label": "Fechar chat",
              style: {
                width: 44,
                height: 44,
                display: "grid",
                placeItems: "center",
                border: 0,
                background: "none",
                color: "var(--text-strong)",
                cursor: "pointer",
              },
            },
            React.createElement(CwIcon, { name: "x", size: 22 }),
          ),
        ),
        React.createElement(
          "div",
          { className: "cw-msgs", ref: box, "aria-live": "polite" },
          React.createElement(
            "div",
            { className: "cw-b cw-ai" },
            "Oi! Eu sou a Flor, atendente virtual da confeitaria. Posso ajudar com o cardápio, preços, datas disponíveis e entrega. O pedido você faz aqui no site.",
          ),
          msgs.length
            ? null
            : React.createElement(
                "div",
                { style: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 } },
                chips.map((c) =>
                  React.createElement("button", { key: c, type: "button", className: "cw-chip", onClick: () => send(c) }, c),
                ),
              ),
          msgs.map((m, i) =>
            React.createElement(
              React.Fragment,
              { key: i },
              React.createElement("div", { className: "cw-b " + (m.me ? "cw-me" : "cw-ai") }, m.me ? m.t : cwRich(m.t)),
              m.hand && wa && i === msgs.length - 1
                ? React.createElement(
                    "div",
                    { className: "cw-hand" },
                    React.createElement(
                      "p",
                      null,
                      React.createElement("b", null, "Precisa mesmo para essa data?"),
                      " Chame a confeiteira no WhatsApp: ela confere a agenda e vê se consegue um encaixe para você.",
                    ),
                    React.createElement(
                      "a",
                      { href: wa.url, target: "_blank", rel: "noopener" },
                      React.createElement(CwIcon, { name: "brand-whatsapp", size: 18 }),
                      "Falar com a confeiteira",
                    ),
                  )
                : null,
            ),
          ),
          busy ? React.createElement("div", { className: "cw-b cw-ai", style: { color: "var(--text-muted)" } }, "Digitando…") : null,
        ),
        wa && !(msgs.length && msgs[msgs.length - 1].hand)
          ? React.createElement(
              "a",
              {
                href: wa.url,
                target: "_blank",
                rel: "noopener",
                style: {
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  minHeight: 44,
                  margin: "8px 12px 0",
                  borderRadius: 12,
                  background: wa.strong ? "var(--action-whatsapp)" : "transparent",
                  color: wa.strong ? "#fff" : "var(--action-whatsapp)",
                  border: wa.strong ? 0 : "1px solid var(--action-whatsapp)",
                  fontWeight: 800,
                  fontSize: 14,
                  textDecoration: "none",
                },
              },
              React.createElement(CwIcon, { name: "brand-whatsapp", size: 18 }),
              "Continuar no WhatsApp",
            )
          : null,
        React.createElement(
          "form",
          {
            onSubmit: (e) => {
              e.preventDefault(), send(text);
            },
            style: {
              display: "flex",
              gap: 8,
              padding: "10px 12px calc(10px + env(safe-area-inset-bottom))",
              borderTop: "1px solid var(--border-soft)",
              background: "var(--surface-card)",
            },
          },
          React.createElement("input", {
            ref: input,
            value: text,
            onChange: (e) => setText(e.target.value.slice(0, 800)),
            placeholder: "Escreva sua dúvida",
            "aria-label": "Sua mensagem",
            style: {
              flex: 1,
              minWidth: 0,
              height: 46,
              padding: "0 14px",
              borderRadius: 999,
              border: "1px solid var(--border-strong)",
              background: "var(--surface-page)",
              font: "16px var(--font-sans)",
              color: "var(--text-strong)",
            },
          }),
          React.createElement(
            "button",
            {
              type: "submit",
              disabled: busy || !text.trim(),
              "aria-label": "Enviar",
              style: {
                width: 46,
                height: 46,
                flex: "none",
                borderRadius: 999,
                border: 0,
                background: busy || !text.trim() ? "var(--creme-300)" : "var(--magenta-500)",
                color: "#fff",
                display: "grid",
                placeItems: "center",
                cursor: busy || !text.trim() ? "default" : "pointer",
              },
            },
            React.createElement(CwIcon, { name: "arrow-right", size: 20 }),
          ),
        ),
      )
    : hidden
      ? null
      : React.createElement(
          "button",
          { type: "button", className: "cw-fab", onClick: () => setOpen(!0), "aria-label": "Tirar dúvidas com a atendente" },
          React.createElement(
            "svg",
            {
              width: "24",
              height: "24",
              viewBox: "0 0 24 24",
              fill: "none",
              stroke: "currentColor",
              strokeWidth: "1.9",
              strokeLinecap: "round",
              strokeLinejoin: "round",
              "aria-hidden": "true",
            },
            React.createElement("path", { d: "M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12Z" }),
            React.createElement("path", { d: "M8.5 12h.01M12 12h.01M15.5 12h.01" }),
          ),
          React.createElement("span", null, "Tirar dúvidas"),
        );
}
window.ChatWidget = ChatWidget;
const { Header: AppHeader, Footer: AppFooter, Icon: WaIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;
function useReveal(dep) {
  React.useEffect(() => {
    const els = document.querySelectorAll(".fdt-reveal:not(.is-in)");
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (ents) =>
        ents.forEach((en) => {
          en.isIntersecting && (en.target.classList.add("is-in"), io.unobserve(en.target));
        }),
      { threshold: 0.12 },
    );
    return els.forEach((e) => io.observe(e)), () => io.disconnect();
  }, [dep]);
}
const FDT_ROUTES = [
  "home",
  "catalog",
  "product",
  "gift",
  "cart",
  "checkout",
  "confirmed",
  "tracking",
  "info",
  "custom",
  "about",
  "privacy",
  "vale",
  "checkout-vale",
  "pronta",
  "ocasiao",
  "empresas",
];
function routeFromHash() {
  const m = /^#\/([a-z]+)(?:\/([^?#]*))?/.exec(location.hash);
  return !m || !FDT_ROUTES.includes(m[1]) ? { name: "home" } : { name: m[1], arg: m[2] ? decodeURIComponent(m[2]) : void 0 };
}
const routeUrl = (r) =>
  r.name === "home" ? location.pathname + location.search : "#/" + r.name + (r.arg ? "/" + encodeURIComponent(r.arg) : "");
"scrollRestoration" in history && (history.scrollRestoration = "manual");
function App() {
  const store = useFdtStore();
  window.FDT_PRODUCTS = store.products
    .filter((p) => p.active !== !1)
    .map((p) => {
      const c = window.FDT_STORE.capacity(p.id, store);
      return store.stockAuto && c.linked && c.max === 0 ? { ...p, soldOut: !0 } : p;
    });
  const [route, setRoute] = React.useState(() => {
    if (/^#\/pedido\//.test(location.hash)) return { name: "home" };
    const r = routeFromHash();
    return history.replaceState({ ...r, i: 0 }, "", routeUrl(r)), r;
  });
  React.useEffect(() => {
    const f = (e) => setRoute(e.state && e.state.name ? { name: e.state.name, arg: e.state.arg } : routeFromHash());
    return window.addEventListener("popstate", f), () => window.removeEventListener("popstate", f);
  }, []);
  const firstRoute = React.useRef(!0);
  React.useLayoutEffect(() => {
    if ((window.scrollTo(0, 0), firstRoute.current)) {
      firstRoute.current = !1;
      return;
    }
    const h = document.querySelector(".fdt-page h1");
    h && (h.setAttribute("tabindex", "-1"), h.focus({ preventScroll: !0 }));
  }, [route.name, route.arg]);
  const [season, setSeason] = React.useState(document.documentElement.dataset.season || "base"),
    [cart, setCart] = React.useState([]),
    [date, setDate] = React.useState(null),
    [checkout, setCheckout] = React.useState({}),
    [placed, setPlaced] = React.useState(null),
    [voucher, setVoucher] = React.useState(null),
    [toast, setToast] = React.useState(null),
    [bump, setBump] = React.useState(0),
    [mobile, setMobile] = React.useState(window.innerWidth < 720);
  React.useEffect(() => {
    window.FDT_SERVER.server &&
      window.FDT_SERVER.site.consumeHash().then((r) => {
        r ? go("tracking", r.code, { replace: !0 }) : /^#\/pedido\//.test(location.hash) && go("home", void 0, { replace: !0 });
      });
  }, []),
    React.useEffect(() => {
      const f = () => setMobile(window.innerWidth < 720);
      return window.addEventListener("resize", f), () => window.removeEventListener("resize", f);
    }, []),
    React.useEffect(() => {
      if (!bump) return;
      const el = document.querySelector('header button[aria-label^="Sacola"]');
      el && (el.classList.remove("fdt-bump"), el.offsetWidth, el.classList.add("fdt-bump"));
    }, [bump]),
    useReveal(route.name + (route.arg || "") + season);
  const daysLeft = Math.max(0, Math.floor((window.FDT_NATAL_DEADLINE - window.FDT_TODAY) / 864e5)),
    go = (name, arg, opt = {}) => {
      const r = { name, arg },
        cur = history.state || { i: 0 };
      opt.replace
        ? history.replaceState({ ...r, i: cur.i || 0 }, "", routeUrl(r))
        : history.pushState({ ...r, i: (cur.i || 0) + 1 }, "", routeUrl(r)),
        setRoute(r);
    },
    addToCart = (it) => {
      setCart((c) => {
        const k = it.ready ? c.findIndex((x) => x.ready === it.ready) : -1;
        return k >= 0
          ? c.map((x, j) => (j === k ? { ...x, max: it.max, qty: Math.min(it.max || 99, x.qty + (it.qty || 1)) } : x))
          : [...c, { qty: 1, ...it }];
      }),
        setBump((b) => b + 1),
        setToast(it.name),
        clearTimeout(window.__fdtT),
        (window.__fdtT = setTimeout(() => setToast(null), 2600));
    },
    reorder = (o) => {
      setCart(o.items.map((i) => ({ ...i }))), go("cart");
    },
    toggleSeason = () => {
      const s = season === "natal" ? "base" : "natal";
      (document.documentElement.dataset.season = s), setSeason(s);
    },
    count = cart.reduce((s, i) => s + i.qty, 0);
  let screen;
  route.name === "catalog"
    ? (screen = React.createElement(CatalogScreen, {
        category: route.arg || "Bolos",
        setCategory: (c) => go("catalog", c, { replace: !0 }),
        go,
        addToCart,
        date,
        setDate,
      }))
    : route.name === "gift"
      ? (screen = React.createElement(GiftBoxScreen, { go, addToCart, season }))
      : route.name === "product"
        ? (screen = React.createElement(ProductScreen, { id: route.arg, go, addToCart }))
        : route.name === "cart"
          ? (screen = React.createElement(CartScreen, {
              cart,
              setQty: (i, q) => setCart((c) => c.map((x, j) => (j === i ? { ...x, qty: q } : x))),
              remove: (i) => setCart((c) => c.filter((_, j) => j !== i)),
              go,
              date,
              setDate,
              checkout,
              setCheckout,
            }))
          : route.name === "checkout"
            ? (screen =
                cart.length && date
                  ? React.createElement(CheckoutScreen, {
                      cart,
                      date,
                      checkout,
                      go,
                      onPlaced: (o) => {
                        setPlaced(o), setCart([]), go("confirmed", void 0, { replace: !0 });
                      },
                    })
                  : React.createElement(CartScreen, { cart, setQty: () => {}, remove: () => {}, go, date, setDate, checkout, setCheckout }))
            : route.name === "confirmed" && placed
              ? (screen = React.createElement(ConfirmationScreen, { order: placed, go }))
              : route.name === "tracking"
                ? (screen = React.createElement(TrackingScreen, { code: route.arg, go, reorder }))
                : route.name === "info"
                  ? (screen = React.createElement(InfoScreen, { go }))
                  : route.name === "custom"
                    ? (screen = React.createElement(CustomScreen, { go }))
                    : route.name === "empresas"
                      ? (screen = React.createElement(CorporateScreen, { go }))
                      : route.name === "ocasiao"
                        ? (screen = React.createElement(OccasionScreen, { occasion: route.arg, go, addToCart }))
                        : route.name === "pronta"
                          ? (screen = React.createElement(ReadyScreen, { go, addToCart }))
                          : route.name === "vale"
                            ? (screen = React.createElement(GiftCardScreen, {
                                go,
                                onBuy: (it) => {
                                  setVoucher([it]), go("checkout-vale");
                                },
                              }))
                            : route.name === "checkout-vale"
                              ? (screen = voucher
                                  ? React.createElement(CheckoutScreen, {
                                      cart: voucher,
                                      date: null,
                                      checkout: {
                                        mode: "Digital",
                                        fee: 0,
                                        discount: 0,
                                        coupon: "",
                                        subtotal: voucher[0].price * voucher[0].qty,
                                        total: voucher[0].price * voucher[0].qty,
                                      },
                                      go,
                                      onPlaced: (o) => {
                                        setPlaced(o), setVoucher(null), go("confirmed", void 0, { replace: !0 });
                                      },
                                    })
                                  : React.createElement(GiftCardScreen, {
                                      go,
                                      onBuy: (it) => {
                                        setVoucher([it]), go("checkout-vale");
                                      },
                                    }))
                              : route.name === "about"
                                ? (screen = React.createElement(AboutScreen, { go }))
                                : route.name === "privacy"
                                  ? (screen = React.createElement(PrivacyScreen, { go }))
                                  : (screen = React.createElement(HomeScreen, { go, addToCart, season }));
  const btnChip = {
    height: 24,
    padding: "0 10px",
    borderRadius: 999,
    border: "1px solid currentColor",
    background: "transparent",
    color: "inherit",
    fontFamily: "var(--font-sans)",
    fontWeight: 700,
    fontSize: 12,
    cursor: "pointer",
  };
  return React.createElement(
    "div",
    { style: { minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--surface-page)" } },
    React.createElement(AppHeader, {
      nav: store.categories,
      sub: window.fdtSubcats(),
      active: route.name === "catalog" && route.arg ? route.arg.split("|")[0] : void 0,
      activeSub: route.name === "catalog" && route.arg ? route.arg.split("|")[1] : void 0,
      cartCount: count,
      cartTotal: count ? window.FDT_brl(cart.reduce((s, i) => s + i.price * i.qty, 0)) : void 0,
      onAccount: () => go("tracking"),
      onCart: () => go("cart"),
      onLogo: () => go("home"),
      onOrder: () => go("catalog", "Bolos"),
      onNavigate: (n, x) => go("catalog", x ? n + "|" + x : n),
      announcement:
        season === "natal"
          ? daysLeft > 0
            ? `Faltam ${daysLeft} dias para encerrar as encomendas de Natal (20/12)`
            : "Encomendas de Natal encerradas"
          : "Encomendas com 48 h de antecedência · entregamos em toda Porto Velho",
    }),
    React.createElement(
      "div",
      { key: route.name + (route.arg || ""), className: "fdt-page", style: { flex: 1, paddingBottom: mobile ? 76 : 0 } },
      screen,
    ),
    React.createElement("div", { className: "fdt-footer-edge", "aria-hidden": "true" }),
    React.createElement(AppFooter, {
      whatsapp: window.FDT_CONFIG.whatsapp,
      instagram: window.FDT_CONFIG.instagram,
      deliveryArea: "Entrega em Porto Velho por motoboy do iFood",
      pickup: "Retirada grátis no " + window.FDT_ATELIE.nome + ", " + window.FDT_ATELIE.endereco,
      links: [
        { group: "Pedidos", label: "Meus pedidos", onClick: () => go("tracking") },
        { group: "Pedidos", label: "Pronta entrega", onClick: () => go("pronta") },
        { group: "Pedidos", label: "Encomenda especial", onClick: () => go("custom") },
        ...(window.FDT_CORPORATE && window.FDT_CORPORATE.enabled && (window.FDT_CORPORATE.kits || []).length
          ? [{ group: "Presentes", label: "Para empresas", onClick: () => go("empresas") }]
          : []),
        ...(!window.FDT_REWARDS || window.FDT_REWARDS.giftcard ? [{ group: "Presentes", label: "Vale-presente", onClick: () => go("vale") }] : []),
        { group: "Presentes", label: "Monte sua caixa", onClick: () => go("gift") },
        { group: "Ajuda", label: "Como pedir e entregas", onClick: () => go("info") },
        { group: "A confeitaria", label: "Sobre nós", onClick: () => go("about") },
        { group: "Ajuda", label: "Privacidade e termos", onClick: () => go("privacy") },
        {
          group: "A confeitaria",
          label: "Área da confeitaria",
          onClick: () => {
            location.href = "../admin/index.html";
          },
        },
      ],
    }),
    toast && route.name !== "cart"
      ? React.createElement(
          "div",
          {
            role: "status",
            style: {
              position: "fixed",
              left: "50%",
              bottom: mobile ? 88 : 24,
              transform: "translateX(-50%)",
              zIndex: 60,
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "12px 14px 12px 18px",
              borderRadius: 999,
              background: "var(--marrom-900)",
              color: "#fff",
              boxShadow: "var(--shadow-lg)",
              animation: "fdtToast .35s cubic-bezier(.22,.8,.32,1) both",
              fontFamily: "var(--font-sans)",
              fontSize: 14,
              maxWidth: "calc(100vw - 32px)",
            },
          },
          React.createElement(WaIcon, { name: "check", size: 18, color: "var(--tangerina-300)", strokeWidth: 2.4 }),
          React.createElement(
            "span",
            { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0, flex: "1 1 auto" } },
            toast,
            " na sacola",
          ),
          React.createElement(
            "button",
            {
              onClick: () => {
                setToast(null), go("cart");
              },
              style: {
                flex: "none",
                minHeight: 36,
                padding: "0 14px",
                borderRadius: 999,
                border: "none",
                background: "var(--magenta-500)",
                color: "#fff",
                fontWeight: 800,
                cursor: "pointer",
                fontFamily: "var(--font-sans)",
              },
            },
            "Ver sacola",
          ),
        )
      : null,
    React.createElement(ChatWidget, { hidden: mobile && (route.name === "product" || route.name === "checkout" || route.name === "cart") }),
    !window.FDT_CHAT && mobile && window.FDT_WA && route.name !== "product" && route.name !== "checkout"
      ? React.createElement(
          "a",
          {
            href: "https://wa.me/" + window.FDT_WA,
            target: "_blank",
            "aria-label": "Pedir pelo WhatsApp",
            style: {
              position: "fixed",
              right: 16,
              bottom: 16,
              zIndex: 50,
              width: 56,
              height: 56,
              borderRadius: 999,
              background: "var(--action-whatsapp)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              boxShadow: "var(--shadow-lg)",
            },
          },
          React.createElement(WaIcon, { name: "brand-whatsapp", size: 28 }),
        )
      : null,
  );
}
if (
  (window.FDT_SERVER.boot.then(() => ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App, null))),
  "serviceWorker" in navigator &&
    (location.protocol === "https:" || location.hostname === "127.0.0.1" || location.hostname === "localhost"))
) {
  const reg = () => navigator.serviceWorker.register("sw.js").catch(() => {});
  document.readyState === "complete" ? reg() : window.addEventListener("load", reg);
}
