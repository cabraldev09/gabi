/* Hero de Natal — clean, no padrão das grandes confeitarias: uma mensagem, um botão, o produto como protagonista.
   Fundo verde profundo com a árvore iluminada desfocada (bokeh) e o panetone trufado da casa sobre um halo de luz.
   Uso no HomeScreen: React.createElement(window.NatalHero, { go }). */
(function () {
  const IMG = {
    tree: "../../assets/natal/arvore-desk.webp",
    treeMob: "../../assets/natal/arvore-mob.webp",
    pan: "../../assets/natal/panetone-trufado.webp",
  };

  const CSS = `
.nh,.nh *{box-sizing:border-box}
.nh{--ease:cubic-bezier(.22,1,.36,1);--gold:#E3C77E;--ink:#FFF8EC;--soft:#E9E1D2;position:relative;isolation:isolate;overflow:hidden;border-radius:28px;color:var(--ink);
  height:clamp(540px,calc(100svh - var(--nh-top,140px) - 32px),780px);
  display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);align-items:center;gap:56px;padding:64px clamp(32px,6vw,96px);
  background:radial-gradient(60% 80% at 75% 55%,#24423A 0%,#1A2F29 55%,#132320 100%)}
.nh-l{position:absolute;pointer-events:none}

/* árvore desfocada: só luz, sem competir com o produto */
.nh-tree{z-index:-3;top:0;right:0;width:56%;height:100%;overflow:hidden;
  -webkit-mask:radial-gradient(70% 70% at 60% 50%,#000 30%,transparent 80%);mask:radial-gradient(70% 70% at 60% 50%,#000 30%,transparent 80%)}
.nh-tree img{width:100%;height:100%;object-fit:cover;object-position:50% 35%;filter:blur(3px) saturate(.9);opacity:0;animation:nhFade 1.6s var(--ease) .1s forwards}
@keyframes nhFade{to{opacity:.55}}

/* texto */
.nh-copy{position:relative;z-index:2;display:flex;flex-direction:column;align-items:flex-start;max-width:520px}
.nh-up{opacity:0;transform:translateY(12px);animation:nhUp .9s var(--ease) var(--d,0s) forwards}
@keyframes nhUp{to{opacity:1;transform:none}}
.nh-kicker{margin:0 0 24px;font:700 12px var(--font-sans);letter-spacing:.24em;text-transform:uppercase;color:var(--gold)}
.nh-h1{margin:0;font-family:var(--font-serif);font-weight:500;font-size:clamp(44px,min(5vw,8.4vh),80px);line-height:.98;letter-spacing:-.02em;color:var(--ink)}
.nh-h1 .l1{display:block;white-space:nowrap}
.nh-h1 em{display:block;font-family:var(--font-script);font-style:normal;font-weight:400;font-size:.92em;line-height:1.25;color:var(--gold);margin-left:-.04em}
.nh-p{margin:24px 0 0;max-width:420px;font-size:17px;line-height:1.6;color:var(--soft)}
.nh-ctas{display:flex;align-items:center;gap:28px;margin-top:40px}
.nh-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;height:56px;padding:0 32px;border:0;border-radius:999px;cursor:pointer;white-space:nowrap;
  background:var(--magenta-500);color:#fff;font:800 16px var(--font-sans);transition:background .2s,transform .2s var(--ease)}
.nh-btn:hover{background:var(--magenta-700);transform:translateY(-1px)}
.nh-btn:focus-visible,.nh-link:focus-visible{outline:2px solid var(--gold);outline-offset:4px}
.nh-link{position:relative;display:inline-flex;align-items:center;min-height:48px;border:0;background:none;padding:0;cursor:pointer;color:var(--ink);font:700 15px var(--font-sans);white-space:nowrap}
.nh-link::after{content:"";position:absolute;left:0;right:0;bottom:12px;height:1px;background:var(--gold);transform-origin:left;transition:transform .3s var(--ease)}
.nh-link:hover::after{transform:scaleX(.4)}

/* produto */
.nh-stage{position:relative;z-index:1;height:100%;display:flex;align-items:center;justify-content:center}
.nh-halo{position:absolute;left:50%;top:52%;width:86%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;
  background:radial-gradient(closest-side,rgba(255,214,150,.34),rgba(255,214,150,.12) 55%,transparent 75%);animation:nhBreath 6s ease-in-out infinite}
@keyframes nhBreath{50%{opacity:.75;transform:translate(-50%,-50%) scale(.96)}}
.nh-pan{position:relative;width:min(100%,60vh,500px);margin:0}
.nh-pan img{display:block;width:100%;height:auto;filter:drop-shadow(0 30px 34px rgba(0,0,0,.45));opacity:0;transform:translateY(16px) scale(.98);animation:nhPan 1.2s var(--ease) .3s forwards}
@keyframes nhPan{to{opacity:1;transform:none}}
.nh-pan::after{content:"";position:absolute;left:10%;right:10%;bottom:-2%;height:9%;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.5),transparent);z-index:-1}

@media (min-width:861px) and (max-height:720px){.nh-p{display:none}.nh-ctas{margin-top:32px}}
@media (min-width:861px) and (max-width:1100px){.nh{padding:56px 40px}.nh-h1{font-size:clamp(40px,5.2vw,56px)}}

/* celular: arte própria — produto no alto, texto centralizado */
@media (max-width:860px){
  .nh{height:calc(100svh - var(--nh-top,120px) - 24px);min-height:460px;max-height:none;border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:0;padding:24px 24px 32px;text-align:center;
    background:radial-gradient(90% 55% at 50% 30%,#24423A 0%,#1A2F29 60%,#132320 100%)}
  .nh-tree{left:0;width:100%;height:62%;-webkit-mask:radial-gradient(60% 60% at 50% 45%,#000 30%,transparent 80%);mask:radial-gradient(60% 60% at 50% 45%,#000 30%,transparent 80%)}
  .nh-stage{order:-1;flex:1 1 auto;min-height:0;width:100%;height:auto;margin-bottom:16px}
  .nh-pan{width:auto;height:100%;max-height:340px;aspect-ratio:986/1000;max-width:84%}
  .nh-pan img{width:100%;height:100%;object-fit:contain;object-position:50% 100%}
  .nh-halo{width:min(100%,380px)}
  .nh-copy{align-items:center;max-width:none;width:100%;flex:none}
  .nh-kicker{margin-bottom:12px;font-size:11px;letter-spacing:.22em}
  .nh-h1{font-size:clamp(34px,min(9.6vw,5.4svh),46px)}
  .nh-h1 em{margin-left:0}
  .nh-p{margin-top:12px;font-size:15px;line-height:1.55;max-width:320px}
  .nh-ctas{flex-direction:column;gap:4px;margin-top:24px;width:100%;max-width:360px}
  .nh-btn{width:100%;height:52px}
}
@media (max-width:860px) and (max-height:860px){.nh-p{display:none}}
@media (max-width:860px) and (max-height:640px){.nh-kicker{display:none}.nh-ctas{margin-top:16px}}
@media (prefers-reduced-motion:reduce){.nh *,.nh{animation-duration:.01ms!important;animation-iteration-count:1!important;transition:none!important}}

/* revelação suave das seções seguintes */
.nh-rv{opacity:0;transform:translateY(24px);transition:opacity .8s var(--e,cubic-bezier(.22,1,.36,1)),transform .9s cubic-bezier(.22,1,.36,1)}
.nh-rv.in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.nh-rv{opacity:1!important;transform:none!important}}
`;

  const HTML = `
  <div class="nh-l nh-tree" aria-hidden="true"><picture><source media="(max-width:860px)" srcset="${IMG.treeMob}"><img src="${IMG.tree}" alt=""></picture></div>
  <div class="nh-copy">
    <p class="nh-kicker nh-up" style="--d:.1s">Coleção de Natal 2026</p>
    <h1 class="nh-h1 nh-up" style="--d:.18s"><span class="l1">Panetone trufado</span><em>feito à mão</em></h1>
    <p class="nh-p nh-up" style="--d:.28s">Massa de cacau recheada com trufa de chocolate ao leite. Feito em pouca quantidade, com encomendas até 20/12.</p>
    <div class="nh-ctas nh-up" style="--d:.38s">
      <button class="nh-btn" type="button" data-go="pan">Encomendar panetone</button>
      <button class="nh-link" type="button" data-go="natal">Ver coleção de Natal</button>
    </div>
  </div>
  <div class="nh-stage">
    <div class="nh-halo" aria-hidden="true"></div>
    <figure class="nh-pan"><img src="${IMG.pan}" alt="Panetone trufado aberto, com recheio cremoso de chocolate e uma fatia ao lado" width="986" height="1000" fetchpriority="high"></figure>
  </div>`;

  function init(root, go) {
    const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const offs = [],
      timers = [];
    const on = (el, ev, fn, o) => (el.addEventListener(ev, fn, o), offs.push(() => el.removeEventListener(ev, fn, o)));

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

    root.querySelectorAll("[data-go]").forEach((b) =>
      on(b, "click", () => (b.dataset.go === "pan" ? go("catalog", "Panetones") : go("catalog", "Especial de Natal"))),
    );

    // seções seguintes entram com um fade discreto
    let io = null;
    if (!RM && "IntersectionObserver" in window) {
      const page = root.closest(".hm") || document;
      const secs = [...page.querySelectorAll(":scope > .hm-sec, :scope > .hm-band")].filter((s) => !s.contains(root));
      io = new IntersectionObserver(
        (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
        { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
      );
      secs.forEach((s) => (s.classList.add("nh-rv"), io.observe(s)));
    }

    return () => {
      io && io.disconnect();
      offs.forEach((f) => f());
      timers.forEach((t) => clearTimeout(t));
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
    return React.createElement("section", { ref, className: "nh", "aria-label": "Coleção de Natal 2026" });
  }
  window.NatalHero = NatalHero;
})();
