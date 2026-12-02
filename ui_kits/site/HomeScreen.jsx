const { Button: KitButton, Icon: KitIcon, GiftTag: KitGiftTag, Logo: KitLogo } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const HOME_CSS = `
.hm{--hm-gap:clamp(56px,8vw,104px);display:flex;flex-direction:column;gap:var(--hm-gap);padding:clamp(16px,3vw,32px) 0 clamp(56px,8vw,96px)}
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
.hm-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(20px,3vw,40px)}
.hm-steps li{display:flex;flex-direction:column;gap:6px;padding-top:16px;border-top:1px solid var(--border-strong)}
.hm-num{font-family:var(--font-serif);font-size:44px;line-height:1;color:var(--magenta-500)}
@media (max-width:860px){.hm-hero{grid-template-columns:1fr;border-radius:24px}.hm-hero-media{order:-1}.hm-hero-img{aspect-ratio:4/3}.hm-seal{left:auto;right:-6px;bottom:-26px}.hm-seal span{width:96px!important}.hm-steps{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:480px){.hm-steps{grid-template-columns:1fr}}
.hm>.hm-band+.hm-band,.hm>.hm-band+.rv-band,.hm>.rv-band+.hm-band{margin-top:calc(var(--hm-gap) * -1)}
.hm>.hm-band:last-child{margin-bottom:calc(var(--hm-gap) * -.5)}
.hm-band{position:relative;width:100%;padding:clamp(52px,7vw,88px) 0;box-sizing:border-box}
.hm-band-blush{background:var(--texture-grain),var(--magenta-50)}
.hm-band-kraft{background:var(--texture-grain),#F3E4C6}
.hm-band-ink{background:var(--texture-grain-light),var(--magenta-800);color:var(--creme-100)}
.hm-band-ink .hm-h2{color:var(--creme-50)}
.hm-scallop::before,.hm-scallop::after{content:'';position:absolute;left:0;right:0;height:14px;background-size:28px 14px;background-repeat:repeat-x;pointer-events:none}
.hm-scallop::before{top:-13px;background-image:radial-gradient(circle at 14px 14px,var(--scallop) 13.5px,transparent 14px)}
.hm-scallop::after{bottom:-13px;background-image:radial-gradient(circle at 14px 0,var(--scallop) 13.5px,transparent 14px)}
.hm-band-blush.hm-scallop{--scallop:var(--magenta-50)}
.hm-band-ink.hm-scallop{--scallop:var(--magenta-800)}
.hm-band-ink .hm-steps li{border-top-color:rgba(255,241,226,.28)}
.hm-band-ink .hm-num{color:var(--tangerina-300,#F8B670)}
.hm-band-ink .hm-step-t{color:var(--creme-50)!important}
.hm-band-ink .hm-step-d{color:rgba(255,241,226,.86)!important}
.hm-gift{background:linear-gradient(rgba(255,250,242,.86),rgba(255,250,242,.86)),var(--pattern-gingham);border:1px solid rgba(194,24,91,.18)}
.hm-hero{background-image:var(--texture-grain)}
.hm-mark{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 12' preserveAspectRatio='none'%3E%3Cpath d='M2 8c30-6 62-7 96-4s70 4 100-2' fill='none' stroke='%23F28C28' stroke-width='3.2' stroke-linecap='round'/%3E%3C/svg%3E") left 100%/100% .32em no-repeat;padding-bottom:.08em}
.hm-hero-alt{position:relative;display:grid;place-items:center;aspect-ratio:4/5;max-height:520px;border-radius:20px;background:linear-gradient(rgba(252,238,243,.55),rgba(252,238,243,.55)),var(--pattern-gingham);box-shadow:inset 0 0 0 1px rgba(194,24,91,.14)}
@media (max-width:860px){.hm-hero-alt{aspect-ratio:16/10}}
@media (prefers-reduced-motion:no-preference){.hm-rise{animation:hmRise .7s cubic-bezier(.16,1,.3,1) both}@keyframes hmRise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}}
`;

function useHomeCss() {
  React.useEffect(() => { if (document.getElementById('hm-css')) return; const s = document.createElement('style'); s.id = 'hm-css'; s.textContent = HOME_CSS; document.head.appendChild(s); }, []);
}

function SectionHead({ title, text, action, onAction }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 560 }}>
        <h2 className="hm-h2">{title}</h2>
        {text ? <p style={{ margin: 0, fontSize: 16, lineHeight: 1.55, color: 'var(--text-body)' }}>{text}</p> : null}
      </div>
      {action ? <button type="button" className="hm-link" style={{ color: 'var(--magenta-500)' }} onClick={onAction}>{action}<KitIcon name="arrow-right" size={16} /></button> : null}
    </div>
  );
}

function Hero({ season, go, photo, daysLeft }) {
  const natal = season === 'natal';
  const fg = natal ? 'var(--creme-50)' : 'var(--text-strong)';
  const soft = natal ? 'var(--creme-100)' : 'var(--text-body)';
  const accent = natal ? 'var(--natal-dourado-500)' : 'var(--magenta-500)';
  return (
    <section className="hm-hero" style={{ background: natal ? 'var(--natal-pinho-500)' : 'var(--surface-brand-soft)' }} aria-label={natal ? 'Natal 2026' : 'Flor de Tangerina'}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'flex-start', padding: 'clamp(4px,1vw,12px)' }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: accent }}>{natal ? 'Natal 2026 · encomendas até 20/12' : 'Confeitaria artesanal em Porto Velho'}</span>
        <h1 className="hm-h1" style={{ color: fg }}>
          {natal ? <>Uma ceia mais <span className="hm-mark">doce</span>,</> : <>Bolos, <span className="hm-mark">doces</span> e sobremesas</>}
          <span className="hm-script" style={{ color: accent }}>{natal ? 'feita à mão' : 'feitos à mão'}</span>
        </h1>
        <p style={{ margin: 0, maxWidth: 440, fontSize: 17, lineHeight: 1.6, color: soft, textWrap: 'pretty' }}>
          {natal ? 'Panetone de tangerina com fermentação natural, sobremesas com especiarias e caixas de presente para a sua mesa de Natal.' : 'Ingrediente de verdade, acabamento caprichado e entrega na sua casa.'}
        </p>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <KitButton size="lg" onClick={() => go('catalog', natal ? 'Especial de Natal' : 'Bolos')}>{natal ? 'Ver cardápio de Natal' : 'Ver cardápio'}</KitButton>
          <button type="button" className="hm-link" style={{ color: fg }} onClick={() => go('gift')}>Montar caixa de presente</button>
        </div>
        {natal && daysLeft > 0 ? <span style={{ fontSize: 14, color: soft, display: 'inline-flex', alignItems: 'center', gap: 8 }}><KitIcon name="clock" size={16} color={accent} />Encomendas de Natal fecham em {daysLeft} {daysLeft === 1 ? 'dia' : 'dias'}</span> : null}
      </div>
      {photo ? <div className="hm-hero-media"><img className="hm-hero-img" src={photo.image} alt={photo.name} fetchpriority="high" />{natal ? <div className="hm-seal" aria-hidden="true"><KitLogo variant="selo-natal" height={150} /></div> : null}</div>
        : natal ? <div style={{ display: 'grid', placeItems: 'center' }}><div style={{ filter: 'drop-shadow(0 12px 22px rgba(0,0,0,.3))', transform: 'rotate(-6deg)' }}><KitLogo variant="selo-natal" height={220} /></div></div> : <div className="hm-hero-alt" aria-hidden="true"><div style={{ filter: 'drop-shadow(0 10px 18px rgba(74,44,24,.18))', transform: 'rotate(-6deg)' }}><KitLogo variant="selo" height={200} /></div></div>}
    </section>
  );
}

function HomeScreen({ go, addToCart, season }) {
  useHomeCss();
  const store = window.useFdtStore();
  const promos = store.promos.filter((p) => p.active);
  const P = window.FDT_PRODUCTS;
  const natal = season === 'natal';
  const photoFirst = (a, b) => (b.image ? 1 : 0) - (a.image ? 1 : 0) || (a.soldOut ? 1 : 0) - (b.soldOut ? 1 : 0);
  const natalItems = P.filter((p) => p.cat === 'Especial de Natal' || p.cat === 'Panetones').sort(photoFirst);
  const photo = (natal ? natalItems : P).find((p) => p.image) || P.find((p) => p.image);
  const shown = new Set(natal ? natalItems.slice(0, 4).map((p) => p.id) : []);
  const featured = P.filter((p) => !shown.has(p.id) && p.badges.some((b) => b.variant === 'mais-pedido'))
    .concat(P.filter((p) => !shown.has(p.id) && (p.cat === 'Sobremesas' || p.cat === 'Doces' || p.cat === 'Bolos')))
    .filter((p, i, a) => a.findIndex((x) => x.id === p.id) === i).sort(photoFirst).slice(0, 4);
  const daysLeft = Math.max(0, Math.floor((window.FDT_NATAL_DEADLINE - window.FDT_TODAY) / 86400000));
  const steps = [
    ['Escolha o dia', 'Encomendas com 48 h de antecedência.'],
    ['Monte o pedido', 'Tamanho, sabor e mensagem no cartão.'],
    ['Pague com Pix ou cartão', 'A confirmação chega no seu WhatsApp.'],
    ['Retire ou receba', 'No ateliê ou na sua casa, por motoboy.'],
  ];
  return (
    <main className="hm">
      <div className="hm-sec">{natal && window.NatalHero ? <window.NatalHero go={go} /> : <Hero season={season} go={go} photo={photo} daysLeft={daysLeft} />}</div>
      <ReadyShelf go={go} addToCart={addToCart} />
      {natal && natalItems.length ? (
        <div className="hm-sec">
          <SectionHead title="Especial de Natal" text="Feito em pouca quantidade. Quando a agenda enche, as encomendas fecham." action="Ver tudo" onAction={() => go('catalog', 'Especial de Natal')} />
          <ShopGrid products={natalItems.slice(0, 4)} go={go} addToCart={addToCart} />
        </div>
      ) : null}
      {promos.length ? <div className="hm-sec" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>{promos.map((p) => <PromoCombo key={p.id} promo={p} go={go} addToCart={addToCart} />)}</div> : null}
      {featured.length ? (
        <div className="hm-sec">
          <SectionHead title="Mais pedidos" action="Ver cardápio" onAction={() => go('catalog', 'Bolos')} />
          <ShopGrid products={featured} go={go} addToCart={addToCart} />
        </div>
      ) : null}
      <div className="hm-band hm-band-blush hm-scallop"><OccasionSection go={go} /></div>
      <ReviewsSection />
      <div className="hm-band hm-band-ink hm-scallop"><div className="hm-sec">
        <SectionHead title="Como encomendar" />
        <ol className="hm-steps">
          {steps.map(([t, d], i) => (
            <li key={t}>
              <span className="hm-num" aria-hidden="true">{i + 1}</span>
              <b className="hm-step-t" style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 21, color: 'var(--text-strong)' }}>{t}</b>
              <span className="hm-step-d" style={{ fontSize: 15, lineHeight: 1.5, color: 'var(--text-body)' }}>{d}</span>
            </li>
          ))}
        </ol>
      </div></div>
      <div className="hm-sec">
        <div className="hm-gift" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 32, alignItems: 'center', borderRadius: 28, padding: 'clamp(28px, 5vw, 56px)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
            <h2 className="hm-h2">Monte sua caixa de doces</h2>
            <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6, maxWidth: 440 }}>Para presentear, com tag e cartão escrito à mão. Ou só pra você, numa caixa simples.</p>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
              <KitButton icon="gift" onClick={() => go('gift')}>Montar minha caixa</KitButton>
              <button type="button" className="hm-link" style={{ color: 'var(--magenta-700)' }} onClick={() => go('custom')}>Bolo com tema? Peça um orçamento</button>
              {window.FDT_CORPORATE && window.FDT_CORPORATE.enabled && (window.FDT_CORPORATE.kits || []).length ? <button type="button" className="hm-link" style={{ color: 'var(--magenta-700)' }} onClick={() => go('empresas')}>Kits para empresas</button> : null}
              {!window.FDT_REWARDS || window.FDT_REWARDS.giftcard ? <button type="button" className="hm-link" style={{ color: 'var(--magenta-700)' }} onClick={() => go('vale')}>Dar um vale-presente</button> : null}
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}><KitGiftTag to="Ana" from="Bia" season={season} width={150} /></div>
        </div>
      </div>
    </main>
  );
}

window.HomeScreen = HomeScreen;
