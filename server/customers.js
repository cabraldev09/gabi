// Clientes (CRM) do painel: quem comprou, quanto gastou, quando foi o último pedido, aniversário e consentimentos.
// Só a dona vê (a cozinha é barrada pela lista de rotas permitidas). Telefone e e-mail completos só no detalhe.
const { httpError } = require('./http');

const DAY = 864e5;
const LOYAL = { orders: 3, cents: 30000 }, GONE_DAYS = 60, NEW_DAYS = 30;
const FILTERS = ['todas', 'fieis', 'sumidas', 'novas', 'aniversario', 'novidades'];
const parseTags = (t) => { try { const a = JSON.parse(t || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
const mask = (p) => (/^55\d{10,11}$/.test(p) ? `(${p.slice(2, 4)}) •••••-${p.slice(-4)}` : p);
const ts = (s) => (s ? Date.parse(String(s).length <= 16 ? s + ':00Z' : s) : NaN);

function create({ db }) {
  const q = (sql) => db.prepare(sql);
  const localMonth = () => new Date(Date.now() - 4 * 3600e3).getUTCMonth() + 1;

  async function all() {
    const rows = await q(`SELECT c.id, c.phone, c.name, c.email, c.optin_whatsapp, c.opted_out_at, c.email_opted_out_at, c.marketing_optin, c.marketing_out_at, c.tags, c.created_at,
        COUNT(o.code) AS n, COALESCE(SUM(o.total_cents), 0) AS spent, MIN(o.created_at) AS first_at, MAX(o.created_at) AS last_at
      FROM customers c LEFT JOIN orders o ON o.customer_id = c.id AND o.status <> 'recebido'
      WHERE c.phone NOT LIKE 'invalid-%' GROUP BY c.id`).all();
    const bd = new Map((await q('SELECT phone, day, month FROM birthdays').all()).map((b) => [b.phone, b]));
    const now = Date.now(), month = localMonth();
    return rows.map((r) => {
      const n = Number(r.n), spent = Number(r.spent), last = ts(r.last_at), b = bd.get(r.phone);
      const days = isNaN(last) ? null : Math.floor((now - last) / DAY);
      return {
        id: Number(r.id), phone: r.phone, masked: mask(r.phone), name: r.name || '', hasEmail: !!r.email,
        orders: n, spent: spent / 100, avg: n ? Math.round(spent / n) / 100 : 0,
        first: r.first_at || null, last: r.last_at || null, days, since: r.created_at,
        birthday: b ? String(b.day).padStart(2, '0') + '/' + String(b.month).padStart(2, '0') : null, birthdayMonth: !!b && Number(b.month) === month,
        loyal: n >= LOYAL.orders || spent >= LOYAL.cents, gone: n > 0 && days != null && days >= GONE_DAYS, isNew: now - ts(r.created_at) <= NEW_DAYS * DAY,
        consent: { updates: !!Number(r.optin_whatsapp) && !r.opted_out_at, stopped: !!r.opted_out_at, emailOut: !!r.email_opted_out_at, marketing: !!Number(r.marketing_optin) && !r.marketing_out_at },
        tags: parseTags(r.tags),
      };
    });
  }

  function pick(list, { q: text, filtro, tag, ordem }) {
    const t = String(text || '').trim().toLowerCase(); const digits = t.replace(/\D/g, '');
    let out = list.filter((c) => {
      if (t && !(c.name.toLowerCase().includes(t) || (digits.length >= 3 && c.phone.includes(digits)))) return false;
      if (tag && !c.tags.includes(tag)) return false;
      switch (filtro) {
        case 'fieis': return c.loyal; case 'sumidas': return c.gone; case 'novas': return c.isNew;
        case 'aniversario': return c.birthdayMonth; case 'novidades': return c.consent.marketing; default: return true;
      }
    });
    const by = { recente: (a, b) => String(b.last || b.since).localeCompare(String(a.last || a.since)), nome: (a, b) => a.name.localeCompare(b.name, 'pt-BR'), gasto: (a, b) => b.spent - a.spent };
    return out.sort(by[ordem] || by.gasto);
  }

  async function detail(phone) {
    const c = await q('SELECT * FROM customers WHERE phone = ?').get(phone); if (!c) throw httpError(404, 'Cliente não encontrada.');
    const orders = (await q('SELECT code, status, total_cents, date_label, mode, created_at FROM orders WHERE customer_id = ? ORDER BY created_at DESC LIMIT 20').all(c.id))
      .map((o) => ({ code: o.code, status: o.status, total: Number(o.total_cents) / 100, date: o.date_label, mode: o.mode, created: o.created_at }));
    const now = new Date().toISOString();
    const coupons = (await q('SELECT code, kind, value_cents, pct, expires_at FROM personal_coupons WHERE phone = ? AND used_order IS NULL AND expires_at > ? ORDER BY created_at DESC').all(phone, now))
      .map((x) => ({ code: x.code, kind: x.kind, value: Number(x.value_cents) / 100, pct: x.pct ? Number(x.pct) : null, until: x.expires_at.slice(0, 10) }));
    const loy = await q('SELECT spent_cents FROM loyalty WHERE phone = ?').get(phone);
    const code = await q('SELECT code FROM customer_codes WHERE phone = ?').get(phone);
    const gifts = await q('SELECT COUNT(*) AS n, COALESCE(SUM(initial_cents), 0) AS s FROM giftcards WHERE buyer_phone = ?').get(phone);
    const reviews = (await q('SELECT r.order_code, r.stars, r.text, r.created_at FROM reviews r JOIN orders o ON o.code = r.order_code WHERE o.customer_id = ? ORDER BY r.created_at DESC LIMIT 10').all(c.id))
      .map((r) => ({ order: r.order_code, stars: Number(r.stars), text: r.text || '', at: r.created_at }));
    const conv = await q('SELECT id, last_at FROM conversations WHERE phone = ?').get(phone);
    const bd = await q('SELECT day, month FROM birthdays WHERE phone = ?').get(phone);
    const summary = (await all()).find((x) => x.phone === phone);
    return {
      ...summary, email: c.email || '', note: c.note || '', orderList: orders, coupons,
      loyaltySpent: loy ? Number(loy.spent_cents) / 100 : 0, referralCode: code ? code.code : null,
      giftcards: { count: Number(gifts.n), value: Number(gifts.s) / 100 }, reviews, chat: conv ? { last: conv.last_at } : null,
      birthday: bd ? String(bd.day).padStart(2, '0') + '/' + String(bd.month).padStart(2, '0') : null,
    };
  }

  async function adminRoute(req, res, url, { send, readBody, parseJson }) {
    if (req.method === 'GET' && url.pathname === '/api/admin/customers') {
      const list = await all(); const sp = url.searchParams;
      const filtro = FILTERS.includes(sp.get('filtro')) ? sp.get('filtro') : 'todas';
      const items = pick(list, { q: sp.get('q'), filtro, tag: sp.get('tag') || '', ordem: sp.get('ordem') });
      const monthStart = (() => { const d = new Date(Date.now() - 4 * 3600e3); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1, 4); })();
      const stats = {
        total: list.length, buyers: list.filter((c) => c.orders > 0).length,
        newMonth: list.filter((c) => ts(c.since) >= monthStart).length, returning: list.filter((c) => c.orders >= 2).length,
        marketing: list.filter((c) => c.consent.marketing).length, loyal: list.filter((c) => c.loyal).length, gone: list.filter((c) => c.gone).length,
      };
      const tags = [...new Set(list.flatMap((c) => c.tags))].sort();
      return send(res, 200, { items: items.slice(0, 500), count: items.length, stats, tags, filters: FILTERS });
    }
    const m = /^\/api\/admin\/customers\/(55\d{10,11})$/.exec(url.pathname);
    if (m && req.method === 'GET') return send(res, 200, await detail(m[1]));
    if (m && req.method === 'PATCH') {
      const b = parseJson(await readBody(req, 4e3)) || {};
      const tags = Array.isArray(b.tags) ? [...new Set(b.tags.map((t) => String(t).replace(/\s+/g, ' ').trim().slice(0, 20)).filter(Boolean))].slice(0, 8) : undefined;
      const note = b.note === undefined ? undefined : String(b.note || '').slice(0, 500);
      const r = await q('UPDATE customers SET tags = COALESCE(?, tags), note = CASE WHEN ? = 1 THEN ? ELSE note END WHERE phone = ?')
        .run(tags ? JSON.stringify(tags) : null, note === undefined ? 0 : 1, note === undefined ? null : note, m[1]);
      if (!r.changes) throw httpError(404, 'Cliente não encontrada.');
      return send(res, 200, await detail(m[1]));
    }
    throw httpError(404, 'Rota não encontrada.');
  }

  return { all, pick, detail, adminRoute, LOYAL, GONE_DAYS };
}

module.exports = { create };
