// Provedores de e-mail. Interface: send({ to, subject, html, text }) -> { id }.
//   RESEND_API_KEY + EMAIL_FROM -> Resend (https://resend.com); sem isso, modo simulado.
function mock() {
  let n = 0;
  return { name: 'mock', async send({ to, subject }) { console.log(`[email:mock] -> ${to}: ${subject}`); return { id: 'mockmail.' + Date.now() + '.' + ++n }; } };
}
function resend({ apiKey, from, url = 'https://api.resend.com/emails' }) {
  return {
    name: 'resend',
    async send({ to, subject, html, text }) {
      const r = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ from, to: [to], subject, html, text }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw Object.assign(new Error(j.message || 'e-mail ' + r.status), { permanent: r.status >= 400 && r.status < 500 && r.status !== 429 });
      return { id: j.id };
    },
  };
}
const fromEnv = (env = process.env) => (env.RESEND_API_KEY && env.EMAIL_FROM ? resend({ apiKey: env.RESEND_API_KEY, from: env.EMAIL_FROM, url: env.RESEND_URL }) : mock());
module.exports = { fromEnv, mock, resend };
