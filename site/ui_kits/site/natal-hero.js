/* Hero de Natal — panetones recheados sobre a neve, céu de Natal e Papai Noel de trenó.
   Componente React que monta um bloco com efeitos desenhados à mão (pisca-pisca, bolas de vidro, neve, trenó).
   Usado no HomeScreen quando a estação é Natal: React.createElement(window.NatalHero, { go }).
   Fotos: recortes com fundo transparente em /media/natal/. Para trocar por fotos novas, basta substituir os arquivos. */
(function () {
  const IMG = {
    trufado: "../../media/natal/chocotone-trufado.webp",
    tangerina: "../../media/natal/panetone-tangerina.webp",
    gotas: "../../media/natal/panetone-gotas.webp",
  };

  const CSS = `
.nh,.nh *{box-sizing:border-box}
.nh{--ease:cubic-bezier(.22,1,.36,1);position:relative;isolation:isolate;overflow:hidden;border-radius:28px;color:var(--creme-50);
  height:clamp(520px,calc(100svh - var(--nh-top,140px) - 30px),800px);
  display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr);gap:clamp(20px,3vw,48px);align-items:center;
  padding:clamp(64px,8vh,84px) clamp(28px,4.2vw,64px) 0;
  background:
    radial-gradient(70% 55% at 78% 12%,rgba(255,236,190,.16),transparent 60%),
    linear-gradient(180deg,#183524 0%,#24492F 45%,var(--natal-pinho-500,#2F5A3A) 100%);
  box-shadow:0 30px 60px -34px rgba(20,40,26,.55)}
.nh::before{content:"";position:absolute;inset:0;z-index:-3;pointer-events:none;opacity:.2;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}

/* céu */
.nh-stars{position:absolute;left:0;top:0;width:100%;height:55%;z-index:-3;pointer-events:none}
.nh-stars circle{animation:nhStar var(--t) ease-in-out var(--dl) infinite}
@keyframes nhStar{0%,100%{opacity:.25}50%{opacity:1}}
.nh-moon{position:absolute;z-index:-3;right:9%;top:clamp(58px,9vh,86px);width:clamp(64px,8vw,96px);aspect-ratio:1;border-radius:50%;
  background:radial-gradient(circle at 38% 36%,#FFFDF4 0%,#F7EBC9 55%,#E6D3A1 100%);
  box-shadow:0 0 40px 12px rgba(255,236,190,.22),0 0 120px 40px rgba(255,236,190,.12)}
.nh-moon::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 64% 60%,rgba(190,170,120,.35) 0 9%,transparent 10%),radial-gradient(circle at 40% 70%,rgba(190,170,120,.25) 0 6%,transparent 7%),radial-gradient(circle at 55% 30%,rgba(190,170,120,.2) 0 5%,transparent 6%)}
.nh-snow{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
.nh-ground{position:absolute;left:0;right:0;bottom:-1px;width:100%;height:clamp(70px,11vh,110px);z-index:-1;pointer-events:none}
.nh-up{opacity:0;transform:translateY(14px);animation:nhUp .9s var(--ease) var(--d,0s) forwards}
@keyframes nhUp{to{opacity:1;transform:none}}

/* pisca-pisca colorido */
.nh-lights{position:absolute;left:0;top:0;width:100%;height:50px;z-index:1;pointer-events:none;overflow:visible;transform-origin:50% 0;animation:nhSway 7s ease-in-out infinite}
@keyframes nhSway{0%,100%{transform:translateY(0) skewX(0)}50%{transform:translateY(1.5px) skewX(-.6deg)}}
.nh-lamp .on{transition:opacity .2s ease}
.nh-lamp.off .on{opacity:.1}
.nh-orn{position:absolute;top:12px;width:90px;height:150px;z-index:1;pointer-events:none;overflow:visible}
.nh-orn-m{display:none;position:absolute;top:12px;width:40px;height:70px;z-index:1;pointer-events:none;overflow:visible}
.nh-orn-m.l{left:2px}.nh-orn-m.r{right:2px}
.nh-swing{transform-box:view-box;animation:nhSwing 6s ease-in-out infinite}
@keyframes nhSwing{0%,100%{rotate:-2.4deg}50%{rotate:2.4deg}}

/* Papai Noel */
.nh-santa{position:absolute;left:0;top:0;width:clamp(190px,20vw,290px);height:auto;z-index:2;pointer-events:none;opacity:0;will-change:transform}
.nh-santa .la,.nh-santa .lb{animation:nhLeg .36s steps(1) infinite}
.nh-santa .lb{animation-delay:-.18s}
@keyframes nhLeg{0%{opacity:1}50%{opacity:0}}
.nh-santa .bob{animation:nhBob .72s ease-in-out infinite}
@keyframes nhBob{50%{transform:translateY(-2px)}}

/* texto */
.nh-copy{position:relative;z-index:3;display:flex;flex-direction:column;align-items:flex-start;min-width:0;max-width:560px;padding-bottom:clamp(40px,7vh,80px)}
.nh-kicker{display:inline-flex;align-items:center;gap:8px;margin:0 0 clamp(10px,1.6vh,16px);font:italic 500 clamp(17px,2.2vh,20px)/1.2 var(--font-serif);color:#E3C77E}
.nh-h1{margin:0;font-family:var(--font-serif);font-weight:500;font-size:clamp(38px,min(4.3vw,7vh),66px);line-height:.98;letter-spacing:-.02em;color:var(--creme-50)}
.nh-script{position:relative;display:inline-block;font-family:var(--font-script);font-weight:400;color:#E3C77E;font-size:1.3em;line-height:1.12;margin-left:-.16em;padding:0 .14em 0 .16em}
.nh-swash{position:absolute;left:8%;bottom:-.06em;width:90%;height:.28em;overflow:visible}
.nh-swash path{fill:none;stroke:#C9A24A;stroke-width:1.8;stroke-linecap:round;stroke-dasharray:420;stroke-dashoffset:420;animation:nhDraw 1.6s var(--ease) 1s forwards}
@keyframes nhDraw{to{stroke-dashoffset:0}}
.nh-p{margin:clamp(14px,2.4vh,22px) 0 0;max-width:450px;font-size:clamp(15px,min(1.2vw,2.1vh),17px);line-height:1.62;color:var(--creme-100);opacity:.92;text-wrap:pretty}
.nh-ctas{display:flex;align-items:center;gap:26px;margin-top:clamp(18px,3vh,30px);flex-wrap:nowrap}
.nh-btn{display:inline-flex;align-items:center;gap:12px;height:54px;padding:0 28px;border:0;border-radius:999px;cursor:pointer;white-space:nowrap;background:var(--magenta-500);color:#fff;font:800 16px var(--font-sans);box-shadow:0 10px 22px -12px rgba(80,0,25,.9);transition:background .25s,transform .25s var(--ease)}
.nh-btn:hover{background:var(--magenta-700);transform:translateY(-1px)}
.nh-btn svg{transition:transform .25s var(--ease)}.nh-btn:hover svg{transform:translateX(3px)}
.nh-link{position:relative;border:0;background:none;padding:6px 0;cursor:pointer;color:var(--creme-50);font:800 15px var(--font-sans);white-space:nowrap}
.nh-link::after{content:"";position:absolute;left:0;right:0;bottom:2px;height:1.5px;background:#C9A24A;transform-origin:right;transition:transform .35s var(--ease)}
.nh-link:hover::after{transform:scaleX(0)}
.nh-link .s,.nh-link .xs{display:none}

/* palco: panetones sobre a neve */
.nh-stage{position:relative;align-self:stretch;min-height:0;z-index:0}
.nh-trees{position:absolute;left:-4%;right:-4%;bottom:clamp(40px,6vh,64px);height:62%;width:108%;pointer-events:none}
.nh-trees .tl{animation:nhTw var(--t,2.6s) ease-in-out var(--dl,0s) infinite}
@keyframes nhTw{50%{opacity:.25}}
.nh-glow{position:absolute;left:18%;right:8%;bottom:14%;height:46%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,210,140,.45),transparent);filter:blur(18px);animation:nhBreath 5s ease-in-out infinite;pointer-events:none}
@keyframes nhBreath{50%{opacity:.6;transform:scale(.95)}}
.nh-pan{position:absolute;bottom:var(--b);left:var(--x);width:var(--w);border:0;padding:0;background:none;cursor:pointer;transform-origin:50% 100%;
  transition:filter .5s ease,transform .5s var(--ease);filter:brightness(.82) saturate(.9)}
.nh-pan img{display:block;width:100%;height:auto;filter:drop-shadow(0 18px 18px rgba(0,0,0,.45));animation:nhFloat 6s ease-in-out var(--fd,0s) infinite}
@keyframes nhFloat{50%{transform:translateY(-5px)}}
.nh-pan::after{content:"";position:absolute;left:8%;right:8%;bottom:-6px;height:16px;border-radius:50%;background:radial-gradient(closest-side,rgba(8,20,12,.55),transparent);z-index:-1}
.nh-pan.is-on{filter:none;transform:scale(1.03)}
.nh-pan:focus-visible{outline:3px solid #E3C77E;outline-offset:6px;border-radius:16px}
.nh-tag{position:absolute;top:clamp(96px,15vh,140px);left:0;width:clamp(190px,17vw,236px);padding:16px 18px 16px;border-radius:6px 16px 16px 6px;
  background:linear-gradient(180deg,#FFFAF0,#F6EBD6);color:#3B2A1E;box-shadow:0 16px 30px -14px rgba(0,0,0,.6);transform-origin:50% -40px;opacity:0;animation:nhTagIn .9s var(--ease) .7s forwards,nhTag 7s ease-in-out 1.6s infinite}
@keyframes nhTagIn{from{opacity:0;transform:translateY(-14px) rotate(-6deg)}to{opacity:1;transform:rotate(-3deg)}}
@keyframes nhTag{0%,100%{opacity:1;transform:rotate(-3deg)}50%{opacity:1;transform:rotate(-1deg)}}
.nh-tag::before{content:"";position:absolute;left:14px;top:14px;width:9px;height:9px;border-radius:50%;background:var(--natal-pinho-500,#2F5A3A);box-shadow:inset 0 1px 2px rgba(0,0,0,.4)}
.nh-tag::after{content:"";position:absolute;left:18px;bottom:100%;width:1.5px;height:clamp(60px,14vh,130px);background:linear-gradient(#C9A24A,#B98F38)}
.nh-tag .sw{transition:opacity .35s ease}.nh-tag.swap .sw{opacity:0}
.nh-tag-k{display:block;margin:0 0 4px 18px;font:800 11px var(--font-sans);letter-spacing:.12em;text-transform:uppercase;color:#A3134C}
.nh-tag-n{display:block;font:600 22px/1.1 var(--font-serif);color:#22442B}
.nh-tag-d{display:block;margin-top:6px;font:500 13px/1.45 var(--font-sans);color:#5A4636}
.nh-tag button{margin-top:12px;height:36px;padding:0 14px;border:0;border-radius:999px;background:#22442B;color:#fff;font:800 13px var(--font-sans);cursor:pointer}
.nh-tag button:hover{background:#2F5A3A}

@media (min-width:861px) and (max-height:780px){.nh-p{display:none}.nh-tag{display:none}}
@media (min-width:861px) and (max-width:1340px){.nh-link .l{display:none}.nh-link .s{display:inline}}
@media (min-width:861px) and (max-width:1180px){.nh-orn{display:none}.nh-tag{display:none}}

@media (max-width:860px){
  .nh{height:calc(100svh - var(--nh-top,120px) - 24px);min-height:520px;max-height:none;min-height:440px;border-radius:24px;grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto;align-items:stretch;gap:6px;padding:52px 18px 0}
  .nh-stage{order:-1}
  .nh-orn,.nh-tag,.nh-kicker{display:none}
  .nh-orn-m{display:block}
  .nh-moon{right:auto;left:50%;transform:translateX(-50%);top:58px;width:58px}
  .nh-trees{bottom:18px;height:70%}
  .nh-copy{max-width:none;padding-bottom:26px}
  .nh-h1{font-size:clamp(32px,min(9.2vw,5svh),44px)}
  .nh-p{font-size:14.5px;line-height:1.5;margin-top:10px}
  .nh-ctas{width:100%;gap:18px;margin-top:16px}
  .nh-btn{flex:1;justify-content:center;height:50px;padding:0 14px;font-size:15px}
  .nh-link .l,.nh-link .s{display:none}.nh-link .xs{display:inline}
  .nh-ground{height:64px}
}
@media (max-width:860px) and (max-height:760px){.nh-p{display:none}}
@media (prefers-reduced-motion:reduce){.nh *,.nh{animation-duration:.01ms!important;animation-iteration-count:1!important;transition:none!important}}
`;

  const ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* trenó: silhueta original — renas, rédeas douradas, trenó com Papai Noel e o saco de presentes */
  const deer = (x) => `<g transform="translate(${x} 0)">
      <g class="bob">
        <path d="M6 22c2-6 10-9 20-8 5 0 8-3 10-6l3 1c-1 4-3 7-7 9l1 3c-2 3-6 4-10 4-7 0-14-1-17-3z" fill="#1A1410"/>
        <path d="M36 8c1-3 3-5 5-6M38 9c3-2 5-2 7-1M37 7c0-3 1-5 0-7M40 4c2-2 4-2 6-1" stroke="#1A1410" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <circle cx="41" cy="11" r="1.6" fill="#E63A3A"/>
      </g>
      <g class="la" stroke="#1A1410" stroke-width="2.2" stroke-linecap="round"><path d="M10 24l-6 7M14 25l-2 8M26 24l4 8M30 23l8 5"/></g>
      <g class="lb" stroke="#1A1410" stroke-width="2.2" stroke-linecap="round"><path d="M10 24l-3 8M14 25l2 8M26 24l1 9M30 23l5 8"/></g>
    </g>`;
  const SANTA = `<svg class="nh-santa" viewBox="0 0 300 64" aria-hidden="true">
    <path d="M128 30 C150 34 168 32 182 30 M128 30 C108 28 92 26 74 22 M74 22 C58 20 44 18 26 18" stroke="#E3C77E" stroke-width="1" fill="none" opacity=".9"/>
    ${deer(0)}${deer(46)}${deer(92)}
    <g class="bob" style="animation-delay:-.2s">
      <path d="M186 22c10-6 26-8 44-6l-2 14c10 0 20-2 30-8l4 4c-8 10-22 16-40 16h-26c-6 0-10-4-10-10z" fill="#8E1328"/>
      <path d="M182 46c8 4 20 6 40 6 18 0 34-4 44-12" stroke="#E3C77E" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M196 44l-2 6M226 46l0 6M252 42l2 6" stroke="#E3C77E" stroke-width="1.6"/>
      <path d="M204 22c-2-8 2-14 8-16 6-2 11 1 12 6l-4 2c3 2 4 6 2 9z" fill="#C0272D"/>
      <path d="M205 9c3-5 9-8 15-6l6 2-4 4c-5-2-11-2-17 0z" fill="#C0272D"/>
      <circle cx="227" cy="5" r="3" fill="#FFF8EC"/>
      <path d="M204 12c5-2 12-2 17 0" stroke="#FFF8EC" stroke-width="3" stroke-linecap="round"/>
      <circle cx="213" cy="16" r="5" fill="#F2C9A8"/>
      <path d="M207 18c2 6 8 8 12 4" fill="#FFF8EC"/>
      <path d="M232 20c2-9 12-13 20-9 6 3 7 11 2 16z" fill="#5C3A1E"/>
      <path d="M244 12c-2-3-1-6 2-7" stroke="#E3C77E" stroke-width="1.6" fill="none"/>
    </g>
  </svg>`;

  const HTML = `
  <svg class="nh-stars" aria-hidden="true"></svg>
  <div class="nh-moon" aria-hidden="true"></div>
  <canvas class="nh-snow"></canvas>
  <svg class="nh-ground" viewBox="0 0 1200 110" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="nhSnowA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DCE6E1"/></linearGradient>
      <linearGradient id="nhSnowB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF3F0"/><stop offset="1" stop-color="#C5D3CC"/></linearGradient>
    </defs>
    <path d="M0 60C120 34 230 44 340 52S560 30 700 40s250 26 360 12 140-8 140-8V110H0z" fill="url(#nhSnowB)" opacity=".85"/>
    <path d="M0 80C140 58 280 70 420 76s300-20 440-14 220 18 340 4V110H0z" fill="url(#nhSnowA)"/>
    <path d="M0 80C140 58 280 70 420 76s300-20 440-14 220 18 340 4" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>
  </svg>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <radialGradient id="nhOR" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#E25866"/><stop offset=".5" stop-color="#9E1B2E"/><stop offset="1" stop-color="#4A0812"/></radialGradient>
    <radialGradient id="nhOG" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#F6E2A8"/><stop offset=".5" stop-color="#B98F38"/><stop offset="1" stop-color="#5E4615"/></radialGradient>
    <radialGradient id="nhOC" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#E9DFC9"/><stop offset="1" stop-color="#9A8D72"/></radialGradient>
    <linearGradient id="nhCapG" x1="0" x2="1"><stop offset="0" stop-color="#8C6A28"/><stop offset=".5" stop-color="#E5C77E"/><stop offset="1" stop-color="#7A5A1E"/></linearGradient>
  </defs></svg>
  <svg class="nh-lights" aria-hidden="true"></svg>
  <svg class="nh-orn" viewBox="0 0 90 150" aria-hidden="true"></svg>
  <svg class="nh-orn-m l" viewBox="0 0 40 70" aria-hidden="true"></svg>
  <svg class="nh-orn-m r" viewBox="0 0 40 70" aria-hidden="true"></svg>
  ${SANTA}
  <div class="nh-copy">
    <p class="nh-kicker nh-up" style="--d:.05s">Edição de Natal 2026</p>
    <h1 class="nh-h1 nh-up" style="--d:.12s">Panetones trufados,<br><span class="nh-script">bem recheados<svg class="nh-swash" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path d="M4 22C70 8 150 4 296 14"/></svg></span></h1>
    <p class="nh-p nh-up" style="--d:.25s">Chocotone com trufa de chocolate ao leite e panetone de tangerina com fermentação natural de 36 h. Feitos à mão, em pouca quantidade, para a sua ceia.</p>
    <div class="nh-ctas nh-up" style="--d:.35s">
      <button class="nh-btn" type="button" data-go="panetones">Ver panetones ${ARROW}</button>
      <button class="nh-link" type="button" data-go="gift"><span class="l">Montar caixa de presente</span><span class="s">Caixa de presente</span><span class="xs">Presentes</span></button>
    </div>
  </div>
  <div class="nh-stage">
    <svg class="nh-trees" aria-hidden="true"></svg>
    <div class="nh-glow"></div>
    <button class="nh-pan nh-up" type="button" data-k="2" style="--d:.55s;--x:0%;--w:32%;--b:clamp(48px,7.5vh,80px);--fd:-2s" aria-label="Panetone"><img src="${IMG.gotas}" alt=""></button>
    <button class="nh-pan nh-up" type="button" data-k="1" style="--d:.45s;--x:64%;--w:36%;--b:clamp(46px,7vh,76px);--fd:-4s"><img src="${IMG.tangerina}" alt="Panetone de Tangerina"></button>
    <button class="nh-pan nh-up is-on" type="button" data-k="0" style="--d:.3s;--x:16%;--w:70%;--b:clamp(22px,3.5vh,40px)"><img src="${IMG.trufado}" alt="Chocotone Trufado" fetchpriority="high"></button>
    <div class="nh-tag" aria-live="polite">
      <span class="nh-tag-k sw"></span>
      <span class="nh-tag-n sw"></span>
      <span class="nh-tag-d sw"></span>
      <button type="button">Ver detalhes</button>
    </div>
  </div>`;

  // produtos do cardápio para a etiqueta (sem preço)
  function featured() {
    const P = (window.FDT_PRODUCTS || []).filter((p) => p.active !== false);
    const by = (re) => P.find((p) => re.test(p.name));
    const tru = by(/trufad|chocotone/i),
      tan = by(/panetone de tangerina/i);
    return [
      { id: tru && tru.id, k: "Trufado", n: tru ? tru.name : "Chocotone Trufado", d: tru ? tru.description : "Massa de cacau recheada com trufa de chocolate ao leite." },
      { id: tan && tan.id, k: "Fermentação natural", n: tan ? tan.name : "Panetone de Tangerina", d: tan ? tan.description : "Fermentação natural de 36 h e casca de tangerina cristalizada na casa." },
    ];
  }

  function init(root, go) {
    const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const $ = (s) => root.querySelector(s);
    const offs = [],
      raf = [],
      timers = [];
    const on = (el, ev, fn) => (el.addEventListener(ev, fn), offs.push(() => el.removeEventListener(ev, fn)));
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

    root.querySelectorAll("[data-go]").forEach((b) => on(b, "click", () => (b.dataset.go === "panetones" ? go("catalog", "Panetones") : go("gift"))));

    // etiqueta + destaque do panetone
    const F = featured(),
      tag = $(".nh-tag"),
      pans = [...root.querySelectorAll(".nh-pan")];
    let cur = 0;
    function setTag(k, instant) {
      cur = k;
      pans.forEach((p) => p.classList.toggle("is-on", +p.dataset.k === k));
      const apply = () => {
        $(".nh-tag-k").textContent = F[k].k;
        $(".nh-tag-n").textContent = F[k].n;
        $(".nh-tag-d").textContent = F[k].d;
        tag.classList.remove("swap");
      };
      if (instant) return apply();
      tag.classList.add("swap");
      timers.push(setTimeout(apply, 350));
    }
    setTag(0, true);
    const openCur = () => (F[cur].id ? go("product", F[cur].id) : go("catalog", "Panetones"));
    on(tag.querySelector("button"), "click", openCur);
    pans.forEach((p) => {
      const k = Math.min(1, +p.dataset.k);
      on(p, "pointerenter", () => k !== cur && setTag(k));
      on(p, "click", () => (setTag(k, true), openCur()));
    });
    if (!RM) timers.push(setInterval(() => setTag(cur ? 0 : 1), 7000));

    // estrelas
    function buildStars() {
      seed = 5;
      const s = $(".nh-stars"),
        W = root.clientWidth,
        H = root.clientHeight * 0.55;
      s.setAttribute("viewBox", `0 0 ${W} ${H}`);
      let h = "";
      for (let k = 0; k < Math.round(W / 22); k++)
        h += `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(30 + rnd() * (H - 30)).toFixed(0)}" r="${(0.5 + rnd() * 1.2).toFixed(1)}" fill="#FFF6DC" style="--t:${(2 + rnd() * 4).toFixed(1)}s;--dl:${(-rnd() * 5).toFixed(1)}s"/>`;
      s.innerHTML = h;
    }

    // pisca-pisca colorido
    const COLORS = ["#FF5A4E", "#FFD166", "#5BD27A", "#FFF2C9", "#5AA9FF", "#FF8DB5"];
    const lamp = (x, y, r, rot, ci) => {
      const c = COLORS[ci % COLORS.length];
      return `<g class="nh-lamp" transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-r * 0.55}" y="${-r * 1.9}" width="${r * 1.1}" height="${r * 0.9}" rx="${r * 0.2}" fill="#2c2a22"/><g class="on"><circle r="${r * 4}" fill="${c}" opacity=".28"/><circle r="${r * 2.2}" fill="${c}" opacity=".35"/><ellipse rx="${r * 0.8}" ry="${r * 1.12}" fill="${c}"/><ellipse cx="${-r * 0.25}" cy="${-r * 0.35}" rx="${r * 0.25}" ry="${r * 0.4}" fill="#fff" opacity=".7"/></g></g>`;
    };
    function buildLights() {
      const svg = $(".nh-lights"),
        W = root.clientWidth,
        seg = W < 700 ? 96 : 132,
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
        for (const t of [0.2, 0.5, 0.8]) {
          const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
            y = (1 - t) * (1 - t) * 3 + 2 * (1 - t) * t * cy + t * t * 3,
            sx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx),
            sy = 2 * (1 - t) * (cy - 3) + 2 * t * (3 - cy);
          b += lamp(x.toFixed(1), (y + 6).toFixed(1), 3.4, (Math.atan2(sy, sx) * 57.3 * 0.4).toFixed(1), ci++);
        }
      }
      svg.innerHTML = `<path d="${d}" fill="none" stroke="#10201a" stroke-width="1.4"/>` + b;
    }
    // programas: corrida → alternado → cintilar → tudo pisca junto
    let mode = 0,
      tick = 0;
    function blink() {
      const L = root.querySelectorAll(".nh-lamp");
      tick++;
      if (tick % 44 === 0) mode = (mode + 1) % 4;
      L.forEach((el, k) => {
        let off;
        if (mode === 0) off = (k + tick) % 6 < 2;
        else if (mode === 1) off = (k + Math.floor(tick / 4)) % 2 === 0;
        else if (mode === 2) off = Math.random() < 0.14;
        else off = Math.floor(tick / 5) % 2 === 0;
        el.classList.toggle("off", off);
      });
    }

    // bolas de vidro
    const ball = (x, len, r, g, dl) => {
      const cy = len + r * 0.32 + r;
      return `<g class="nh-swing" style="transform-origin:${x}px 0;animation-delay:${dl}s"><line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="#B89448" stroke-width=".7"/><rect x="${x - r * 0.32}" y="${len - 1}" width="${r * 0.64}" height="${r * 0.42}" rx="${r * 0.08}" fill="url(#nhCapG)"/><circle cx="${x}" cy="${cy}" r="${r}" fill="url(#${g})"/><ellipse cx="${x - r * 0.38}" cy="${cy - r * 0.45}" rx="${r * 0.2}" ry="${r * 0.32}" fill="#fff" opacity=".55" transform="rotate(-25 ${x - r * 0.38} ${cy - r * 0.45})"/></g>`;
    };
    $(".nh-orn").innerHTML = ball(18, 60, 10, "nhOG", 0) + ball(48, 96, 13, "nhOR", -2.1) + ball(76, 36, 8.5, "nhOC", -3.7);
    $(".nh-orn-m.l").innerHTML = ball(14, 30, 10, "nhOR", -1) + ball(31, 12, 7, "nhOG", -3);
    $(".nh-orn-m.r").innerHTML = ball(9, 12, 7, "nhOC", -2) + ball(26, 30, 10, "nhOG", -4.2);
    const placeOrn = () => {
      const c = $(".nh-copy").getBoundingClientRect(),
        s = $(".nh-stage").getBoundingClientRect(),
        r = root.getBoundingClientRect();
      $(".nh-orn").style.left = Math.round((c.right + s.left) / 2 - r.left - 45) + "px";
    };

    // pinheiros nevados com luzinhas
    function buildTrees() {
      seed = 9;
      const s = $(".nh-trees"),
        W = s.clientWidth,
        H = s.clientHeight;
      if (!W) return;
      s.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const tree = (cx, h, shade) => {
        const w = h * 0.62,
          tiers = 4;
        let g = `<rect x="${cx - h * 0.03}" y="${H - h * 0.1}" width="${h * 0.06}" height="${h * 0.1}" fill="#3a2a1c"/>`;
        for (let k = 0; k < tiers; k++) {
          const top = H - h + (k * h * 0.78) / tiers,
            bot = top + h * 0.34,
            ww = (w * (k + 1.3)) / (tiers + 0.3);
          g += `<path d="M${cx} ${top}L${cx + ww / 2} ${bot}Q${cx} ${bot - h * 0.05} ${cx - ww / 2} ${bot}Z" fill="${shade}"/>`;
          g += `<path d="M${cx - ww * 0.36} ${bot - h * 0.03}Q${cx - ww * 0.18} ${bot - h * 0.07} ${cx} ${bot - h * 0.045}Q${cx + ww * 0.2} ${bot - h * 0.075} ${cx + ww * 0.4} ${bot - h * 0.025}" stroke="#F4F8F6" stroke-width="${Math.max(1.6, h * 0.016)}" fill="none" stroke-linecap="round" opacity=".75"/>`;
          for (let j = 0; j < 3; j++) {
            const lx = cx + (rnd() - 0.5) * ww * 0.7,
              ly = top + (bot - top) * (0.45 + rnd() * 0.45);
            g += `<circle class="tl" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="${(1.4 + rnd()).toFixed(1)}" fill="${COLORS[(rnd() * 4) | 0]}" style="--t:${(1.6 + rnd() * 2).toFixed(1)}s;--dl:${(-rnd() * 3).toFixed(1)}s"/>`;
          }
        }
        g += `<path d="M${cx} ${H - h - h * 0.07}l${h * 0.025} ${h * 0.05}h${h * 0.055}l-${h * 0.045} ${h * 0.035}l${h * 0.02} ${h * 0.055}l-${h * 0.055}-${h * 0.035}l-${h * 0.055} ${h * 0.035}l${h * 0.02}-${h * 0.055}l-${h * 0.045}-${h * 0.035}h${h * 0.055}z" fill="#F7D774"/>`;
        return g;
      };
      s.innerHTML = tree(W * 0.12, H * 0.62, "#183A24") + tree(W * 0.88, H * 0.8, "#163521") + tree(W * 0.5, H * 0.98, "#1B4128");
    }

    function layout() {
      buildStars();
      buildLights();
      buildTrees();
      placeOrn();
      blink();
    }
    layout();
    on(window, "resize", layout);
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => layout());
      ro.observe($(".nh-stage"));
      offs.push(() => ro.disconnect());
    }
    if (!RM) timers.push(setInterval(blink, 140));

    // neve + rastro do trenó (mesmo canvas)
    const cv = $(".nh-snow"),
      x = cv.getContext("2d");
    let W,
      H,
      P = [],
      T = [];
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
      { k: 0.48, r: [0.9, 1.5], vy: [0.3, 0.5], a: [0.45, 0.65], s: 0 },
      { k: 0.32, r: [1.6, 2.6], vy: [0.55, 0.85], a: [0.7, 0.9], s: 1 },
      { k: 0.16, r: [2.8, 4], vy: [0.95, 1.35], a: [0.85, 1], s: 2 },
      { k: 0.04, r: [10, 17], vy: [1.3, 1.8], a: [0.14, 0.24], s: 3 },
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
      const N = Math.round((W * H) / 3200);
      P = [];
      for (const L of LAY) for (let k = 0; k < N * L.k; k++) P.push(flake(L, false));
    }

    // voo do Papai Noel: entra pela direita, sobe em curva e sai pela esquerda, no céu acima do texto
    const santa = $(".nh-santa");
    const FLY = 9500,
      GAP = 16000;
    let flyStart = performance.now() + 2200;
    function santaAt(now) {
      const t = (now - flyStart) / FLY;
      if (t < 0 || t > 1) {
        santa.style.opacity = 0;
        if (t > 1) flyStart = now + GAP;
        return null;
      }
      const sw = santa.getBoundingClientRect().width || 240,
        sh = sw * (64 / 300),
        mob = W < 861;
      const px = W + 30 - t * (W + sw + 60);
      const low = mob ? 150 : Math.min(H * 0.34, 230),
        high = mob ? 62 : 26;
      const u = Math.max(0, Math.min(1, px / W));
      const py = high + (low - high) * Math.pow(u, 1.6) + Math.sin(t * 9) * 4;
      const slope = ((low - high) * 1.6 * Math.pow(Math.max(u, 0.001), 0.6)) / W;
      const ang = Math.atan(slope) * 57.3;
      santa.style.opacity = Math.min(1, t * 12, (1 - t) * 12);
      santa.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) rotate(${ang.toFixed(1)}deg)`;
      return { x: px + sw * 0.9, y: py + sh * 0.7 };
    }

    let tt = 0,
      last = performance.now();
    function frame(now) {
      const dt = Math.min(3, (now - last) / 16.7);
      last = now;
      tt += 0.004 * dt;
      const wind = Math.sin(tt) * 0.45 + Math.sin(tt * 2.3 + 1) * 0.2 + 0.15;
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
      const tail = santaAt(now);
      if (tail) for (let k = 0; k < 2; k++) T.push({ x: tail.x + Math.random() * 6, y: tail.y + (Math.random() - 0.5) * 6, l: 1, r: 1 + Math.random() * 2.2, vy: 0.2 + Math.random() * 0.4 });
      T = T.filter((p) => (p.l -= 0.012 * dt) > 0);
      for (const p of T) {
        p.y += p.vy * dt;
        x.globalAlpha = p.l;
        x.fillStyle = Math.random() < 0.5 ? "#FFE29A" : "#FFF6DC";
        x.beginPath();
        x.arc(p.x, p.y, p.r * p.l, 0, 6.283);
        x.fill();
      }
      x.globalAlpha = 1;
      if (!RM) raf[0] = requestAnimationFrame(frame);
    }
    sizeSnow();
    on(window, "resize", sizeSnow);
    raf[0] = requestAnimationFrame(frame);

    // para testes/visualização: window.__nhSanta() faz o trenó passar agora
    window.__nhSanta = () => (flyStart = performance.now());

    return () => {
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
    return React.createElement("section", { ref, className: "nh", "aria-label": "Panetones de Natal" });
  }
  window.NatalHero = NatalHero;
})();
