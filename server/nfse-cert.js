// Certificado digital e-CNPJ (A1, arquivo .pfx) da NFS-e.
// Fica no banco CIFRADO (AES-256-GCM) com uma chave que só existe na variável de ambiente NFSE_KEY:
// quem copiar o banco não consegue usar o certificado. A senha do .pfx também vai cifrada, junto.
const crypto = require('crypto');
const forge = require('node-forge');
const { httpError } = require('./http');

const KEY_ROW = '_nfse_cert';
const keyOf = (env) => {
  const k = env.NFSE_KEY;
  if (!k || String(k).length < 32) throw httpError(400, 'Falta a chave NFSE_KEY no servidor (Vercel). Sem ela, o certificado não pode ser guardado.');
  return crypto.createHash('sha256').update(String(k)).digest();
};
const seal = (obj, key) => { const iv = crypto.randomBytes(12); const c = crypto.createCipheriv('aes-256-gcm', key, iv); const data = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]); return { v: 1, iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), data: data.toString('base64') }; };
const open = (box, key) => { const d = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(box.iv, 'base64')); d.setAuthTag(Buffer.from(box.tag, 'base64')); return JSON.parse(Buffer.concat([d.update(Buffer.from(box.data, 'base64')), d.final()]).toString('utf8')); };

// lê o .pfx: chave privada, certificado, titular, CNPJ e validade
function parsePfx(pfx, password) {
  let p12;
  try { p12 = forge.pkcs12.pkcs12FromAsn1(forge.asn1.fromDer(forge.util.createBuffer(pfx.toString('binary'))), String(password || '')); }
  catch (e) { throw httpError(400, /password|MAC|Invalid/i.test(e.message) ? 'Senha do certificado incorreta.' : 'Arquivo de certificado inválido. Envie o .pfx (ou .p12) do e-CNPJ A1.'); }
  const keyBag = (p12.getBags({ bagType: forge.pki.oids.pkcs8ShroudedKeyBag })[forge.pki.oids.pkcs8ShroudedKeyBag] || [])[0] || (p12.getBags({ bagType: forge.pki.oids.keyBag })[forge.pki.oids.keyBag] || [])[0];
  const certs = p12.getBags({ bagType: forge.pki.oids.certBag })[forge.pki.oids.certBag] || [];
  if (!keyBag || !certs.length) throw httpError(400, 'O arquivo não tem a chave e o certificado juntos. Exporte o A1 com a chave privada.');
  // o certificado do titular é o que corresponde à chave privada
  const pub = forge.pki.setRsaPublicKey(keyBag.key.n, keyBag.key.e);
  const leaf = (certs.find((b) => b.cert && forge.pki.publicKeyToPem(b.cert.publicKey) === forge.pki.publicKeyToPem(pub)) || certs[0]).cert;
  const cn = (leaf.subject.getField('CN') || {}).value || '';
  // e-CNPJ ICP-Brasil: o CN termina com ":CNPJ"; também há o OID 2.16.76.1.3.3 no SAN
  let cnpj = (/:(\d{14})$/.exec(cn) || [])[1] || '';
  if (!cnpj) { const san = leaf.getExtension('subjectAltName'); const raw = san ? JSON.stringify(san) : ''; cnpj = (/(\d{14})/.exec(raw) || [])[1] || ''; }
  return {
    keyPem: forge.pki.privateKeyToPem(keyBag.key),
    certPem: forge.pki.certificateToPem(leaf),
    certB64: forge.util.encode64(forge.asn1.toDer(forge.pki.certificateToAsn1(leaf)).getBytes()),
    holder: cn.replace(/:\d{14}$/, ''), cnpj,
    validFrom: leaf.validity.notBefore.toISOString(), validTo: leaf.validity.notAfter.toISOString(),
  };
}

// row: onde guardar (NFS-e usa '_nfse_cert'; a Efí usa '_efi_cert'); what: nome do certificado nas mensagens
function create({ db, env = process.env, row = KEY_ROW, what = 'o certificado digital (e-CNPJ A1) em Configurações → Nota fiscal' }) {
  const q = (sql) => db.prepare(sql);
  const KEY = row;
  async function save({ pfxBase64, password }) {
    const pfx = Buffer.from(String(pfxBase64 || ''), 'base64');
    if (pfx.length < 500 || pfx.length > 50000) throw httpError(400, 'Envie o arquivo do certificado (.pfx ou .p12).');
    const info = parsePfx(pfx, password);
    if (new Date(info.validTo) < new Date()) throw httpError(400, 'Este certificado venceu em ' + info.validTo.slice(0, 10).split('-').reverse().join('/') + '.');
    const box = seal({ pfx: pfx.toString('base64'), password: String(password || '') }, keyOf(env));
    const meta = { holder: info.holder, cnpj: info.cnpj, validTo: info.validTo, savedAt: new Date().toISOString() };
    await q("INSERT INTO app_state(key, value, rev, updated_at) VALUES (?,?,1,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at").run(KEY, JSON.stringify({ meta, box }), new Date().toISOString());
    return meta;
  }
  async function meta() { const r = await q('SELECT value FROM app_state WHERE key = ?').get(KEY); return r ? JSON.parse(r.value).meta : null; }
  // certificado pronto para uso (assinatura e mTLS); só existe na memória do servidor durante a chamada
  async function load() {
    const r = await q('SELECT value FROM app_state WHERE key = ?').get(KEY);
    if (!r) throw httpError(400, 'Envie ' + what + '.');
    const { pfx, password } = open(JSON.parse(r.value).box, keyOf(env));
    const buf = Buffer.from(pfx, 'base64');
    return { pfx: buf, password, ...parsePfx(buf, password) };
  }
  async function remove() { await q('DELETE FROM app_state WHERE key = ?').run(KEY); }
  return { save, meta, load, remove, hasKey: () => !!(env.NFSE_KEY && String(env.NFSE_KEY).length >= 32) };
}

module.exports = { create, parsePfx, seal, open, keyOf };
