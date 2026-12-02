// Provedores de e-mail. Interface: send({ to, subject, html, text, attachments? }) -> { id }. attachments: [{ filename, content (base64) }]
//   RESEND_API_KEY + EMAIL_FROM -> Resend (https://resend.com); sem isso, modo simulado.
function mock() {
  let n = 0;
  const sent = []; return { name: 'mock', sent, async send(m) { sent.push(m); console.log(`[email:mock] -> ${m.to}: ${m.subject}`); return { id: 'mockmail.' + Date.now() + '.' + ++n }; } };
}
function resend({ apiKey, from, url = 'https://api.resend.com/emails' }) {
  return {
    name: 'resend',
    async send({ to, subject, html, text, attachments }) {
      const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to: [to], subject, html, text, ...(attachments && attachments.length ? { attachments } : {}) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(j.message || 'e-mail ' + r.status), { permanent: r.status >= 400 && r.status < 500 && r.status !== 429 });
      return { id: j.id };
    },
  };
}
const fromEnv = (env = process.env) => (env.RESEND_API_KEY && env.EMAIL_FROM ? resend({ apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM, url: env.RESEND_URL }) : mock());
// provedor que decide a cada envio: chave da Vercel, senão a colada no painel, senão modo de teste
function dynamic({ apiKey, from, url }) {
  const fake = mock(); let last = 'mock';
  const pick = async () => { const k = await apiKey().catch(() => null); last = k ? 'resend' : 'mock'; return k ? resend({ apiKey: k, from: from(), url: (typeof url === 'function' ? url() : url) || undefined }) : fake; };
  return {
    get name() { return last; }, sent: fake.sent,
    async refresh() { await pick(); return last; },
    async send(m) { return (await pick()).send(m); },
  };
}
module.exports = { fromEnv, mock, resend, dynamic };
