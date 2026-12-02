// Monta a pasta public/ que a Vercel publica como arquivos estáticos: só o que o navegador precisa
// (a mesma lista ALLOW_PROD de server/index.js). Código do servidor, scripts, testes e os .jsx de origem ficam de fora.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public');
const PUBLIC = ['ui_kits/site', 'ui_kits/admin', 'assets', 'fonts', 'tokens', 'styles.css', '_ds_bundle.js'];
const SKIP = (name) => /\.(jsx|md)$/.test(name) || name === 'ui-files.json' || name.startsWith('.');

function copy(src, dst) {
  const st = fs.statSync(src);
  if (st.isDirectory()) { fs.mkdirSync(dst, { recursive: true }); for (const n of fs.readdirSync(src)) if (!SKIP(n)) copy(path.join(src, n), path.join(dst, n)); }
  else fs.copyFileSync(src, dst);
}

fs.rmSync(OUT, { recursive: true, force: true });
for (const p of PUBLIC) copy(path.join(ROOT, p), path.join(OUT, p));
let n = 0; (function count(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) e.isDirectory() ? count(path.join(d, e.name)) : n++; })(OUT);
console.log(`public/: ${n} arquivos`);
