// Kits para empresas: tabela de preço por faixa de quantidade. A empresa pede ORÇAMENTO (não paga no site);
// o estimado é sempre calculado aqui no servidor com as faixas salvas no painel.
const DEFAULT = {
  enabled: true,
  intro: 'Kits de doces artesanais para presentear clientes, equipes e parceiros. Embalagem com a cor da sua empresa e cartão personalizado.',
  kits: [
    { id: 'kit-mimo', name: 'Kit Mimo', image: '', includes: '4 brigadeiros gourmet em caixinha com laço e cartão', options: ['Cartão com a logo', 'Fita na cor da empresa'], minQty: 10, leadDays: 7, tiers: [{ min: 10, price: 28 }, { min: 30, price: 25 }, { min: 100, price: 22 }] },
    { id: 'kit-natal', name: 'Kit Natal Corporativo', image: '', includes: 'Mini panetone trufado, 4 brigadeiros e cartão de boas festas', options: ['Cartão com a logo', 'Mensagem personalizada'], minQty: 10, leadDays: 10, tiers: [{ min: 10, price: 69 }, { min: 30, price: 62 }, { min: 100, price: 56 }] },
  ],
};
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const slug = (s) => clean(s, 40).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'kit';

// o que vem do painel, sempre dentro de limites sãos
function normalize(raw) {
  const r = raw && typeof raw === 'object' ? raw : DEFAULT;
  const seen = new Set();
  const kits = (Array.isArray(r.kits) ? r.kits : []).slice(0, 12).map((k) => {
    let id = slug(k.id || k.name); while (seen.has(id)) id += '-2'; seen.add(id);
    const tiers = (Array.isArray(k.tiers) ? k.tiers : []).map((t) => ({ min: Math.max(1, Math.min(10000, Math.round(Number(t.min) || 0))), price: Math.max(1, Math.min(5000, Math.round(Number(t.price) * 100) / 100 || 0)) }))
      .filter((t) => t.min && t.price).sort((a, b) => a.min - b.min).filter((t, i, a) => !i || t.min !== a[i - 1].min).slice(0, 6);
    return {
      id, name: clean(k.name, 60) || 'Kit', image: /^(\/|https:\/\/)/.test(String(k.image || '')) ? clean(k.image, 300) : '', includes: clean(k.includes, 300),
      options: (Array.isArray(k.options) ? k.options : []).map((o) => clean(o, 40)).filter(Boolean).slice(0, 6),
      minQty: Math.max(1, Math.min(10000, Math.round(Number(k.minQty) || (tiers[0] ? tiers[0].min : 10)))),
      leadDays: Math.max(1, Math.min(60, Math.round(Number(k.leadDays) || 7))), tiers,
    };
  }).filter((k) => k.tiers.length);
  return { enabled: r.enabled !== false, intro: clean(r.intro, 400), kits };
}

// preço por unidade na faixa da quantidade (a maior faixa cujo mínimo cabe)
function price(kit, qty) {
  const q = Math.round(Number(qty));
  if (!(q >= kit.minQty)) return null;
  const tier = kit.tiers.filter((t) => q >= t.min).pop() || kit.tiers[0];
  return { qty: q, unit: tier.price, tierMin: tier.min, total: Math.round(tier.price * q * 100) / 100 };
}

module.exports = { DEFAULT, normalize, price };
