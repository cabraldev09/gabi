# Flor de Tangerina — Design System

Confeitaria artesanal de **bolos, doces, tortas, panetones e brownies**, feita sob encomenda em **Porto Velho-RO**. Vendas pelo site e pelo WhatsApp, com retirada no ateliê ou entrega. Lançamento no **Natal 2026**, com vendas contínuas depois.

- **Público:** mulheres de 18 a 55 anos, famílias e quem presenteia; valorizam feito à mão, ingrediente de verdade e apresentação bonita.
- **Personalidade:** afetiva, delicada, solar, artesanal, acabamento caprichado.
- **Não é:** infantil, rústica demais, luxo inacessível, "confeitaria de shopping".
- **Concorrentes locais:** Doce Leopoldina, Éclaire, Otayza Gourmet, Patt Cakes.
- **Produto coberto:** site de vendas (vitrine, produto, sacola → WhatsApp) + embalagem (selo, etiqueta, tag).

## Fontes recebidas
- Briefing escrito (no chat do projeto).
- `uploads/WhatsApp Image 2026-11-29 at 23.39.31.jpeg` — painel de 6 rótulos gerados como **referência de clima**, não logo final. A cliente destacou o rótulo com xadrez vichy + moldura em arco (`uploads/pasted-1796012405308-0.png`); ele guiou o **selo floral**, sem laço e sem frase.
- Não havia logo, site, código, Figma nem fotos. **Todo o sistema de logo foi desenhado aqui**, a pedido do briefing.

## Índice
- `styles.css` — ponto de entrada (só `@import`).
- `tokens/` — `fonts.css`, `colors.css`, `typography.css`, `spacing.css`, `effects.css`, `natal.css`, `base.css`.
- `fonts/` — Parisienne, Cormorant Garamond (variável + itálico), Nunito Sans (variável + itálico). Google Fonts, OFL.
- `assets/logo/` — `logotipo`, `logotipo-2linhas`, `simbolo`, `simbolo-micro`, `selo`, `selo-natal`, `selo-floral`, `selo-mini`, cada um em `-cor`, `-magenta`, `-marrom`, `-branco` (selo-floral só em cor). `assets/logo.svg`, `assets/favicon.svg`.
- `assets/icons/` — SVGs Lucide + WhatsApp/Instagram (Simple Icons).
- `guidelines/` — cards de fundamentos (cores, contraste, tipo, espaço, marca, Natal, voz, crítica).
- `components/` — componentes React (abaixo).
- `ui_kits/site/` — site de vendas click-through.
- `SKILL.md` — para usar como Agent Skill.

## Componentes
- `components/brand/` — **Logo** (todas as peças e tons).
- `components/core/` — **Button**, **Badge**, **Icon**, **OptionChips**, **QuantityStepper**.
- `components/header/` — **Header**.
- `components/footer/` — **Footer**.
- `components/product/` — **ProductCard** (+ `ProductPhoto`).
- `components/campaign/` — **CampaignBanner**.
- `components/packaging/` — **PackageLabel**, **GiftTag**.

Adições intencionais (não pedidas no briefing): **Icon** (ícones embutidos, sem dependência), **OptionChips** (tamanhos/sabores do card), **QuantityStepper** (sacola e produto).

## UI kits
- `ui_kits/site/index.html`: site de vendas completo (ver `ui_kits/site/README.md`).
- `ui_kits/admin/index.html`: área da confeitaria (pedidos, produtos, promoções/combos editáveis, cupons, mensagens automáticas editáveis, pagamentos). Compartilha dados com o site.
- Entrega: motoboy do iFood (Entrega Fácil), pedido pelo admin em "Motoboy iFood". Ver `docs/entregas-ifood.md`. Não há app próprio de entregador.
- `ui_kits/embalagem/index.html`: kit de embalagem (selos, adesivos, lacres, cake boards, etiqueta, tag) com medidas.
- `ui_kits/embalagem/grafica.html` + `assets/print/`: arquivos SVG para gráfica (mm, sangria 3 mm, faca CutContour, camadas) e `LEIA-ME.md` com CMYK/Pantone, materiais e tiragens.
- `docs/pagamentos-efi.md`: integração de Pix e cartão (Efí Bank).
- `docs/lancamento.md`: **checklist antes de colocar no ar** (HTTPS, login, pagamento real, backup, LGPD).
- `docs/agente-ia.md`: atendente de IA no WhatsApp (como funciona, como ajustar, custo, limites).
- Qualidade: `npm test` (servidor, segurança, WhatsApp, agente) e `node scripts/layout-audit.js` (sobreposição/estouro em 5 larguras de tela).
- `docs/banco-de-dados.md`: banco SQLite (tabelas, migrações, como os dados chegam).
- `docs/whatsapp.md`: automação de WhatsApp (regras, fila, modelos da Meta, como conectar).
- Agenda: no admin, aba **Agenda** (dias que atende, limite de pedidos por dia, períodos fechados); o site respeita.
- `docs/entregas-ifood.md`: motoboy iFood (Entrega Fácil) para pedidos do site.

---

## Sistema de logo

1. **Logotipo** — "Flor de Tangerina" em Parisienne convertida em curvas, magenta `#C2185B`, traço reforçado. **Detalhe único:** o pingo do "i" é a flor verdadeira da tangerina (5 pétalas, miolo tangerina). Versões em 1 e 2 linhas; na de 2 linhas "Flor de" fica deslocado para a direita, sobre "angerina".
2. **Símbolo** — 3 formas: tangerina (círculo), flor branca vazada, 1 folha oliva. Uma cor: a flor vira recorte. **simbolo-micro** é o desenho para 16–24px (flor maior, sem miolo).
3. **Selos** — *tipográfico* (anel magenta com "CONFEITARIA ARTESANAL" e "PORTO VELHO · RO" em Cormorant caixa-alta espaçada), *floral* (oval com xadrez vichy, cartela em arco, tangerina, flores e hibisco: versão de embalagem), *Natal* (anel pinho + dourado) e *mini* (sem texto, < 3 cm).
4. **Versões** — positivo (cor), negativo (branco), uma cor magenta, uma cor marrom (kraft).
   - **Mínimos:** logotipo 1 linha 18px / 30 mm · 2 linhas 40px / 15 mm · símbolo micro 16px / 5 mm · selo tipográfico 72px / 30 mm · selo mini 40px / 12 mm.
   - **Área de proteção:** altura do miolo da flor do símbolo × 2 em todos os lados.
   - **Proibido:** (1) distorcer/condensar; (2) magenta sobre tangerina (ou qualquer fundo abaixo de 3:1); (3) sombra, contorno, brilho ou efeitos.
   - Sem flor-de-lis, coroas ou ornamentos de realeza.

---

## CONTENT FUNDAMENTALS — tom de voz

Calorosa, simples, próxima. Fala como quem faz o bolo: **"a gente"** para a marca, **"você"** para a cliente. Frases curtas, sem adjetivo empilhado. Nomeia o ingrediente ("tangerina", "cacau 70%", "fermentação natural de 36 h") em vez de "gourmet" ou "premium". Prazo e logística ditos com clareza: "Encomenda até 20/12", "48 h de antecedência".

- **Caixa:** frase normal em títulos e botões ("Encomendar", "Adicionar à sacola"). Caixa-alta só em eyebrow serifado com tracking (CONFEITARIA ARTESANAL).
- **Botões:** verbo no infinitivo/imperativo, 1–3 palavras.
- **Preço:** `R$ 89,00`, vírgula decimal, sempre com centavos.
- **Datas:** `20/12`, dias abreviados `Sex, 19/12`.
- **Emoji:** nunca no site. No Instagram, no máximo um no fim (🍊 🌸 🤍). O "♡" tipográfico pode aparecer em tag de presente.
- **Evitar:** "experiência gastronômica", "exclusivo", "top", diminutivo em cascata, exclamações múltiplas.

**Site (5)**
1. Feito à mão pra sua mesa.
2. Escolha o tamanho, o sabor e o dia. O resto é com a gente.
3. Bolo bom pede tempo: encomende com 48 horas de antecedência.
4. Retire no ateliê ou receba em casa, aqui em Porto Velho.
5. Nosso panetone leva casca de tangerina cristalizada na nossa cozinha.

**Instagram (5)**
1. Saiu do forno agora e já tem dono. Quer o próximo? Chama no WhatsApp 🍊
2. Calda de tangerina, massa fofinha e flor de verdade em cima. Sexta tem fornada.
3. Agenda de Natal aberta até 20/12. Garanta seu panetone antes que acabe.
4. Por trás de cada bolo tem uma manhã inteira de cozinha. E a gente ama cada minuto.
5. Presente que se come: monte a caixinha e a gente escreve o cartão pra você.

---

## VISUAL FOUNDATIONS

**Cores.** Magenta `#C2185B` é a cor da marca (logo, botão primário, rodapé, links). Creme `#FBF1E2` é o fundo da página; Papel `#FFFAF2` para cards e header. Texto em Marrom `#7A4A2A` (corpo) e `#4A2C18` (títulos e preços). Tangerina `#F28C28` é **só decorativa** (fruta, ilustração, miolo do i), falha em texto (2,19:1); para texto alaranjado use `#9A4A0B`. Dourado `#C9A24A` é **só filete e selo** (2,15:1); para texto dourado use `#7A5C17`. Verde-oliva `#5B6B2E` para folhas e apoio (passa AA). Hibisco `#E2445C` é acento ilustrativo. Botão WhatsApp usa verde escurecido `#1E7A4C` (o verde oficial falha com branco). Tabela completa: `guidelines/contraste.html`.

**Tipo.** Parisienne (script) só no logotipo e em títulos especiais ≥ 32px, nunca em caixa-alta, texto corrido, botão ou preço. Cormorant Garamond 500/600 para títulos; itálico para frases afetivas; caixa-alta com tracking .22em para eyebrows. Nunito Sans para texto (400), botões (700), preços e badges (800). Escala: 56 / 44 / 34 / 26 / 21 / 18 / 16 / 14 / 12.

**Espaço e layout.** Base 4px (4 → 96). Container 1200px, gutter 24px, header fixo de 76px com faixa de aviso opcional. Grids de cards com `auto-fill minmax(250px, 1fr)` e gap 20px. Seções respiram: 72px entre blocos da home.

**Fundos.** Creme liso na maior parte. Textura de papel (ruído marrom a 5%) opcional em áreas amplas e placeholders. Xadrez vichy rosa só em embalagem, selo floral e, com parcimônia, em banner. Sem gradientes de fundo. Imagens full-bleed não; fotos ficam em cards ou em moldura de arco.

**Fotografia (direção).** Luz natural quente, de janela; fundo creme ou linho; flor de laranjeira/tangerina e fruta inteira como props; nada de fundo preto ou neon. Grão leve aceito. Fotos ainda não existem: todos os lugares de foto são placeholders.

**Ilustração.** Botânica: tangerina, flor branca de 5 pétalas com miolo amarelo, folhas oliva, hibisco como acento. Vetores atuais são de base; a versão final de embalagem pede aquarela pintada à mão.

**Cantos.** Suaves: 4 / 8 / 14 / 22px; botões e badges em pílula; fotos de destaque em **arco** (`--radius-arch`), que ecoa a cartela do selo.

**Cards.** Papel `#FFFAF2`, borda 1px `#EAD3B2`, raio 22px, padding 10px em volta da foto, sombra `xs` em repouso e `md` no hover com subida de 2px.

**Sombras.** Leves, marrom quente (`rgba(74,44,24,…)`), nunca cinza-azulado. Sem sombra interna.

**Bordas.** 1px creme-300 para divisões; 1.5px magenta para contorno de botão/chip selecionado; 1px dourado como filete decorativo (selos, banner de Natal).

**Hover / press.** Hover escurece a cor (magenta 500 → 700) ou aplica fundo magenta-50 em botões de contorno/ghost. Press: magenta-800 + `scale(.98)`. Links sublinhados com offset 3px.

**Animação.** Discreta: 120–360ms, `cubic-bezier(.22,.8,.32,1)`, só fade/translate curtos. Sem bounce, sem parallax.

**Transparência e blur.** Quase nunca. Sem vidro fosco. Transparência só nas faixas do vichy e no placeholder de foto.

**Foco.** Anel duplo: 3px papel + 2px magenta-700.

---

## ICONOGRAPHY

- **Sistema:** [Lucide](https://lucide.dev) (ISC), traço 1,75, pontas arredondadas, 16–24px, cor marrom ou magenta. SVGs copiados em `assets/icons/` e embutidos no componente `Icon`.
- **Marcas:** WhatsApp e Instagram vêm do Simple Icons (CC0), preenchidos.
- **Nada de emoji** na interface; unicode só "·" como separador e "♡" em tag de presente.
- Ícones apoiam texto (prazo, entrega, retirada); não são decoração. Ilustração botânica é papel do símbolo e dos selos, não de ícones.
- *Substituição:* não havia set próprio; Lucide foi escolhido pelo traço leve e arredondado que conversa com a Nunito Sans.

---

## Camada de Natal (até 15/01/2027)

Ativa com `data-season="natal"` no `<html>`. Troca **só**: faixa de aviso, banner, badge "Edição de Natal", selo de Natal, etiqueta e tag. Paleta: Pinho `#2F5A3A`, Dourado `#C9A24A`, Canela `#8B4A26`, Cravo `#4E2A1A`. Motivos: tangerina + cravo + canela + ramos verdes, filete dourado. Logotipo, botões, tipografia e cards não mudam. Em 16/01 remove-se o atributo e tudo volta à base.

---

## Crítica do diretor de criação

**O que está genérico.** Script magenta com aquarela floral é o código visual de quase toda confeitaria afetiva, inclusive dos concorrentes locais. O que diferencia a marca é a **tangerina** e a **flor verdadeira**: elas precisam aparecer mais que o hibisco. As flores vetoriais do selo floral ainda parecem clip-art; a versão final pede aquarela pintada.

**O que quebra pequeno.** As hairlines da Parisienne somem abaixo de ~20px. O miolo amarelo do símbolo vira 1px em 16px. O texto em arco do selo fica ilegível abaixo de 72px. O vichy faz moiré em etiquetas menores que 4 cm.

**3 mudanças aplicadas.**
1. **Logotipo reforçado:** traço +1,5 un. em todas as letras e tamanhos mínimos definidos.
2. **Símbolo micro:** desenho próprio para 16–24px (flor maior, sem miolo, folha larga). É o favicon.
3. **Selo mini:** selo sem texto para adesivos < 3 cm e avatar; o selo com texto fica restrito a ≥ 30 mm.

## Pendências
- Fotos reais dos produtos.
- Aquarela pintada à mão para o selo floral e a embalagem.
- WhatsApp, Instagram e endereço (os do rodapé são placeholders).
- Preços do `ui_kits/site/data.js` são ilustrativos.
