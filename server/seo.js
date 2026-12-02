// Google e prévia de link: páginas com endereço próprio (/, /p/:produto, /c/:categoria) que entregam o site
// com título, descrição, foto (og:*) e dados estruturados (JSON-LD), mais sitemap.xml e robots.txt.
// A página é o próprio site (index.html) com <base> apontando para /ui_kits/site/ e a rota já escolhida.
const fs = require('fs');
const path = require('path');

const SITE_DIR = path.join(__dirname, '..', 'ui_kits', 'site');
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonld = (o) => JSON.stringify(o).replace(/</g, '\\u003c');   // nunca fecha a tag <script> por engano
const slugCat = (c) => encodeURIComponent(c);

function create({ orders, publicUrl, catalog }) {
  let tpl = null;
  const template = () => (tpl = tpl || fs.readFileSync(path.join(SITE_DIR, 'index.html'), 'utf8'));
  const abs = (u) => (!u ? '' : /^https?:/.test(u) ? u : publicUrl() + (u.startsWith('/') ? u : '/' + u));

  async function shopData() {
    const products = (await orders.getState('products', [])).filter((p) => p.active !== false);
    const shop = await orders.getState('shop', {});
    const cats = ((await orders.getState('categories', null)) || [...new Set(products.map((p) => p.cat))]).filter((c) => products.some((p) => p.cat === c));
    return { products, shop, cats };
  }

  function bakery(shop) {
    const wa = String(shop.whatsapp || '').replace(/\D/g, '');
    const A = catalog.shared.FDT_ATELIE || {};
    return {
      '@context': 'https://schema.org', '@type': 'Bakery', name: 'Flor de Tangerina', url: publicUrl() + '/',
      image: publicUrl() + '/assets/app/icon-512.png', logo: publicUrl() + '/assets/app/icon-512.png',
      description: 'Confeitaria artesanal em Porto Velho: bolos, doces, panetones e sobremesas sob encomenda.',
      address: { '@type': 'PostalAddress', streetAddress: [A.nome, A.endereco].filter(Boolean).join(', '), addressLocality: 'Porto Velho', addressRegion: 'RO', postalCode: A.cep || undefined, addressCountry: 'BR' },
      areaServed: 'Porto Velho', priceRange: 'R$ 50–300', servesCuisine: 'Confeitaria',
      ...(wa.length >= 10 ? { telephone: '+' + (wa.length <= 11 ? '55' + wa : wa) } : {}),
      ...(shop.instagram ? { sameAs: ['https://instagram.com/' + String(shop.instagram).replace(/^@/, '')] } : {}),
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '09:00', closes: '18:00' }],
    };
  }

  function productLd(p, rating) {
    const prices = (p.sizes || []).map((s) => Number(s.price)).filter((n) => n > 0);
    return {
      '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description || undefined,
      image: p.image ? [p.image, ...(p.images || []).map((x) => x.url)].filter(Boolean).map(abs) : undefined, brand: { '@type': 'Brand', name: 'Flor de Tangerina' }, category: p.cat,
      url: publicUrl() + '/p/' + encodeURIComponent(p.id),
      offers: { '@type': 'AggregateOffer', priceCurrency: 'BRL', lowPrice: Math.min(...prices).toFixed(2), highPrice: Math.max(...prices).toFixed(2), offerCount: prices.length, availability: p.soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock' },
      ...(rating && rating[1] ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: rating[0], reviewCount: rating[1], bestRating: 5 } } : {}),
    };
  }

  // monta o index.html do site com as metas da página e a rota inicial
  function render({ title, description, image, canonical, hash, ld }) {
    const head = [
      `<base href="/ui_kits/site/">`,
      `<link rel="canonical" href="${esc(canonical)}">`,
      `<meta property="og:url" content="${esc(canonical)}">`,
      ...ld.map((o) => `<script type="application/ld+json">${jsonld(o)}</script>`),
      hash ? `<script>if(!location.hash)history.replaceState(null,'',${JSON.stringify(hash)})</script>` : '',
    ].filter(Boolean).join('\n');
    return template()
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
      .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(description)}$2`)
      .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
      .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(description)}$2`)
      .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${esc(image)}$2`)
      .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + head);
  }

  async function handle(req, res, url, { send }) {
    const p = decodeURIComponent(url.pathname);
    const html = (code, body) => { res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=300' }); res.end(body); };
    const D = await shopData();
    const base = { image: publicUrl() + '/assets/app/icon-512.png', ld: [bakery(D.shop)] };
    if (p === '/' ) return html(200, render({ ...base, title: 'Flor de Tangerina — Confeitaria Artesanal em Porto Velho', description: 'Bolos, doces, panetones e sobremesas feitos à mão, sob encomenda, em Porto Velho. Entrega pelo iFood ou retirada no ateliê.', canonical: publicUrl() + '/', hash: '' }));
    let m;
    if ((m = /^\/p\/([^/]+)$/.exec(p))) {
      const prod = D.products.find((x) => x.id === m[1]);
      if (!prod) { res.writeHead(302, { Location: '/' }); return res.end(); }
      const ratings = await orders.productRatings();
      const min = Math.min(...(prod.sizes || []).map((s) => Number(s.price)).filter((n) => n > 0));
      const desc = (prod.description ? prod.description + ' ' : '') + 'A partir de R$ ' + min.toFixed(2).replace('.', ',') + '. Sob encomenda em Porto Velho.';
      return html(200, render({ title: prod.name + ' · Flor de Tangerina', description: desc.slice(0, 300), image: prod.image ? abs(prod.image) : base.image, canonical: publicUrl() + '/p/' + encodeURIComponent(prod.id), hash: '#/product/' + encodeURIComponent(prod.id), ld: [productLd(prod, ratings[prod.id]), base.ld[0]] }));
    }
    if ((m = /^\/c\/([^/]+)$/.exec(p))) {
      const cat = D.cats.find((c) => c === m[1]);
      if (!cat) { res.writeHead(302, { Location: '/' }); return res.end(); }
      const list = D.products.filter((x) => x.cat === cat);
      const photo = list.find((x) => x.image);
      return html(200, render({ title: cat + ' · Flor de Tangerina', description: cat + ' artesanais sob encomenda em Porto Velho: ' + list.slice(0, 4).map((x) => x.name).join(', ') + '.', image: photo ? abs(photo.image) : base.image, canonical: publicUrl() + '/c/' + slugCat(cat), hash: '#/catalog/' + encodeURIComponent(cat), ld: base.ld }));
    }
    if (p === '/empresas') {
      const cfg = require('./corporate').normalize(await orders.getState('corporate', null));
      if (!cfg.enabled) { res.writeHead(302, { Location: '/' }); return res.end(); }
      const from = Math.min(...cfg.kits.flatMap((k) => k.tiers.map((t) => t.price)));
      return html(200, render({ ...base, title: 'Kits de doces para empresas · Flor de Tangerina', description: 'Kits corporativos de doces artesanais em Porto Velho: presentes para clientes e equipes, com cartão e fita da sua empresa.' + (isFinite(from) ? ' A partir de R$ ' + from.toFixed(2).replace('.', ',') + ' por kit.' : '') + ' Peça seu orçamento.', canonical: publicUrl() + '/empresas', hash: '#/empresas' }));
    }
    if (p === '/sitemap.xml') {
      const day = catalog.todayISO();
      const corp = require('./corporate').normalize(await orders.getState('corporate', null));
      const urls = ['/', ...(corp.enabled && corp.kits.length ? ['/empresas'] : []), ...D.cats.map((c) => '/c/' + slugCat(c)), ...D.products.map((x) => '/p/' + encodeURIComponent(x.id))];
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=3600' });
      return res.end(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${esc(publicUrl() + u)}</loc><lastmod>${day}</lastmod></url>`).join('\n')}\n</urlset>\n`);
    }
    if (p === '/robots.txt') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
      return res.end(`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /ui_kits/admin/\nDisallow: /pedido/\nSitemap: ${publicUrl()}/sitemap.xml\n`);
    }
    return null;
  }

  return { handle, render, bakery, productLd };
}

module.exports = { create };
