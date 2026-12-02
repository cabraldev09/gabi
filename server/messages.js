// Montagem das mensagens por etapa. Mesmos marcadores do admin ({nome}, {pedido}, ...).
// Os textos reais vêm da tabela message_templates (o admin sincroniza o que a confeiteira edita);
// FALLBACK só vale enquanto o admin ainda não enviou nada.
const ATELIE = process.env.ATELIE_NAME || 'Condomínio Total Ville 2';
const PUBLIC_URL = require('./http').publicUrl();

const FALLBACK = {
  recebido: { subject: 'Recebemos seu pedido {pedido}', wa: 'Oi, {nome}! Recebemos seu pedido {pedido}.\n{itens}\nTotal: {total}\n{modo}: {data}\n\nAssim que o pagamento for confirmado, ele entra na nossa agenda. Acompanhe aqui: {link}' },
  confirmado: { subject: 'Pedido {pedido} confirmado', wa: '{nome}, pagamento confirmado! Seu pedido {pedido} já está na nossa agenda para {data}.' },
  producao: { subject: 'Seu pedido está sendo feito à mão', wa: '{nome}, seu pedido {pedido} já está sendo preparado. Feito à mão, com calma, do jeito que tem que ser.' },
  pronto: { subject: 'Pedido pronto', wa: '{nome}, seu pedido {pedido} está pronto e embalado. {proximo}' },
  a_caminho: { subject: 'Seu pedido está a caminho', wa: 'Saiu para entrega! Seu pedido {pedido} está indo para {endereco} e chega em cerca de {tempo}. Acompanhe: {link}' },
  chegando: { subject: 'Estamos chegando', wa: '{nome}, estamos chegando! Faltam {tempo}. Seu código de entrega é {codigo}: é só dizer ao motoboy.' },
  entregue: { subject: 'Obrigada pelo pedido!', wa: 'Entregue! Obrigada, {nome}. Conta pra gente o que achou? Sua avaliação ajuda muito: {avaliar}' },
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
// só um primeiro nome de verdade (letras): nada de link ou texto livre vindo do formulário dentro de uma mensagem nossa
const first = (n) => { const w = String(n || '').trim().split(/\s+/)[0] || ''; return /^[\p{L}\p{M}'’-]{1,20}$/u.test(w) ? w : 'tudo bem'; };

function vars(o, status) {
  const d = o.delivery || {};
  const eta = (o.track && o.track.eta) || (d.eta && d.eta[1]);
  return {
    nome: first(o.customer && o.customer.name), pedido: o.code, total: brl(o.total), data: o.date || '',
    endereco: o.address || 'o seu endereço', modo: o.mode === 'Entrega' ? 'Entrega' : 'Retirada',
    itens: (o.items || []).map((i) => `• ${i.qty}× ${i.name}${i.size ? ' ' + i.size : ''}`).join('\n'),
    tempo: status === 'chegando' ? 'poucos minutos' : eta ? eta + ' min' : 'uns minutos', codigo: o.deliveryCode || '', link: `${PUBLIC_URL}/pedido/${o.code}${o.trackToken ? '?t=' + o.trackToken : ''}`, avaliar: `${PUBLIC_URL}/pedido/${o.code}${o.trackToken ? '?t=' + o.trackToken + '&avaliar=1' : ''}`,
    atelie: ATELIE, proximo: o.mode === 'Entrega' ? 'Logo sai para entrega.' : `Pode retirar no ateliê (${ATELIE}).`,
  };
}
// modelos antigos (salvos no painel) usavam "{link}/avaliar", que gerava um endereço quebrado
const fill = (tpl, v) => String(tpl || '').replace(/\{link\}\/avaliar/g, '{avaliar}').replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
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

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const noEmoji = (s) => String(s).replace(/\s?[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '');

// E-mail: mesmo texto da etapa, sem emoji, com botão de acompanhar e link para descadastrar.
function renderEmail(order, status, tpl, { unsubscribe } = {}) {
  const t = tpl || FALLBACK[status] || FALLBACK.recebido;
  const v = vars(order, status);
  const text = noEmoji(fill(t.wa_body || t.wa, v));
  const subject = noEmoji(fill(t.subject || FALLBACK[status].subject, v)).replace(/\s+/g, ' ').trim();
  const paras = text.split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px">${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#FBF1E2;font-family:Arial,Helvetica,sans-serif;color:#7A4A2A"><div style="max-width:520px;margin:0 auto;padding:24px 16px">
<div style="background:#C2185B;color:#FFFAF2;text-align:center;padding:18px;border-radius:14px 14px 0 0;font-size:22px;font-style:italic">Flor de Tangerina</div>
<div style="background:#FFFAF2;padding:24px;border:1px solid #EAD3B2;border-top:0;border-radius:0 0 14px 14px;font-size:16px;line-height:1.55">${paras}
<p style="margin:20px 0 0"><a href="${esc(v.link.startsWith('http') ? v.link : 'https://' + v.link)}" style="background:#C2185B;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold;display:inline-block">Acompanhar pedido</a></p></div>
<p style="font-size:12px;color:#9A7A5E;text-align:center;margin:16px 0 0">Feito à mão em Porto Velho · Você recebe este e-mail porque fez um pedido e aceitou receber o andamento.${unsubscribe ? ` <a href="${esc(unsubscribe)}" style="color:#9A7A5E">Parar de receber</a>` : ''}</p></div></body></html>`;
  return { subject, text, html };
}

// E-mail genérico com a marca (campanhas e cupons): texto em parágrafos, botão opcional e rodapé com o motivo
// e o link de descadastro. O texto é sempre escapado (nada de HTML vindo do painel).
function brandEmail({ text, cta, reason, unsubscribe, highlight }) {
  const paras = String(text || '').trim().split(/\n{2,}/).map((p) => `<p style="margin:0 0 14px">${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const box = highlight ? `<p style="margin:4px 0 18px;font-size:22px;font-weight:bold;letter-spacing:.06em;background:#FCEEF3;color:#8A1040;border-radius:12px;padding:14px 18px;text-align:center">${esc(highlight)}</p>` : '';
  const btn = cta && cta.href ? `<p style="margin:20px 0 0"><a href="${esc(cta.href)}" style="background:#C2185B;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold;display:inline-block">${esc(cta.label || 'Ver no site')}</a></p>` : '';
  return `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#FBF1E2;font-family:Arial,Helvetica,sans-serif;color:#7A4A2A"><div style="max-width:520px;margin:0 auto;padding:24px 16px">
<div style="background:#C2185B;color:#FFFAF2;text-align:center;padding:18px;border-radius:14px 14px 0 0;font-size:22px;font-style:italic">Flor de Tangerina</div>
<div style="background:#FFFAF2;padding:24px;border:1px solid #EAD3B2;border-top:0;border-radius:0 0 14px 14px;font-size:16px;line-height:1.55">${paras}${box}${btn}</div>
<p style="font-size:12px;color:#9A7A5E;text-align:center;margin:16px 0 0">Feito à mão em Porto Velho · ${esc(reason || 'Você recebe este e-mail porque é cliente da Flor de Tangerina.')}${unsubscribe ? ` <a href="${esc(unsubscribe)}" style="color:#9A7A5E">Parar de receber</a>` : ''}</p></div></body></html>`;
}

module.exports = { FALLBACK, META, render, renderEmail, brandEmail, esc, vars, fill, noEmoji };
