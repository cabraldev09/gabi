// Junta os .jsx de cada tela (site e painel) em um app.js já traduzido e minificado.
// Assim o celular não baixa o Babel nem traduz JSX a cada visita.
//   npm run build          gera ui_kits/site/app.js e ui_kits/admin/app.js e atualiza o ?v= no index.html
//   npm run build:check    falha se algum app.js estiver desatualizado em relação aos .jsx
// A ordem dos arquivos fica em ui_kits/<tela>/ui-files.json. Os .jsx são scripts "clássicos" que já
// compartilham o escopo global (como antes, com o Babel no navegador), então juntá-los não muda o comportamento.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const esbuild = require('esbuild');

const ROOT = path.join(__dirname, '..');
const KITS = ['site', 'admin'];

function build(kit) {
  const dir = path.join(ROOT, 'ui_kits', kit);
  const { files } = JSON.parse(fs.readFileSync(path.join(dir, 'ui-files.json'), 'utf8'));
  // cada arquivo num bloco próprio separado por ";" (um arquivo sem ponto e vírgula no fim não gruda no próximo)
  const src = files.map((f) => `// ---- ${f}\n${fs.readFileSync(path.join(dir, f), 'utf8')}\n;`).join('\n');
  const out = esbuild.transformSync(src, {
    loader: 'jsx', jsx: 'transform', jsxFactory: 'React.createElement', jsxFragment: 'React.Fragment',
    minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false,   // nomes globais ficam iguais: um arquivo usa funções do outro
    target: 'es2019', charset: 'utf8', legalComments: 'none', sourcefile: kit + '/app.jsx',
  });
  const code = '/* Gerado por scripts/build-ui.js a partir de ui-files.json. Não edite: edite os .jsx e rode npm run build. */\n' + out.code;
  const hash = crypto.createHash('sha256').update(code).digest('hex').slice(0, 10);
  return { dir, code, hash };
}

function run(check) {
  let stale = [];
  for (const kit of KITS) {
    const { dir, code, hash } = build(kit);
    const appPath = path.join(dir, 'app.js'), htmlPath = path.join(dir, 'index.html');
    const html = fs.readFileSync(htmlPath, 'utf8');
    const newHtml = html.replace(/<script src="app\.js\?v=[^"]*"><\/script>/, `<script src="app.js?v=${hash}"></script>`);
    const cur = fs.existsSync(appPath) ? fs.readFileSync(appPath, 'utf8') : '';
    if (check) { if (cur !== code || html !== newHtml) stale.push(kit); continue; }
    fs.writeFileSync(appPath, code); fs.writeFileSync(htmlPath, newHtml);
    console.log(`${kit}: app.js ${(code.length / 1024).toFixed(0)} KB · v=${hash}`);
  }
  if (check && stale.length) { console.error('app.js desatualizado em: ' + stale.join(', ') + '. Rode: npm run build'); process.exit(1); }
  if (check) console.log('app.js em dia.');
}

if (require.main === module) run(process.argv.includes('--check'));
module.exports = { build, run };
