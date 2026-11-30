// Provedores de WhatsApp. Interface única: send({ to, body, templateName, templateParams }) -> { id }
// Erros lançam { permanent: true|false } para a fila saber se deve tentar de novo.
const crypto = require('crypto');

function mock() {
  let n = 0;
  return {
    name: 'mock',
    // simula o ciclo entregue -> lido para a tela de envios mostrar o caminho completo
    async send({ to, body }, onStatus) {
      const id = 'mock.' + Date.now() + '.' + ++n;
      console.log(`[whatsapp:mock] -> ${to}: ${body.replace(/\n/g, ' ⏎ ').slice(0, 90)}`);
      setTimeout(() => onStatus && onStatus(id, 'delivered'), 1500);
      setTimeout(() => onStatus && onStatus(id, 'read'), 5000);
      return { id };
    },
    verify() { return false; },   // o simulado não recebe webhook: recusa qualquer chamada externa
    parse() { return { statuses: [], inbound: [] }; },
  };
}

// WhatsApp Cloud API (Meta). Mensagem iniciada pela empresa fora da janela de 24 h exige MODELO aprovado.
//   WHATSAPP_SEND_MODE=template (padrão): envia o modelo aprovado com as variáveis
//   WHATSAPP_SEND_MODE=text: texto livre (só funciona dentro da janela de 24 h da cliente)
function meta(cfg) {
  const base = `${cfg.graphUrl}/${cfg.apiVersion}/${cfg.phoneNumberId}/messages`;
  return {
    name: 'meta',
    async send({ to, body, templateName, templateParams }) {
      const useTemplate = cfg.sendMode !== 'text' && templateName;
      const payload = useTemplate
        ? { messaging_product: 'whatsapp', to, type: 'template', template: { name: templateName, language: { code: cfg.language }, components: templateParams.length ? [{ type: 'body', parameters: templateParams.map((text) => ({ type: 'text', text })) }] : [] } }
        : { messaging_product: 'whatsapp', to, type: 'text', text: { body, preview_url: false } };
      const r = await fetch(base, { method: 'POST', headers: { Authorization: 'Bearer ' + cfg.token, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        const e = new Error((j.error && (j.error.message || j.error.error_user_msg)) || 'WhatsApp ' + r.status);
        e.permanent = r.status >= 400 && r.status < 500 && r.status !== 429; // 4xx (menos 429) não adianta repetir
        throw e;
      }
      return { id: j.messages && j.messages[0] && j.messages[0].id };
    },
    // X-Hub-Signature-256: sha256=HMAC(appSecret, corpo)
    verify(raw, header) {
      if (!cfg.appSecret) return false;
      const sig = 'sha256=' + crypto.createHmac('sha256', cfg.appSecret).update(raw).digest('hex');
      try { return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(String(header || ''))); } catch { return false; }
    },
    parse(body) {
      const statuses = [], inbound = [];
      for (const en of body.entry || []) for (const ch of en.changes || []) {
        const v = ch.value || {};
        for (const s of v.statuses || []) statuses.push({ id: s.id, state: s.status, detail: s.errors && s.errors[0] && (s.errors[0].title || s.errors[0].message) });
        for (const m of v.messages || []) inbound.push({ id: m.id, from: m.from, body: m.text && m.text.body });
      }
      return { statuses, inbound };
    },
  };
}

function fromEnv(env = process.env) {
  if (env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID) {
    return meta({ token: env.WHATSAPP_TOKEN, phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID, appSecret: env.WHATSAPP_APP_SECRET, sendMode: env.WHATSAPP_SEND_MODE || 'template', language: env.WHATSAPP_LANGUAGE || 'pt_BR', graphUrl: env.WHATSAPP_GRAPH_URL || 'https://graph.facebook.com', apiVersion: env.WHATSAPP_API_VERSION || 'v21.0' });
  }
  return mock();
}

module.exports = { fromEnv, mock, meta };
