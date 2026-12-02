// Campanhas para quem ACEITOU receber novidades (consentimento separado do andamento do pedido).
// E-mail: uma mensagem por cliente na fila (sem repetir), sempre com o link de descadastro.
// WhatsApp: sem API paga; o painel gera a lista (nome e número) para colar na lista de transmissão do WhatsApp Business.
const { httpError } = require('./http');
const { brandEmail } = require('./messages');

const SEGMENTS = ['todas', 'fieis', 'sumidas', 'aniversario', 'tag'];
const firstName = (n) => String(n || '').trim().split(/\s+/)[0] || '';
const fillName = (t, n) => String(t).replace(/\{nome\}/gi, firstName(n) || 'tudo bem').replace(/\s+([,.!?])/g, '$1');
const clean = (v, max) => String(v == null ? '' : v).replace(/\r/g, '').slice(0, max);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function create({ db, customers, outbox, emailer, publicUrl = () => '' }) {
  const q = (sql) => db.prepare(sql);
  const now = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const parse = (s, d) => { try { return JSON.parse(s); } catch (e) { return d; } };
  const modeNow = async () => ((emailer && emailer.refresh ? await emailer.refresh() : emailer && emailer.name) === 'resend' ? 'real' : 'teste');
  const out = (c) => c && { id: Number(c.id), title: c.title, subject: c.subject, body: c.body, audience: parse(c.audience, {}), status: c.status, counts: parse(c.counts, null), created: c.created_at, sent: c.sent_at };
  const audienceOf = (b) => { const seg = SEGMENTS.includes(b && b.segment) ? b.segment : 'todas'; return { segment: seg, tag: seg === 'tag' ? clean(b.tag, 20) : '' }; };

  // quem entra: só quem aceitou novidades e não saiu; por canal, respeita o descadastro de e-mail e o PARAR
  async function audience(a) {
    const list = (await customers.all()).filter((c) => c.consent.marketing).filter((c) => {
      switch (a.segment) { case 'fieis': return c.loyal; case 'sumidas': return c.gone; case 'aniversario': return c.birthdayMonth; case 'tag': return c.tags.includes(a.tag); default: return true; }
    });
    const ids = list.map((c) => c.id);
    const rows = ids.length ? await q(`SELECT id, email FROM customers WHERE id IN (${ids.map(() => '?').join(',')})`).all(...ids) : [];
    const mail = new Map(rows.map((r) => [Number(r.id), (r.email || '').toLowerCase()]));
    const outs = new Set((await q('SELECT email FROM email_optouts').all()).map((r) => r.email));
    return list.map((c) => {
      const email = mail.get(c.id) || '';
      return { ...c, email, canEmail: !!email && !c.consent.emailOut && !outs.has(email), canWhats: !c.consent.stopped };
    });
  }
  const countOf = (aud) => ({ total: aud.length, email: aud.filter((c) => c.canEmail).length, whatsapp: aud.filter((c) => c.canWhats).length });

  function htmlFor(c, cust, unsubscribe) {
    return brandEmail({ text: fillName(c.body, cust && cust.name), cta: { href: publicUrl() + '/', label: 'Ver o cardápio' }, reason: 'Você recebe este e-mail porque aceitou receber novidades da Flor de Tangerina.', unsubscribe });
  }

  async function get(id) { const c = await q('SELECT * FROM campaigns WHERE id = ?').get(id); if (!c) throw httpError(404, 'Campanha não encontrada.'); return c; }
  function validate(b) {
    const title = clean(b.title, 80).trim(), subject = clean(b.subject, 120).replace(/\s+/g, ' ').trim(), body = clean(b.body, 4000).trim();
    if (title.length < 2) throw httpError(400, 'Dê um nome para a campanha.');
    if (subject.length < 3) throw httpError(400, 'Escreva o assunto do e-mail.');
    if (body.length < 10) throw httpError(400, 'Escreva a mensagem (pelo menos uma frase).');
    return { title, subject, body, audience: JSON.stringify(audienceOf(b.audience)) };
  }

  async function stats(id) {
    const rows = await q("SELECT channel, state, COUNT(*) AS n FROM message_outbox WHERE dedupe_key LIKE ? GROUP BY channel, state").all('camp:' + id + '|%');
    const s = { pendente: 0, enviado: 0, falhou: 0, pulado: 0 };
    for (const r of rows) { const n = Number(r.n); if (['pending', 'sending'].includes(r.state)) s.pendente += n; else if (['sent', 'delivered', 'read'].includes(r.state)) s.enviado += n; else if (r.state === 'failed') s.falhou += n; else if (r.state === 'skipped') s.pulado += n; }
    return s;
  }

  async function adminRoute(req, res, url, { send, readBody, parseJson }) {
    const M = req.method, p = url.pathname;
    if (M === 'GET' && p === '/api/admin/campaigns') {
      const items = (await q('SELECT * FROM campaigns ORDER BY id DESC LIMIT 100').all()).map(out);
      return send(res, 200, { items, emailMode: await modeNow(), tags: [...new Set((await customers.all()).flatMap((c) => c.tags))].sort() });
    }
    if (M === 'GET' && p === '/api/admin/campaigns/audience') {
      return send(res, 200, countOf(await audience(audienceOf({ segment: url.searchParams.get('segment'), tag: url.searchParams.get('tag') }))));
    }
    if (M === 'POST' && p === '/api/admin/campaigns') {
      const v = validate(parseJson(await readBody(req, 16e3)) || {});
      const r = await q('INSERT INTO campaigns(title, subject, body, audience, status, created_at, updated_at) VALUES (?,?,?,?,?,?,?)').run(v.title, v.subject, v.body, v.audience, 'rascunho', now(), now());
      const id = r.lastInsertRowid || (await q('SELECT MAX(id) AS id FROM campaigns').get()).id;
      return send(res, 201, out(await get(id)));
    }
    const m = /^\/api\/admin\/campaigns\/(\d+)(?:\/(send|test|whatsapp|preview|stats))?$/.exec(p);
    if (!m) throw httpError(404, 'Rota não encontrada.');
    const id = Number(m[1]), act = m[2];
    if (!act && M === 'GET') { const c = out(await get(id)); return send(res, 200, { ...c, audienceCount: countOf(await audience(c.audience)), stats: c.status === 'enviada' ? await stats(id) : null }); }
    if (!act && M === 'PUT') {
      const c = await get(id); if (c.status !== 'rascunho') throw httpError(409, 'Campanha já enviada: crie outra.');
      const v = validate(parseJson(await readBody(req, 16e3)) || {});
      await q('UPDATE campaigns SET title=?, subject=?, body=?, audience=?, updated_at=? WHERE id=?').run(v.title, v.subject, v.body, v.audience, now(), id);
      return send(res, 200, out(await get(id)));
    }
    if (!act && M === 'DELETE') {
      const c = await get(id); if (c.status !== 'rascunho') throw httpError(409, 'Campanha enviada fica no histórico.');
      await q('DELETE FROM campaigns WHERE id = ?').run(id); return send(res, 200, { ok: true });
    }
    if (act === 'preview' && M === 'GET') { const c = out(await get(id)); return send(res, 200, { subject: fillName(c.subject, 'Maria'), html: htmlFor(c, { name: 'Maria Souza' }, '#') }); }
    if (act === 'stats' && M === 'GET') return send(res, 200, await stats(id));
    if (act === 'whatsapp' && M === 'GET') {
      const c = out(await get(id)); const aud = (await audience(c.audience)).filter((x) => x.canWhats);
      const text = fillName(c.body, '').replace(/^(Oi|Olá),?\s*tudo bem[,!]?\s*/i, '$1! ');
      return send(res, 200, { count: aud.length, text, people: aud.map((x) => ({ name: x.name, phone: x.phone })), csv: 'nome,telefone\n' + aud.map((x) => `"${String(x.name).replace(/"/g, '""')}",+${x.phone}`).join('\n') + '\n' });
    }
    if (act === 'test' && M === 'POST') {
      const b = parseJson(await readBody(req, 2e3)) || {}; const to = String(b.to || '').trim().toLowerCase();
      if (!EMAIL_RE.test(to)) throw httpError(400, 'Informe um e-mail válido para o teste.');
      const c = out(await get(id));
      await outbox.enqueue({ channel: 'email', orderCode: null, customerId: null, statusKey: 'campanha', to, body: fillName(c.body, 'Maria'), templateParams: { subject: '[Teste] ' + fillName(c.subject, 'Maria'), html: htmlFor(c, { name: 'Maria Souza' }, outbox.unsubscribeUrl(to)) }, dedupeKey: 'camptest:' + id + '|' + to + '|' + Date.now() });
      outbox.tick().catch(() => {});
      return send(res, 200, { ok: true, mode: await modeNow() });
    }
    if (act === 'send' && M === 'POST') {
      const c = out(await get(id)); const aud = await audience(c.audience);
      let queued = 0, skipped = 0;
      for (const cust of aud) {
        if (!cust.canEmail) { skipped++; continue; }
        const subject = fillName(c.subject, cust.name);
        const r = await outbox.enqueue({ channel: 'email', orderCode: null, customerId: cust.id, statusKey: 'campanha', to: cust.email, body: fillName(c.body, cust.name), templateParams: { subject, html: htmlFor(c, cust, outbox.unsubscribeUrl(cust.email)) }, dedupeKey: 'camp:' + id + '|' + cust.id + '|email' });
        if (r) queued++;
      }
      // enviar de novo só alcança quem entrou depois (quem já recebeu não recebe outra vez)
      const prev = c.counts || {}; const counts = { audience: aud.length, queued: (prev.queued || 0) + queued, skipped, whatsapp: aud.filter((x) => x.canWhats).length, newNow: queued };
      await q("UPDATE campaigns SET status='enviada', counts=?, sent_at=COALESCE(sent_at, ?), updated_at=? WHERE id=?").run(JSON.stringify(counts), now(), now(), id);
      outbox.tick().catch(() => {});
      return send(res, 200, { ...counts, mode: await modeNow() });
    }
    throw httpError(405, 'Método não permitido.');
  }

  return { audience, adminRoute, fillName };
}

module.exports = { create, fillName };
