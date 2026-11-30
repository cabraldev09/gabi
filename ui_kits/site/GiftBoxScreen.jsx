const { QuantityStepper: GbQty, OptionChips: GbChips, Button: GbButton, GiftTag: GbTag, ProductPhoto: GbPhoto, Icon: GbIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const GB_ITEMS = [
  { id: 'brownie', name: 'Brownie de cacau 70%', price: 9 },
  { id: 'brownie-tang', name: 'Brownie de tangerina', price: 10 },
  { id: 'brigadeiro', name: 'Brigadeiro (2 un)', price: 7 },
  { id: 'camafeu', name: 'Camafeu de nozes (2 un)', price: 9 },
  { id: 'minipanetone', name: 'Mini panetone 100 g', price: 18 },
  { id: 'cookie', name: 'Cookie de laranja e chocolate branco', price: 8 },
];
const GB_BOXES = { 'Pequena · 4': { slots: 4, price: 12 }, 'Média · 6': { slots: 6, price: 16 }, 'Grande · 9': { slots: 9, price: 22 } };

function GbStep({ n, title, children }) {
  return (
    <section className="fdt-reveal" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 20, background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-lg)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 28, height: 28, borderRadius: 999, background: 'var(--magenta-500)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 14 }}>{n}</span>
        <h2 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 23, color: 'var(--text-strong)' }}>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function GiftBoxScreen({ go, addToCart, season }) {
  const [forWho, setForWho] = React.useState('Para presentear');
  const gift = forWho === 'Para presentear';
  const [box, setBox] = React.useState('Média · 6');
  const [qty, setQty] = React.useState({ brownie: 2, brigadeiro: 1 });
  const [to, setTo] = React.useState('');
  const [from, setFrom] = React.useState('');
  const [msg, setMsg] = React.useState(season === 'natal' ? 'Um Natal com cheiro de tangerina.' : 'Feito à mão, com carinho.');
  const [card, setCard] = React.useState(true);
  const slots = GB_BOXES[box].slots;
  const used = Object.values(qty).reduce((s, n) => s + n, 0);
  const cardPrice = gift && card ? 4 : 0;
  const total = GB_BOXES[box].price + cardPrice + GB_ITEMS.reduce((s, it) => s + (qty[it.id] || 0) * it.price, 0);
  const setItem = (id, n) => setQty((q) => ({ ...q, [id]: n }));
  const add = () => {
    const contents = GB_ITEMS.filter((i) => qty[i.id]).map((i) => qty[i.id] + '× ' + i.name.split(' (')[0]).join(', ');
    addToCart({ id: 'caixa', name: gift ? 'Caixa de presente' : 'Caixa de doces', size: box, flavor: contents, price: total, qty: 1, gift: gift ? { to, from, msg: card ? msg : '' } : null });
    go('cart');
  };
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '40px var(--gutter) 80px', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
        <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: 12, letterSpacing: 'var(--tracking-eyebrow)', color: 'var(--text-gold)' }}>MONTE SEU PEDIDO</span>
        <h1 style={{ margin: 0, fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 44, color: 'var(--text-strong)' }}>Sua caixa de doces, do seu jeito</h1>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 32, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <GbStep n="1" title="Para quem é?">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[['Para presentear', 'gift', 'Com tag, laço e cartão escrito à mão'], ['Para mim', 'heart', 'Caixa simples, sem cartão']].map(([v, ic, d]) => (
                <button key={v} onClick={() => setForWho(v)} className="fdt-press" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 6, padding: 14, borderRadius: 'var(--radius-md)', cursor: 'pointer', fontFamily: 'var(--font-sans)', border: forWho === v ? '1.5px solid var(--magenta-500)' : '1px solid var(--border-soft)', background: forWho === v ? 'var(--magenta-50)' : 'var(--surface-page)', transition: 'all var(--dur-base) var(--ease-out)' }}>
                  <GbIcon name={ic} size={22} color="var(--magenta-500)" />
                  <b style={{ color: 'var(--text-strong)', fontSize: 15 }}>{v}</b>
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{d}</span>
                </button>
              ))}
            </div>
          </GbStep>
          <GbStep n="2" title="Tamanho da caixa">
            <GbChips options={Object.keys(GB_BOXES).map((k) => ({ value: k, label: k + ' espaços · ' + window.FDT_brl(GB_BOXES[k].price) }))} value={box} onChange={setBox} />
          </GbStep>
          <GbStep n="3" title="Escolha os doces">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 800, color: used > slots ? 'var(--magenta-700)' : 'var(--text-leaf)' }}><span>{used} de {slots} espaços</span>{used === slots ? <span>Caixa completa</span> : null}</div>
            <div style={{ height: 6, borderRadius: 999, background: 'var(--creme-200)', overflow: 'hidden' }}><div style={{ width: Math.min(100, used / slots * 100) + '%', height: '100%', background: 'var(--oliva-500)', transition: 'width var(--dur-slow) var(--ease-out)' }}></div></div>
            <div>
              {GB_ITEMS.map((it) => (
                <div key={it.id} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 14, alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border-soft)' }}>
                  <span style={{ fontSize: 15, color: 'var(--text-strong)', fontWeight: 600 }}>{it.name}</span>
                  <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>{window.FDT_brl(it.price)}</span>
                  <GbQty value={qty[it.id] || 0} min={0} max={slots} onChange={(n) => (n <= (qty[it.id] || 0) || used < slots) && setItem(it.id, n)} />
                </div>
              ))}
            </div>
          </GbStep>
          {gift ? (
            <GbStep n="4" title="Tag e cartão">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>Para</span><input style={ctInput} value={to} onChange={(e) => setTo(e.target.value)} placeholder="Ana" maxLength={18} /></label>
                <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>De</span><input style={ctInput} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Bia" maxLength={18} /></label>
              </div>
              <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}><input type="checkbox" checked={card} onChange={(e) => setCard(e.target.checked)} style={{ width: 20, height: 20, accentColor: 'var(--magenta-500)' }} />Incluir cartão escrito à mão (+ {window.FDT_brl(4)})</label>
              {card ? <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}><span style={ctLabel}>Mensagem ({60 - msg.length})</span><input style={ctInput} value={msg} maxLength={60} onChange={(e) => setMsg(e.target.value)} /></label> : null}
            </GbStep>
          ) : null}
        </div>
        <aside style={{ position: 'sticky', top: 120, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center', background: 'var(--surface-card)', border: '1px solid var(--border-soft)', borderRadius: 'var(--radius-lg)', padding: 24, boxShadow: 'var(--shadow-sm)' }}>
          <span style={ctLabel}>Prévia</span>
          <div style={{ display: 'flex', gap: 20, alignItems: 'flex-end', justifyContent: 'center', flexWrap: 'wrap' }}>
            <div style={{ width: gift ? 190 : 240, transition: 'width var(--dur-slow) var(--ease-out)' }}><GbPhoto ratio="1 / 1" label={gift ? 'caixa com laço' : 'caixa simples'} /></div>
            {gift ? <div className="fdt-pop"><GbTag to={to} from={from} message={card ? msg : ''} season={season} width={140} /></div> : null}
          </div>
          <div style={{ width: '100%', fontSize: 14, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Caixa {box}</span><span>{window.FDT_brl(GB_BOXES[box].price)}</span></div>
            {cardPrice ? <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Cartão à mão</span><span>{window.FDT_brl(cardPrice)}</span></div> : null}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontWeight: 800, fontSize: 22, color: 'var(--text-price)', paddingTop: 12, borderTop: '1px solid var(--border-soft)' }}><span>Total</span><span>{window.FDT_brl(total)}</span></div>
          <GbButton size="lg" fullWidth icon={gift ? 'gift' : 'shopping-bag'} disabled={!used || used > slots} onClick={add}>{used ? 'Adicionar à sacola' : 'Escolha ao menos 1 doce'}</GbButton>
        </aside>
      </div>
    </main>
  );
}

window.GiftBoxScreen = GiftBoxScreen;
