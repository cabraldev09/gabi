/* Hero de Natal — panetones em destaque.
   Componente React que monta um bloco com efeitos feitos à mão (fio de luzes, guirlanda, bolas de vidro, neve).
   Usado no HomeScreen quando a estação é Natal: React.createElement(window.NatalHero, { go }). */
(function () {
  const U = (id, w, h) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=80&auto=format`;
  // fotos de clima (Unsplash, licença livre) — trocar pelas fotos da casa quando houver
  const MOOD = {
    tangerina: U("1762304887845-0eef96543910", 900, 1216),
    trio: U("1762304887621-3c7b0589360e", 520, 720),
    escuro: U("1636628040211-7d15f57c230e", 520, 720),
  };

  const CSS = `
.nh,.nh *{box-sizing:border-box}
.nh{--ease:cubic-bezier(.22,1,.36,1);position:relative;isolation:isolate;overflow:hidden;border-radius:28px;color:var(--creme-50);
  height:clamp(520px,calc(100svh - var(--nh-top,140px) - 30px),800px);
  display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:clamp(24px,3.4vw,56px);align-items:center;
  padding:clamp(58px,7.5vh,78px) clamp(28px,4.2vw,64px) clamp(28px,4.4vh,48px);
  background:radial-gradient(90% 60% at 50% -10%,rgba(255,214,140,.10),transparent 60%),radial-gradient(120% 90% at 100% 100%,#152B1C,transparent 60%),var(--natal-pinho-500,#2F5A3A);
  box-shadow:0 30px 60px -34px rgba(20,40,26,.55)}
.nh::before{content:"";position:absolute;inset:0;z-index:-2;pointer-events:none;opacity:.22;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.nh-snow{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
.nh-bokeh{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
.nh-bokeh i{position:absolute;border-radius:50%;background:radial-gradient(circle,rgba(255,214,140,var(--o)) 0 52%,rgba(255,214,140,calc(var(--o)*.5)) 66%,transparent 72%);filter:blur(var(--b));animation:nhBk var(--t) ease-in-out var(--dl) infinite alternate}
@keyframes nhBk{to{transform:translate(var(--dx),-14px);opacity:.55}}
.nh-up{opacity:0;transform:translateY(14px);animation:nhUp .9s var(--ease) var(--d,0s) forwards}
@keyframes nhUp{to{opacity:1;transform:none}}

/* fio de luzes: balança devagar; lâmpadas trocam de programa (corrida, alternado, cintilar) */
.nh-lights{position:absolute;left:0;top:0;width:100%;height:50px;z-index:0;pointer-events:none;overflow:visible;transform-origin:50% 0;animation:nhSway 7s ease-in-out infinite}
@keyframes nhSway{0%,100%{transform:translateY(0) skewX(0)}50%{transform:translateY(1.5px) skewX(-.6deg)}}
.nh-lamp .on{transition:opacity .22s ease}
.nh-lamp.off .on{opacity:.12}
.nh-orn{position:absolute;top:12px;width:90px;height:150px;z-index:0;pointer-events:none;overflow:visible}
.nh-orn-m{display:none;position:absolute;top:12px;width:40px;height:70px;z-index:0;pointer-events:none;overflow:visible}
.nh-orn-m.l{left:2px}.nh-orn-m.r{right:2px}
.nh-swing{transform-box:view-box;animation:nhSwing 6s ease-in-out infinite}
@keyframes nhSwing{0%,100%{rotate:-2.4deg}50%{rotate:2.4deg}}

.nh-copy{display:flex;flex-direction:column;align-items:flex-start;min-width:0;max-width:560px}
.nh-kicker{margin:0 0 clamp(10px,1.6vh,16px);font:italic 500 clamp(17px,2.2vh,20px)/1.2 var(--font-serif);color:#E3C77E}
.nh-h1{margin:0;font-family:var(--font-serif);font-weight:500;font-size:clamp(38px,min(3.9vw,6.6vh),58px);line-height:.98;letter-spacing:-.02em;color:var(--creme-50)}
.nh-script{position:relative;display:inline-block;font-family:var(--font-script);font-weight:400;color:#E3C77E;font-size:1.3em;line-height:1.12;margin-left:-.16em;padding:0 .14em 0 .16em}
.nh-swash{position:absolute;left:8%;bottom:-.06em;width:90%;height:.28em;overflow:visible}
.nh-swash path{fill:none;stroke:#C9A24A;stroke-width:1.8;stroke-linecap:round;stroke-dasharray:420;stroke-dashoffset:420;animation:nhDraw 1.6s var(--ease) 1s forwards}
@keyframes nhDraw{to{stroke-dashoffset:0}}
.nh-p{margin:clamp(14px,2.4vh,22px) 0 0;max-width:440px;font-size:clamp(15px,min(1.2vw,2.1vh),17px);line-height:1.62;color:var(--creme-100);opacity:.9;text-wrap:pretty}
.nh-ctas{display:flex;align-items:center;gap:26px;margin-top:clamp(18px,3vh,30px);flex-wrap:nowrap}
.nh-btn{display:inline-flex;align-items:center;gap:12px;height:54px;padding:0 28px;border:0;border-radius:999px;cursor:pointer;white-space:nowrap;background:var(--magenta-500);color:#fff;font:800 16px var(--font-sans);box-shadow:0 10px 22px -12px rgba(80,0,25,.9);transition:background .25s,transform .25s var(--ease)}
.nh-btn:hover{background:var(--magenta-700);transform:translateY(-1px)}
.nh-btn svg{transition:transform .25s var(--ease)}.nh-btn:hover svg{transform:translateX(3px)}
.nh-link{position:relative;border:0;background:none;padding:6px 0;cursor:pointer;color:var(--creme-50);font:800 15px var(--font-sans);white-space:nowrap}
.nh-link::after{content:"";position:absolute;left:0;right:0;bottom:2px;height:1.5px;background:#C9A24A;transform-origin:right;transition:transform .35s var(--ease)}
.nh-link:hover::after{transform:scaleX(0)}
.nh-link .s,.nh-link .xs{display:none}
.nh-feats{list-style:none;margin:clamp(22px,4vh,38px) 0 0;padding:0;width:100%;max-width:440px;border-top:1px solid rgba(245,235,211,.18)}
.nh-feats li{border-bottom:1px solid rgba(245,235,211,.18)}
.nh-feats button{position:relative;width:100%;display:grid;grid-template-columns:30px 1fr;align-items:baseline;gap:6px 8px;padding:clamp(9px,1.5vh,13px) 0;border:0;background:none;color:var(--creme-50);cursor:pointer;text-align:left;opacity:.5;transition:opacity .35s}
.nh-feats button:hover{opacity:.8}
.nh-feats [aria-current="true"] button{opacity:1}
.nh-feats .n{font:600 12px var(--font-sans);letter-spacing:.1em;color:#E3C77E}
.nh-feats .t{font:500 clamp(18px,2.5vh,22px)/1.15 var(--font-serif)}
.nh-feats .d{display:none;grid-column:2;font:500 13px/1.35 var(--font-sans);color:var(--creme-100);opacity:.8}
.nh-feats .bar{position:absolute;left:0;right:0;bottom:-1px;height:1px;background:#E3C77E;transform-origin:left;transform:scaleX(0)}

/* vitrine: três arcos, o do meio com guirlanda */
.nh-show{height:100%;min-height:0;display:grid;grid-template-columns:minmax(0,.72fr) minmax(0,2fr) minmax(0,.72fr);gap:clamp(32px,2.8vw,44px);align-items:end}
.nh-side{position:relative;align-self:end;aspect-ratio:3/4.6;width:100%;max-height:52%;justify-self:center}
.nh-side.r{max-height:44%}
.nh-mini{position:absolute;inset:0;border-radius:999px 999px 16px 16px;padding:4px;background:linear-gradient(160deg,#E7CD8A,#B88F3C 45%,#D9BC74 70%,#9C7730);box-shadow:0 22px 40px -22px rgba(0,0,0,.7)}
.nh-mini div{width:100%;height:100%;border-radius:999px 999px 12px 12px;overflow:hidden;background:#152B1C}
.nh-mini img{width:100%;height:100%;object-fit:cover;display:block;animation:nhKb 16s ease-in-out infinite alternate}
@keyframes nhKb{to{transform:scale(1.08)}}
.nh-stage{position:relative;height:calc(100% - 34px);margin-top:34px;width:100%;min-width:0}
.nh-frame{position:absolute;inset:0;border-radius:999px 999px 24px 24px;padding:5px;background:linear-gradient(160deg,#E7CD8A,#B88F3C 45%,#D9BC74 70%,#9C7730);box-shadow:0 34px 60px -28px rgba(0,0,0,.65),0 10px 20px -12px rgba(0,0,0,.4)}
.nh-photo{position:relative;width:100%;height:100%;border-radius:999px 999px 19px 19px;overflow:hidden;background:#152B1C}
.nh-slide{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transform:scale(1.06);transition:opacity 1.2s ease,transform 7s linear}
.nh-slide.on{opacity:1;transform:scale(1)}
.nh-photo::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(180deg,transparent 48%,rgba(12,26,16,.88) 100%)}
.nh-cap{position:absolute;left:0;right:0;bottom:0;z-index:3;padding:0 20px 20px;display:flex;flex-direction:column;gap:6px}
.nh-nav{display:none;align-items:center;gap:10px;margin-bottom:6px;font:600 13px var(--font-sans);letter-spacing:.08em;color:var(--creme-100)}
.nh-nav b{color:#fff}.nh-nav .ln{flex:1;height:1px;background:rgba(255,250,242,.25);position:relative;overflow:hidden}
.nh-nav .ln i{position:absolute;inset:0;background:#E3C77E;transform-origin:left;transform:scaleX(var(--p,0))}
.nh-arw{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;border:1px solid rgba(255,250,242,.35);background:none;color:#fff;cursor:pointer}
.nh-cap-k{font:italic 500 15px var(--font-serif);color:#E3C77E}
.nh-cap-n{font:600 clamp(21px,2.9vh,26px)/1.1 var(--font-serif);color:#fff}
.nh-cap-d{font:500 13px/1.45 var(--font-sans);color:var(--creme-100);opacity:.85}
.nh-see{align-self:flex-start;margin-top:8px;height:38px;padding:0 16px;border:0;border-radius:999px;cursor:pointer;background:var(--creme-50);color:#22442B;font:800 13px var(--font-sans)}
.nh-see:hover{background:#fff}
.nh-cap .sw{transition:opacity .4s ease}.nh-cap.swap .sw{opacity:0}
.nh-ring{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;filter:drop-shadow(0 5px 6px rgba(0,0,0,.35))}
.nh-bow{position:absolute;left:50%;top:0;width:80px;height:auto;transform:translate(-50%,-58%);filter:drop-shadow(0 5px 6px rgba(0,0,0,.4));overflow:visible}

@media (min-width:861px) and (max-height:800px){.nh-p{display:none}}
@media (min-width:861px) and (max-width:1340px){.nh-link .l{display:none}.nh-link .s{display:inline}}
@media (min-width:861px) and (max-width:1180px){.nh{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.nh-show{grid-template-columns:minmax(0,1fr)}.nh-side,.nh-orn{display:none}}

@media (max-width:860px){
  .nh{height:calc(100svh - var(--nh-top,120px) - 24px);min-height:500px;max-height:none;border-radius:24px;grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto;align-items:stretch;gap:clamp(14px,2.4svh,22px);padding:46px 18px 22px}
  .nh-show{order:-1;display:flex;justify-content:center;height:auto;min-height:0}
  .nh-side,.nh-orn,.nh-feats,.nh-kicker{display:none}
  .nh-orn-m{display:block}
  .nh-stage{height:calc(100% - 26px);margin-top:26px;width:min(calc(100% - 64px),380px)}
  .nh-bow{width:58px}
  .nh-nav{display:flex}
  .nh-cap{padding:0 16px 14px}.nh-cap-d{display:none}.nh-cap-n{font-size:21px}
  .nh-copy{max-width:none}
  .nh-h1{font-size:clamp(32px,min(9.4vw,5svh),44px)}
  .nh-p{font-size:14.5px;line-height:1.5;margin-top:10px}
  .nh-ctas{width:100%;gap:18px;margin-top:16px}
  .nh-btn{flex:1;justify-content:center;height:50px;padding:0 14px;font-size:15px}
  .nh-link .l,.nh-link .s{display:none}.nh-link .xs{display:inline}
}
@media (max-width:860px) and (max-height:780px){.nh-p{display:none}}
@media (prefers-reduced-motion:reduce){.nh *,.nh{animation-duration:.01ms!important;animation-iteration-count:1!important;transition:none!important}}
`;

  const ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const HTML = `
  <div class="nh-bokeh"></div>
  <canvas class="nh-snow"></canvas>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <radialGradient id="nhGlow"><stop offset="0" stop-color="#FFE3A3" stop-opacity=".8"/><stop offset=".35" stop-color="#FFCF73" stop-opacity=".3"/><stop offset="1" stop-color="#FFB84D" stop-opacity="0"/></radialGradient>
    <radialGradient id="nhBulb" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FFFBEA"/><stop offset=".5" stop-color="#FFE29A"/><stop offset="1" stop-color="#F4B54A"/></radialGradient>
    <radialGradient id="nhOR" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#E25866"/><stop offset=".5" stop-color="#9E1B2E"/><stop offset="1" stop-color="#4A0812"/></radialGradient>
    <radialGradient id="nhOG" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#F6E2A8"/><stop offset=".5" stop-color="#B98F38"/><stop offset="1" stop-color="#5E4615"/></radialGradient>
    <radialGradient id="nhOC" cx=".34" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#E9DFC9"/><stop offset="1" stop-color="#9A8D72"/></radialGradient>
    <radialGradient id="nhSnowG" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".7" stop-color="#F1F4F2"/><stop offset="1" stop-color="#C9D3CE"/></radialGradient>
    <linearGradient id="nhCapG" x1="0" x2="1"><stop offset="0" stop-color="#8C6A28"/><stop offset=".5" stop-color="#E5C77E"/><stop offset="1" stop-color="#7A5A1E"/></linearGradient>
    <linearGradient id="nhVel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B8213A"/><stop offset="1" stop-color="#6A0A1C"/></linearGradient>
  </defs></svg>
  <svg class="nh-lights" aria-hidden="true"></svg>
  <svg class="nh-orn" viewBox="0 0 90 150" aria-hidden="true"></svg>
  <svg class="nh-orn-m l" viewBox="0 0 40 70" aria-hidden="true"></svg>
  <svg class="nh-orn-m r" viewBox="0 0 40 70" aria-hidden="true"></svg>
  <div class="nh-copy">
    <p class="nh-kicker nh-up" style="--d:.05s">Edição de Natal 2026</p>
    <h1 class="nh-h1 nh-up" style="--d:.12s">Panetones recheados,<br><span class="nh-script">feitos à mão<svg class="nh-swash" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path d="M4 22C70 8 150 4 296 14"/></svg></span></h1>
    <p class="nh-p nh-up" style="--d:.25s">Chocotone com trufa de chocolate ao leite e panetone de tangerina com fermentação natural de 36 h. Recheio generoso, feito em pouca quantidade para a sua mesa de Natal.</p>
    <div class="nh-ctas nh-up" style="--d:.35s">
      <button class="nh-btn" type="button" data-go="panetones">Ver panetones ${ARROW}</button>
      <button class="nh-link" type="button" data-go="gift"><span class="l">Montar caixa de presente</span><span class="s">Caixa de presente</span><span class="xs">Presentes</span></button>
    </div>
    <ol class="nh-feats nh-up" style="--d:.45s" aria-label="Panetones de Natal"></ol>
  </div>
  <div class="nh-show">
    <div class="nh-side nh-up" style="--d:.5s" aria-hidden="true"><div class="nh-mini"><div><img src="${MOOD.trio}" alt="" loading="lazy"></div></div></div>
    <div class="nh-stage">
      <div class="nh-frame nh-up" style="--d:.1s"><div class="nh-photo">
        <div class="nh-cap" aria-live="polite">
          <div class="nh-nav"><span><b class="nh-idx">01</b> / <span class="nh-tot">03</span></span><span class="ln"><i></i></span>
            <button class="nh-arw" type="button" data-step="-1" aria-label="Anterior"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>
            <button class="nh-arw" type="button" data-step="1" aria-label="Próximo"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button></div>
          <span class="nh-cap-k sw"></span>
          <span class="nh-cap-n sw"></span>
          <span class="nh-cap-d sw"></span>
          <button class="nh-see sw" type="button">Ver detalhes</button>
        </div>
      </div></div>
      <svg class="nh-ring" aria-hidden="true"></svg>
      <svg class="nh-bow" viewBox="0 0 120 80" aria-hidden="true">
        <path d="M60 34C44 12 14 2 8 16s10 32 52 22z" fill="url(#nhVel)"/><path d="M60 34C76 12 106 2 112 16s-10 32-52 22z" fill="url(#nhVel)"/>
        <path d="M20 17c12 3 25 9 34 16M100 17c-12 3-25 9-34 16" stroke="#000" stroke-width="1.6" fill="none" opacity=".18"/>
        <path d="M54 38 40 76l10-4 6 8 4-40zM66 38l14 38-10-4-6 8-4-40z" fill="url(#nhVel)"/>
        <ellipse cx="60" cy="36" rx="9" ry="8" fill="#8E1328"/><ellipse cx="57.5" cy="33" rx="3" ry="2" fill="#E7738A" opacity=".45"/>
      </svg>
    </div>
    <div class="nh-side r nh-up" style="--d:.6s" aria-hidden="true"><div class="nh-mini"><div><img src="${MOOD.escuro}" alt="" loading="lazy"></div></div></div>
  </div>`;

  // monta os destaques a partir do cardápio (panetones primeiro, trufado na frente); sem preços
  function featured() {
    const P = (window.FDT_PRODUCTS || []).filter((p) => p.active !== false);
    const pan = P.filter((p) => p.cat === "Panetones" || /panetone|chocotone/i.test(p.name));
    pan.sort((a, b) => (/trufad/i.test(b.name) ? 1 : 0) - (/trufad/i.test(a.name) ? 1 : 0));
    const out = pan.map((p) => ({
      id: p.id,
      k: /trufad/i.test(p.name) ? "Trufado · recheio de chocolate" : "Edição de Natal",
      n: p.name,
      d: p.description,
      short: /trufad/i.test(p.name) ? "Trufa de chocolate ao leite" : /tangerina/i.test(p.name) ? "Fermentação natural de 36 h" : "Edição de Natal",
      img: /tangerina/i.test(p.name) ? MOOD.tangerina : p.image ? new URL(p.image, location.origin).href : MOOD.trio,
    }));
    const cesta = P.find((p) => /cesta/i.test(p.name) && /panetone/i.test(p.description || ""));
    if (cesta) out.push({ id: cesta.id, k: "Para presentear", n: cesta.name, d: cesta.description, short: "Panetone, brownies e cartão escrito à mão", img: MOOD.trio });
    return out.length ? out : [{ id: null, k: "Edição de Natal", n: "Panetones de Natal", d: "Feitos à mão, em pouca quantidade.", short: "", img: MOOD.tangerina }];
  }

  function init(root, go) {
    const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const $ = (s) => root.querySelector(s);
    const offs = [];
    const on = (el, ev, fn) => (el.addEventListener(ev, fn), offs.push(() => el.removeEventListener(ev, fn)));
    let raf = [],
      timers = [];
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    // altura: hero inteiro na primeira tela, descontando o cabeçalho real
    // (offsetTop ignora a animação de entrada da página, que desloca o getBoundingClientRect)
    const fit = () => {
      let y = 0,
        n = root;
      while (n) (y += n.offsetTop), (n = n.offsetParent);
      root.style.setProperty("--nh-top", Math.round(y) + "px");
    };
    fit();
    on(window, "resize", fit);
    timers.push(setTimeout(fit, 300), setTimeout(fit, 1200));
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(fit);
      const hd = document.querySelector("header");
      hd && ro.observe(hd);
      offs.push(() => ro.disconnect());
    }

    // navegação
    root.querySelectorAll("[data-go]").forEach((b) =>
      on(b, "click", () => (b.dataset.go === "panetones" ? go("catalog", "Panetones") : go("gift"))),
    );

    // vitrine
    const F = featured(),
      photo = $(".nh-photo"),
      cap = $(".nh-cap"),
      list = $(".nh-feats");
    $(".nh-tot").textContent = String(F.length).padStart(2, "0");
    const slides = F.map((p, k) => {
      const im = new Image();
      im.className = "nh-slide" + (k === 0 ? " on" : "");
      im.src = p.img;
      im.alt = p.n;
      if (k === 0) im.fetchPriority = "high";
      photo.insertBefore(im, cap);
      return im;
    });
    const items = F.map((p, k) => {
      const li = document.createElement("li");
      li.innerHTML = `<button type="button"><span class="n">0${k + 1}</span><span class="t"></span><span class="d"></span><span class="bar"></span></button>`;
      li.querySelector(".t").textContent = p.n;
      li.querySelector(".d").textContent = p.short;
      on(li.querySelector("button"), "click", () => show(k));
      list.appendChild(li);
      return li;
    });
    let i = 0,
      t0 = performance.now(),
      pp = 0,
      paused = false;
    const DUR = 6500;
    function fill() {
      const p = F[i];
      $(".nh-cap-k").textContent = p.k;
      $(".nh-cap-n").textContent = p.n;
      $(".nh-cap-d").textContent = p.d;
      $(".nh-idx").textContent = String(i + 1).padStart(2, "0");
      items.forEach((li, k) => li.setAttribute("aria-current", k === i));
    }
    function show(k) {
      k = (k + F.length) % F.length;
      if (k === i) return;
      slides[i].classList.remove("on");
      i = k;
      slides[i].classList.add("on");
      cap.classList.add("swap");
      timers.push(setTimeout(() => (fill(), cap.classList.remove("swap")), 400));
      t0 = performance.now();
      pp = 0;
    }
    fill();
    root.querySelectorAll("[data-step]").forEach((b) => on(b, "click", () => show(i + +b.dataset.step)));
    on($(".nh-see"), "click", () => (F[i].id ? go("product", F[i].id) : go("catalog", "Panetones")));
    [$(".nh-stage"), list].forEach((el) => {
      on(el, "pointerenter", () => (paused = true));
      on(el, "pointerleave", () => ((paused = false), (t0 = performance.now() - pp * DUR)));
    });
    const bar = $(".nh-nav .ln i");
    (function loop(t) {
      if (!paused && !RM && F.length > 1) {
        pp = Math.min(1, (t - t0) / DUR);
        if (pp >= 1) show(i + 1);
      }
      bar.style.setProperty("--p", pp);
      items.forEach((li, k) => (li.querySelector(".bar").style.transform = `scaleX(${k === i ? pp : 0})`));
      raf[0] = requestAnimationFrame(loop);
    })(t0);

    // lâmpada de vidro quente
    const lamp = (x, y, r, rot = 0) =>
      `<g class="nh-lamp" transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-r * 0.55}" y="${-r * 1.9}" width="${r * 1.1}" height="${r * 0.9}" rx="${r * 0.2}" fill="#3a3324"/><g class="on"><circle r="${r * 4.2}" fill="url(#nhGlow)"/><ellipse rx="${r * 0.78}" ry="${r * 1.08}" fill="url(#nhBulb)"/></g></g>`;

    // fio de luzes
    const lightsSvg = $(".nh-lights");
    function buildLights() {
      seed = 11;
      const W = root.clientWidth,
        seg = W < 700 ? 96 : 132,
        n = Math.ceil(W / seg) + 1,
        dip = W < 700 ? 12 : 16;
      let d = "M-10 3",
        b = "";
      lightsSvg.setAttribute("viewBox", `0 0 ${W} 50`);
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
          b += lamp(x.toFixed(1), (y + 6).toFixed(1), 3.4, (Math.atan2(sy, sx) * 57.3 * 0.4).toFixed(1));
        }
      }
      lightsSvg.innerHTML = `<path d="${d}" fill="none" stroke="#14241a" stroke-width="1.3"/>` + b;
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
      // pendura as bolas no vão entre o texto e a vitrine
      const c = $(".nh-copy").getBoundingClientRect(),
        s = $(".nh-show").getBoundingClientRect(),
        r = root.getBoundingClientRect();
      $(".nh-orn").style.left = Math.round((c.right + s.left) / 2 - r.left - 45) + "px";
    };

    // guirlanda com neve pousada e luzinhas
    const stage = $(".nh-stage"),
      ring = $(".nh-ring");
    function buildRing() {
      seed = 7;
      const w = stage.offsetWidth,
        h = stage.offsetHeight;
      if (!w) return;
      const K = w < 380 ? 0.72 : 0.9,
        c = w / 2,
        R = c + (w < 380 ? 17 : 20),
        drop = Math.max(20, Math.min(h * 0.42, h - c - 30));
      const tmp = document.createElementNS("http://www.w3.org/2000/svg", "path");
      tmp.setAttribute("d", `M${c - R} ${c + drop}V${c}A${R} ${R} 0 0 1 ${c + R} ${c}V${c + drop}`);
      ring.setAttribute("viewBox", `0 0 ${w} ${h}`);
      ring.setAttribute("preserveAspectRatio", "none");
      ring.innerHTML = "";
      ring.appendChild(tmp);
      const L = tmp.getTotalLength(),
        greens = ["#163A22", "#1D4A2B", "#24572F", "#2E6A3A", "#3B7A45", "#183F25"];
      let g = '<g stroke-linecap="round">';
      for (let d = 0; d < L; d += 1.4) {
        const p = tmp.getPointAtLength(d),
          q = tmp.getPointAtLength(Math.min(L, d + 1));
        let tx = q.x - p.x,
          ty = q.y - p.y;
        const m = Math.hypot(tx, ty) || 1;
        tx /= m;
        ty /= m;
        for (let k = 0; k < 4; k++) {
          const side = rnd() < 0.5 ? -1 : 1,
            ang = (rnd() * 0.9 + 0.3) * side,
            len = (8 + rnd() * 10) * K,
            ca = Math.cos(ang),
            sa = Math.sin(ang),
            dx = (-ty * ca + tx * sa * 0.6) * len * side,
            dy = (tx * ca + ty * sa * 0.6) * len * side;
          g += `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${(p.x + dx).toFixed(1)}" y2="${(p.y + dy).toFixed(1)}" stroke="${greens[(rnd() * 6) | 0]}" stroke-width="${(1.2 + rnd()).toFixed(2)}"/>`;
        }
      }
      g += "</g>";
      let extras = "";
      for (let d = 36; d < L - 20; d += 74) {
        const p = tmp.getPointAtLength(d + rnd() * 10);
        extras += `<circle cx="${p.x + 3}" cy="${p.y + 2}" r="${3.2 * K}" fill="#9E1B2E"/><circle cx="${p.x - 2.5}" cy="${p.y + 4}" r="${2.8 * K}" fill="#B3233A"/><circle cx="${p.x + 1.6}" cy="${p.y + 0.8}" r="${0.9 * K}" fill="#F2A0AE"/>`;
      }
      for (let d = 60; d < L - 30; d += 150) {
        const p = tmp.getPointAtLength(d),
          a = (rnd() * 60 - 30).toFixed(0);
        extras += `<g transform="rotate(${a} ${p.x} ${p.y})"><ellipse cx="${p.x}" cy="${p.y}" rx="${4.2 * K}" ry="${6.5 * K}" fill="#5E3B1E"/><path d="M${p.x - 3.6 * K} ${p.y - 2 * K}h${7.2 * K}M${p.x - 4 * K} ${p.y + K}h${8 * K}M${p.x - 3.4 * K} ${p.y + 4 * K}h${6.8 * K}" stroke="#8A5A30" stroke-width="${1.1 * K}"/></g>`;
      }
      let snow = "";
      for (let d = 0; d < L; d += 22) {
        const p = tmp.getPointAtLength(d + rnd() * 8),
          vx = p.x - c,
          vy = p.y - c,
          m = Math.hypot(vx, vy) || 1,
          ox = vx / m,
          oy = vy / m;
        if (p.y > c || oy > -0.5 || rnd() < 0.3) continue;
        const wgt = Math.min(1, (-oy - 0.5) / 0.35),
          n = 2 + ((rnd() * 3) | 0);
        for (let k = 0; k < n; k++) {
          const sp = (k - (n - 1) / 2) * (5 + rnd() * 3) * K,
            cx = p.x + ox * (6 + rnd() * 3) * K - oy * sp,
            cy = p.y + oy * (6 + rnd() * 3) * K + ox * sp,
            rw = (4 + rnd() * 4) * K * (0.55 + 0.45 * wgt);
          snow += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rw.toFixed(1)}" ry="${(rw * 0.72).toFixed(1)}" fill="url(#nhSnowG)" transform="rotate(${(Math.atan2(oy, ox) * 57.3 + 90).toFixed(0)} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`;
        }
      }
      let lights = "";
      for (let d = 22; d < L - 6; d += 40) {
        const p = tmp.getPointAtLength(d);
        lights += lamp(p.x.toFixed(1), p.y.toFixed(1), 2.4 * K + 0.6, 0);
      }
      tmp.remove();
      ring.innerHTML = g + extras + snow + lights;
    }

    // programa do pisca-pisca: corrida → alternado → cintilar, como os controles de luz de Natal
    let mode = 0,
      tick = 0;
    function blink() {
      const L = [...root.querySelectorAll(".nh-lamp")];
      if (!L.length) return;
      tick++;
      if (tick % 48 === 0) mode = (mode + 1) % 3;
      L.forEach((el, k) => {
        let off;
        if (mode === 0) off = (k + tick) % 6 < 2; // corrida
        else if (mode === 1) off = (k + Math.floor(tick / 4)) % 2 === 0; // alternado
        else off = Math.random() < 0.12; // cintilar
        el.classList.toggle("off", off);
      });
    }

    function layout() {
      buildLights();
      buildRing();
      placeOrn();
      blink();
    }
    layout();
    on(window, "resize", layout);
    if (window.ResizeObserver) {
      let lastW = 0,
        lastH = 0;
      const ro2 = new ResizeObserver(() => {
        const w = stage.offsetWidth,
          h = stage.offsetHeight;
        if (Math.abs(w - lastW) < 1 && Math.abs(h - lastH) < 1) return;
        (lastW = w), (lastH = h), layout();
      });
      ro2.observe(stage);
      ro2.observe(root);
      offs.push(() => ro2.disconnect());
    }
    if (!RM) timers.push(setInterval(blink, 140));

    // luzes desfocadas ao fundo
    let s2 = 3;
    const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
    let bk = "";
    for (let k = 0; k < 16; k++) {
      const sz = 18 + r2() * 70;
      bk += `<i style="width:${sz}px;height:${sz}px;left:${r2() * 100}%;top:${r2() * 100}%;--o:${(0.05 + r2() * 0.12).toFixed(2)};--b:${(1 + r2() * 3).toFixed(1)}px;--t:${(9 + r2() * 10).toFixed(1)}s;--dl:${(-r2() * 10).toFixed(1)}s;--dx:${(r2() * 24 - 12).toFixed(0)}px"></i>`;
    }
    $(".nh-bokeh").innerHTML = bk;

    // neve em camadas de profundidade, com vento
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
    let tt = 0,
      last = performance.now();
    function snow(now) {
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
      x.globalAlpha = 1;
      if (!RM) raf[1] = requestAnimationFrame(snow);
    }
    sizeSnow();
    on(window, "resize", sizeSnow);
    raf[1] = requestAnimationFrame(snow);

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
