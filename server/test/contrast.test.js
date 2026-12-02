// Contraste do painel (WCAG): lê as cores do index.html do painel, no tema claro e no escuro,
// e confere texto ≥ 4,5:1 e ícones/barras ≥ 3:1 sobre os fundos onde aparecem.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(ROOT, 'ui_kits', 'admin', 'index.html'), 'utf8');
const base = fs.readFileSync(path.join(ROOT, 'tokens', 'colors.css'), 'utf8');
const vars = (css) => Object.fromEntries([...css.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\b/g)].map((m) => [m[1], m[2]]));
const block = (re) => { const m = re.exec(html); assert.ok(m, 'bloco de tema não encontrado: ' + re); return m[1]; };
const LIGHT = { ...vars(base), ...vars(block(/<style>:root\{([^}]*)\}/)) };
const DARK = { ...LIGHT, ...vars(block(/:root\[data-adm-theme=dark\]\{([^}]*)\}/)) };

const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// [cor, fundo, mínimo, onde]
const PAIRS = [
  ['marrom-900', 'surface-page', 4.5, 'título sobre a página'], ['marrom-900', 'surface-card', 4.5, 'título sobre o cartão'],
  ['marrom-500', 'surface-card', 4.5, 'texto sobre o cartão'], ['marrom-500', 'surface-page', 4.5, 'texto sobre a página'],
  ['text-muted', 'surface-card', 4.5, 'texto discreto sobre o cartão'], ['text-muted', 'surface-page', 4.5, 'texto discreto sobre a página'],
  ['magenta-700', 'surface-card', 4.5, 'link'], ['magenta-800', 'magenta-50', 4.5, 'item ativo / etapa'],
  ['good', 'good-bg', 4.5, 'variação boa'], ['bad', 'bad-bg', 4.5, 'variação ruim'], ['bad', 'surface-card', 4.5, 'alerta urgente'],
  ...['op', 'sales', 'menu', 'care', 'sys'].flatMap((a) => [[`area-${a}-fg`, `area-${a}-bg`, 4.5, `ícone/texto da área ${a}`], [`area-${a}-fg`, 'surface-card', 4.5, `ícone da área ${a} no cartão`]]),
  ['chart-1', 'surface-card', 3, 'barra do gráfico'], ['chart-prev', 'surface-card', 2, 'linha tracejada do período anterior'],
  ['border-strong', 'surface-card', 1.4, 'borda de campo'],
];

for (const [name, T] of [['claro', LIGHT], ['escuro', DARK]]) {
  test(`contraste do painel, tema ${name}`, () => {
    const fails = [];
    for (const [fg, bg, min, where] of PAIRS) {
      assert.ok(T[fg] && T[bg], `token ausente: ${T[fg] ? bg : fg}`);
      const r = ratio(T[fg], T[bg]);
      if (r < min) fails.push(`${where}: --${fg} ${T[fg]} sobre --${bg} ${T[bg]} = ${r.toFixed(2)} (mínimo ${min})`);
    }
    assert.deepEqual(fails, []);
  });
}
