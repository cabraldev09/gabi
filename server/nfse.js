// NFS-e padrão nacional (Sefin Nacional) para MEI, direto na API da Receita, com o certificado e-CNPJ A1.
// Fluxo: monta a DPS (XML) → assina (XMLDSig RSA-SHA256, exc-c14n) → envia gzip+base64 com mTLS → guarda a NFS-e.
// Formatos: produção usa o leiaute 20260209; homologação (produção restrita) já usa o de 24/11/2026 (finNFSe, indDest,
// xDescServ no fim de cServ). Esquemas oficiais em server/nfse-xsd (usados nos testes).
const https = require('https');
const zlib = require('zlib');
const { SignedXml } = require('xml-crypto');
const { httpError } = require('./http');

const NS = 'http://www.sped.fazenda.gov.br/nfse';
const VER_APLIC = 'FlorDeTangerina-1.0';
const BASE = { producao: 'https://sefin.nfse.gov.br/SefinNacional', homologacao: 'https://sefin.producaorestrita.nfse.gov.br/SefinNacional' };
const TP_AMB = { producao: 1, homologacao: 2 };
const PORTO_VELHO = '1100205';

const DEFAULT_CFG = {
  env: 'homologacao',            // começa no ambiente de testes da Receita: nada tem valor fiscal até trocar para produção
  serie: '1',                    // aplicativo próprio: 1 a 49999
  cLocEmi: PORTO_VELHO,
  cTribNac: '',                  // código de tributação nacional (6 dígitos): confirmar com o contador
  descricao: 'Serviço prestado pela Flor de Tangerina',
  fone: '', email: '', im: '',
};

// texto simples permitido pela Receita (sem quebra de linha nem espaço nas pontas)
const txt = (s, max) => String(s == null ? '' : s).normalize('NFC').replace(/[^ -ÿ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const desc = (s, max) => String(s == null ? '' : s).normalize('NFC').replace(/[^ -ÿ\n]/g, ' ').replace(/[ \t]+/g, ' ').trim().slice(0, max);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const el = (name, v) => (v === undefined || v === null || v === '' ? '' : `<${name}>${esc(v)}</${name}>`);
const digits = (s) => String(s || '').replace(/\D/g, '');
const money = (cents) => (Math.round(cents) / 100).toFixed(2);
// Porto Velho é UTC−4, sem horário de verão; 30 s no passado para não ficar "no futuro" para a Receita
function localDateTime(ms) { const d = new Date(ms - 4 * 3600e3 - 30e3); return d.toISOString().slice(0, 19) + '-04:00'; }
const cpfValid = (v) => { const n = digits(v); if (n.length !== 11 || /^(\d)\1+$/.test(n)) return false; const dv = (len) => { let s = 0; for (let i = 0; i < len; i++) s += +n[i] * (len + 1 - i); const r = (s * 10) % 11; return r === 10 ? 0 : r; }; return dv(9) === +n[9] && dv(10) === +n[10]; };

function dpsId({ cLocEmi, cnpj, serie, nDps }) {
  return 'DPS' + cLocEmi + '2' + String(cnpj).padStart(14, '0') + String(serie).padStart(5, '0') + String(nDps).padStart(15, '0');
}

// DPS sem assinatura. toma é opcional (cliente pessoa física com CPF)
function buildDps({ cfg, cnpj, nDps, now = Date.now(), valorCents, descricao, toma }) {
  const novo = cfg.env === 'homologacao';   // leiaute de 24/11/2026 (por enquanto só na produção restrita)
  const id = dpsId({ cLocEmi: cfg.cLocEmi, cnpj, serie: cfg.serie, nDps });
  const dh = localDateTime(now);
  const tomaXml = toma && cpfValid(toma.cpf) && txt(toma.nome, 300) ? `<toma>${el('CPF', digits(toma.cpf))}${el('xNome', txt(toma.nome, 300))}</toma>` : '';
  const xDesc = el('xDescServ', desc(descricao || cfg.descricao, 2000));
  return `<?xml version="1.0" encoding="UTF-8"?><DPS xmlns="${NS}" versao="1.01"><infDPS Id="${id}">`
    + el('tpAmb', TP_AMB[cfg.env]) + el('dhEmi', dh) + el('verAplic', VER_APLIC) + el('serie', Number(cfg.serie)) + el('nDPS', nDps) + el('dCompet', dh.slice(0, 10))
    + el('tpEmit', 1) + (novo ? el('finNFSe', 0) : '') + el('cLocEmi', cfg.cLocEmi)
    + `<prest>${el('CNPJ', cnpj)}${el('IM', txt(cfg.im, 15))}${el('fone', digits(cfg.fone).slice(0, 20) || '')}${el('email', txt(cfg.email, 80))}<regTrib><opSimpNac>2</opSimpNac><regEspTrib>0</regEspTrib></regTrib></prest>`
    + tomaXml + (novo ? el('indDest', 0) : '')
    + `<serv><locPrest>${el('cLocPrestacao', cfg.cLocEmi)}</locPrest><cServ>${el('cTribNac', cfg.cTribNac)}${novo ? '' : xDesc}${novo ? xDesc : ''}</cServ></serv>`
    + `<valores><vServPrest>${el('vServ', money(valorCents))}</vServPrest><trib><tribMun><tribISSQN>1</tribISSQN><tpRetISSQN>1</tpRetISSQN></tribMun><totTrib><indTotTrib>0</indTotTrib></totTrib></trib></valores>`
    + '</infDPS></DPS>';
}

// assinatura XMLDSig envelopada (RSA-SHA256, exc-c14n), Signature como último filho da raiz, sem prefixo
function sign(xml, cert, { root, signed }) {
  const id = (new RegExp(`<${signed}\\b[^>]*\\bId="([^"]+)"`).exec(xml) || [])[1];
  if (!id) throw new Error('XML sem Id para assinar.');
  const sig = new SignedXml({ privateKey: cert.keyPem, publicCert: cert.certPem, signatureAlgorithm: 'http://www.w3.org/2001/04/xmldsig-more#rsa-sha256', canonicalizationAlgorithm: 'http://www.w3.org/2001/10/xml-exc-c14n#' });
  sig.addReference({ xpath: `//*[local-name(.)='${signed}']`, transforms: ['http://www.w3.org/2000/09/xmldsig#enveloped-signature', 'http://www.w3.org/2001/10/xml-exc-c14n#'], digestAlgorithm: 'http://www.w3.org/2001/04/xmlenc#sha256', uri: '#' + id });
  sig.computeSignature(xml, { location: { reference: `//*[local-name(.)='${root}']`, action: 'append' } });
  return sig.getSignedXml();
}

function buildCancel({ cfg, cnpj, chave, motivo, codigo = 1, now = Date.now() }) {
  return `<?xml version="1.0" encoding="UTF-8"?><pedRegEvento xmlns="${NS}" versao="1.01"><infPedReg Id="PRE${chave}101101">`
    + el('tpAmb', TP_AMB[cfg.env]) + el('verAplic', VER_APLIC) + el('dhEvento', localDateTime(now)) + el('CNPJAutor', cnpj) + el('chNFSe', chave)
    + `<e101101>${el('xDesc', 'Cancelamento de NFS-e')}${el('cMotivo', [1, 2, 9].includes(codigo) ? codigo : 9)}${el('xMotivo', txt(motivo, 255))}</e101101></infPedReg></pedRegEvento>`;
}

const gz64 = (xml) => zlib.gzipSync(Buffer.from(xml, 'utf8')).toString('base64');
const ungz64 = (b64) => zlib.gunzipSync(Buffer.from(String(b64 || ''), 'base64')).toString('utf8');
const tag = (xml, name) => (new RegExp(`<${name}>([^<]*)</${name}>`).exec(xml || '') || [])[1] || '';
// erros vêm com chaves em maiúscula ou minúscula, como objeto ou lista
function errorsOf(body) {
  if (!body || typeof body !== 'object') return [];
  const pick = (o, k) => o[k] ?? o[k[0].toUpperCase() + k.slice(1)];
  const list = [].concat(pick(body, 'erros') || pick(body, 'erro') || []);
  return list.filter(Boolean).map((e) => ({ codigo: String(pick(e, 'codigo') || ''), descricao: String(pick(e, 'descricao') || ''), complemento: String(pick(e, 'complemento') || '') }));
}

// chamada HTTPS com o certificado do cliente (mTLS)
function mtlsRequest({ method, url, body, cert, timeout = 30000 }) {
  return new Promise((resolve, reject) => {
    const data = body ? Buffer.from(JSON.stringify(body)) : null;
    const req = https.request(url, { method, pfx: cert.pfx, passphrase: cert.password, timeout, headers: { Accept: 'application/json', ...(data ? { 'Content-Type': 'application/json', 'Content-Length': data.length } : {}) } }, (res) => {
      const chunks = []; res.on('data', (c) => chunks.push(c)); res.on('end', () => { const text = Buffer.concat(chunks).toString('utf8'); let json = null; try { json = JSON.parse(text); } catch { /* sem corpo JSON */ } resolve({ status: res.statusCode, json, text }); });
    });
    req.on('timeout', () => req.destroy(Object.assign(new Error('A Receita não respondeu a tempo.'), { code: 'TIMEOUT' })));
    req.on('error', (e) => reject(e.code === 'ERR_OSSL_EVP_UNSUPPORTED' ? Object.assign(new Error('O arquivo .pfx usa uma criptografia antiga. Exporte o certificado de novo (AES) ou peça ao emissor.'), { code: 'PFX' }) : e));
    if (data) req.write(data); req.end();
  });
}

function create({ db, orders, certs, emailer = null, transport: tr = mtlsRequest, now = () => Date.now() }) {
  let transport = tr;   // testes trocam por uma Receita falsa
  const q = (sql) => db.prepare(sql);
  const iso = () => new Date(now()).toISOString().replace(/\.\d+Z$/, 'Z');
  const getCfg = async () => { const r = await q("SELECT value FROM app_state WHERE key = '_nfse_cfg'").get(); return { ...DEFAULT_CFG, ...(r ? JSON.parse(r.value) : {}) }; };
  async function saveCfg(b) {
    const cur = await getCfg();
    const env = b.env === 'producao' ? 'producao' : 'homologacao';
    const serie = String(b.serie ?? cur.serie).replace(/\D/g, '');
    if (!(Number(serie) >= 1 && Number(serie) <= 49999)) throw httpError(400, 'Série inválida: use um número de 1 a 49999.');
    const cTribNac = digits(b.cTribNac ?? cur.cTribNac);
    if (cTribNac && cTribNac.length !== 6) throw httpError(400, 'O código de tributação nacional tem 6 dígitos (item, subitem e desdobro).');
    const email = txt(b.email ?? cur.email, 80); if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw httpError(400, 'E-mail inválido.');
    const cfg = { env, serie: String(Number(serie)), cLocEmi: PORTO_VELHO, cTribNac, descricao: desc(b.descricao ?? cur.descricao, 2000) || DEFAULT_CFG.descricao, fone: digits(b.fone ?? cur.fone).slice(0, 20), email, im: txt(b.im ?? cur.im, 15) };
    await q("INSERT INTO app_state(key, value, rev, updated_at) VALUES ('_nfse_cfg', ?, 1, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at").run(JSON.stringify(cfg), iso());
    return cfg;
  }
  const row = (r) => r && ({ email: r.email || '', emailAt: r.email_at || null, id: Number(r.id), order: r.order_code, nDps: Number(r.n_dps), serie: r.serie, env: r.env, status: r.status, chave: r.chave, numero: r.numero, valor: Number(r.valor_cents) / 100, tomador: r.tomador, descricao: r.descricao, erro: r.erro ? JSON.parse(r.erro) : null, createdAt: r.created_at, updatedAt: r.updated_at });

  // emite uma NFS-e (de um pedido ou avulsa). Reserva o número antes de enviar: nunca repete DPS.
  async function emit({ orderCode, valor, descricao, toma, email }) {
    const cfg = await getCfg();
    if (!cfg.cTribNac) throw httpError(400, 'Informe o código de tributação nacional em Configurações → Nota fiscal (confirme com o seu contador).');
    const cert = await certs.load();
    if (!/^\d{14}$/.test(cert.cnpj)) throw httpError(400, 'Não achei o CNPJ dentro do certificado. Ele precisa ser um e-CNPJ.');
    let valorCents = Math.round(Number(valor) * 100), tomador = toma || null, descr = descricao, code = null, mail = String(email || '').trim().toLowerCase().slice(0, 254);
    if (orderCode) {
      const o = await q('SELECT data FROM orders WHERE code = ?').get(String(orderCode));
      if (!o) throw httpError(404, 'Pedido não encontrado.');
      const od = JSON.parse(o.data); code = od.code;
      const done = await q("SELECT id FROM nfse WHERE order_code = ? AND env = ? AND status IN ('autorizada','enviando')").get(code, cfg.env);
      if (done) throw httpError(409, 'Este pedido já tem nota emitida neste ambiente.');
      if (!(valorCents > 0)) valorCents = Math.round(Number(od.total) * 100);
      if (!tomador && od.customer) tomador = { cpf: od.customer.cpf, nome: od.customer.name };
      if (!descr) descr = cfg.descricao + ' · Pedido ' + code;
      if (!mail && od.customer && od.customer.email) mail = String(od.customer.email).toLowerCase();
    }
    if (!(valorCents > 0 && valorCents < 1e11)) throw httpError(400, 'Valor da nota inválido.');
    const ts = iso();
    // número da DPS: o próximo da série neste ambiente (a restrição UNIQUE impede repetir mesmo com dois cliques)
    const nDps = await db.tx(async () => {
      const m = await q('SELECT MAX(n_dps) m FROM nfse WHERE env = ? AND serie = ?').get(cfg.env, cfg.serie);
      const n = Number(m && m.m || 0) + 1;
      await q("INSERT INTO nfse(order_code, n_dps, serie, env, status, valor_cents, tomador, descricao, email, created_at, updated_at) VALUES (?,?,?,?,'enviando',?,?,?,?,?,?)").run(code, n, cfg.serie, cfg.env, valorCents, tomador && tomador.nome ? txt(tomador.nome, 120) : null, desc(descr, 2000), /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail) ? mail : null, ts, ts);
      return n;
    });
    const signed = sign(buildDps({ cfg, cnpj: cert.cnpj, nDps, now: now(), valorCents, descricao: descr, toma: tomador }), cert, { root: 'DPS', signed: 'infDPS' });
    await q('UPDATE nfse SET dps_xml = ? WHERE env = ? AND serie = ? AND n_dps = ?').run(signed, cfg.env, cfg.serie, nDps);
    const id = dpsId({ cLocEmi: cfg.cLocEmi, cnpj: cert.cnpj, serie: cfg.serie, nDps });
    let res;
    try { res = await transport({ method: 'POST', url: BASE[cfg.env] + '/nfse', body: { dpsXmlGZipB64: gz64(signed) }, cert }); }
    catch (e) {   // sem resposta: confere depois se a nota saiu (nunca manda a mesma DPS de novo às cegas)
      await q("UPDATE nfse SET status = 'verificar', erro = ?, updated_at = ? WHERE env = ? AND serie = ? AND n_dps = ?").run(JSON.stringify([{ codigo: e.code || 'REDE', descricao: e.message }]), iso(), cfg.env, cfg.serie, nDps);
      if (e.code === 'PFX') throw httpError(400, e.message);
      return { ...(await byNumber(cfg, nDps)), aviso: 'A Receita não respondeu. Toque em "Conferir" daqui a pouco: o sistema verifica se a nota saiu.', idDps: id };
    }
    return finish(cfg, nDps, res);
  }
  const byNumber = async (cfg, n) => row(await q('SELECT * FROM nfse WHERE env = ? AND serie = ? AND n_dps = ?').get(cfg.env, cfg.serie, n));
  async function finish(cfg, nDps, res) {
    const j = res.json || {};
    if ((res.status === 200 || res.status === 201) && (j.chaveAcesso || j.ChaveAcesso)) {
      const chave = j.chaveAcesso || j.ChaveAcesso; const xml = j.nfseXmlGZipB64 ? ungz64(j.nfseXmlGZipB64) : null;
      await q("UPDATE nfse SET status = 'autorizada', chave = ?, numero = ?, nfse_xml = ?, erro = ?, updated_at = ? WHERE env = ? AND serie = ? AND n_dps = ?").run(chave, tag(xml, 'nNFSe') || null, xml, (j.alertas || []).length ? JSON.stringify(j.alertas) : null, iso(), cfg.env, cfg.serie, nDps);
    } else {
      const errs = errorsOf(j); const list = errs.length ? errs : [{ codigo: 'HTTP ' + res.status, descricao: (res.text || 'Resposta inesperada da Receita.').slice(0, 300) }];
      // Receita fora do ar ou conexão caída (5xx sem lista de erros): não dá para saber se a nota saiu. Conferir antes de emitir de novo.
      const unknown = res.status >= 500 && !errs.length;
      if (unknown) list.splice(0, list.length, { codigo: 'RECEITA ' + res.status, descricao: 'A Receita não respondeu (fora do ar ou conexão recusada). Não sabemos se a nota saiu: toque em Conferir daqui a alguns minutos.' });
      await q("UPDATE nfse SET status = '" + (unknown ? 'verificar' : 'rejeitada') + "', erro = ?, updated_at = ? WHERE env = ? AND serie = ? AND n_dps = ?").run(JSON.stringify(list), iso(), cfg.env, cfg.serie, nDps);
    }
    const out = await byNumber(cfg, nDps);
    // em produção, a nota autorizada vai sozinha para o e-mail da cliente (em homologação só se a dona mandar)
    if (out && out.status === 'autorizada' && out.env === 'producao' && out.email && !out.emailAt) { try { return await sendEmail(out.id); } catch (e) { return { ...out, aviso: 'Nota autorizada, mas o e-mail não saiu: ' + e.message }; } }
    return out;
  }

  // e-mail da nota para a cliente: resumo no corpo e o XML autorizado (o documento fiscal) em anexo
  async function sendEmail(idNum, to) {
    const r = await q('SELECT * FROM nfse WHERE id = ?').get(idNum); if (!r) throw httpError(404, 'Nota não encontrada.');
    if (!['autorizada', 'cancelada'].includes(r.status) || !r.nfse_xml) throw httpError(409, 'Só dá para enviar nota autorizada.');
    const dest = String(to || r.email || '').trim().toLowerCase();
    if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(dest)) throw httpError(400, 'Informe um e-mail válido para enviar a nota.');
    if (!emailer) throw httpError(400, 'E-mail não configurado no servidor.');
    const cert = await certs.meta(); const teste = r.env !== 'producao'; const valor = 'R$ ' + (Number(r.valor_cents) / 100).toFixed(2).replace('.', ',');
    const e = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const linhas = [['Número', r.numero || '-'], ['Chave de acesso', r.chave || '-'], ['Emissão', new Date(r.created_at).toLocaleString('pt-BR', { timeZone: 'America/Porto_Velho' })], ['Prestador', (cert && cert.holder ? cert.holder + ' · ' : '') + 'CNPJ ' + (cert ? cert.cnpj : '')], ['Serviço', r.descricao || ''], ['Valor', valor], ...(r.order_code ? [['Pedido', r.order_code]] : [])];
    const html = `<div style="font-family:Arial,sans-serif;color:#2b1b12;max-width:560px">${teste ? '<p style="background:#fff2d6;padding:10px;border-radius:8px"><b>TESTE (homologação): esta nota não tem valor fiscal.</b></p>' : ''}<h2 style="margin:0 0 6px">Sua nota fiscal${r.status === 'cancelada' ? ' (CANCELADA)' : ''}</h2><p>Olá${r.tomador ? ', ' + e(r.tomador.split(' ')[0]) : ''}! Segue a nota fiscal de serviço (NFS-e) da Flor de Tangerina. O arquivo XML em anexo é o documento fiscal; guarde-o.</p><table style="border-collapse:collapse;width:100%">${linhas.map(([k, v]) => `<tr><td style="padding:6px 8px;border:1px solid #eee;color:#7a5a48;width:34%">${e(k)}</td><td style="padding:6px 8px;border:1px solid #eee;word-break:break-all">${e(v)}</td></tr>`).join('')}</table><p style="font-size:13px;color:#7a5a48">Você pode consultar a nota pela chave de acesso em nfse.gov.br.</p></div>`;
    const text = (teste ? 'TESTE (homologação): sem valor fiscal.\n\n' : '') + 'Sua nota fiscal da Flor de Tangerina\n' + linhas.map(([k, v]) => k + ': ' + v).join('\n') + '\nO XML em anexo é o documento fiscal.';
    await emailer.send({ to: dest, subject: (teste ? '[TESTE] ' : '') + 'Nota fiscal ' + (r.numero ? 'nº ' + r.numero + ' ' : '') + '· Flor de Tangerina', html, text, attachments: [{ filename: 'nfse-' + (r.numero || r.n_dps) + '.xml', content: Buffer.from(r.nfse_xml, 'utf8').toString('base64') }] });
    await q('UPDATE nfse SET email = ?, email_at = ?, updated_at = ? WHERE id = ?').run(dest, iso(), iso(), r.id);
    return row(await q('SELECT * FROM nfse WHERE id = ?').get(r.id));
  }

  // nota que ficou sem resposta: pergunta à Receita pelo Id da DPS
  async function check(idNum) {
    const r = await q('SELECT * FROM nfse WHERE id = ?').get(idNum); if (!r) throw httpError(404, 'Nota não encontrada.');
    if (r.status !== 'verificar' && r.status !== 'enviando') return row(r);   // 'enviando' antigo = o servidor caiu no meio do envio
    const cfg = { ...(await getCfg()), env: r.env, serie: r.serie }; const cert = await certs.load();
    const id = dpsId({ cLocEmi: cfg.cLocEmi, cnpj: cert.cnpj, serie: r.serie, nDps: r.n_dps });
    const g = await transport({ method: 'GET', url: BASE[r.env] + '/dps/' + id, cert });
    if (g.status === 404) { await q("UPDATE nfse SET status = 'rejeitada', erro = ?, updated_at = ? WHERE id = ?").run(JSON.stringify([{ codigo: 'NAO_EMITIDA', descricao: 'A Receita não tem nota para esta DPS. Pode emitir de novo.' }]), iso(), r.id); return row(await q('SELECT * FROM nfse WHERE id = ?').get(r.id)); }
    const chave = g.json && (g.json.chaveAcesso || g.json.ChaveAcesso);
    if (!chave) throw httpError(502, 'A Receita ainda não respondeu. Tente de novo em alguns minutos.');
    const n = await transport({ method: 'GET', url: BASE[r.env] + '/nfse/' + chave, cert });
    return finish(cfg, r.n_dps, { status: 200, json: { chaveAcesso: chave, ...(n.json || {}) } });
  }

  async function cancel(idNum, { motivo, codigo }) {
    const r = await q('SELECT * FROM nfse WHERE id = ?').get(idNum); if (!r) throw httpError(404, 'Nota não encontrada.');
    if (r.status !== 'autorizada') throw httpError(409, 'Só dá para cancelar nota autorizada.');
    const m = txt(motivo, 255); if (m.length < 15) throw httpError(400, 'Escreva o motivo do cancelamento (mínimo 15 letras).');
    const cfg = { ...(await getCfg()), env: r.env }; const cert = await certs.load();
    const xml = sign(buildCancel({ cfg, cnpj: cert.cnpj, chave: r.chave, motivo: m, codigo: Number(codigo) || 1, now: now() }), cert, { root: 'pedRegEvento', signed: 'infPedReg' });
    const res = await transport({ method: 'POST', url: BASE[r.env] + '/nfse/' + r.chave + '/eventos', body: { pedidoRegistroEventoXmlGZipB64: gz64(xml) }, cert });
    if (res.status === 200 || res.status === 201) { await q("UPDATE nfse SET status = 'cancelada', erro = NULL, updated_at = ? WHERE id = ?").run(iso(), r.id); return row(await q('SELECT * FROM nfse WHERE id = ?').get(r.id)); }
    const errs = errorsOf(res.json);
    throw httpError(409, 'A Receita recusou o cancelamento: ' + (errs.map((e) => e.codigo + ' ' + e.descricao).join(' · ') || 'HTTP ' + res.status));
  }

  async function adminRoute(req, res, url, { readBody, parseJson, send }) {
    const M = req.method, p = url.pathname; let m;
    if (M === 'GET' && p === '/api/admin/nfse') {
      const items = (await q('SELECT * FROM nfse ORDER BY id DESC LIMIT 200').all()).map(row);
      return send(res, 200, { config: await getCfg(), cert: await certs.meta(), keyReady: certs.hasKey(), items });
    }
    if (M === 'PUT' && p === '/api/admin/nfse/config') return send(res, 200, { config: await saveCfg(parseJson(await readBody(req, 8e3))) });
    if (M === 'POST' && p === '/api/admin/nfse/cert') { const b = parseJson(await readBody(req, 120e3)); return send(res, 200, { cert: await certs.save(b) }); }
    if (M === 'DELETE' && p === '/api/admin/nfse/cert') { await certs.remove(); return send(res, 200, { cert: null }); }
    if (M === 'POST' && p === '/api/admin/nfse/emitir') { const b = parseJson(await readBody(req, 8e3)); return send(res, 201, { nota: await emit({ orderCode: b.order, valor: b.valor, descricao: b.descricao, toma: b.toma, email: b.email }) }); }
    if (M === 'GET' && (m = /^\/api\/admin\/nfse\/pedido\/(FT-\d+)$/.exec(p))) {   // situação da nota de um pedido (para perguntar ao deixar pronto)
      const cfg = await getCfg(); const cert = await certs.meta();
      const nota = row(await q('SELECT * FROM nfse WHERE order_code = ? AND env = ? ORDER BY id DESC LIMIT 1').get(m[1], cfg.env));
      return send(res, 200, { ready: !!(certs.hasKey() && cert && cfg.cTribNac), env: cfg.env, nota });
    }
    if ((m = /^\/api\/admin\/nfse\/(\d+)\/(conferir|cancelar|xml|email)$/.exec(p))) {
      if (M === 'POST' && m[2] === 'email') { const b = parseJson(await readBody(req, 2e3)); return send(res, 200, { nota: await sendEmail(Number(m[1]), b.email) }); }
      if (M === 'POST' && m[2] === 'conferir') return send(res, 200, { nota: await check(Number(m[1])) });
      if (M === 'POST' && m[2] === 'cancelar') { const b = parseJson(await readBody(req, 4e3)); return send(res, 200, { nota: await cancel(Number(m[1]), b) }); }
      if (M === 'GET' && m[2] === 'xml') { const r = await q('SELECT nfse_xml, dps_xml FROM nfse WHERE id = ?').get(Number(m[1])); if (!r) throw httpError(404, 'Nota não encontrada.'); return send(res, 200, r.nfse_xml || r.dps_xml || '', 'application/xml; charset=utf-8'); }
    }
    throw httpError(404, 'Rota não encontrada.');
  }

  return { getCfg, saveCfg, emit, check, cancel, sendEmail, adminRoute, setTransport: (fn) => { transport = fn; } };
}

module.exports = { create, buildDps, buildCancel, sign, dpsId, gz64, ungz64, errorsOf, localDateTime, BASE, DEFAULT_CFG };
