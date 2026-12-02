const { Icon: RwaIcon } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const rwaApi = async (method, url, body) => {
  const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-FDT': '1' }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (e) { /* vazio */ }
  if (!r.ok) throw new Error((j && j.error) || 'Erro ' + r.status);
  return j;
};
const rwaPhone = (p) => (/^55\d{10,11}$/.test(p) ? `(${p.slice(2, 4)}) ${p.slice(4, -4)}-${p.slice(-4)}` : p);
const rwaDate = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '');

const rwaKind = { fidelidade: 'Fidelidade', indicacao: 'Indicação', aniversario: 'Aniversário', manual: 'Para uma cliente', avaliacao: 'Avaliação' };
const rwaRule = (r) => (r.type === 'pct' ? r.value + '% de desconto' : window.FDT_brl(r.value) + ' de desconto') + (r.min ? ' em pedidos a partir de ' + window.FDT_brl(r.min) : '');

// tipo (R$ ou %), valor, pedido mínimo e validade: usado no aniversário e no cupom para uma cliente
function RwaRuleFields({ v, set, idp }) {
  const num = (k) => (e) => set({ ...v, [k]: e.target.value.replace(/[^\d]/g, '').slice(0, 4) });
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 120px), 1fr))', gap: 10 }}>
      <AdField label="Tipo"><select id={idp + '-type'} value={v.type} onChange={(e) => set({ ...v, type: e.target.value })} style={ad.input}><option value="valor">Valor (R$)</option><option value="pct">Porcentagem (%)</option></select></AdField>
      <AdField label={v.type === 'pct' ? 'Desconto (%)' : 'Desconto (R$)'}><input value={v.value} onChange={num('value')} inputMode="numeric" style={ad.input} /></AdField>
      <AdField label="Pedido mínimo (R$)"><input value={v.min} onChange={num('min')} inputMode="numeric" placeholder="0 = sem mínimo" style={ad.input} /></AdField>
      <AdField label="Vale por (dias)"><input value={v.days} onChange={num('days')} inputMode="numeric" style={ad.input} /></AdField>
    </div>
  );
}

function RwaNiver({ cfg, save, birthdays }) {
  const [v, setV] = React.useState({ type: cfg.niver.type, value: String(cfg.niver.value), min: String(cfg.niver.min || ''), days: String(cfg.niver.days) });
  const dirty = v.type !== cfg.niver.type || Number(v.value) !== cfg.niver.value || Number(v.min || 0) !== cfg.niver.min || Number(v.days) !== cfg.niver.days;
  const bad = !(Number(v.value) > 0) || (v.type === 'pct' && Number(v.value) > 50) || (v.type !== 'pct' && Number(v.value) > 500) || !(Number(v.days) >= 1 && Number(v.days) <= 365);
  return (
    <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <b style={{ color: 'var(--text-strong)', fontSize: 16 }}>Cupom de aniversário</b>
        <Toggle label="Ligar cupom de aniversário" on={!!cfg.birthday} onChange={() => save({ birthday: !cfg.birthday }, (cfg.birthday ? 'Desligar' : 'Ligar') + ' o cupom de aniversário?')} />
      </div>
      <span style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--text-body)' }}>
        A cliente informa o dia e o mês no checkout (opcional). No mês do aniversário ela recebe um cupom NIVER-… só dela, uma vez por ano, pelo WhatsApp e e-mail (se autorizou). Hoje: <b>{rwaRule(cfg.niver)}</b>, válido por {cfg.niver.days} dias. {birthdays.total} aniversário(s) cadastrado(s).
      </span>
      <RwaRuleFields v={v} set={setV} idp="niver" />
      <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>Até 50% ou R$ 500. Quem cadastra o aniversário dentro do próprio mês ganha a partir do ano seguinte.</span>
      {dirty ? <div><AdButton size="sm" disabled={bad} onClick={() => save({ niver: { type: v.type, value: Number(v.value), min: Number(v.min || 0), days: Number(v.days) } }, 'Salvar o novo cupom de aniversário?')}>Salvar valor</AdButton></div> : null}
    </div>
  );
}

// cupom por avaliação: quem avalia um pedido entregue ganha um cupom para o próximo
function RwaReview({ cfg, save }) {
  const r = cfg.avaliacao;
  const [v, setV] = React.useState({ type: r.type, value: String(r.value), min: String(r.min || ''), days: String(r.days) });
  const dirty = v.type !== r.type || Number(v.value) !== r.value || Number(v.min || 0) !== r.min || Number(v.days) !== r.days;
  const bad = !(Number(v.value) > 0) || (v.type === 'pct' && Number(v.value) > 50) || (v.type !== 'pct' && Number(v.value) > 500) || !(Number(v.days) >= 1 && Number(v.days) <= 365);
  return (
    <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <b style={{ color: 'var(--text-strong)', fontSize: 16 }}>Cupom por avaliação</b>
        <Toggle label="Ligar cupom por avaliação" on={!!cfg.review} onChange={() => save({ review: !cfg.review }, (cfg.review ? 'Desligar' : 'Ligar') + ' o cupom por avaliação?')} />
      </div>
      <span style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--text-body)' }}>Quem avalia um pedido entregue ganha um cupom AVAL-… só dela, um por pedido, para usar no próximo. Aparece na hora na tela e vai por WhatsApp/e-mail (se autorizou). Hoje: <b>{rwaRule(r)}</b>, válido por {r.days} dias.</span>
      <RwaRuleFields v={v} set={setV} idp="aval" />
      {dirty ? <div><AdButton size="sm" disabled={bad} onClick={() => save({ avaliacao: { type: v.type, value: Number(v.value), min: Number(v.min || 0), days: Number(v.days) } }, 'Salvar o novo cupom por avaliação?')}>Salvar valor</AdButton></div> : null}
    </div>
  );
}

function RwaClientCoupon({ onDone }) {
  const blank = { phone: '', type: 'valor', value: '20', min: '', days: '30', note: '' };
  const [v, setV] = React.useState(blank); const [busy, setBusy] = React.useState(false); const [err, setErr] = React.useState(''); const [out, setOut] = React.useState(null); const [copied, setCopied] = React.useState(false);
  const digits = v.phone.replace(/\D/g, '');
  const ok = digits.length >= 10 && Number(v.value) > 0 && Number(v.days) >= 1;
  const create = async () => {
    setBusy(true); setErr('');
    try { const r = await rwaApi('POST', '/api/admin/rewards/coupon', { phone: v.phone, type: v.type, value: Number(v.value), min: Number(v.min || 0), days: Number(v.days), note: v.note }); setOut(r); setV(blank); onDone(); }
    catch (e) { setErr(e.message); } finally { setBusy(false); }
  };
  const copy = () => { try { navigator.clipboard.writeText(out.text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch (e) { /* sem área de transferência */ } };
  return (
    <div style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <b style={{ color: 'var(--text-strong)', fontSize: 16 }}>Criar cupom para uma cliente</b>
      <span style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--text-body)' }}>Um cupom CLIENTE-… que só funciona com o WhatsApp dela. Bom para um pedido de desculpas, um agradecimento ou uma data especial.</span>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 10 }}>
        <AdField label="WhatsApp da cliente"><input value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value.slice(0, 20) })} placeholder="(69) 99999-0000" inputMode="tel" style={ad.input} /></AdField>
        <AdField label="Recado (opcional)"><input value={v.note} onChange={(e) => setV({ ...v, note: e.target.value.slice(0, 160) })} placeholder="Ex.: Obrigada por ser nossa cliente!" style={ad.input} /></AdField>
      </div>
      <RwaRuleFields v={v} set={setV} idp="cli" />
      {err ? <span role="alert" style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--magenta-700)' }}>{err}</span> : null}
      <div><AdButton size="sm" icon="tag" disabled={!ok || busy} onClick={create}>{busy ? 'Criando…' : 'Criar cupom'}</AdButton></div>
      {out ? (
        <div role="status" style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 14, borderRadius: 14, background: 'var(--magenta-50)', border: '1px solid var(--border-soft)' }}>
          <span style={{ fontSize: 14, color: 'var(--text-strong)' }}>Cupom <b style={{ letterSpacing: '.04em' }}>{out.code}</b> criado para {rwaPhone(out.phone)}, válido até {rwaDate(out.until)}.</span>
          <span style={{ fontSize: 13, color: 'var(--text-body)', lineHeight: 1.45 }}>{out.text}</span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <AdButton size="sm" variant="secondary" onClick={() => window.open('https://wa.me/' + out.phone + '?text=' + encodeURIComponent(out.text), '_blank', 'noopener')}>Enviar no WhatsApp</AdButton>
            <AdButton size="sm" variant="ghost" onClick={copy}>{copied ? 'Copiado' : 'Copiar mensagem'}</AdButton>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function AdminRewards() {
  const [d, setD] = React.useState(null); const [err, setErr] = React.useState(''); const [view, setView] = React.useState('vales');
  const load = React.useCallback(() => rwaApi('GET', '/api/admin/rewards').then(setD).catch((e) => setErr(e.message)), []);
  React.useEffect(() => { load(); }, []);
  if (err) return <div role="alert" style={{ ...ad.card, color: 'var(--magenta-700)', fontWeight: 700 }}>{err}</div>;
  if (!d) return <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>Carregando…</span>;
  const R = d.rules, cfg = d.config;
  const base = { loyalty: cfg.loyalty, referral: cfg.referral, giftcard: cfg.giftcard, birthday: !!cfg.birthday, niver: cfg.niver, review: !!cfg.review, avaliacao: cfg.avaliacao };
  const save = (patch, title, text) => window.confirmSave({ title, text, confirm: 'Salvar', saved: 'Salvo' }, () => rwaApi('PUT', '/api/admin/state/rewards', { value: { ...base, ...patch } }).then(load));
  const toggle = (k) => window.confirmSave({ title: (cfg[k] ? 'Desligar ' : 'Ligar ') + { loyalty: 'o cartão fidelidade', referral: 'o indique uma amiga', giftcard: 'a venda de vale-presente' }[k] + '?', text: cfg[k] ? 'Quem já tem cupom ou vale continua podendo usar.' : undefined, confirm: cfg[k] ? 'Desligar' : 'Ligar', saved: 'Salvo' },
    () => rwaApi('PUT', '/api/admin/state/rewards', { value: { ...base, [k]: !cfg[k] } }).then(load));
  const cancel = (code) => window.confirmSave({ title: 'Cancelar o cupom ' + code + '?', text: 'Ele deixa de funcionar na hora.', confirm: 'Cancelar cupom', saved: 'Cupom cancelado' }, () => rwaApi('POST', '/api/admin/rewards/coupon/' + code + '/cancel', {}).then(load));
  const sold = d.giftcards.reduce((s, g) => s + g.value, 0), open = d.giftcards.reduce((s, g) => s + g.balance, 0);
  const used = d.coupons.filter((c) => c.used).length;
  const prog = [
    ['loyalty', 'Cartão fidelidade', `A cada ${window.FDT_brl(R.loyalty.blockCents / 100)} em pedidos pagos, a cliente ganha um cupom de ${window.FDT_brl(R.loyalty.rewardCents / 100)} (vale ${R.loyalty.days} dias, só no WhatsApp dela).`],
    ['referral', 'Indique uma amiga', `A amiga ganha ${R.referral.friendPct}% na primeira compra com o código AMIGA-…; quem indicou ganha ${window.FDT_brl(R.referral.rewardCents / 100)} quando o pedido for pago.`],
    ['giftcard', 'Vale-presente', `Vendido no site em ${R.giftcard.values.map((v) => 'R$ ' + v).join(', ')}. Vale ${Math.round(R.giftcard.days / 30)} meses e pode ser usado em mais de um pedido.`],
  ];
  const tab = (k, l, n) => <button key={k} type="button" role="tab" aria-selected={view === k} onClick={() => setView(k)} style={{ flex: 'none', whiteSpace: 'nowrap', minHeight: 40, padding: '0 16px', borderRadius: 999, border: '1px solid ' + (view === k ? 'var(--magenta-500)' : 'var(--border-soft)'), background: view === k ? 'var(--magenta-50)' : 'var(--surface-card)', color: view === k ? 'var(--magenta-800)' : 'var(--text-body)', font: '700 14px var(--font-sans)', cursor: 'pointer' }}>{l} <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>{n}</span></button>;
  const table = (cols, rows, empty) => rows.length ? (
    <div style={{ ...ad.card, padding: 0, overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: 'var(--font-sans)' }}>
        <thead><tr>{cols.map((c) => <th key={c} style={ad.th}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} style={{ ...ad.td, whiteSpace: j === 0 ? 'nowrap' : undefined }}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  ) : <div style={{ ...ad.card, textAlign: 'center', padding: '28px 16px', fontSize: 14, color: 'var(--text-muted)' }}>{empty}</div>;
  const wa = (p) => <a href={'https://wa.me/' + p} target="_blank" rel="noopener" style={{ color: 'var(--magenta-700)', fontWeight: 700, whiteSpace: 'nowrap' }}>{rwaPhone(p)}</a>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <AdPageHeader title="Fidelidade e vales" subtitle="Programas que trazem a cliente de volta. Tudo é calculado no servidor quando o pagamento confirma." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 14 }}>
        {prog.map(([k, t, desc]) => (
          <div key={k} style={{ ...ad.card, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}><b style={{ color: 'var(--text-strong)', fontSize: 16 }}>{t}</b><Toggle label={'Ligar ' + t} on={!!cfg[k]} onChange={() => toggle(k)} /></div>
            <span style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--text-body)' }}>{desc}</span>
          </div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: 14, alignItems: 'start' }}>
        <RwaNiver key={JSON.stringify(cfg.niver)} cfg={cfg} save={save} birthdays={d.birthdays} />
        <RwaReview key={JSON.stringify(cfg.avaliacao)} cfg={cfg} save={save} />
        <RwaClientCoupon onDone={load} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 14 }}>
        <AdStat label="Vales vendidos" value={window.FDT_brl(sold)} hint={d.giftcards.length + ' vale(s)'} />
        <AdStat label="Saldo de vales em aberto" value={window.FDT_brl(open)} hint="ainda pode ser usado" />
        <AdStat label="Cupons gerados" value={d.coupons.length} hint={used + ' já usado(s)'} />
        <AdStat label="Indicações" value={d.referrals.length} hint={d.referrals.filter((r) => r.rewarded).length + ' viraram compra paga'} tone="good" />
      </div>
      <div role="tablist" style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none' }}>{tab('vales', 'Vales', d.giftcards.length)}{tab('cupons', 'Cupons', d.coupons.length)}{tab('indicacoes', 'Indicações', d.referrals.length)}{tab('fieis', 'Clientes fiéis', d.top.length)}{tab('niver', 'Aniversários', d.birthdays.soon.length)}</div>
      {view === 'vales' ? table(['Código', 'Valor', 'Saldo', 'Para', 'Comprado por', 'Vale até', 'Pedido'], d.giftcards.map((g) => [<b>{g.code}</b>, window.FDT_brl(g.value), <b style={{ color: g.balance ? 'var(--text-strong)' : 'var(--text-muted)' }}>{window.FDT_brl(g.balance)}</b>, g.to || '—', wa(g.buyer), rwaDate(g.until), g.order]), 'Nenhum vale vendido ainda. Ele é vendido na página "Vale-presente" do site.') : null}
      {view === 'cupons' ? table(['Código', 'Tipo', 'Valor', 'Cliente', 'Situação', 'Vale até', ''], d.coupons.map((c) => [<b>{c.code}</b>, rwaKind[c.kind] || c.kind, (c.pct ? c.pct + '%' : window.FDT_brl(c.value)) + (c.min ? ' (mín. ' + window.FDT_brl(c.min) + ')' : ''), wa(c.phone), c.used ? 'Usado em ' + c.used : c.expired ? 'Vencido' : 'Disponível', rwaDate(c.until), !c.used && !c.expired ? <button type="button" onClick={() => cancel(c.code)} style={{ border: 0, background: 'none', color: 'var(--magenta-700)', font: '700 13px var(--font-sans)', cursor: 'pointer', minHeight: 36, whiteSpace: 'nowrap' }}>Cancelar</button> : '']), 'Os cupons aparecem aqui quando alguém completa R$ 300, indica uma amiga, faz aniversário ou quando você cria um para uma cliente.') : null}
      {view === 'niver' ? table(['Cliente', 'Aniversário', 'Cupom'], d.birthdays.soon.map((b) => [<span style={{ display: 'flex', flexDirection: 'column' }}>{b.name ? <b>{b.name}</b> : null}{wa(b.phone)}</span>, b.date + (b.thisMonth ? ' (este mês)' : ' (próximo mês)'), !cfg.birthday ? 'Programa desligado' : b.sent ? 'Enviado' : b.nextYear ? 'Cadastrou neste mês: ganha no ano que vem' : b.thisMonth ? 'Sai nas próximas horas' : 'No mês dela']), 'Ninguém faz aniversário neste mês nem no próximo. As clientes informam o aniversário no checkout.') : null}
      {view === 'indicacoes' ? table(['Pedido da amiga', 'Quem indicou', 'Amiga', 'Recompensa'], d.referrals.map((r) => [r.order_code, wa(r.referrer_phone), wa(r.friend_phone), r.rewarded ? 'Cupom gerado' : 'Aguardando pagamento']), 'Nenhuma indicação ainda. Cada cliente vê o código dela em "Meus pedidos".') : null}
      {view === 'fieis' ? table(['Cliente', 'Gasto acumulado', 'Cupons ganhos'], d.top.map((t) => [wa(t.phone), window.FDT_brl(t.spent), t.rewards]), 'As clientes aparecem aqui depois do primeiro pedido pago.') : null}
    </div>
  );
}

window.AdminRewards = AdminRewards;
