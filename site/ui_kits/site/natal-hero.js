/* Hero de Natal — cena noturna (céu, lua, floresta nevada, pisca-pisca) com Papai Noel de trenó
   e texto centralizado. Sem produtos: o hero apresenta a temporada e leva ao cardápio de Natal.
   Uso no HomeScreen quando a estação é Natal: React.createElement(window.NatalHero, { go }). */
(function () {
  const CSS = `
.nh,.nh *{box-sizing:border-box}
.nh{--ease:cubic-bezier(.22,1,.36,1);position:relative;isolation:isolate;overflow:hidden;border-radius:28px;color:var(--creme-50);
  height:clamp(520px,calc(100svh - var(--nh-top,140px) - 30px),820px);
  display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;
  padding:64px clamp(20px,5vw,72px) clamp(90px,15vh,150px);
  background:linear-gradient(180deg,#0E2216 0%,#16321F 38%,#21452D 70%,#2A5236 100%);
  box-shadow:0 30px 60px -34px rgba(20,40,26,.55)}
.nh::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.18;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.nh::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(120% 90% at 50% 40%,transparent 55%,rgba(6,16,10,.45) 100%)}
.nh-l{position:absolute;pointer-events:none}
.nh-par{transition:transform .8s var(--ease)}

/* céu */
.nh-stars{left:0;top:0;width:100%;height:65%;z-index:-8}
.nh-stars circle{animation:nhStar var(--t) ease-in-out var(--dl) infinite}
@keyframes nhStar{0%,100%{opacity:.2}50%{opacity:1}}
.nh-moon{z-index:-7;right:clamp(28px,6.5vw,96px);top:clamp(190px,27vh,250px);width:clamp(64px,7vw,100px);aspect-ratio:1;border-radius:50%;opacity:0;animation:nhFade 1.6s ease .2s forwards;
  background:radial-gradient(circle at 38% 36%,#FFFDF4 0%,#F7EBC9 55%,#E2CD98 100%);
  box-shadow:0 0 50px 14px rgba(255,236,190,.2),0 0 160px 60px rgba(255,236,190,.1)}
.nh-moon::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 64% 60%,rgba(190,170,120,.32) 0 9%,transparent 10%),radial-gradient(circle at 40% 70%,rgba(190,170,120,.22) 0 6%,transparent 7%),radial-gradient(circle at 55% 30%,rgba(190,170,120,.18) 0 5%,transparent 6%)}
@keyframes nhFade{to{opacity:1}}
.nh-warm{z-index:-6;left:50%;bottom:-10%;width:90%;height:55%;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(255,196,120,.22),transparent);filter:blur(10px)}
.nh-forest{left:-2%;width:104%;bottom:0;z-index:-5}
.nh-forest.far{height:clamp(150px,30vh,260px);z-index:-6;opacity:0;animation:nhRise 1.4s var(--ease) .2s forwards}
.nh-forest.near{height:clamp(110px,22vh,200px);opacity:0;animation:nhRise 1.4s var(--ease) .35s forwards}
@keyframes nhRise{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
.nh-forest .tl{animation:nhTw var(--t,2.6s) ease-in-out var(--dl,0s) infinite}
@keyframes nhTw{50%{opacity:.2}}
.nh-ground{left:0;right:0;bottom:-1px;width:100%;height:clamp(54px,9vh,90px);z-index:-4}
.nh-snow{left:0;top:0;width:100%;height:100%;z-index:-3}

/* pisca-pisca e bolas */
.nh-lights{left:0;top:0;width:100%;height:50px;z-index:1;overflow:visible;transform-origin:50% 0;animation:nhSway 7s ease-in-out infinite}
@keyframes nhSway{0%,100%{transform:translateY(0) skewX(0)}50%{transform:translateY(1.5px) skewX(-.6deg)}}
.nh-lamp .on{transition:opacity .2s ease}
.nh-lamp.off .on{opacity:.1}
.nh-orn{top:12px;width:90px;height:160px;z-index:1;overflow:visible}
.nh-orn.l{left:clamp(14px,4vw,64px)}.nh-orn.r{right:clamp(14px,4vw,64px)}
.nh-swing{transform-box:view-box;animation:nhSwing 6s ease-in-out infinite}
@keyframes nhSwing{0%,100%{rotate:-2.4deg}50%{rotate:2.4deg}}

/* Papai Noel */
.nh-santa{left:0;top:0;width:clamp(170px,18vw,270px);height:auto;z-index:0;opacity:0;will-change:transform}
.nh-santa .la,.nh-santa .lb{animation:nhLeg .36s steps(1) infinite}
.nh-santa .lb{animation-delay:-.18s}
@keyframes nhLeg{0%{opacity:1}50%{opacity:0}}
.nh-santa .bob{animation:nhBob .72s ease-in-out infinite}
@keyframes nhBob{50%{transform:translateY(-2px)}}

/* texto */
.nh-copy{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;max-width:780px}
.nh-copy::before{content:"";position:absolute;inset:-12% -14%;z-index:-1;border-radius:50%;background:radial-gradient(closest-side,rgba(8,22,13,.55),transparent);filter:blur(6px)}
.nh-up{opacity:0;transform:translateY(16px);animation:nhUp 1s var(--ease) var(--d,0s) forwards}
@keyframes nhUp{to{opacity:1;transform:none}}
.nh-logo{display:flex;align-items:center;gap:12px;margin:0 0 clamp(16px,2.8vh,26px);line-height:0;filter:drop-shadow(0 4px 10px rgba(0,0,0,.35))}
.nh-seal{z-index:0;left:clamp(28px,6.5vw,96px);top:calc(50% + 6px);width:clamp(96px,9vw,130px);opacity:0;animation:nhSealIn 1.2s var(--ease) .6s forwards}
.nh-seal>span{display:block;width:100%!important;height:auto!important;filter:drop-shadow(0 12px 20px rgba(0,0,0,.4));animation:nhSealFloat 7s ease-in-out 2s infinite}
@keyframes nhSealIn{from{opacity:0;transform:rotate(-24deg) scale(.7)}to{opacity:1;transform:rotate(-8deg)}}
@keyframes nhSealFloat{50%{translate:0 -7px}}
.nh-music{position:absolute;left:16px;bottom:16px;z-index:5;display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 16px 0 12px;border-radius:999px;cursor:pointer;
  border:1px solid rgba(245,235,211,.35);background:rgba(10,24,15,.45);backdrop-filter:blur(8px);color:var(--creme-50);font:800 13px var(--font-sans)}
.nh-music:hover{background:rgba(10,24,15,.6)}
.nh-music .eq{display:inline-flex;align-items:flex-end;gap:2px;height:14px}
.nh-music .eq i{width:3px;height:30%;border-radius:2px;background:#E3C77E}
.nh-music.on .eq i{animation:nhEq .9s ease-in-out infinite}
.nh-music.on .eq i:nth-child(2){animation-delay:-.3s}.nh-music.on .eq i:nth-child(3){animation-delay:-.6s}
@keyframes nhEq{0%,100%{height:25%}50%{height:100%}}
/* revelação das seções ao rolar */
.nh-rv{opacity:0;transform:translateY(40px) scale(.985);filter:blur(6px);transition:opacity .9s cubic-bezier(.22,1,.36,1),transform 1.1s cubic-bezier(.22,1,.36,1),filter .9s ease}
.nh-rv.in{opacity:1;transform:none;filter:none}
.nh-rv-i{opacity:0;transform:translateY(26px);transition:opacity .8s cubic-bezier(.22,1,.36,1),transform .9s cubic-bezier(.22,1,.36,1);transition-delay:var(--rd,0s)}
.nh-rv.in .nh-rv-i{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.nh-rv,.nh-rv-i{opacity:1!important;transform:none!important;filter:none!important}}
.nh-h1{margin:0;font-family:var(--font-serif);font-weight:500;font-size:clamp(42px,min(5.8vw,9vh),92px);line-height:.95;letter-spacing:-.025em;color:var(--creme-50);text-wrap:balance}
.nh-script{position:relative;display:inline-block;font-family:var(--font-script);font-weight:400;color:#E9CF8A;font-size:1.22em;line-height:1.15;padding:0 .16em}
.nh-p{margin:clamp(16px,2.6vh,26px) 0 0;max-width:540px;font-size:clamp(15px,min(1.25vw,2.2vh),18px);line-height:1.62;color:var(--creme-100);opacity:.9;text-wrap:pretty}
.nh-ctas{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:clamp(22px,3.6vh,34px)}
.nh-btn{display:inline-flex;align-items:center;gap:12px;height:56px;padding:0 30px;border:0;border-radius:999px;cursor:pointer;white-space:nowrap;background:var(--magenta-500);color:#fff;font:800 16px var(--font-sans);box-shadow:0 14px 28px -14px rgba(80,0,25,.95);transition:background .25s,transform .25s var(--ease)}
.nh-btn:hover{background:var(--magenta-700);transform:translateY(-1px)}
.nh-btn svg{transition:transform .25s var(--ease)}.nh-btn:hover svg{transform:translateX(3px)}
.nh-ghost{display:inline-flex;align-items:center;gap:10px;height:56px;padding:0 26px;border-radius:999px;cursor:pointer;white-space:nowrap;background:rgba(255,250,242,.06);border:1px solid rgba(245,235,211,.35);color:var(--creme-50);font:800 15px var(--font-sans);backdrop-filter:blur(6px);transition:background .25s,border-color .25s}
.nh-ghost:hover{background:rgba(255,250,242,.12);border-color:rgba(227,199,126,.7)}
.nh-ghost svg{color:#E3C77E}
.nh-ghost .s{display:none}
.nh-vals{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 18px;margin:clamp(22px,3.6vh,34px) 0 0;padding:0;list-style:none;font:700 12px var(--font-sans);letter-spacing:.14em;text-transform:uppercase;color:var(--creme-100);opacity:.78}
.nh-vals li{display:inline-flex;align-items:center;gap:18px}
.nh-vals li+li::before{content:"✦";font-size:9px;color:#C9A24A;letter-spacing:0}

@media (min-width:861px) and (max-height:760px){.nh-p{display:none}}
@media (max-width:860px){
  .nh{height:calc(100svh - var(--nh-top,120px) - 24px);min-height:460px;max-height:none;border-radius:24px;padding:60px 20px 84px;justify-content:flex-end}
  .nh-orn{width:44px;height:80px}.nh-orn.l{left:6px}.nh-orn.r{right:6px}
  .nh-moon,.nh-logo{display:none}
  .nh-seal{left:50%;margin-left:-38px;top:54px;width:76px}
  .nh-music{left:12px;bottom:12px;height:38px;padding:0 12px 0 10px}.nh-music .t{display:none}
  .nh-kicker{font-size:11px;letter-spacing:.2em}
  .nh-h1{font-size:clamp(38px,min(11vw,6.4svh),54px)}
  .nh-p{font-size:15px;line-height:1.55}
  .nh-ctas{flex-direction:column;align-items:stretch;width:100%;max-width:340px;gap:10px}
  .nh-btn,.nh-ghost{justify-content:center;height:52px}
  .nh-ghost .l{display:none}.nh-ghost .s{display:inline}
  .nh-vals{font-size:10.5px;letter-spacing:.1em;gap:4px 12px}.nh-vals li{gap:12px}
}
@media (max-width:860px) and (max-height:900px){.nh-p{display:none}}
@media (max-width:860px) and (max-height:720px){.nh-seal{width:58px;margin-left:-29px;top:50px}}
@media (max-width:860px) and (max-height:700px){.nh-vals{display:none}}
@media (prefers-reduced-motion:reduce){.nh *,.nh{animation-duration:.01ms!important;animation-iteration-count:1!important;transition:none!important}}
`;

  const ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const GIFT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1.5S10 8 12 8zm0 0c2-4 6-4 6-1.5S14 8 12 8z"/></svg>';

  /* trenó: silhueta original — renas com rédeas douradas, trenó vermelho e Papai Noel com o saco de presentes */
  const deer = (x) => `<g transform="translate(${x} 0)">
      <g class="bob">
        <path d="M6 22c2-6 10-9 20-8 5 0 8-3 10-6l3 1c-1 4-3 7-7 9l1 3c-2 3-6 4-10 4-7 0-14-1-17-3z" fill="#120E0B"/>
        <path d="M36 8c1-3 3-5 5-6M38 9c3-2 5-2 7-1M37 7c0-3 1-5 0-7M40 4c2-2 4-2 6-1" stroke="#120E0B" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <circle cx="41" cy="11" r="1.6" fill="#E63A3A"/>
      </g>
      <g class="la" stroke="#120E0B" stroke-width="2.2" stroke-linecap="round"><path d="M10 24l-6 7M14 25l-2 8M26 24l4 8M30 23l8 5"/></g>
      <g class="lb" stroke="#120E0B" stroke-width="2.2" stroke-linecap="round"><path d="M10 24l-3 8M14 25l2 8M26 24l1 9M30 23l5 8"/></g>
    </g>`;
  const SANTA = `<svg class="nh-l nh-santa" viewBox="0 0 300 64" aria-hidden="true">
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
  <svg class="nh-l nh-stars" aria-hidden="true"></svg>
  <div class="nh-l nh-moon nh-par" data-depth="6" aria-hidden="true"></div>
  <div class="nh-l nh-warm" aria-hidden="true"></div>
  <svg class="nh-l nh-forest far" preserveAspectRatio="none" aria-hidden="true"></svg>
  <svg class="nh-l nh-forest near" preserveAspectRatio="none" aria-hidden="true"></svg>
  <svg class="nh-l nh-ground" viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="nhSnowA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D9E4DE"/></linearGradient>
      <linearGradient id="nhSnowB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8EFEB"/><stop offset="1" stop-color="#BFCFC7"/></linearGradient>
    </defs>
    <path d="M0 40C150 22 300 34 450 38S750 20 900 28s220 18 300 6V90H0z" fill="url(#nhSnowB)"/>
    <path d="M0 62C180 44 360 58 540 60s380-22 520-14 120 10 140 6V90H0z" fill="url(#nhSnowA)"/>
  </svg>
  <canvas class="nh-l nh-snow"></canvas>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <radialGradient id="nhOR" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#E25866"/><stop offset=".5" stop-color="#9E1B2E"/><stop offset="1" stop-color="#4A0812"/></radialGradient>
    <radialGradient id="nhOG" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#F6E2A8"/><stop offset=".5" stop-color="#B98F38"/><stop offset="1" stop-color="#5E4615"/></radialGradient>
    <radialGradient id="nhOC" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#E9DFC9"/><stop offset="1" stop-color="#9A8D72"/></radialGradient>
    <linearGradient id="nhCapG" x1="0" x2="1"><stop offset="0" stop-color="#8C6A28"/><stop offset=".5" stop-color="#E5C77E"/><stop offset="1" stop-color="#7A5A1E"/></linearGradient>
  </defs></svg>
  ${SANTA}
  <div class="nh-l nh-seal" aria-hidden="true"></div>
  <button class="nh-music" type="button" aria-pressed="false" aria-label="Tocar música de Natal"><span class="eq"><i></i><i></i><i></i></span><span class="t">Música de Natal</span></button>
  <svg class="nh-l nh-lights" aria-hidden="true"></svg>
  <svg class="nh-l nh-orn l" viewBox="0 0 90 160" aria-hidden="true"></svg>
  <svg class="nh-l nh-orn r" viewBox="0 0 90 160" aria-hidden="true"></svg>
  <div class="nh-copy">
    <div class="nh-logo nh-up" style="--d:.1s"><span class="sb"></span><span class="lt"></span></div>
    <h1 class="nh-h1 nh-up" style="--d:.2s">Um Natal mais doce,<br><span class="nh-script">feito à mão</span></h1>
    <p class="nh-p nh-up" style="--d:.35s">Panetones de fermentação natural, chocotone trufado, sobremesas com especiarias e caixas de presente para a sua ceia.</p>
    <div class="nh-ctas nh-up" style="--d:.45s">
      <button class="nh-btn" type="button" data-go="natal">Ver cardápio de Natal ${ARROW}</button>
      <button class="nh-ghost" type="button" data-go="gift">${GIFT}<span class="l">Montar caixa de presente</span><span class="s">Caixa de presente</span></button>
    </div>
    <ul class="nh-vals nh-up" style="--d:.6s"><li>Fermentação natural</li><li>Feito em pouca quantidade</li><li>Entrega em Porto Velho</li></ul>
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

    // estrelas
    function buildStars() {
      seed = 5;
      const s = $(".nh-stars"),
        W = root.clientWidth,
        H = root.clientHeight * 0.65;
      s.setAttribute("viewBox", `0 0 ${W} ${H}`);
      let h = "";
      for (let k = 0; k < Math.round(W / 16); k++)
        h += `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(40 + rnd() * (H - 40)).toFixed(0)}" r="${(0.4 + rnd() * 1.1).toFixed(1)}" fill="#FFF6DC" style="--t:${(2 + rnd() * 4).toFixed(1)}s;--dl:${(-rnd() * 5).toFixed(1)}s"/>`;
      s.innerHTML = h;
    }

    // floresta em silhueta (duas camadas), com neve nas pontas e luzinhas discretas
    const TL = ["#FFD98A", "#FF7A6B", "#FFF2C9"];
    function buildForest(el, n, hMin, hMax, color, snowA, lights) {
      const W = el.clientWidth,
        H = el.clientHeight;
      if (!W) return;
      el.setAttribute("viewBox", `0 0 ${W} ${H}`);
      let g = "",
        x = -20;
      while (x < W + 20) {
        const cx = x + rnd() * 10,
          center = Math.abs(cx / W - 0.5) < 0.18,
          h = (hMin + rnd() * (hMax - hMin)) * (center ? 0.72 : 1) * H,
          w = h * (0.42 + rnd() * 0.1),
          tiers = 4;
        let d = "";
        for (let k = 0; k < tiers; k++) {
          const top = H - h + (k * h * 0.2),
            bot = top + h * 0.38,
            ww = (w * (k + 1.4)) / (tiers + 0.4);
          d += `M${cx} ${top}Q${cx + ww * 0.12} ${top + h * 0.2} ${cx + ww / 2} ${bot}L${cx - ww / 2} ${bot}Q${cx - ww * 0.12} ${top + h * 0.2} ${cx} ${top}Z`;
          if (false && snowA) g += `<path d="M${cx - ww * 0.32} ${bot - h * 0.025}Q${cx} ${bot - h * 0.07} ${cx + ww * 0.34} ${bot - h * 0.02}" stroke="#F2F6F4" stroke-width="${Math.max(1.4, h * 0.014)}" fill="none" stroke-linecap="round" opacity="${snowA}"/>`;
          if (lights && rnd() < 0.55) g += `<circle class="tl" cx="${(cx + (rnd() - 0.5) * ww * 0.6).toFixed(1)}" cy="${(top + h * (0.24 + rnd() * 0.1)).toFixed(1)}" r="${(1.1 + rnd() * 0.8).toFixed(1)}" fill="${TL[(rnd() * 3) | 0]}" style="--t:${(1.6 + rnd() * 2.4).toFixed(1)}s;--dl:${(-rnd() * 3).toFixed(1)}s"/>`;
        }
        g = `<path d="${d}" fill="${color}"/><rect x="${cx - h * 0.025}" y="${H - h * 0.12}" width="${h * 0.05}" height="${h * 0.12}" fill="${color}"/>` + g;
        x += w * (0.55 + rnd() * 0.5) * (center ? 1.8 : 1);
      }
      el.innerHTML = g;
    }

    // pisca-pisca: lâmpadas coloridas com programas (corrida, alternado, cintilar, todas juntas)
    const COLORS = ["#FF5A4E", "#FFD166", "#5BD27A", "#FFF2C9", "#5AA9FF", "#FF8DB5"];
    const lamp = (x, y, r, rot, ci) => {
      const c = COLORS[ci % COLORS.length];
      return `<g class="nh-lamp" transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-r * 0.55}" y="${-r * 1.9}" width="${r * 1.1}" height="${r * 0.9}" rx="${r * 0.2}" fill="#26241d"/><g class="on"><circle r="${r * 4}" fill="${c}" opacity=".25"/><circle r="${r * 2.2}" fill="${c}" opacity=".35"/><ellipse rx="${r * 0.8}" ry="${r * 1.12}" fill="${c}"/><ellipse cx="${-r * 0.25}" cy="${-r * 0.35}" rx="${r * 0.25}" ry="${r * 0.4}" fill="#fff" opacity=".7"/></g></g>`;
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
      svg.innerHTML = `<path d="${d}" fill="none" stroke="#0b1710" stroke-width="1.4"/>` + b;
    }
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

    // bolas de vidro nos cantos
    const ball = (x, len, r, g, dl) => {
      const cy = len + r * 0.32 + r;
      return `<g class="nh-swing" style="transform-origin:${x}px 0;animation-delay:${dl}s"><line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="#B89448" stroke-width=".7"/><rect x="${x - r * 0.32}" y="${len - 1}" width="${r * 0.64}" height="${r * 0.42}" rx="${r * 0.08}" fill="url(#nhCapG)"/><circle cx="${x}" cy="${cy}" r="${r}" fill="url(#${g})"/><ellipse cx="${x - r * 0.38}" cy="${cy - r * 0.45}" rx="${r * 0.2}" ry="${r * 0.32}" fill="#fff" opacity=".55" transform="rotate(-25 ${x - r * 0.38} ${cy - r * 0.45})"/></g>`;
    };
    $(".nh-orn.l").innerHTML = ball(20, 70, 11, "nhOR", 0) + ball(52, 108, 14, "nhOG", -2.1) + ball(78, 40, 8.5, "nhOC", -3.7);
    $(".nh-orn.r").innerHTML = ball(12, 40, 8.5, "nhOC", -1.2) + ball(40, 104, 14, "nhOR", -3.1) + ball(72, 66, 11, "nhOG", -0.6);

    function layout() {
      buildStars();
      seed = 21;
      buildForest($(".nh-forest.far"), 0, 0.45, 0.95, "#1F4330", 0.35, false);
      seed = 33;
      buildForest($(".nh-forest.near"), 0, 0.5, 1, "#0F2417", 0.6, true);
      buildLights();
      blink();
    }
    layout();
    on(window, "resize", layout);
    if (!RM) timers.push(setInterval(blink, 140));

    // profundidade suave ao mover o mouse (lua e florestas)
    if (!RM && !matchMedia("(hover:none)").matches) {
      const par = [...root.querySelectorAll(".nh-par")];
      on(root, "pointermove", (e) => {
        const r = root.getBoundingClientRect(),
          dx = (e.clientX - r.left) / r.width - 0.5,
          dy = (e.clientY - r.top) / r.height - 0.5;
        par.forEach((el) => {
          const k = +el.dataset.depth;
          el.style.translate = `${(-dx * k).toFixed(1)}px ${(-dy * k * 0.5).toFixed(1)}px`;
        });
      });
    }

    // neve em camadas + rastro do trenó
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
      { k: 0.5, r: [0.8, 1.4], vy: [0.3, 0.5], a: [0.4, 0.6], s: 0 },
      { k: 0.32, r: [1.5, 2.4], vy: [0.55, 0.85], a: [0.65, 0.85], s: 1 },
      { k: 0.15, r: [2.6, 3.8], vy: [0.95, 1.35], a: [0.8, 1], s: 2 },
      { k: 0.03, r: [10, 16], vy: [1.3, 1.8], a: [0.12, 0.2], s: 3 },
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
      const N = Math.round((W * H) / 3600);
      P = [];
      for (const L of LAY) for (let k = 0; k < N * L.k; k++) P.push(flake(L, false));
    }

    // Papai Noel: entra pela direita passando na frente da lua e sobe saindo pela esquerda
    const santa = $(".nh-santa"),
      moon = $(".nh-moon");
    const FLY = 10000,
      GAP = 15000;
    let flyStart = performance.now() + 2400;
    function santaAt(now) {
      const t = (now - flyStart) / FLY;
      if (t < 0 || t > 1) {
        santa.style.opacity = 0;
        if (t > 1) flyStart = now + GAP;
        return null;
      }
      const sw = santa.getBoundingClientRect().width || 220,
        sh = sw * (64 / 300),
        mob = W < 861;
      const px = W + 30 - t * (W + sw + 60);
      const mr = moon.getBoundingClientRect(),
        rr0 = root.getBoundingClientRect();
      const low = mob ? 96 : mr.top - rr0.top + mr.height * 0.25,
        high = mob ? 50 : 52;
      const u = Math.max(0, Math.min(1, px / W));
      const py = high + (low - high) * Math.pow(u, 1.5) + Math.sin(t * 9) * 3;
      const slope = ((low - high) * 1.5 * Math.pow(Math.max(u, 0.001), 0.5)) / W;
      santa.style.opacity = Math.min(1, t * 12, (1 - t) * 12);
      santa.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) rotate(${(Math.atan(slope) * 57.3).toFixed(1)}deg)`;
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
      if (tail) for (let k = 0; k < 2; k++) T.push({ x: tail.x + Math.random() * 6, y: tail.y + (Math.random() - 0.5) * 6, l: 1, r: 1 + Math.random() * 2, vy: 0.2 + Math.random() * 0.4 });
      T = T.filter((p) => (p.l -= 0.012 * dt) > 0);
      for (const p of T) {
        p.y += p.vy * dt;
        x.globalAlpha = p.l;
        x.fillStyle = p.r > 2 ? "#FFE29A" : "#FFF6DC";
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

    // para testes: window.__nhSanta() faz o trenó passar agora
    window.__nhSanta = () => (flyStart = performance.now());

    // logo e selo da casa (componentes do design system)
    const DS = window.FlorDeTangerinaDesignSystem_d2b2d4 || {},
      roots = [];
    const mount = (el, node) => {
      if (!el || !DS.Logo || !window.ReactDOM || !ReactDOM.createRoot) return;
      const r = ReactDOM.createRoot(el);
      r.render(node);
      roots.push(r);
    };
    mount($(".nh-logo .sb"), React.createElement(DS.Logo, { variant: "simbolo", height: 40 }));
    mount($(".nh-logo .lt"), React.createElement(DS.Logo, { variant: "logotipo", height: 34, style: { "--lg-ink": "#FFF6E6", "--lg-center": "#F5B83D" } }));
    mount($(".nh-seal"), React.createElement(DS.Logo, { variant: "selo-natal", height: 140 }));

    // transição ao rolar: a cena ganha profundidade e o texto se afasta suavemente
    const copy = $(".nh-copy"),
      moonEl = $(".nh-moon"),
      far = $(".nh-forest.far"),
      near = $(".nh-forest.near"),
      ground = $(".nh-ground"),
      sealEl = $(".nh-seal");
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const r = root.getBoundingClientRect(),
          p = Math.max(0, Math.min(1, -r.top / (r.height * 0.9)));
        root.style.transform = `scale(${(1 - p * 0.07).toFixed(4)})`;
        root.style.borderRadius = 28 + p * 30 + "px";
        root.style.filter = `brightness(${(1 - p * 0.35).toFixed(3)})`;
        copy.style.transform = `translateY(${(p * -90).toFixed(1)}px) scale(${(1 - p * 0.06).toFixed(4)})`;
        copy.style.opacity = Math.max(0, 1 - p * 1.6).toFixed(3);
        copy.style.filter = `blur(${(p * 8).toFixed(2)}px)`;
        moonEl.style.transform = `translateY(${(p * 120).toFixed(1)}px)`;
        sealEl.style.translate = `0 ${(p * -60).toFixed(1)}px`;
        sealEl.style.rotate = `${(p * -20).toFixed(1)}deg`;
        far.style.translate = `0 ${(p * -40).toFixed(1)}px`;
        near.style.translate = `0 ${(p * -90).toFixed(1)}px`;
        near.style.scale = (1 + p * 0.08).toFixed(3);
        ground.style.transform = `translateY(${(p * -50).toFixed(1)}px) scaleY(${(1 + p * 0.8).toFixed(3)})`;
        ground.style.transformOrigin = "50% 100%";
      });
    }
    if (!RM) {
      root.style.transformOrigin = "50% 0";
      root.style.willChange = "transform";
      on(window, "scroll", onScroll, { passive: true });
      onScroll();
    }

    // revelação das seções seguintes ao entrarem na tela
    let io = null;
    if (!RM && "IntersectionObserver" in window) {
      const page = root.closest(".hm") || document;
      const secs = [...page.querySelectorAll(":scope > .hm-sec")].filter((x) => !x.contains(root));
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

    // música de Natal: "Jingle Bells" (domínio público) tocada com sinos sintetizados (Web Audio)
    const btn = $(".nh-music"),
      KEY = "fdt-musica-natal";
    const pref = () => {
      try {
        return localStorage.getItem(KEY);
      } catch (e) {
        return null;
      }
    };
    const savePref = (v) => {
      try {
        localStorage.setItem(KEY, v);
      } catch (e) {}
    };
    let ac = null,
      master = null,
      playing = false,
      nextT = 0,
      step = 0,
      sched = null;
    const F = (n) => 440 * Math.pow(2, (n - 69) / 12); // MIDI → Hz
    // melodia (nota MIDI, duração em tempos)
    const A = [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4]];
    const B1 = [[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[76,1],[74,1],[74,1],[76,1],[74,2],[79,2]];
    const B2 = [[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[79,1],[79,1],[77,1],[74,1],[72,4]];
    const SONG = [...A, ...B1, ...A, ...B2];
    const BASS = [48, 48, 48, 48, 53, 48, 50, 43, 48, 48, 48, 48, 53, 48, 43, 48]; // um acorde por compasso
    const BEAT = 60 / 132;
    function bell(t, f, v) {
      [1, 2.76, 5.4].forEach((m, i) => {
        const o = ac.createOscillator(),
          g = ac.createGain();
        o.type = "sine";
        o.frequency.value = f * m;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(v / (i + 1.5), t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (i ? 0.5 : 1.3));
        o.connect(g).connect(master);
        o.start(t);
        o.stop(t + 1.4);
      });
    }
    function bass(t, f, d) {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.type = "triangle";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + d + 0.05);
    }
    let noiseBuf = null;
    function jingle(t, v) {
      if (!noiseBuf) {
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.2, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3);
      }
      const n = ac.createBufferSource(),
        hp = ac.createBiquadFilter(),
        g = ac.createGain();
      n.buffer = noiseBuf;
      hp.type = "highpass";
      hp.frequency.value = 7000;
      g.gain.value = v;
      n.connect(hp).connect(g).connect(master);
      n.start(t);
    }
    let beatPos = 0;
    function schedule() {
      while (nextT < ac.currentTime + 0.4) {
        const [n, d] = SONG[step];
        bell(nextT, F(n), 0.22);
        const bar = Math.floor(beatPos / 4) % 16;
        for (let b = 0; b < d; b += 0.5) {
          const pos = beatPos + b;
          if (Math.abs(pos % 1) < 1e-6) jingle(nextT + b * BEAT, pos % 2 ? 0.05 : 0.08);
          if (Math.abs(pos % 2) < 1e-6) bass(nextT + b * BEAT, F(BASS[Math.floor(pos / 4) % 16]), BEAT * 1.8);
        }
        nextT += d * BEAT;
        beatPos += d;
        step = (step + 1) % SONG.length;
        if (step === 0) {
          beatPos = 0;
          nextT += BEAT * 2; // respiro entre as voltas
        }
      }
    }
    function start() {
      if (playing) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        return;
      }
      if (!master) {
        master = ac.createGain();
        master.gain.value = 0.0001;
        master.connect(ac.destination);
      }
      ac.resume();
      master.gain.cancelScheduledValues(ac.currentTime);
      master.gain.setTargetAtTime(0.5, ac.currentTime, 0.6);
      nextT = ac.currentTime + 0.1;
      step = 0;
      beatPos = 0;
      schedule();
      sched = setInterval(schedule, 120);
      playing = true;
      btn.classList.add("on");
      btn.setAttribute("aria-pressed", "true");
      btn.setAttribute("aria-label", "Pausar música de Natal");
    }
    function stop() {
      if (!playing) return;
      clearInterval(sched);
      master.gain.setTargetAtTime(0.0001, ac.currentTime, 0.15);
      playing = false;
      btn.classList.remove("on");
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-label", "Tocar música de Natal");
    }
    on(btn, "click", (e) => {
      e.stopPropagation();
      playing ? (stop(), savePref("off")) : (start(), savePref("on"));
    });
    // o navegador só deixa tocar som depois de um toque/clique: começa no primeiro, se a pessoa não desligou antes
    const firstTouch = (e) => {
      if (e && btn.contains(e.target)) return;
      ["pointerdown", "keydown", "touchstart"].forEach((ev) => window.removeEventListener(ev, firstTouch, true));
      if (pref() !== "off") start();
    };
    if (!RM) ["pointerdown", "keydown", "touchstart"].forEach((ev) => on(window, ev, firstTouch, true));

    return () => {
      stop();
      ac && ac.close && ac.close();
      io && io.disconnect();
      roots.forEach((r) => r.unmount());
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
