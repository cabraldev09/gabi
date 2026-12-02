// Certificado .pfx de TESTE (autoassinado), parecido com um e-CNPJ A1. Só para os testes; não vale na Receita.
const forge = require('node-forge');
module.exports = function pfxTeste({ password = 'teste123', cnpj = '12345678000195', days = 365 } = {}) {
  const keys = forge.pki.rsa.generateKeyPair(2048);
  const cert = forge.pki.createCertificate(); cert.publicKey = keys.publicKey; cert.serialNumber = '01';
  cert.validity.notBefore = new Date(Date.now() - 2 * 864e5); cert.validity.notAfter = new Date(Date.now() + days * 864e5);
  const attrs = [{ name: 'commonName', value: 'FLOR DE TANGERINA TESTE:' + cnpj }, { name: 'countryName', value: 'BR' }];
  cert.setSubject(attrs); cert.setIssuer(attrs); cert.sign(keys.privateKey, forge.md.sha256.create());
  return Buffer.from(forge.asn1.toDer(forge.pkcs12.toPkcs12Asn1(keys.privateKey, [cert], password, { algorithm: '3des' })).getBytes(), 'binary');
};
