// Montagem das mensagens por etapa. Mesmos marcadores do admin ({nome}, {pedido}, ...).
// Os textos reais vêm da tabela message_templates (o admin sincroniza o que a confeiteira edita);
// FALLBACK só vale enquanto o admin ainda não enviou nada.
const ATELIE = process.env.ATELIE_NAME || 'Condomínio Total Ville 2';
const PUBLIC_URL = process.env.PUBLIC_URL || 'flordetangerina.com.br';

const FALLBACK = {
  recebido: { subject: 'Recebemos seu pedido {pedido}', wa: 'Oi, {nome}! Recebemos seu pedido {pedido}.\n{itens}\nTotal: {total}\n{modo}: {data}\n\nAssim que o pagamento for confirmado, ele entra na nossa agenda. Acompanhe aqui: {link}' },
  confirmado: { subject: 'Pedido {pedido} confirmado', wa: '{nome}, pagamento confirmado! Seu pedido {pedido} já está na nossa agenda para {data}.' },
  producao: { subject: 'Seu pedido está sendo feito à mão', wa: '{nome}, seu pedido {pedido} já está sendo preparado. Feito à mão, com calma, do jeito que tem que ser.' },
  pronto: { subject: 'Pedido pronto', wa: '{nome}, seu pedido {pedido} está pronto e embalado. {proximo}' },
  a_caminho: { subject: 'Seu pedido está a caminho', wa: 'Saiu para entrega! Seu pedido {pedido} está indo para {endereco} e chega em cerca de {tempo}. Acompanhe: {link}' },
  chegando: { subject: 'Estamos chegando', wa: '{nome}, estamos chegando! Faltam {tempo}. Seu código de entrega é {codigo}: é só dizer ao motoboy.' },
  entregue: { subject: 'Obrigada pelo pedido!', wa: 'Entregue! Obrigada, {nome}. Conta pra gente o que achou? Sua avaliação ajuda muito: {link}/avaliar' },
};

// Modelos aprovados na Meta (modo template): nome + variáveis na ordem de {{1}}, {{2}}...
// Textos para cadastrar em docs/whatsapp.md.
const META = {
  recebido: { name: 'ft_pedido_recebido', vars: ['nome', 'pedido', 'itens', 'total', 'data', 'link'] },
  confirmado: { name: 'ft_pagamento_confirmado', vars: ['nome', 'pedido', 'data'] },
  producao: { name: 'ft_em_producao', vars: ['nome', 'pedido'] },
  pronto: { name: 'ft_pedido_pronto', vars: ['nome', 'pedido', 'proximo'] },
  a_caminho: { name: 'ft_saiu_para_entrega', vars: ['pedido', 'endereco', 'tempo', 'link'] },
  chegando: { name: 'ft_chegando', vars: ['nome', 'tempo', 'codigo'] },
  entregue: { name: 'ft_entregue', vars: ['nome', 'link'] },
};

const brl = (n) => 'R$ ' + Number(n || 0).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const first = (n) => String(n || '').trim().split(/\s+/)[0] || 'tudo bem';

function vars(o, status) {
  const d = o.delivery || {};
  const eta = (o.track && o.track.eta) || (d.eta && d.eta[1]);
  return {
    nome: first(o.customer && o.customer.name), pedido: o.code, total: brl(o.total), data: o.date || '',
    endereco: o.address || 'o seu endereço', modo: o.mode === 'Entrega' ? 'Entrega' : 'Retirada',
    itens: (o.items || []).map((i) => `• ${i.qty}× ${i.name}${i.size ? ' ' + i.size : ''}`).join('\n'),
    tempo: status === 'chegando' ? 'poucos minutos' : eta ? eta + ' min' : 'uns minutos', codigo: o.deliveryCode || '', link: `${PUBLIC_URL}/pedido/${o.code}`,
    atelie: ATELIE, proximo: o.mode === 'Entrega' ? 'Logo sai para entrega.' : `Pode retirar no ateliê (${ATELIE}).`,
  };
}
const fill = (tpl, v) => String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
// Parâmetros de modelo Meta não aceitam quebra de linha nem 4+ espaços seguidos.
const oneLine = (s) => String(s).replace(/\s*\n\s*/g, ' · ').replace(/ {2,}/g, ' ').trim();

function render(order, status, tpl) {
  const t = tpl || FALLBACK[status] || FALLBACK.recebido;
  const v = vars(order, status);
  const meta = META[status];
  return {
    body: fill(t.wa_body || t.wa, v),
    templateName: (tpl && tpl.meta_template) || (meta && meta.name) || null,
    templateParams: meta ? meta.vars.map((k) => oneLine(v[k])) : [],
  };
}

module.exports = { FALLBACK, META, render, vars, fill };
