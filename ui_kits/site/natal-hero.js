/* Hero de Natal — editorial: foto de clima (árvore iluminada) fundida ao verde da marca,
   texto elegante, pisca-pisca, bolas de vidro, floresta nevada e o selo de Natal da casa.
   Sem produtos e sem som. Uso no HomeScreen: React.createElement(window.NatalHero, { go }).
   Foto: Unsplash (licença livre), em /media/natal/arvore-*.webp. */
(function () {
  const PHOTO = { desk: "../../assets/natal/arvore-desk.webp", mob: "../../assets/natal/arvore-mob.webp", pan: "../../assets/natal/panetone-trufado.webp" };

  const CSS = `
.nh,.nh *{box-sizing:border-box}
.nh{--ease:cubic-bezier(.22,1,.36,1);--bg:#1E322C;position:relative;isolation:isolate;overflow:hidden;border-radius:28px;color:#FFF8EC;
  height:clamp(540px,calc(100svh - var(--nh-top,140px) - 30px),820px);
  display:flex;align-items:center;padding:72px clamp(28px,6vw,96px) clamp(96px,16vh,150px);
  background:radial-gradient(70% 90% at 80% 45%,#2B4A41 0%,#21382F 45%,#152520 100%);
  box-shadow:0 34px 70px -38px rgba(10,22,16,.75)}
.nh::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.16;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
/* moldura fina dourada por dentro */
.nh::after{content:"";position:absolute;inset:12px;z-index:3;pointer-events:none;border-radius:18px;border:1px solid rgba(227,199,126,.22)}
.nh-l{position:absolute;pointer-events:none}

/* foto: encostada à direita e dissolvida no verde */
.nh-photo{z-index:-6;top:0;right:0;height:100%;width:auto;aspect-ratio:2/3;max-width:62%;overflow:hidden;
  -webkit-mask:linear-gradient(90deg,transparent 0%,#000 38%),linear-gradient(0deg,transparent 0%,#000 26%);-webkit-mask-composite:source-in;
  mask:linear-gradient(90deg,transparent 0%,#000 38%) intersect,linear-gradient(0deg,transparent 0%,#000 26%)}
.nh-photo img{display:block;width:100%;height:100%;object-fit:cover;object-position:60% 30%;opacity:0;transform:scale(1.08);animation:nhPhoto 2.2s var(--ease) .1s forwards,nhKb 24s ease-in-out 2.3s infinite alternate}
@keyframes nhPhoto{to{opacity:1;transform:scale(1)}}
@keyframes nhKb{from{transform:scale(1)}to{transform:scale(1.06) translate(-1%,1%)}}
.nh-shade{z-index:-5;inset:0;background:linear-gradient(90deg,rgba(18,31,27,.92) 0%,rgba(18,31,27,.55) 42%,transparent 70%)}
.nh-forest{left:-2%;width:104%;bottom:0;height:clamp(80px,16vh,150px);z-index:-4;opacity:0;animation:nhRise 1.4s var(--ease) .3s forwards}
@keyframes nhRise{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
.nh-forest .tl{animation:nhTw var(--t,2.6s) ease-in-out var(--dl,0s) infinite}
@keyframes nhTw{50%{opacity:.2}}
.nh-ground{left:0;right:0;bottom:-1px;width:100%;height:clamp(34px,6vh,60px);z-index:-3}
.nh-snow{left:0;top:0;width:100%;height:100%;z-index:-1}
/* panetone cortado na frente da árvore */
.nh-pan{z-index:-2;right:clamp(40px,4vw,72px);bottom:clamp(14px,2.2vh,24px);width:clamp(240px,min(22vw,46vh),340px)}
.nh-pan::before{content:"";position:absolute;left:-12%;right:-12%;top:-10%;bottom:10%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,206,130,.42),transparent);filter:blur(14px);z-index:-1;animation:nhGlow 5s ease-in-out infinite}
@keyframes nhGlow{50%{opacity:.65;transform:scale(.95)}}
.nh-pan::after{content:"";position:absolute;left:-16%;right:-16%;bottom:-7%;height:20%;border-radius:50%;z-index:-1;
  background:radial-gradient(48% 34% at 50% 40%,rgba(6,14,10,.6) 0 40%,transparent 74%)}
.nh-pan img{display:block;width:100%;height:auto;filter:drop-shadow(0 20px 22px rgba(0,0,0,.5)) saturate(1.06);opacity:0;transform:translateY(24px) scale(.96);animation:nhPanIn 1.4s var(--ease) .5s forwards}
@keyframes nhPanIn{to{opacity:1;transform:none}}

/* pisca-pisca e bolas */
.nh-lights{left:0;top:0;width:100%;height:50px;z-index:4;overflow:visible;transform-origin:50% 0;animation:nhSway 7s ease-in-out infinite}
@keyframes nhSway{0%,100%{transform:translateY(0) skewX(0)}50%{transform:translateY(1.5px) skewX(-.6deg)}}
.nh-lamp .on{transition:opacity .25s ease}
.nh-lamp.off .on{opacity:.12}
.nh-orn{top:12px;width:90px;height:160px;z-index:4;overflow:visible;right:clamp(18px,3vw,48px)}
.nh-swing{transform-box:view-box;animation:nhSwing 6s ease-in-out infinite}
@keyframes nhSwing{0%,100%{rotate:-2.4deg}50%{rotate:2.4deg}}

/* selo */
.nh-seal{position:absolute;z-index:2;left:-12%;top:2%;width:30%;opacity:0;animation:nhSealIn 1.2s var(--ease) .8s forwards}
.nh-seal>span{display:block;width:100%!important;height:auto!important;filter:drop-shadow(0 14px 22px rgba(0,0,0,.45));animation:nhSealFloat 7s ease-in-out 2s infinite}
@keyframes nhSealIn{from{opacity:0;transform:rotate(-24deg) scale(.7)}to{opacity:1;transform:rotate(-8deg)}}
@keyframes nhSealFloat{50%{translate:0 -6px}}

/* texto */
.nh-copy{position:relative;z-index:2;display:flex;flex-direction:column;align-items:flex-start;max-width:640px}
.nh-up{opacity:0;transform:translateY(16px);animation:nhUp 1s var(--ease) var(--d,0s) forwards}
@keyframes nhUp{to{opacity:1;transform:none}}
.nh-kicker{margin:0 0 clamp(16px,2.6vh,24px);font:800 12px var(--font-sans);letter-spacing:.26em;text-transform:uppercase;color:#E3C77E}
.nh-h1{margin:0;font-family:var(--font-serif);font-weight:500;font-size:clamp(40px,min(4.4vw,7.8vh),74px);line-height:1;letter-spacing:-.025em;color:#FFF8EC;text-wrap:balance}
.nh-h1 .ln1{white-space:nowrap}
.nh-script{display:block;font-family:var(--font-script);font-weight:400;color:#E9CF8A;font-size:1.2em;line-height:1.15;margin-left:-.06em}
.nh-p{margin:clamp(18px,2.8vh,26px) 0 0;max-width:540px;font-size:clamp(15px,min(1.2vw,2.2vh),17.5px);line-height:1.6;color:#F4EAD8;opacity:.88;text-wrap:balance}
.nh-ctas{display:flex;align-items:center;gap:12px;margin-top:clamp(24px,4vh,36px)}
.nh-btn{display:inline-flex;align-items:center;gap:12px;height:56px;padding:0 30px;border:0;border-radius:999px;cursor:pointer;white-space:nowrap;background:var(--magenta-500);color:#fff;font:800 16px var(--font-sans);box-shadow:0 14px 28px -14px rgba(80,0,25,.95);transition:background .25s,transform .25s var(--ease)}
.nh-btn:hover{background:var(--magenta-700);transform:translateY(-1px)}
.nh-btn svg{transition:transform .25s var(--ease)}.nh-btn:hover svg{transform:translateX(3px)}
.nh-ghost{display:inline-flex;align-items:center;gap:10px;height:56px;padding:0 24px;border-radius:999px;cursor:pointer;white-space:nowrap;background:transparent;border:1px solid rgba(227,199,126,.55);color:#FFF8EC;font:800 15px var(--font-sans);transition:background .25s,border-color .25s}
.nh-ghost:hover{background:rgba(227,199,126,.12);border-color:#E3C77E}
.nh-ghost svg{color:#E3C77E}
.nh-ghost .s{display:none}
.nh-vals{display:flex;flex-wrap:wrap;gap:6px 14px;margin:clamp(22px,3.6vh,32px) 0 0;flex-wrap:nowrap;white-space:nowrap;padding:0;list-style:none;font:700 11px var(--font-sans);letter-spacing:.12em;text-transform:uppercase;color:#F4EAD8;opacity:.72}
.nh-vals li{display:inline-flex;align-items:center;gap:14px}
.nh-vals li+li::before{content:"✦";font-size:9px;color:#C9A24A;letter-spacing:0}

@media (min-width:861px) and (max-height:800px){.nh-seal{display:none}}
@media (min-width:861px) and (max-height:760px){.nh-p{display:none}}
@media (min-width:861px) and (max-width:1100px){.nh-seal{display:none}.nh-photo{max-width:70%}.nh-pan{width:21vw;right:24px}.nh-vals{display:none}}

/* celular: palco (árvore + panetone sobre a neve) em cima, texto alinhado à esquerda embaixo */
@media (max-width:860px){
  .nh{height:calc(100svh - var(--nh-top,120px) - 24px);min-height:440px;max-height:none;border-radius:24px;flex-direction:column;align-items:stretch;justify-content:flex-end;text-align:left;padding:0;
    background:linear-gradient(180deg,#24392F 0%,#1B2E27 50%,#13201B 100%)}
  .nh::after{inset:8px;border-radius:18px}
  .nh-photo{left:0;right:0;top:0;width:100%;max-width:none;height:calc(100% - var(--copy-h,300px) + 24px);aspect-ratio:auto;
    -webkit-mask:linear-gradient(180deg,#000 70%,transparent 100%);mask:linear-gradient(180deg,#000 70%,transparent 100%)}
  .nh-photo img{object-position:50% 30%}
  .nh-shade{background:linear-gradient(180deg,rgba(18,31,27,.1) 0%,rgba(18,31,27,.25) 50%,rgba(16,28,24,.55) 100%)}
  .nh-forest{display:none}
  .nh-ground{bottom:calc(var(--copy-h,300px) - 30px);height:56px}
  .nh-orn{right:10px;width:44px;height:80px}
  .nh-pan{right:auto;left:50%;transform:translateX(-50%)}
  .nh-copy{max-width:none;align-items:stretch;padding:28px 24px 28px;background:linear-gradient(180deg,#E3EBE7 0,#13201B 1px)}
  .nh-kicker{margin-bottom:12px;font-size:11px;letter-spacing:.22em}
  .nh-h1{font-size:clamp(32px,min(9vw,5.4svh),44px)}
  .nh-p{font-size:15px;line-height:1.55;margin-top:12px}
  .nh-ctas{flex-direction:column;align-items:stretch;width:100%;gap:12px;margin-top:24px}
  .nh-btn{justify-content:center;height:52px}
  .nh-ghost{justify-content:center;height:48px}
  .nh-ghost .l{display:none}.nh-ghost .s{display:inline}
  .nh-vals{display:none}
}
@media (max-width:860px) and (max-height:880px){.nh-p{display:none}}
@media (max-width:860px) and (max-height:680px){.nh-kicker{display:none}}
@media (prefers-reduced-motion:reduce){.nh *,.nh{animation-duration:.01ms!important;animation-iteration-count:1!important;transition:none!important}}
/* revelação das seções ao rolar */
.nh-rv{opacity:0;transform:translateY(40px) scale(.985);filter:blur(6px);transition:opacity .9s cubic-bezier(.22,1,.36,1),transform 1.1s cubic-bezier(.22,1,.36,1),filter .9s ease}
.nh-rv.in{opacity:1;transform:none;filter:none}
.nh-rv-i{opacity:0;transform:translateY(26px);transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .9s cubic-bezier(.22,1,.36,1);transition-delay:var(--rd,0s)}
.nh-rv.in .nh-rv-i{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.nh-rv,.nh-rv-i{opacity:1!important;transform:none!important;filter:none!important}}
`;

  const ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const GIFT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1.5S10 8 12 8zm0 0c2-4 6-4 6-1.5S14 8 12 8z"/></svg>';

  const HTML = `
  <div class="nh-l nh-photo" aria-hidden="true"><picture><source media="(max-width:860px)" srcset="${PHOTO.mob}"><img src="${PHOTO.desk}" alt="" fetchpriority="high"></picture></div>
  <div class="nh-l nh-shade" aria-hidden="true"></div>
  <svg class="nh-l nh-forest" preserveAspectRatio="none" aria-hidden="true"></svg>
  <svg class="nh-l nh-ground" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="nhSnowA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7FAF8"/><stop offset="1" stop-color="#CFDBD5"/></linearGradient></defs>
    <path d="M0 30C180 14 360 26 540 28s380-18 520-10 120 8 140 4V60H0z" fill="url(#nhSnowA)" opacity=".92"/>
  </svg>
  <div class="nh-l nh-pan"><img src="${PHOTO.pan}" alt="Panetone trufado recheado, aberto e fatiado" width="986" height="1000"><div class="nh-seal" aria-hidden="true"></div></div>
  <canvas class="nh-l nh-snow"></canvas>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <radialGradient id="nhOR" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#E25866"/><stop offset=".5" stop-color="#9E1B2E"/><stop offset="1" stop-color="#4A0812"/></radialGradient>
    <radialGradient id="nhOG" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#F6E2A8"/><stop offset=".5" stop-color="#B98F38"/><stop offset="1" stop-color="#5E4615"/></radialGradient>
    <radialGradient id="nhOC" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#E9DFC9"/><stop offset="1" stop-color="#9A8D72"/></radialGradient>
    <linearGradient id="nhCapG" x1="0" x2="1"><stop offset="0" stop-color="#8C6A28"/><stop offset=".5" stop-color="#E5C77E"/><stop offset="1" stop-color="#7A5A1E"/></linearGradient>
  </defs></svg>
  <svg class="nh-l nh-lights" aria-hidden="true"></svg>
  <svg class="nh-l nh-orn" viewBox="0 0 90 160" aria-hidden="true"></svg>
  <div class="nh-copy">
    <p class="nh-kicker nh-up" style="--d:.15s">Edição de Natal 2026</p>
    <h1 class="nh-h1 nh-up" style="--d:.25s"><span class="ln1">Um Natal mais doce,</span> <span class="nh-script">feito à mão</span></h1>
    <p class="nh-p nh-up" style="--d:.4s">Panetones de fermentação natural, chocotone trufado, sobremesas com especiarias e caixas de presente para a sua ceia.</p>
    <div class="nh-ctas nh-up" style="--d:.5s">
      <button class="nh-btn" type="button" data-go="natal">Ver cardápio de Natal ${ARROW}</button>
      <button class="nh-ghost" type="button" data-go="gift">${GIFT}<span class="l">Montar caixa de presente</span><span class="s">Caixa de presente</span></button>
    </div>
    <ul class="nh-vals nh-up" style="--d:.65s"><li>Fermentação natural</li><li>Feito em pouca quantidade</li><li>Entrega em Porto Velho</li></ul>
  </div>`;

  function init(root, go) {
    const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const $ = (s) => root.querySelector(s);
    const offs = [],
      raf = [],
      timers = [];
    const on = (el, ev, fn, o) => (el.addEventListener(ev, fn, o), offs.push(() => el.removeEventListener(ev, fn, o)));
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    // altura: hero inteiro na primeira tela (offsetTop ignora a animação de entrada da página)
    const fit = () => {
      let y = 0,
        n = root;
      while (n) (y += n.offsetTop), (n = n.offsetParent);
      root.style.setProperty("--nh-top", Math.round(y) + "px");
    };
    fit();
    on(window, "resize", fit);
    timers.push(setTimeout(fit, 300), setTimeout(fit, 1200));

    root.querySelectorAll("[data-go]").forEach((b) => on(b, "click", () => (b.dataset.go === "natal" ? go("catalog", "Especial de Natal") : go("gift"))));

    // selo de Natal da casa (design system)
    const DS = window.FlorDeTangerinaDesignSystem_d2b2d4 || {};
    let sealRoot = null;
    if (DS.Logo && window.ReactDOM && ReactDOM.createRoot) {
      sealRoot = ReactDOM.createRoot($(".nh-seal"));
      sealRoot.render(React.createElement(DS.Logo, { variant: "selo-natal", height: 128 }));
    }

    // floresta baixa em silhueta, com luzinhas quentes discretas
    function buildForest() {
      seed = 33;
      const el = $(".nh-forest"),
        W = el.clientWidth,
        H = el.clientHeight;
      if (!W) return;
      el.setAttribute("viewBox", `0 0 ${W} ${H}`);
      let trees = "",
        lights = "",
        x = -20;
      while (x < W + 20) {
        const cx = x + rnd() * 10,
          h = (0.45 + rnd() * 0.55) * H,
          w = h * (0.42 + rnd() * 0.1);
        let d = "";
        for (let k = 0; k < 4; k++) {
          const top = H - h + k * h * 0.2,
            bot = top + h * 0.38,
            ww = (w * (k + 1.4)) / 4.4;
          d += `M${cx} ${top}Q${cx + ww * 0.12} ${top + h * 0.2} ${cx + ww / 2} ${bot}L${cx - ww / 2} ${bot}Q${cx - ww * 0.12} ${top + h * 0.2} ${cx} ${top}Z`;
          if (rnd() < 0.4) lights += `<circle class="tl" cx="${(cx + (rnd() - 0.5) * ww * 0.6).toFixed(1)}" cy="${(top + h * (0.24 + rnd() * 0.1)).toFixed(1)}" r="${(1 + rnd() * 0.7).toFixed(1)}" fill="${rnd() < 0.8 ? "#FFE2A0" : "#FF8A70"}" style="--t:${(1.8 + rnd() * 2.4).toFixed(1)}s;--dl:${(-rnd() * 3).toFixed(1)}s"/>`;
        }
        trees = `<path d="${d}" fill="#0C1813"/>` + trees;
        x += w * (0.5 + rnd() * 0.45);
      }
      el.innerHTML = trees + lights;
    }

    // pisca-pisca: branco quente e dourado, com destaques em vermelho
    const COLORS = ["#FFF1C9", "#FFD98A", "#FFF1C9", "#FF6B5A", "#FFD98A", "#FFF1C9"];
    const lamp = (x, y, r, rot, ci) => {
      const c = COLORS[ci % COLORS.length];
      return `<g class="nh-lamp" transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-r * 0.55}" y="${-r * 1.9}" width="${r * 1.1}" height="${r * 0.9}" rx="${r * 0.2}" fill="#2a2a22"/><g class="on"><circle r="${r * 4.2}" fill="${c}" opacity=".22"/><circle r="${r * 2.2}" fill="${c}" opacity=".32"/><ellipse rx="${r * 0.8}" ry="${r * 1.12}" fill="${c}"/><ellipse cx="${-r * 0.25}" cy="${-r * 0.35}" rx="${r * 0.25}" ry="${r * 0.4}" fill="#fff" opacity=".75"/></g></g>`;
    };
    function buildLights() {
      const svg = $(".nh-lights"),
        W = root.clientWidth,
        seg = W < 700 ? 104 : 168,
        n = Math.ceil(W / seg) + 1,
        dip = W < 700 ? 12 : 16;
      let d = "M-10 3",
        b = "",
        ci = 0;
      svg.setAttribute("viewBox", `0 0 ${W} 50`);
      for (let k = 0; k < n; k++) {
        const x0 = k * seg - 10,
          x1 = x0 + seg,
          cx = x0 + seg / 2,
          cy = 3 + dip * 2;
        d += ` Q${cx} ${cy} ${x1} 3`;
        for (const t of W < 700 ? [0.3, 0.7] : [0.25, 0.5, 0.75]) {
          const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
            y = (1 - t) * (1 - t) * 3 + 2 * (1 - t) * t * cy + t * t * 3,
            sx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx),
            sy = 2 * (1 - t) * (cy - 3) + 2 * t * (3 - cy);
          b += lamp(x.toFixed(1), (y + 6).toFixed(1), 3.2, (Math.atan2(sy, sx) * 57.3 * 0.4).toFixed(1), ci++);
        }
      }
      svg.innerHTML = `<path d="${d}" fill="none" stroke="#0b1510" stroke-width="1.3"/>` + b;
    }
    let mode = 0,
      tick = 0;
    function blink() {
      const L = root.querySelectorAll(".nh-lamp");
      tick++;
      if (tick % 50 === 0) mode = (mode + 1) % 3;
      L.forEach((el, k) => {
        let off;
        if (mode === 0) off = (k + tick) % 7 < 2;
        else if (mode === 1) off = Math.random() < 0.1;
        else off = (k + Math.floor(tick / 5)) % 2 === 0;
        el.classList.toggle("off", off);
      });
    }

    // bolas de vidro
    const ball = (x, len, r, g, dl) => {
      const cy = len + r * 0.32 + r;
      return `<g class="nh-swing" style="transform-origin:${x}px 0;animation-delay:${dl}s"><line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="#B89448" stroke-width=".7"/><rect x="${x - r * 0.32}" y="${len - 1}" width="${r * 0.64}" height="${r * 0.42}" rx="${r * 0.08}" fill="url(#nhCapG)"/><circle cx="${x}" cy="${cy}" r="${r}" fill="url(#${g})"/><ellipse cx="${x - r * 0.38}" cy="${cy - r * 0.45}" rx="${r * 0.2}" ry="${r * 0.32}" fill="#fff" opacity=".55" transform="rotate(-25 ${x - r * 0.38} ${cy - r * 0.45})"/></g>`;
    };
    $(".nh-orn").innerHTML = ball(14, 46, 9, "nhOC", -1.2) + ball(44, 104, 14, "nhOR", -3.1) + ball(74, 70, 11, "nhOG", -0.6);

    // celular: o panetone ocupa o palco acima do texto, apoiado na neve
    const panEl = $(".nh-pan"),
      copyEl = $(".nh-copy");
    function sizeStage() {
      if (window.innerWidth > 860) {
        panEl.style.width = panEl.style.bottom = "";
        return;
      }
      const ch = copyEl.offsetHeight,
        avail = root.clientHeight - ch - 50;
      root.style.setProperty("--copy-h", ch + "px");
      const h = Math.max(110, Math.min(avail, 320, root.clientWidth * 0.68));
      panEl.style.width = Math.round(h * 0.986) + "px";
      panEl.style.bottom = ch - 14 + "px";
    }
    function layout() {
      buildForest();
      buildLights();
      sizeStage();
      blink();
    }
    layout();
    on(window, "resize", layout);
    timers.push(setTimeout(sizeStage, 400), setTimeout(sizeStage, 1300));
    if (document.fonts) document.fonts.ready.then(sizeStage);
    if (!RM) timers.push(setInterval(blink, 150));

    // neve leve em camadas
    const cv = $(".nh-snow"),
      x = cv.getContext("2d");
    let W,
      H,
      P = [];
    const mk = (soft) => {
      const s = document.createElement("canvas");
      s.width = s.height = 64;
      const g = s.getContext("2d"),
        r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, "rgba(255,255,255,1)");
      r.addColorStop(soft, "rgba(255,255,255,.9)");
      r.addColorStop(Math.min(1, soft + 0.25), "rgba(255,255,255,.25)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
      return s;
    };
    const spr = [mk(0.42), mk(0.3), mk(0.12), mk(0.02)];
    const LAY = [
      { k: 0.5, r: [0.8, 1.3], vy: [0.25, 0.45], a: [0.35, 0.55], s: 0 },
      { k: 0.32, r: [1.4, 2.2], vy: [0.5, 0.75], a: [0.55, 0.75], s: 1 },
      { k: 0.15, r: [2.4, 3.4], vy: [0.85, 1.2], a: [0.7, 0.9], s: 2 },
      { k: 0.03, r: [9, 14], vy: [1.2, 1.6], a: [0.1, 0.18], s: 3 },
    ];
    const rr = (a) => a[0] + Math.random() * (a[1] - a[0]);
    const flake = (L, top) => ({ L, x: Math.random() * W, y: top ? -20 - Math.random() * 40 : Math.random() * H, r: rr(L.r), vy: rr(L.vy), a: rr(L.a), ph: Math.random() * 6.28, amp: 0.3 + Math.random() * 0.8, fr: 0.008 + Math.random() * 0.02, tw: Math.random() * 6.28 });
    function sizeSnow() {
      const d = Math.min(2, devicePixelRatio || 1);
      W = root.clientWidth;
      H = root.clientHeight;
      cv.width = W * d;
      cv.height = H * d;
      x.setTransform(d, 0, 0, d, 0, 0);
      const N = Math.round((W * H) / 5200);
      P = [];
      for (const L of LAY) for (let k = 0; k < N * L.k; k++) P.push(flake(L, false));
    }
    let tt = 0,
      last = performance.now();
    function frame(now) {
      const dt = Math.min(3, (now - last) / 16.7);
      last = now;
      tt += 0.004 * dt;
      const wind = Math.sin(tt) * 0.4 + Math.sin(tt * 2.3 + 1) * 0.18 + 0.12;
      x.clearRect(0, 0, W, H);
      for (const p of P) {
        p.ph += p.fr * dt;
        p.tw += 0.03 * dt;
        p.y += p.vy * dt;
        p.x += (wind * p.vy * 0.9 + Math.sin(p.ph) * p.amp * 0.5) * dt;
        if (p.y > H + 20) Object.assign(p, flake(p.L, true));
        if (p.x > W + 20) p.x = -20;
        else if (p.x < -20) p.x = W + 20;
        const d = p.r * 3;
        x.globalAlpha = p.a * (0.82 + 0.18 * Math.sin(p.tw));
        x.drawImage(spr[p.L.s], p.x - d / 2, p.y - d / 2, d, d);
      }
      x.globalAlpha = 1;
      if (!RM) raf[0] = requestAnimationFrame(frame);
    }
    sizeSnow();
    on(window, "resize", sizeSnow);
    raf[0] = requestAnimationFrame(frame);

    // transição ao rolar: o hero se recolhe, o texto sobe e desfoca, a foto aproxima
    const copy = $(".nh-copy"),
      photo = $(".nh-photo"),
      forest = $(".nh-forest"),
      sealEl = $(".nh-seal"),
      pan = $(".nh-pan");
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const r = root.getBoundingClientRect(),
          p = Math.max(0, Math.min(1, -r.top / (r.height * 0.9)));
        root.style.transform = `scale(${(1 - p * 0.06).toFixed(4)})`;
        root.style.borderRadius = 28 + p * 26 + "px";
        root.style.filter = `brightness(${(1 - p * 0.3).toFixed(3)})`;
        copy.style.transform = `translateY(${(p * -80).toFixed(1)}px)`;
        copy.style.opacity = Math.max(0, 1 - p * 1.6).toFixed(3);
        copy.style.filter = `blur(${(p * 7).toFixed(2)}px)`;
        photo.style.scale = (1 + p * 0.12).toFixed(3);
        photo.style.translate = `0 ${(p * 40).toFixed(1)}px`;
        forest.style.translate = `0 ${(p * -50).toFixed(1)}px`;
        sealEl.style.rotate = `${(p * -18).toFixed(1)}deg`;
        pan.style.translate = `0 ${(p * -40).toFixed(1)}px`;
        pan.style.scale = (1 + p * 0.06).toFixed(3);
      });
    }
    if (!RM) {
      root.style.transformOrigin = "50% 0";
      on(window, "scroll", onScroll, { passive: true });
      onScroll();
    }

    // revelação das seções seguintes
    let io = null;
    if (!RM && "IntersectionObserver" in window) {
      const page = root.closest(".hm") || document;
      const secs = [...page.querySelectorAll(":scope > .hm-sec")].filter((s) => !s.contains(root));
      io = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) e.target.classList.add("in"), io.unobserve(e.target);
          }),
        { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
      );
      secs.forEach((sec) => {
        sec.classList.add("nh-rv");
        sec.querySelectorAll(".shop-card,.oc-card,.hm-steps li,.rv-card").forEach((c, k) => {
          c.classList.add("nh-rv-i");
          c.style.setProperty("--rd", Math.min(k, 6) * 0.08 + "s");
        });
        io.observe(sec);
      });
    }

    return () => {
      io && io.disconnect();
      sealRoot && sealRoot.unmount();
      offs.forEach((f) => f());
      raf.forEach((r) => cancelAnimationFrame(r));
      timers.forEach((t) => (clearTimeout(t), clearInterval(t)));
    };
  }

  function NatalHero({ go }) {
    const ref = React.useRef(null);
    React.useEffect(() => {
      if (!document.getElementById("nh-css")) {
        const s = document.createElement("style");
        s.id = "nh-css";
        s.textContent = CSS;
        document.head.appendChild(s);
      }
      const el = ref.current;
      el.innerHTML = HTML;
      return init(el, go);
    }, []);
    return React.createElement("section", { ref, className: "nh", "aria-label": "Natal 2026" });
  }
  window.NatalHero = NatalHero;
})();
