const { Button: InButton, Icon: InIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

function InfoScreen({ go }) {
  const [q, setQ] = React.useState('');
  const [open, setOpen] = React.useState(0);
  const list = window.FDT_BAIRROS.filter((b) => b.nome.toLowerCase().includes(q.toLowerCase()));
  const faq = [
    ['Com quanto tempo preciso encomendar?', 'Brownies com 24 h, bolos e sobremesas com 48 h, panetones e docinhos com 72 h. No Natal, as encomendas fecham em 20/12.'],
    ['Como pago?', 'Pix ou cartão de crédito (até 3× sem juros) direto no site. O pedido só entra na agenda depois da confirmação.'],
    ['Posso cancelar ou mudar a data?', 'Até 48 h antes, sem custo. Depois disso o bolo já está em produção e não conseguimos devolver o valor, mas dá para trocar o endereço.'],
    ['Como funciona a entrega?', 'O bolo vai refrigerado e preso na base. Você recebe aviso no WhatsApp e no e-mail quando sai e quando estiver chegando.'],
    ['Tem opção sem lactose ou sem glúten?', 'Alguns sabores sim. Escreva nas observações do pedido e a gente confirma antes de produzir.'],
  ];
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '40px var(--gutter) 80px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 40 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 12, letterSpacing: 'var(--tracking-eyebrow)', color: 'var(--text-gold)' }}>COMO PEDIR</span>
        <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 44, color: 'var(--text-strong)' }}>Encomendas, entregas e dúvidas</h1>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 40, alignItems: 'start' }}>
        <section className="fdt-reveal" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 30, color: 'var(--text-strong)' }}>Taxa de entrega por bairro</h2>
          <p style={{ margin: 0, fontSize: 15 }}>Saímos do {window.FDT_ATELIE.nome}, no Aeroclube. A taxa segue a distância: R$ 7,00 de saída + R$ 1,90 por km, mínimo R$ 12,90.</p>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Procure seu bairro" style={ctInput} />
          <div style={{ maxHeight: 360, overflow: 'auto', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-md)', background: 'var(--surface-card)' }}>
            {list.map((b) => (
              <div key={b.nome} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', borderBottom: '1px solid var(--border-soft)', fontSize: 15 }}>
                <span>{b.nome} <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>· {b.km} km</span></span><b style={{ color: 'var(--text-price)' }}>{window.FDT_brl(window.FDT_FEE(b.km))}</b>
              </div>
            ))}
            {!list.length ? <div style={{ padding: 14, fontSize: 14 }}>Não achou? A gente entrega em toda Porto Velho: escolha o bairro mais próximo e ajustamos na confirmação.</div> : null}
          </div>
        </section>
        <section className="fdt-reveal" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h2 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 30, color: 'var(--text-strong)' }}>Perguntas frequentes</h2>
          {faq.map(([t, a], i) => (
            <div key={t} style={{ border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-md)', background: 'var(--surface-card)', overflow: 'hidden' }}>
              <button onClick={() => setOpen(open === i ? -1 : i)} style={{ width: '100%', minHeight: 52, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '0 16px', border: 'none', background: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontWeight: 800, fontSize: 15, color: 'var(--text-strong)', textAlign: 'left' }}>
                {t}<span style={{ display: 'flex', transform: open === i ? 'rotate(90deg)' : 'none', transition: 'transform var(--dur-base) var(--ease-out)' }}><InIcon name="chevron-right" size={18} /></span>
              </button>
              <div style={{ display: 'grid', gridTemplateRows: open === i ? '1fr' : '0fr', transition: 'grid-template-rows var(--dur-slow) var(--ease-out)' }}>
                <div style={{ overflow: 'hidden' }}><p style={{ margin: 0, padding: '0 16px 16px', fontSize: 15, lineHeight: 1.6 }}>{a}</p></div>
              </div>
            </div>
          ))}
          {window.FDT_WA ? <div style={{ marginTop: 8 }}><InButton variant="whatsapp" href={'https://wa.me/' + window.FDT_WA}>Tirar dúvida no WhatsApp</InButton></div> : <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Outra dúvida? Escreva para {window.FDT_CONFIG.email}.</span>}
        </section>
      </div>
    </main>
  );
}

window.InfoScreen = InfoScreen;
