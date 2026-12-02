const { Button: RwButton, OptionChips: RwChips, Icon: RwIcon, Logo: RwLogo } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const RW_VALUES = [50, 100, 150, 300];
const rwBRL = (n) => 'R$ ' + Number(n).toFixed(2).replace('.', ',');
const rwSite = () => location.origin + '/';
const rwCopy = (t, ok) => { try { navigator.clipboard.writeText(t); window.FDT_SERVER.toast(ok || 'Copiado.'); } catch (e) { window.FDT_SERVER.toast('Não consegui copiar. Selecione e copie.', true); } };
const rwShare = (text) => 'https://wa.me/?text=' + encodeURIComponent(text);
const rwInput = { height: 48, padding: '0 14px', borderRadius: 12, border: '1px solid var(--border-strong)', background: 'var(--surface-card)', fontFamily: 'var(--font-sans)', fontSize: 16, color: 'var(--text-strong)', width: '100%', boxSizing: 'border-box' };

function GiftCardVisual({ value, to, msg }) {
  return (
    <div aria-label="Prévia do vale-presente" style={{ position: 'relative', borderRadius: 22, padding: 'clamp(20px, 4vw, 28px)', background: 'var(--magenta-500)', color: '#fff', aspectRatio: '1.6 / 1', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden', boxShadow: 'var(--shadow-md)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <RwLogo variant="logotipo" tone="branco" height={26} />
        <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.04em', opacity: .9 }}>Vale-presente</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(34px, 7vw, 46px)', lineHeight: 1 }}>{rwBRL(value)}</span>
        <span style={{ fontSize: 14, opacity: .95, minHeight: 20, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{to ? 'Para ' + to : 'Para quem você quiser'}{msg ? ' · “' + msg + '”' : ''}</span>
      </div>
    </div>
  );
}

function GiftCardScreen({ go, onBuy }) {
  const [value, setValue] = React.useState(100);
  const [to, setTo] = React.useState(''); const [msg, setMsg] = React.useState('');
  const srv = !!(window.FDT_SERVER && window.FDT_SERVER.server);
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box' }}>
      <BackBar go={go} to="home" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 'clamp(24px, 5vw, 56px)', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <h1 style={{ margin: '0 0 10px', fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(32px, 4.6vw, 48px)', lineHeight: 1.05, color: 'var(--text-strong)' }}>Vale-presente</h1>
            <p style={{ margin: 0, fontSize: 17, lineHeight: 1.6 }}>Presenteie com doce. Quem recebe escolhe o que quiser no site e usa o código na hora de pagar. Vale por 1 ano e pode ser usado em mais de um pedido até acabar o saldo.</p>
          </div>
          <RwChips label="Valor" options={RW_VALUES.map((v) => ({ value: v, label: rwBRL(v).replace(',00', '') }))} value={value} onChange={setValue} />
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-strong)' }}>Para quem é</span><input value={to} onChange={(e) => setTo(e.target.value.slice(0, 40))} placeholder="Ex.: Ana" style={rwInput} /></label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-strong)' }}>Mensagem <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>(opcional)</span></span><textarea value={msg} onChange={(e) => setMsg(e.target.value.slice(0, 200))} rows={3} placeholder="Ex.: Feliz aniversário! Escolhe o seu bolo preferido." style={{ ...rwInput, height: 'auto', padding: 14, lineHeight: 1.5, resize: 'vertical' }} /></label>
          {srv ? <div><RwButton size="lg" icon="gift" onClick={() => onBuy({ id: 'vale', name: 'Vale-presente', size: rwBRL(value), price: value, value, qty: 1, giftcard: { to: to.trim(), msg: msg.trim() } })}>Comprar vale de {rwBRL(value)}</RwButton></div>
            : <p style={{ margin: 0, fontSize: 14, color: 'var(--magenta-700)' }}>O vale-presente fica disponível com o site publicado.</p>}
          <ul style={{ listStyle: 'none', margin: 0, padding: '16px 0 0', borderTop: '1px solid var(--border-soft)', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 15 }}>
            <li style={{ display: 'flex', gap: 10 }}><RwIcon name="check" size={18} color="var(--magenta-500)" />Pagamento por Pix ou cartão, como um pedido normal</li>
            <li style={{ display: 'flex', gap: 10 }}><RwIcon name="check" size={18} color="var(--magenta-500)" />O código aparece aqui e em "Meus pedidos" assim que o pagamento confirma</li>
            <li style={{ display: 'flex', gap: 10 }}><RwIcon name="check" size={18} color="var(--magenta-500)" />Você manda para a pessoa pelo WhatsApp com um toque</li>
          </ul>
        </div>
        <div style={{ position: 'sticky', top: 110 }}><GiftCardVisual value={value} to={to.trim()} msg={msg.trim()} /></div>
      </div>
    </main>
  );
}

// códigos de vale de um pedido digital: aparecem quando o pagamento confirma
function GiftCodes({ order }) {
  const [cards, setCards] = React.useState(null);
  const paid = order && order.status !== 'recebido';
  React.useEffect(() => {
    if (!order || order.mode !== 'Digital' || !paid || !window.FDT_SERVER.server) return;
    let alive = true;
    window.FDT_SERVER.site.rewards(order.code).then((r) => { if (alive && r) setCards(r.giftcards.filter((g) => g.order === order.code)); }).catch(() => {});
    return () => { alive = false; };
  }, [order && order.code, paid]);
  if (!order || order.mode !== 'Digital') return null;
  if (!paid) return <div style={{ padding: 16, borderRadius: 16, background: 'var(--surface-card)', border: '1px solid var(--border-soft)', fontSize: 15 }}>O código do vale aparece aqui assim que o pagamento for confirmado.</div>;
  if (!cards) return <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Gerando o código do vale…</span>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
      {cards.map((g) => {
        const text = `${g.to ? g.to + ', você' : 'Você'} ganhou um vale-presente de ${rwBRL(g.value)} da Flor de Tangerina!${g.msg ? '\n“' + g.msg + '”' : ''}\nCódigo: ${g.code}\nEscolha seus doces em ${rwSite()} e use o código na hora de pagar. Vale até ${g.until.split('-').reverse().join('/')}.`;
        return (
          <div key={g.code} style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16, borderRadius: 18, background: 'var(--surface-card)', border: '1px solid var(--border-soft)' }}>
            <GiftCardVisual value={g.value} to={g.to} msg={g.msg} />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <b style={{ fontSize: 20, letterSpacing: '.06em', color: 'var(--text-strong)', fontVariantNumeric: 'tabular-nums' }}>{g.code}</b>
              <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Saldo {rwBRL(g.balance)}</span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <a href={rwShare(text)} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, padding: '0 18px', borderRadius: 999, background: 'var(--action-whatsapp)', color: '#fff', fontWeight: 800, fontSize: 14, textDecoration: 'none' }}><RwIcon name="brand-whatsapp" size={18} />Enviar pelo WhatsApp</a>
              <RwButton variant="secondary" onClick={() => rwCopy(g.code, 'Código copiado.')}>Copiar código</RwButton>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// novidades e promoções: consentimento à parte, liga e desliga quando quiser
function RwMarketing({ initial, card }) {
  const [on, setOn] = React.useState(initial); const [busy, setBusy] = React.useState(false);
  const flip = async () => { setBusy(true); try { const r = await window.FDT_SERVER.site.marketing(!on); setOn(!!(r && r.marketing)); } catch (e) { /* mantém */ } finally { setBusy(false); } };
  return (
    <div style={{ ...card, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
      <span style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, flex: '1 1 220px' }}>
        <b style={{ color: 'var(--text-strong)' }}>Novidades e promoções</b>
        <span style={{ fontSize: 14, lineHeight: 1.5 }}>{on ? 'Você recebe o cardápio das datas especiais e promoções por e-mail e WhatsApp. Pode sair quando quiser.' : 'Quer saber primeiro do cardápio de Natal, Páscoa e das promoções? Só com a sua permissão.'}</span>
      </span>
      <button type="button" role="switch" aria-checked={on} disabled={busy} onClick={flip} style={{ minHeight: 44, padding: '0 18px', borderRadius: 999, border: '1px solid ' + (on ? 'var(--border-strong)' : 'var(--magenta-500)'), background: on ? 'transparent' : 'var(--magenta-500)', color: on ? 'var(--text-body)' : '#fff', font: '700 14px var(--font-sans)', cursor: 'pointer' }}>{on ? 'Não quero mais' : 'Quero receber'}</button>
    </div>
  );
}

// "Seus benefícios" em Meus pedidos: fidelidade, cupons, código de amiga e vales comprados
function BenefitsPanel() {
  const [r, setR] = React.useState(undefined);
  React.useEffect(() => { if (!window.FDT_SERVER.server) { setR(null); return; } window.FDT_SERVER.site.rewards().then(setR).catch(() => setR(null)); }, []);
  if (!r) return null;
  const card = { display: 'flex', flexDirection: 'column', gap: 10, padding: 18, borderRadius: 18, background: 'var(--surface-card)', border: '1px solid var(--border-soft)' };
  const pct = Math.min(100, Math.round(((r.rules.loyaltyBlock - r.loyalty.toNext) / r.rules.loyaltyBlock) * 100));
  const shareText = r.referralCode ? `Conhece a Flor de Tangerina? Doces feitos à mão em Porto Velho. Use meu código ${r.referralCode} e ganhe ${r.rules.friendPct}% de desconto na primeira compra: ${rwSite()}` : '';
  return (
    <section aria-label="Seus benefícios" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h2 style={{ margin: '8px 0 0', fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 28, color: 'var(--text-strong)' }}>Seus benefícios</h2>
      {r.enabled.loyalty ? (
        <div style={card}>
          <b style={{ color: 'var(--text-strong)' }}>Cartão fidelidade</b>
          <span style={{ fontSize: 14 }}>A cada {rwBRL(r.rules.loyaltyBlock).replace(',00', '')} em pedidos, você ganha um cupom de {rwBRL(r.rules.loyaltyReward).replace(',00', '')}.</span>
          <div style={{ height: 10, borderRadius: 999, background: 'var(--creme-200)', overflow: 'hidden' }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><div style={{ width: pct + '%', height: '100%', background: 'var(--magenta-500)' }}></div></div>
          <span style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>Faltam {rwBRL(r.loyalty.toNext)} para o próximo cupom.</span>
        </div>
      ) : null}
      <RwMarketing initial={!!r.marketing} card={card} />
      {r.review ? <div style={card}><b style={{ color: 'var(--text-strong)' }}>Avalie e ganhe</b><span style={{ fontSize: 14, lineHeight: 1.5 }}>Depois que o pedido for entregue, avalie em "Meus pedidos" e ganhe {r.review} no próximo.</span></div> : null}
      {r.birthday && r.birthday.gift ? (
        <div style={card}>
          <b style={{ color: 'var(--text-strong)' }}>Presente de aniversário</b>
          <span style={{ fontSize: 14, lineHeight: 1.5 }}>{r.birthday.saved ? 'Seu aniversário está anotado (' + r.birthday.saved + '). No seu mês você ganha ' + r.birthday.gift + ', com o cupom aparecendo aqui.' : 'Informe seu aniversário (só dia e mês) no próximo pedido e ganhe ' + r.birthday.gift + ' no seu mês.'}</span>
        </div>
      ) : null}
      {r.coupons.length ? (
        <div style={card}>
          <b style={{ color: 'var(--text-strong)' }}>Seus cupons</b>
          {r.coupons.map((c) => (
            <div key={c.code} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', paddingTop: 8, borderTop: '1px solid var(--border-soft)' }}>
              <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}><b style={{ letterSpacing: '.04em' }}>{c.code}</b><span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{c.pct ? c.pct + '% de desconto' : rwBRL(c.value)} · {c.label || (c.kind === 'fidelidade' ? 'fidelidade' : 'indicação')}{c.min ? ' · pedidos a partir de ' + rwBRL(c.min) : ''} · até {c.until.split('-').reverse().join('/')}</span></span>
              <RwButton size="sm" variant="secondary" onClick={() => rwCopy(c.code, 'Cupom copiado. Cole na sacola, no campo de cupom.')}>Copiar</RwButton>
            </div>
          ))}
        </div>
      ) : null}
      {r.referralCode ? (
        <div style={card}>
          <b style={{ color: 'var(--text-strong)' }}>Indique uma amiga</b>
          <span style={{ fontSize: 14, lineHeight: 1.5 }}>Ela ganha {r.rules.friendPct}% na primeira compra e você ganha um cupom de {rwBRL(r.rules.referralReward).replace(',00', '')} quando o pedido dela for pago.</span>
          <b style={{ fontSize: 20, letterSpacing: '.06em', color: 'var(--magenta-700)' }}>{r.referralCode}</b>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a href={rwShare(shareText)} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minHeight: 44, padding: '0 18px', borderRadius: 999, background: 'var(--action-whatsapp)', color: '#fff', fontWeight: 800, fontSize: 14, textDecoration: 'none' }}><RwIcon name="brand-whatsapp" size={18} />Mandar para uma amiga</a>
            <RwButton variant="secondary" onClick={() => rwCopy(r.referralCode, 'Código copiado.')}>Copiar código</RwButton>
          </div>
        </div>
      ) : null}
      {r.giftcards.length ? (
        <div style={card}>
          <b style={{ color: 'var(--text-strong)' }}>Vales que você comprou</b>
          {r.giftcards.map((g) => <div key={g.code} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', fontSize: 14, paddingTop: 8, borderTop: '1px solid var(--border-soft)' }}><span><b>{g.code}</b>{g.to ? ' · para ' + g.to : ''}</span><span>saldo {rwBRL(g.balance)} de {rwBRL(g.value)}</span></div>)}
        </div>
      ) : null}
    </section>
  );
}

Object.assign(window, { GiftCardScreen, GiftCodes, BenefitsPanel, GiftCardVisual });
