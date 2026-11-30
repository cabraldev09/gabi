// Entrega a partir do ateliê: Condomínio Total Ville 2, Av. Miguel de Cervantes, Aeroclube (zona sul).
// O preço da entrega vem da cotação do iFood (Entrega Fácil), por CEP e endereço. Ver ifood.js e docs/entregas-ifood.md.
window.FDT_ATELIE = { nome: 'Condomínio Total Ville 2', endereco: 'Av. Miguel de Cervantes, Aeroclube', cep: '76820-972' };
window.FDT_WHERE = (o) => o.address || o.bairro || '';
window.FDT_LEAD = { Bolos: 2, Sobremesas: 2, Panetones: 3, Doces: 3, Brownies: 1, 'Especial de Natal': 3 };
window.FDT_NATAL_DEADLINE = new Date(2026, 11, 20, 23, 59);
window.FDT_TODAY = new Date(2026, 10, 30);
window.FDT_brl = (n) => 'R$\u00a0' + Number(n).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
// Canais da marca: preencher quando forem criados. null = escondido no site.
window.FDT_CONFIG = { whatsapp: null, instagram: null, email: 'contato@flordetangerina.com.br' };
window.FDT_WA = window.FDT_CONFIG.whatsapp;
