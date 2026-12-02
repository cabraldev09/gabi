// As telas são servidas já traduzidas (app.js). Este teste impede publicar um app.js velho.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'); const path = require('path');
const { build } = require('../../scripts/build-ui');

test('app.js do site e do painel em dia com os .jsx (rode npm run build se falhar)', () => {
  for (const kit of ['site', 'admin']) {
    const { dir, code, hash } = build(kit);
    assert.equal(fs.readFileSync(path.join(dir, 'app.js'), 'utf8'), code, kit + ': app.js desatualizado');
    assert.match(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), new RegExp('app\\.js\\?v=' + hash), kit + ': index.html com versão antiga');
    assert.ok(!/text\/babel|babel\.min\.js/.test(fs.readFileSync(path.join(dir, 'index.html'), 'utf8')), kit + ': sem Babel no navegador');
  }
});

test('cabeçalhos de segurança também nas páginas estáticas da Vercel, sem unsafe-eval', () => {
  const v = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'vercel.json'), 'utf8'));
  for (const kit of ['site', 'admin']) {
    const rule = v.headers.find((h) => h.source === '/ui_kits/' + kit + '/(.*)'); assert.ok(rule, kit);
    const get = (k) => (rule.headers.find((h) => h.key === k) || {}).value || '';
    assert.match(get('Content-Security-Policy'), /frame-ancestors 'none'/); assert.ok(!/unsafe-eval/.test(get('Content-Security-Policy')));
    assert.equal(get('X-Frame-Options'), 'DENY'); assert.equal(get('X-Content-Type-Options'), 'nosniff');
  }
});
