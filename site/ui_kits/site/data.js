window.FDT_PRODUCTS = [
  { id: 'bolo-tangerina', cat: 'Bolos', name: 'Bolo Flor de Tangerina', description: 'Massa de tangerina com raspas frescas, creme de mascarpone e calda cítrica.', badges: [{ variant: 'mais-pedido' }], sizes: [{ label: 'P', price: 89, serves: 'serve 10' }, { label: 'M', price: 139, serves: 'serve 20' }, { label: 'G', price: 199, serves: 'serve 30' }], flavors: ['Tradicional', 'Com frutas vermelhas'] },
  { id: 'bolo-cenoura', cat: 'Bolos', name: 'Bolo de Cenoura com Brigadeiro', description: 'Cenoura de feira, cobertura de brigadeiro de cacau 50% e granulado belga.', badges: [], sizes: [{ label: 'P', price: 79, serves: 'serve 10' }, { label: 'M', price: 119, serves: 'serve 20' }], flavors: [] },
  { id: 'panetone', cat: 'Panetones', name: 'Panetone de Tangerina', description: 'Fermentação natural de 36 h e casca de tangerina cristalizada na casa.', badges: [{ variant: 'natal' }, { variant: 'prazo', date: '20/12' }], sizes: [{ label: '500 g', price: 79 }, { label: '1 kg', price: 139 }], flavors: ['Com gotas de chocolate', 'Frutas e castanhas'] },
  { id: 'pave-tangerina', cat: 'Sobremesas', name: 'Pavê de Tangerina', description: 'Camadas de biscoito, creme de tangerina e chantilly. Servido na travessa.', badges: [], sizes: [{ label: 'Travessa P', price: 89, serves: 'serve 8' }, { label: 'Travessa G', price: 139, serves: 'serve 15' }], flavors: [] },
  { id: 'mousse-maracuja', cat: 'Sobremesas', name: 'Mousse de Maracujá com Chocolate', description: 'Mousse aerado, ganache de chocolate meio amargo e calda da fruta.', badges: [], sizes: [{ label: '6 potes', price: 72 }, { label: '12 potes', price: 132 }], flavors: [] },
  { id: 'cesta-natal', cat: 'Especial de Natal', name: 'Cesta de Natal da Flor', description: 'Panetone de tangerina 500 g, 6 brownies, docinhos e cartão escrito à mão.', badges: [{ variant: 'natal' }, { variant: 'prazo', date: '20/12' }], sizes: [{ label: 'Cesta', price: 229 }], flavors: [] },
  { id: 'bolo-natal', cat: 'Especial de Natal', name: 'Bolo Guirlanda de Natal', description: 'Massa de especiarias, recheio de doce de leite com nozes e guirlanda de frutas.', badges: [{ variant: 'natal' }], sizes: [{ label: 'M', price: 169, serves: 'serve 20' }], flavors: [] },
  { id: 'brownie', cat: 'Brownies', name: 'Caixa de Brownies', description: 'Seis brownies de cacau 70% com casquinha crocante. Ótimo para presentear.', badges: [{ variant: 'mais-pedido' }], sizes: [{ label: '6 un', price: 54 }, { label: '12 un', price: 98 }], flavors: ['Tradicional', 'Doce de leite', 'Tangerina'] },
  { id: 'docinhos', cat: 'Doces', name: 'Docinhos Finos (cento)', description: 'Brigadeiro, beijinho de coco queimado e camafeu de nozes.', badges: [], sizes: [{ label: '50 un', price: 120 }, { label: '100 un', price: 230 }], flavors: [] },
  { id: 'chocotone', cat: 'Panetones', name: 'Chocotone Trufado', description: 'Massa de cacau recheada com trufa de chocolate ao leite.', badges: [{ variant: 'natal' }], sizes: [{ label: '700 g', price: 109 }], flavors: [], soldOut: true },
  { id: 'tarte-natal', cat: 'Especial de Natal', name: 'Tarte de Natal com Especiarias', description: 'Frutas secas, canela, cravo e laranja sobre massa de amêndoas.', badges: [{ variant: 'natal' }, { variant: 'prazo', date: '20/12' }], sizes: [{ label: '22 cm', price: 159, serves: 'serve 12' }], flavors: [] },
];

// "Monte sua caixa": preços usados pelo site e conferidos pelo servidor na hora do pedido.
window.FDT_GIFTBOX = {
  items: [
    { id: 'brownie', name: 'Brownie de cacau 70%', price: 9 },
    { id: 'brownie-tang', name: 'Brownie de tangerina', price: 10 },
    { id: 'brigadeiro', name: 'Brigadeiro (2 un)', price: 7 },
    { id: 'camafeu', name: 'Camafeu de nozes (2 un)', price: 9 },
    { id: 'minipanetone', name: 'Mini panetone 100 g', price: 18 },
    { id: 'cookie', name: 'Cookie de laranja e chocolate branco', price: 8 },
  ],
  boxes: { 'Pequena · 4': { slots: 4, price: 12 }, 'Média · 6': { slots: 6, price: 16 }, 'Grande · 9': { slots: 9, price: 22 } },
  cardPrice: 4,
};

// Subcategorias do cardápio (o painel edita; isto é só o ponto de partida)
window.FDT_SUBCATS = {
  Doces: ['Brigadeiros tradicionais', 'Brigadeiros personalizados'],
  Sobremesas: ['Pavê', 'Torta', 'Taça da felicidade'],
  Panetones: ['Panetone', 'Chocotone', 'Chocotone trufado'],
};
// subcategoria de um produto: a escolhida no painel ou, sem escolha, a que aparece no nome (chocotone trufado antes de chocotone)
window.fdtSubOf = function (p, subs) {
  var list = ((subs || window.FDT_SUBCATS || {})[p.cat]) || [];
  if (p.sub && list.indexOf(p.sub) >= 0) return p.sub;
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var name = norm(p.name);
  var hit = list.slice().sort(function (a, b) { return b.length - a.length; }).find(function (x) {
    var w = norm(x).replace(/s\b/g, '').split(' ').filter(function (t) { return t.length > 3 && ['tradicionai', 'personalizado'].indexOf(t) < 0; });
    return w.length && w.every(function (t) { return name.indexOf(t) >= 0; }) && (!/personaliz/.test(norm(x)) || /personaliz/.test(name));
  });
  return hit || '';
};
window.fdtSubcats = function () { var st = window.FDT_STORE && window.FDT_STORE.get(); return (st && st.subcats) || window.FDT_SUBCATS || {}; };
