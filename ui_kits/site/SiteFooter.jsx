// Rodapé do site: borda recortada de confeitaria, contato, entrega, pagamento e links em grupos.
// (Sem link para o painel: a área da confeitaria é acessada direto pelo endereço.)
const { Logo: SfLogo, Icon: SfIcon, PaymentBrands: SfBrands } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const SF_CSS = `
.sf{position:relative;margin-top:40px;background:var(--texture-grain-light),var(--magenta-500);color:#fff}
.sf::before{content:'';position:absolute;left:0;right:0;top:-13px;height:14px;background:radial-gradient(circle at 14px 14px,var(--magenta-500) 13.5px,transparent 14px) 0 0/28px 14px repeat-x;pointer-events:none}
.sf-in{max-width:var(--container-max);margin:0 auto;padding:56px var(--gutter) 28px;box-sizing:border-box}
.sf-top{display:grid;grid-template-columns:minmax(0,1.1fr) repeat(2,minmax(0,1fr));gap:40px}
.sf h4{font:800 13px var(--font-sans);letter-spacing:.08em;text-transform:uppercase;margin:0 0 14px;color:var(--creme-100)}
.sf-row{display:flex;align-items:flex-start;gap:10px;font:15px/1.5 var(--font-sans);color:#fff;text-decoration:none}
.sf a.sf-row:hover{text-decoration:underline;text-underline-offset:4px;color:#fff}
.sf-links{margin-top:40px;padding-top:28px;border-top:1px dashed rgba(255,241,226,.35);display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px}
.sf-links a{display:flex;align-items:center;min-height:40px;color:#fff;font:600 15px var(--font-sans);text-decoration:none}
.sf-links a:hover{text-decoration:underline;text-underline-offset:4px;color:#fff}
.sf-bottom{margin-top:28px;padding-top:18px;border-top:1px solid rgba(255,255,255,.22);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font:13px var(--font-sans);color:var(--creme-100)}
@media (max-width:860px){.sf-top{grid-template-columns:1fr;gap:28px}.sf-links{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 20px}}
@media (max-width:720px){.sf-in{padding-bottom:calc(92px + env(safe-area-inset-bottom))}}
`;
function useSfCss() { React.useEffect(() => { if (document.getElementById('sf-css')) return; const s = document.createElement('style'); s.id = 'sf-css'; s.textContent = SF_CSS; document.head.appendChild(s); }, []); }

function SiteFooter({ go }) {
  useSfCss();
  const C = window.FDT_CONFIG || {}; const A = window.FDT_ATELIE || {};
  const wa = String(C.whatsapp || '').replace(/\D/g, ''); const ig = String(C.instagram || '').replace(/^@/, '');
  const corp = window.FDT_CORPORATE && window.FDT_CORPORATE.enabled && (window.FDT_CORPORATE.kits || []).length;
  const vale = !window.FDT_REWARDS || window.FDT_REWARDS.giftcard;
  const groups = [
    ['Pedidos', [['Meus pedidos', 'tracking'], ['Pronta entrega', 'pronta'], ['Encomenda especial', 'custom']]],
    ['Presentes', [corp && ['Para empresas', 'empresas'], vale && ['Vale-presente', 'vale'], ['Monte sua caixa', 'gift']].filter(Boolean)],
    ['Ajuda', [['Como pedir e entregas', 'info'], ['Privacidade e termos', 'privacy']]],
    ['A confeitaria', [['Sobre nós', 'about']]],
  ];
  const link = (label, to) => <a key={label} href={'#/' + to} onClick={(e) => { e.preventDefault(); go(to); }}>{label}</a>;
  return (
    <footer className="sf">
      <div className="sf-in">
        <div className="sf-top">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <SfLogo variant="logotipo-2linhas" tone="branco" height={78} />
            <p style={{ margin: 0, fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: 19, color: 'var(--creme-100)' }}>feito à mão pra sua mesa</p>
          </div>
          <div>
            <h4>Contato</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {wa ? <a className="sf-row" href={'https://wa.me/' + (wa.length <= 11 ? '55' + wa : wa)} target="_blank" rel="noopener"><SfIcon name="brand-whatsapp" size={18} />WhatsApp {C.whatsapp}</a> : null}
              {ig ? <a className="sf-row" href={'https://instagram.com/' + ig} target="_blank" rel="noopener"><SfIcon name="brand-instagram" size={18} />@{ig}</a> : null}
              <span className="sf-row"><SfIcon name="clock" size={18} />Encomendas com 48 h de antecedência · ter a sáb, 9h às 18h</span>
            </div>
          </div>
          <div>
            <h4>Entrega e retirada</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="sf-row"><SfIcon name="truck" size={18} style={{ marginTop: 2 }} />Entrega em Porto Velho por motoboy do iFood</span>
              <span className="sf-row"><SfIcon name="map-pin" size={18} style={{ marginTop: 2 }} />Retirada grátis no {A.nome}{A.endereco ? ', ' + A.endereco : ''}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', marginTop: 6 }}><span style={{ fontSize: 13, color: 'var(--creme-100)' }}>Pagamento seguro</span><SfBrands tone="white" marks={['pix', 'visa', 'mastercard', 'elo']} height={22} gap={18} /></span>
            </div>
          </div>
        </div>
        <nav className="sf-links" aria-label="Links do rodapé">
          {groups.map(([t, items]) => <div key={t}><h4>{t}</h4>{items.map(([l, to]) => link(l, to))}</div>)}
        </nav>
        <div className="sf-bottom"><span>© {new Date().getFullYear()} Flor de Tangerina · Confeitaria Artesanal</span><span>Porto Velho · Rondônia</span></div>
      </div>
    </footer>
  );
}

window.SiteFooter = SiteFooter;
