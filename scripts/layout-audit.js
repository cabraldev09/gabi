// Auditoria de layout: abre cada tela em várias larguras e procura o que costuma quebrar.
//   node scripts/layout-audit.js [URL] [--admin-pass=SENHA]      (precisa do pacote "playwright" instalado)
// Verifica: rolagem lateral, elementos fora da tela, texto sobreposto a outro texto, texto cortado sem reticências,
// alvos de toque pequenos no celular, imagem sem texto alternativo e campo sem rótulo. Sai com código 1 se achar problema.
const { chromium } = require('playwright');

const BASE = (process.argv.find((a) => /^https?:/.test(a)) || 'http://127.0.0.1:8080').replace(/\/$/, '');
const PASS = (process.argv.find((a) => a.startsWith('--admin-pass=')) || '').slice(13);
const WIDTHS = (process.env.AUDIT_WIDTHS || '320,390,768,1024,1440').split(',').map(Number);

// roda dentro da página
function inspect(W) {
  const out = [];
  const label = (el) => (el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : '') + ' "' + (el.innerText || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 28) + '"');
  const visible = (el) => { const cs = getComputedStyle(el); const r = el.getBoundingClientRect(); return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05 && r.width > 1 && r.height > 1; };
  const scroller = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p); if (/(auto|scroll|hidden|clip)/.test(o.overflowX) && p.getBoundingClientRect().right <= W + 1) return true; } return false; };
  const fixedAncestor = (el) => { for (let p = el; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).position === 'fixed') return true; return false; };
  // parte do retângulo realmente visível: corta pelos ancestrais com overflow e ignora <details> fechado
  const clipped = (el, r) => {
    let x1 = r.left, y1 = r.top, x2 = r.right, y2 = r.bottom;
    for (let p = el; p; p = p.parentElement) {   // inclui o próprio elemento: texto com reticências é recortado por ele mesmo
      if (p.tagName === 'DETAILS' && !p.open && !(el.tagName === 'SUMMARY' || el.closest('summary'))) return null;
      const cs = getComputedStyle(p); if (p === document.documentElement) break;
      if (/(auto|scroll|hidden|clip)/.test(cs.overflowX + cs.overflowY)) { const q = p.getBoundingClientRect(); x1 = Math.max(x1, q.left); y1 = Math.max(y1, q.top); x2 = Math.min(x2, q.right); y2 = Math.min(y2, q.bottom); }
    }
    return x2 - x1 > 2 && y2 - y1 > 2 ? { left: x1, top: y1, right: x2, bottom: y2 } : null;
  };
  const all = [...document.body.querySelectorAll('*')].filter(visible);

  // 1) rolagem lateral e elementos fora da tela
  if (document.documentElement.scrollWidth > W + 1) out.push({ kind: 'rolagem-lateral', detail: 'página com ' + document.documentElement.scrollWidth + ' px · culpados: ' + [...document.body.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > W + 1 && r.width > 0 && getComputedStyle(e).position !== 'fixed'; }).slice(0, 3).map(label).join(' | ') });
  all.forEach((el) => { const r = el.getBoundingClientRect(); if (r.right > W + 1 && !fixedAncestor(el) && !scroller(el) && el.children.length === 0) out.push({ kind: 'fora-da-tela', detail: label(el) + ' termina em ' + Math.round(r.right) }); });

  // 2) texto sobreposto a outro texto (elementos que têm texto próprio e não são ancestral um do outro)
  const texty = all.filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1) && !['OPTION', 'SCRIPT', 'STYLE'].includes(el.tagName) && !el.closest('select,svg'));
  const rects = texty.map((el) => { const rg = document.createRange(); rg.selectNodeContents(el); const rr = rg.getBoundingClientRect(); const base = rr.width ? rr : el.getBoundingClientRect(); const trim = base.height * 0.16; const c = clipped(el, { left: base.left, right: base.right, top: base.top + trim, bottom: base.bottom - trim }); return c ? { el, r: c } : null; }).filter(Boolean);   // tolera a folga do entrelinha
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
    const a = rects[i], b = rects[j]; if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
    if (fixedAncestor(a.el) !== fixedAncestor(b.el)) continue;   // barra fixa por cima do conteúdo que rola: não é sobreposição de layout
    const dlg = document.querySelector('[aria-modal="true"], .adm-sheet-bg'); if (dlg && (dlg.contains(a.el) !== dlg.contains(b.el))) continue;   // janela aberta por cima da tela
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > 3 && h > 3 && w * h > 20) out.push({ kind: 'texto-sobreposto', detail: label(a.el) + '  ×  ' + label(b.el) });
  }

  // 3) texto cortado de forma não intencional
  all.forEach((el) => { const cs = getComputedStyle(el); if (!/(hidden|clip)/.test(cs.overflowX + cs.overflowY)) return; if (cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none' || cs.display === '-webkit-box') return; if (!el.innerText || !el.innerText.trim() || el.tagName === 'BODY' || el.tagName === 'HTML') return;
    if (el.scrollWidth > el.clientWidth + 2 && cs.overflowX !== 'visible' && el.clientWidth > 0 && el.children.length === 0) out.push({ kind: 'texto-cortado', detail: label(el) + ' (' + el.scrollWidth + ' > ' + el.clientWidth + ')' }); });

  // 4) alvos de toque pequenos (celular) e acessibilidade básica
  if (W <= 768) document.querySelectorAll('button, a[href], input:not([type=hidden]), select, [role=button]').forEach((el) => { if (!visible(el) || fixedAncestor(el) && false) return; const r = el.getBoundingClientRect(); if (el.matches('input[type=checkbox],input[type=radio]')) return; if (Math.min(r.width, r.height) < 24 && !(el.tagName === 'A' && el.closest('p,li,span') && el.parentElement.childNodes.length > 1)) out.push({ kind: 'alvo-pequeno', detail: label(el) + ' ' + Math.round(r.width) + '×' + Math.round(r.height) }); });
  document.querySelectorAll('img').forEach((el) => { if (visible(el) && !el.hasAttribute('alt') && !el.getAttribute('aria-label')) out.push({ kind: 'imagem-sem-alt', detail: label(el) }); });
  document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]), select, textarea').forEach((el) => { if (!visible(el)) return; const named = el.getAttribute('aria-label') || el.getAttribute('title') || (el.id && document.querySelector(`label[for="${el.id}"]`)) || el.closest('label') || el.getAttribute('placeholder'); if (!named) out.push({ kind: 'campo-sem-rotulo', detail: label(el) }); });
  return out;
}

(async () => {
  const browser = await chromium.launch();
  const report = []; let consoleErrors = [];
  if (PASS) {   // banco novo: o primeiro acesso do admin com ?demo carrega catálogo e pedidos de exemplo
    const c = await browser.newContext(); const p = await c.newPage();
    await p.goto(BASE + '/ui_kits/admin/?demo', { waitUntil: 'networkidle' }); await p.fill('input >> nth=0', 'flor'); await p.fill('input[type=password]', PASS); await p.click('button:has-text("Entrar")'); await p.waitForTimeout(2500); await c.close();
  }
  const dedupe = (arr) => { const seen = new Set(); return arr.filter((x) => { const k = x.kind + x.detail; if (seen.has(k)) return false; seen.add(k); return true; }); };

  for (const W of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: W, height: 900 }, isMobile: W <= 768, hasTouch: W <= 768, locale: 'pt-BR' });
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => consoleErrors.push(`${W}px PAGEERR ${e.message.slice(0, 120)}`));
    const snap = async (name) => { await pg.waitForTimeout(700); for (let y = 0; y < 6000; y += 800) { await pg.evaluate((y) => scrollTo(0, y), y); await pg.waitForTimeout(50); } await pg.evaluate(() => scrollTo(0, 0)); await pg.waitForTimeout(200); const issues = dedupe(await pg.evaluate(inspect, W)); report.push({ width: W, screen: name, issues }); if (process.env.AUDIT_SHOTS) await pg.screenshot({ path: require('path').join(process.env.AUDIT_SHOTS, W + '-' + name.replace(/[^\wÀ-ú]+/g, '_') + '.png'), fullPage: true }).catch(() => {}); };
    const click = async (sel) => { try { await pg.locator(sel).first().click({ timeout: 2500 }); await pg.waitForTimeout(500); return true; } catch (e) { return false; } };

    // ---- site ----
    await pg.goto(BASE + '/ui_kits/site/', { waitUntil: 'networkidle' }); await pg.waitForTimeout(600);
    await snap('site · início');
    if (W <= 980) await click('button[aria-label="Menu"]'); else await click('header >> text=Bolos');
    if (W <= 980) { await snap('site · menu aberto'); await click('nav >> text=Bolos'); }
    await snap('site · cardápio');
    await click('h3'); await snap('site · produto');
    await click('button:has-text("Adicionar à sacola")'); await click('header button[aria-label^="Sacola"]'); await snap('site · sacola');
    if (await pg.locator('main button:has-text("Qua"), main button:has-text("Qui")').count()) { await pg.fill('input[placeholder="76800-000"]', '76820972').catch(() => {}); await pg.fill('input[placeholder^="Av. Jorge"]', 'Av. Jorge Teixeira, 1200').catch(() => {}); await pg.waitForTimeout(1200); await snap('site · sacola com entrega'); }
    await click('header button[aria-label="Meus pedidos"]'); await snap('site · meus pedidos');
    await pg.goto(BASE + '/ui_kits/site/', { waitUntil: 'networkidle' });
    for (const [lab, name] of [['Como pedir e entregas', 'site · como pedir'], ['Monte sua caixa', 'site · monte sua caixa'], ['Pronta entrega', 'site · pronta entrega'], ['Para empresas', 'site · para empresas']]) { await click(`footer >> text=${lab}`); await snap(name); }

    // ---- admin ----
    if (PASS) {
      await pg.goto(BASE + '/ui_kits/admin/', { waitUntil: 'networkidle' }); await snap('admin · entrar');
      await pg.fill('input >> nth=0', 'flor'); await pg.fill('input[type=password]', PASS); await pg.click('button:has-text("Entrar")'); await pg.waitForTimeout(1500);
      // todas as abas pelo endereço (no celular várias ficam no "Mais"), e cada seção das Configurações
      const TABS = [['customers', 'Clientes'], ['campaigns', 'Campanhas'], ['report', 'Relatório do mês'], ['overview', 'Visão geral'], ['orders', 'Pedidos'], ['production', 'Produção'], ['agenda', 'Agenda'], ['ifood', 'Motoboy iFood'], ['leads', 'Orçamentos e avisos'], ['payments', 'Pagamentos'], ['promos', 'Promoções e cupons'], ['rewards', 'Fidelidade e vales'], ['nfse', 'Notas fiscais'], ['products', 'Produtos'], ['ready', 'Pronta entrega'], ['stock', 'Estoque'], ['messages', 'Mensagens'], ['envios', 'Envios'], ['agent', 'Atendente IA'], ['settings', 'Configurações']];
      for (const [id, t] of TABS) { await pg.goto(BASE + '/ui_kits/admin/#/' + id, { waitUntil: 'networkidle' }); await pg.waitForTimeout(400); await snap('admin · ' + t); }
      for (const t of ['Página Sobre', 'Segurança e acesso', 'Integrações', 'Saúde do site']) { if (await click(`.st-tab:has-text("${t}")`)) await snap('admin · Configurações · ' + t); }
      await pg.goto(BASE + '/ui_kits/admin/#/products', { waitUntil: 'networkidle' }); if (await click('button:has-text("Editar")')) await snap('admin · editar produto');
      await pg.goto(BASE + '/ui_kits/admin/#/orders', { waitUntil: 'networkidle' }); if (await click('main [role=button], main tbody tr, main article')) await snap('admin · detalhe do pedido');
    }
    await ctx.close();
  }
  await browser.close();

  // resumo
  let total = 0; const byKind = {};
  for (const r of report) for (const i of r.issues) { total++; byKind[i.kind] = (byKind[i.kind] || 0) + 1; }
  for (const r of report.filter((x) => x.issues.length)) { console.log(`\n${r.screen} @ ${r.width}px`); for (const i of r.issues.slice(0, 6)) console.log(`   ✗ ${i.kind}: ${i.detail}`); if (r.issues.length > 6) console.log(`   … e mais ${r.issues.length - 6}`); }
  console.log(`\n${report.length} telas verificadas (${WIDTHS.join(', ')} px) · ${total} problema(s)`, Object.keys(byKind).length ? JSON.stringify(byKind) : '');
  if (consoleErrors.length) console.log('Erros de JavaScript:', [...new Set(consoleErrors)]);
  require('fs').writeFileSync(process.env.AUDIT_OUT || '/tmp/layout-audit.json', JSON.stringify(report, null, 1));
  process.exit(total || consoleErrors.length ? 1 : 0);
})();
