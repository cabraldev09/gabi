// Teste de compra no navegador, de ponta a ponta, como uma cliente: home → produto → sacola → dados → pagamento → acompanhamento.
//   npm run dev   (outro terminal; pagamento simulado)   e depois   npm run e2e [URL]
// Roda no celular (iPhone 13) e no computador. Sai com código 1 se algum passo falhar ou se a página der erro de JavaScript.
const { chromium, devices } = require('playwright');
const BASE = (process.argv.find((a) => /^https?:/.test(a)) || 'http://127.0.0.1:8080').replace(/\/$/, '');

async function buy(browser, label, ctxOpts, n) {
  const ctx = await browser.newContext(ctxOpts); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/401|favicon/.test(m.text())) errs.push(m.text()); });
  const step = async (name, fn) => { try { await fn(); console.log(`  ✓ ${name}`); } catch (e) { throw new Error(`${label}: ${name} — ${e.message.split('\n')[0]}`); } };
  await step('abre a home', async () => { await p.goto(BASE + '/ui_kits/site/index.html', { waitUntil: 'networkidle' }); await p.locator('h1').first().waitFor(); });
  const prod = await p.evaluate(() => (window.FDT_PRODUCTS || []).find((x) => !x.soldOut && x.active !== false));
  if (!prod) throw new Error(label + ': nenhum produto à venda');
  await step('abre o produto ' + prod.name, async () => { await p.goto(BASE + '/ui_kits/site/index.html#/product/' + prod.id, { waitUntil: 'networkidle' }); await p.locator('.pd-buy button', { hasText: 'Adicionar' }).click(); });
  await step('sacola com o item', async () => { await p.locator('.ct-item').first().waitFor({ timeout: 5000 }); });
  await step('escolhe o dia e a retirada', async () => {
    await p.locator('.db-day:not([disabled])').nth(n).click();
    await p.locator('.ct-seg button', { hasText: 'Retirada' }).click();
    await p.locator('.ct-side button', { hasText: 'Continuar' }).click();
  });
  await step('preenche os dados', async () => {
    await p.locator('label:has-text("Nome completo") input').fill('Teste Automático');
    await p.locator('input[placeholder="000.000.000-00"]').fill('52998224725');
    await p.locator('input[placeholder="(69) 99999-0000"]').fill('69990' + String(Date.now()).slice(-6));
    await p.locator('input[type=email]').fill('teste@exemplo.com');
    await p.locator('button', { hasText: 'Cartão de crédito' }).click();
    await p.fill('input[autocomplete=cc-number]', '4111111111111111'); await p.fill('input[autocomplete=cc-name]', 'TESTE A'); await p.fill('input[autocomplete=cc-exp]', '1230'); await p.fill('input[autocomplete=cc-csc]', '123');
  });
  let code = '';
  await step('paga e vê a confirmação', async () => {
    await p.locator('button', { hasText: /^Pagar R\$/ }).click();
    const h = p.locator('h1', { hasText: /recebido/ }); await h.waitFor({ timeout: 15000 }); code = ((await h.textContent()).match(/FT-\d+/) || [''])[0];
    if (!code) throw new Error('sem código do pedido');
  });
  await step('acompanha o pedido ' + code, async () => { await p.goto(BASE + '/ui_kits/site/index.html#/tracking', { waitUntil: 'networkidle' }); await p.locator('text=' + code).first().waitFor({ timeout: 8000 }); });
  if (errs.length) throw new Error(label + ': erro de JavaScript — ' + errs[0]);
  await ctx.close();
  return code;
}

(async () => {
  const browser = await chromium.launch(); let fail = 0;
  for (const [label, opts, n] of [['celular', { ...devices['iPhone 13'] }, 2], ['computador', { viewport: { width: 1280, height: 900 } }, 3]]) {
    console.log(label + ':');
    try { const code = await buy(browser, label, opts, n); console.log(`  → pedido ${code} feito\n`); } catch (e) { fail++; console.log('  ✗ ' + e.message + '\n'); }
  }
  await browser.close();
  console.log(fail ? `${fail} fluxo(s) falharam.` : 'Compra completa funcionando no celular e no computador.');
  process.exit(fail ? 1 : 0);
})();
