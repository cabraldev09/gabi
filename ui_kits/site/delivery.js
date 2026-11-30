// Entrega a partir do ateliê: Condomínio Total Ville 2, Av. Miguel de Cervantes, Aeroclube (zona sul).
// Modelo de corrida por app: saída R$ 7,00 + R$ 1,90 por km, mínimo R$ 12,90, arredondado para cima em ,90.
// Distâncias de rua aproximadas a partir do Aeroclube — calibrar com as primeiras entregas reais.
window.FDT_ATELIE = { nome: 'Condomínio Total Ville 2', endereco: 'Av. Miguel de Cervantes, Aeroclube', cep: '76820-972' };
window.FDT_BAIRROS = [
  ['Aeroclube', 1], ['Novo Horizonte', 3], ['Floresta', 3], ['Jardim Eldorado', 4], ['Eldorado', 5], ['Três Marias', 5],
  ['Cohab', 4], ['Lagoinha', 6], ['Cascalheira', 6], ['Lagoa', 6], ['Igarapé', 6], ['JK', 6], ['Flodoaldo Pontes Pinto', 6],
  ['Aponiã', 7], ['Ulisses Guimarães', 7], ['Agenor de Carvalho', 7], ['Nova Porto Velho', 7], ['Industrial', 7], ['Conceição', 7],
  ['Embratel', 8], ['Castanheira', 8], ['Rio Madeira', 9], ['Tancredo Neves', 9], ['Costa e Silva', 9], ['Escola de Polícia', 9],
  ['Nossa Senhora das Graças', 10], ['São Cristóvão', 10], ['Liberdade', 10], ['Areal', 10], ['Mato Grosso', 10], ['Jardim Santana', 10],
  ['Pedrinhas', 11], ['Panair', 11], ['Tupi', 11], ['Planalto', 11], ['Centro', 12], ['Caiari', 12], ['Olaria', 12], ['Arigolândia', 12],
  ['Baixa União', 12], ['Militar', 12], ['Mariana', 12], ['Marcos Freire', 12], ['Triângulo', 13], ['Socialista', 13],
  ['Cidade do Lobo', 14], ['Cidade Nova', 14], ['Ronaldo Aragão', 15], ['Teixeirão', 16],
].map(([nome, km]) => ({ nome, km })).sort((a, b) => a.nome.localeCompare(b.nome));
window.FDT_FEE = (km) => Math.ceil(Math.max(12.9, 7 + 1.9 * km) - 0.9) + 0.9;
window.FDT_LEAD = { Bolos: 2, Sobremesas: 2, Panetones: 3, Doces: 3, Brownies: 1, 'Especial de Natal': 3 };
window.FDT_NATAL_DEADLINE = new Date(2026, 11, 20, 23, 59);
window.FDT_TODAY = new Date(2026, 10, 30);
window.FDT_brl = (n) => 'R$ ' + Number(n).toFixed(2).replace('.', ',');
// Canais da marca: preencher quando forem criados. null = escondido no site.
window.FDT_CONFIG = { whatsapp: null, instagram: null, email: 'contato@flordetangerina.com.br' };
window.FDT_WA = window.FDT_CONFIG.whatsapp;
