const { CampaignBanner: KitBanner, ProductCard: KitCard, Button: KitButton, Logo: KitLogo, Icon: KitIcon, ProductPhoto: KitPhoto, GiftTag: KitGiftTag } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const homeSection = { width: '100%', maxWidth: 'var(--container-max)', margin: '0 auto', padding: '0 var(--gutter)', boxSizing: 'border-box' };
const homeH2 = { margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 36, color: 'var(--text-strong)' };

function SectionHead({ eyebrow, title, action, onAction }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 12, letterSpacing: 'var(--tracking-eyebrow)', color: 'var(--text-gold)', textTransform: 'uppercase' }}>{eyebrow}</span>
        <h2 style={homeH2}>{title}</h2>
      </div>
      {action ? <KitButton variant="ghost" iconRight="arrow-right" onClick={onAction}>{action}</KitButton> : null}
    </div>
  );
}

function HomeScreen({ go, addToCart, season }) {
  const store = window.useFdtStore();
  const promos = store.promos.filter((p) => p.active);
  const P = window.FDT_PRODUCTS;
  const featured = P.filter((p) => p.badges.some((b) => b.variant === 'mais-pedido')).concat(P.filter((p) => p.cat === 'Sobremesas' || p.cat === 'Doces')).slice(0, 4);
  const steps = [
    ['calendar', 'Escolha o dia', 'Encomendas com 48 h de antecedência.'],
    ['shopping-bag', 'Monte o pedido', 'Tamanho, sabor e mensagem no cartão.'],
    ['brand-whatsapp', 'Confirme no WhatsApp', 'A gente responde em até 1 hora.'],
    ['truck', 'Retire ou receba', 'No ateliê ou na sua casa. Entrega por motoboy do iFood, com o valor calculado pelo seu CEP.'],
  ];
  return (
    <main style={{ display: 'flex', flexDirection: 'column', gap: 72, padding: '32px 0 80px' }}>
      <div style={homeSection}>
        {season === 'natal'
          ? <KitBanner season="natal" eyebrow="Edição de Natal 2026" title="Uma ceia mais doce," script="feita à mão" text="Panetones de tangerina, sobremesas com especiarias e caixinhas de presente para a sua mesa de Natal." deadline="20/12" cta="Ver cardápio de Natal" ctaSecondary={window.FDT_WA ? 'Pedir pelo WhatsApp' : undefined} onCta={() => go('catalog', 'Panetones')} />
          : <KitBanner eyebrow="Confeitaria artesanal · Porto Velho" title="Bolos, doces e sobremesas" script="feitos à mão pra sua mesa" text="Ingrediente de verdade, acabamento caprichado e entrega na sua casa." cta="Ver cardápio" ctaSecondary={window.FDT_WA ? 'Pedir pelo WhatsApp' : undefined} onCta={() => go('catalog', 'Bolos')} />}
      </div>
      <div className="fdt-marquee-wrap"><div className="fdt-marquee" aria-hidden="true"><div className="fdt-marquee-track">{Array.from({ length: 2 }, (_, k) => <span key={k}>Bolos · Doces finos · Sobremesas · Panetones · Brownies · Feito à mão em Porto Velho · Ingrediente de verdade · </span>)}</div></div></div>
      {season === 'natal' ? <div className="fdt-reveal" style={homeSection}><NatalSection go={go} addToCart={addToCart} /></div> : null}
      {promos.length ? (
        <div className="fdt-reveal" style={{ ...homeSection, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {promos.map((p) => <PromoCombo key={p.id} promo={p} go={go} addToCart={addToCart} />)}
        </div>
      ) : null}
      <div className="fdt-reveal" style={homeSection}>
        <SectionHead eyebrow="Os queridinhos" title="Mais pedidos" action="Ver tudo" onAction={() => go('catalog', 'Bolos')} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 20 }}>
          {featured.map((p, i) => <div key={p.id} className="fdt-stagger" style={{ animationDelay: i * 70 + 'ms', display: 'grid' }}><KitCard key={p.id} {...p} onOpen={() => go('product', p.id)} onAdd={(it) => addToCart({ ...it, id: p.id })} /></div>)}
        </div>
      </div>
      <ReviewsSection />
      <div className="fdt-reveal" style={{ background: 'var(--surface-card)', borderTop: '1px solid var(--border-soft)', borderBottom: '1px solid var(--border-soft)', padding: '56px 0' }}>
        <div style={homeSection}>
          <SectionHead eyebrow="Como encomendar" title="Do pedido à sua mesa" />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: 28 }}>
            {steps.map(([ic, t, d], i) => (
              <div key={t} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ width: 48, height: 48, borderRadius: 999, background: 'var(--magenta-50)', color: 'var(--magenta-500)', display: 'grid', placeItems: 'center' }}><KitIcon name={ic} size={22} /></div>
                <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 21, color: 'var(--text-strong)' }}>{i + 1}. {t}</div>
                <div style={{ fontSize: 15, color: 'var(--text-body)' }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="fdt-reveal" style={homeSection}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 32, alignItems: 'center', background: 'var(--surface-brand-soft)', borderRadius: 'var(--radius-lg)', padding: '40px 44px', border: '1px solid var(--magenta-100)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 12, letterSpacing: 'var(--tracking-eyebrow)', color: 'var(--text-gold)' }}>PRESENTE QUE SE COME</span>
          <h2 style={homeH2}>Monte sua caixa de doces</h2>
          <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6 }}>Para presentear, com tag e cartão escrito à mão. Ou só pra você, numa caixa simples.</p>
          <div><KitButton icon="gift" onClick={() => go('gift')}>Montar minha caixa</KitButton></div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 18, alignItems: 'flex-end' }}>
          <KitGiftTag to="Ana" from="Bia" season={season} width={150} />
        </div>
      </div>
      </div>
      <div className="fdt-reveal" style={homeSection}>
        <SectionHead eyebrow="Da nossa cozinha" title="Fornada da semana" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 12 }}>
          {[1, 2, 3, 4, 5, 6].map((n) => <KitPhoto key={n} ratio="1 / 1" label="foto da fornada" />)}
        </div>
      </div>
    </main>
  );
}

window.HomeScreen = HomeScreen;
