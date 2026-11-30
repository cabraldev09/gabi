// Cotação de entrega assinada: o servidor devolve o preço do iFood junto com um selo (HMAC) que vale por 30 min.
// Na hora do pedido o servidor confere o selo: o navegador não consegue inventar nem baratear a taxa.
const crypto = require('crypto');
const { safeEq } = require('./http');

const TTL = 30 * 60e3;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');

function create(secret) {
  const mac = (body) => crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return {
    sign(q, { cep, address }) {
      const body = b64({ cep: String(cep).replace(/\D/g, ''), a: String(address).trim().toLowerCase(), f: Math.round(q.final * 100), e: q.eta, k: q.km, id: q.quoteId || null, x: Date.now() + TTL });
      return body + '.' + mac(body);
    },
    verify(tok, { cep, address }) {
      const [body, sig] = String(tok || '').split('.');
      if (!body || !sig || !safeEq(mac(body), sig)) return null;
      let q; try { q = JSON.parse(Buffer.from(body, 'base64url').toString()); } catch { return null; }
      if (q.x < Date.now()) return null;
      if (q.cep !== String(cep).replace(/\D/g, '') || q.a !== String(address).trim().toLowerCase()) return null;
      return { finalCents: q.f, eta: q.e, km: q.k, quoteId: q.id };
    },
  };
}

module.exports = { create };
