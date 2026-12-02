// NFS-e padrão nacional: XML conferido contra os esquemas oficiais, assinatura válida e fluxo com uma "Receita falsa".
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'); const os = require('os'); const path = require('path'); const { execFileSync } = require('child_process');
const { SignedXml } = require('xml-crypto');
const N = require('../nfse'); const C = require('../nfse-cert'); const { open } = require('../db');
const pfxTeste = require('./pfx-teste');

const PFX = pfxTeste(); const CERT = { pfx: PFX, password: 'teste123', ...C.parsePfx(PFX, 'teste123') };
const cfgOf = (env) => ({ ...N.DEFAULT_CFG, env, cTribNac: '171101', fone: '(69) 99999-0000', email: 'contato@flor.com.br' });
const dps = (env, extra = {}) => N.sign(N.buildDps({ cfg: cfgOf(env), cnpj: CERT.cnpj, nDps: 42, valorCents: 15990, descricao: 'Bolo personalizado\nTema: jardim', toma: { cpf: '529.982.247-25', nome: 'Maria Souza' }, ...extra }), CERT, { root: 'DPS', signed: 'infDPS' });

// valida com o xmllint (se instalado) contra o XSD oficial. O XSD de produção tem um padrão com ^ e $ que
// em XSD viram caracteres literais (o validador da Receita aceita "1"): a cópia de teste tira esses dois.
let hasLint = true; try { execFileSync('xmllint', ['--version'], { stdio: 'ignore' }); } catch { hasLint = false; }
function xsdValid(env, file, xml) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'xsd-')); const src = path.join(__dirname, '..', 'nfse-xsd', env);
  for (const f of fs.readdirSync(src)) fs.writeFileSync(path.join(dir, f), fs.readFileSync(path.join(src, f), 'utf8').replace('value="^0{0,4}\\d{1,5}$"', 'value="0{0,4}\\d{1,5}"'));
  const doc = path.join(dir, 'doc.xml'); fs.writeFileSync(doc, xml);
  try { execFileSync('xmllint', ['--noout', '--schema', path.join(dir, file), doc], { stdio: 'pipe' }); return true; } catch (e) { return String(e.stderr || e.message); } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

test('NFS-e: DPS e cancelamento passam nos esquemas oficiais de produção e de homologação', { skip: !hasLint && 'xmllint não instalado' }, () => {
  for (const env of ['producao', 'homologacao']) {
    assert.equal(xsdValid(env, 'DPS_v1.01.xsd', dps(env)), true, env);
    const canc = N.sign(N.buildCancel({ cfg: cfgOf(env), cnpj: CERT.cnpj, chave: '1'.repeat(50), motivo: 'Erro na emissão da nota fiscal' }), CERT, { root: 'pedRegEvento', signed: 'infPedReg' });
    assert.equal(xsdValid(env, 'pedRegEvento_v1.01.xsd', canc), true, env + ' cancelamento');
  }
});

test('NFS-e: regras do MEI, Id da DPS, leiaute por ambiente e assinatura RSA-SHA256 válida', () => {
  const p = dps('producao'), h = dps('homologacao');
  const id = /infDPS Id="([^"]+)"/.exec(p)[1];
  assert.equal(id, 'DPS' + '1100205' + '2' + CERT.cnpj + '00001' + '000000000000042'); assert.equal(id.length, 45);
  assert.match(p, /<opSimpNac>2<\/opSimpNac><regEspTrib>0<\/regEspTrib>/); assert.match(p, /<indTotTrib>0<\/indTotTrib>/);
  assert.ok(!/<prest>.*<xNome>.*<\/prest>/.test(p), 'MEI não manda nome do prestador'); assert.ok(!/pAliq|regApTribSN|tribFed|pTotTribSN/.test(p));
  assert.match(p, /<tpAmb>1<\/tpAmb>/); assert.match(h, /<tpAmb>2<\/tpAmb>/);
  assert.ok(!/finNFSe|indDest/.test(p), 'produção ainda no leiaute antigo'); assert.match(h, /<finNFSe>0<\/finNFSe>/); assert.match(h, /<\/toma><indDest>0<\/indDest>/);
  assert.match(p, /<cTribNac>171101<\/cTribNac><xDescServ>/); assert.match(h, /<\/xDescServ><\/cServ>/);
  assert.match(p, /<dhEmi>\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d-04:00<\/dhEmi>/);
  assert.ok(!/ds:/.test(p) && /<\/infDPS><Signature xmlns="http:\/\/www.w3.org\/2000\/09\/xmldsig#">/.test(p), 'assinatura sem prefixo, depois do infDPS');
  const v = new SignedXml({ publicCert: CERT.certPem }); v.loadSignature(/<Signature[\s\S]*<\/Signature>/.exec(p)[0]);
  assert.equal(v.checkSignature(p), true); assert.match(p, /rsa-sha256/);
  assert.ok(!/<toma>/.test(N.buildDps({ cfg: cfgOf('producao'), cnpj: CERT.cnpj, nDps: 1, valorCents: 100, toma: { cpf: '111.111.111-11', nome: 'X' } })), 'CPF inválido: sem tomador');
});

async function env(responder) {
  process.env.NFSE_KEY = 'k'.repeat(40);
  const db = await open('sqlite::memory:'); const certs = C.create({ db, env: process.env }); const calls = [];
  const emailer = require('../email').mock();
  const nfse = N.create({ db, orders: null, certs, emailer, transport: async (r) => { calls.push(r); return responder(r, calls.length); } });
  return { db, certs, nfse, calls, emailer };
}
const okEmit = (n = '15') => ({ status: 201, json: { chaveAcesso: '1100205' + '2'.repeat(43), nfseXmlGZipB64: N.gz64(`<NFSe><infNFSe><nNFSe>${n}</nNFSe></infNFSe></NFSe>`), alertas: [] } });

test('NFS-e: certificado só com NFSE_KEY, cifrado no banco, senha conferida', async () => {
  const { db, certs } = await env(() => okEmit());
  await assert.rejects(() => certs.save({ pfxBase64: PFX.toString('base64'), password: 'errada' }), /Senha do certificado incorreta/);
  const meta = await certs.save({ pfxBase64: PFX.toString('base64'), password: 'teste123' });
  assert.equal(meta.cnpj, '12345678000195');
  const raw = (await db.prepare("SELECT value FROM app_state WHERE key = '_nfse_cert'").get()).value;
  assert.ok(!raw.includes('teste123') && !raw.includes(PFX.toString('base64').slice(0, 40)), 'nada em claro no banco');
  assert.equal((await certs.load()).cnpj, '12345678000195');
  const outra = C.create({ db, env: { NFSE_KEY: 'z'.repeat(40) } }); await assert.rejects(() => outra.load(), 'chave diferente não abre');
  await assert.rejects(() => C.create({ db, env: {} }).save({ pfxBase64: PFX.toString('base64'), password: 'teste123' }), /NFSE_KEY/);
});

test('NFS-e: emite, numera sem repetir, guarda rejeição, confere quando a Receita não responde e cancela', async () => {
  let mode = 'ok';
  const e = await env((r) => {
    if (r.method === 'POST' && r.url.endsWith('/eventos')) return { status: 201, json: { eventoXmlGZipB64: N.gz64('<evento/>') } };
    if (r.method === 'GET' && /\/dps\//.test(r.url)) return { status: 200, json: { chaveAcesso: '1100205' + '9'.repeat(43) } };
    if (r.method === 'GET' && /\/nfse\//.test(r.url)) return { status: 200, json: { nfseXmlGZipB64: N.gz64('<NFSe><nNFSe>77</nNFSe></NFSe>') } };
    if (mode === 'rejeita') return { status: 400, json: { Erros: [{ Codigo: 'E0160', Descricao: 'Optante do Simples divergente' }] } };
    if (mode === 'fora') return { status: 503, json: null, text: 'upstream connect error' };
    if (mode === 'cai') throw Object.assign(new Error('timeout'), { code: 'TIMEOUT' });
    return okEmit();
  });
  await assert.rejects(() => e.nfse.emit({ valor: 50, descricao: 'x' }), /código de tributação/);
  await e.nfse.saveCfg({ env: 'homologacao', cTribNac: '171101', serie: '1' });
  await assert.rejects(() => e.nfse.emit({ valor: 50 }), /certificado/i);
  await e.certs.save({ pfxBase64: PFX.toString('base64'), password: 'teste123' });
  let n = await e.nfse.emit({ valor: 159.9, descricao: 'Bolo personalizado', toma: { cpf: '52998224725', nome: 'Maria' } });
  assert.equal(n.status, 'autorizada'); assert.equal(n.numero, '15'); assert.equal(n.nDps, 1); assert.equal(n.valor, 159.9);
  const sent = e.calls[0]; assert.match(sent.url, /producaorestrita.*\/nfse$/); const xml = N.ungz64(sent.body.dpsXmlGZipB64);
  assert.match(xml, /<nDPS>1<\/nDPS>/); assert.match(xml, /<vServ>159.90<\/vServ>/); assert.match(xml, /<Signature/);
  mode = 'rejeita'; n = await e.nfse.emit({ valor: 10, descricao: 'y' });
  assert.equal(n.status, 'rejeitada'); assert.equal(n.nDps, 2, 'número novo, nunca repete'); assert.equal(n.erro[0].codigo, 'E0160');
  mode = 'fora'; const f = await e.nfse.emit({ valor: 30, descricao: 'w' });
  assert.equal(f.status, 'verificar', 'Receita fora do ar (503) não vira rejeitada: confere antes');
  mode = 'cai'; n = await e.nfse.emit({ valor: 20, descricao: 'z' });
  assert.equal(n.status, 'verificar'); assert.match(n.aviso, /Conferir/);
  n = await e.nfse.check(n.id); assert.equal(n.status, 'autorizada'); assert.equal(n.numero, '77');
  await assert.rejects(() => e.nfse.cancel(n.id, { motivo: 'curto' }), /mínimo 15/);
  n = await e.nfse.cancel(n.id, { motivo: 'Serviço não foi prestado ao cliente', codigo: 2 });
  assert.equal(n.status, 'cancelada');
  const canc = N.ungz64(e.calls[e.calls.length - 1].body.pedidoRegistroEventoXmlGZipB64);
  assert.match(canc, /<cMotivo>2<\/cMotivo>/); assert.match(canc, /Id="PRE1100205/);
  await assert.rejects(() => e.nfse.saveCfg({ serie: '60000' }), /Série/);
});

test('NFS-e por e-mail: em produção vai sozinha com o XML anexo; em homologação só quando a dona manda', async () => {
  const e = await env(() => okEmit('31'));
  await e.certs.save({ pfxBase64: PFX.toString('base64'), password: 'teste123' });
  await e.nfse.saveCfg({ env: 'homologacao', cTribNac: '171101' });
  let n = await e.nfse.emit({ valor: 80, descricao: 'Teste', email: 'maria@exemplo.com' });
  assert.equal(n.status, 'autorizada'); assert.equal(e.emailer.sent.length, 0, 'homologação não manda sozinha');
  n = await e.nfse.sendEmail(n.id, 'dona@exemplo.com');
  assert.equal(e.emailer.sent.length, 1); assert.match(e.emailer.sent[0].subject, /^\[TESTE\]/); assert.equal(n.email, 'dona@exemplo.com'); assert.ok(n.emailAt);
  await e.nfse.saveCfg({ env: 'producao', cTribNac: '171101' });
  n = await e.nfse.emit({ valor: 120, descricao: 'Bolo personalizado', toma: { cpf: '52998224725', nome: 'Maria Souza' }, email: 'Maria@Exemplo.com' });
  assert.equal(e.emailer.sent.length, 2, 'produção: e-mail automático'); const m = e.emailer.sent[1];
  assert.equal(m.to, 'maria@exemplo.com'); assert.match(m.subject, /Nota fiscal nº 31/); assert.ok(!/TESTE/.test(m.subject));
  assert.equal(m.attachments[0].filename, 'nfse-31.xml'); assert.match(Buffer.from(m.attachments[0].content, 'base64').toString(), /<nNFSe>31<\/nNFSe>/);
  assert.match(m.html, /Maria/); assert.ok(n.emailAt);
  await assert.rejects(() => e.nfse.sendEmail(n.id, 'nao-e-email'), /e-mail válido/);
});
