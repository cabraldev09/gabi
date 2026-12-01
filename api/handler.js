// Ponto de entrada da Vercel: uma função sem servidor que reaproveita a mesma lógica de server/index.js.
// Cada chamada "morna" (mesma instância ainda viva) reaproveita a conexão com o banco; uma "fria" inicializa de novo.
const { init } = require('../server/index.js');

module.exports = async (req, res) => {
  const { requestHandler } = await init();
  return requestHandler(req, res);
};
