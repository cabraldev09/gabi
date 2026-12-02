# Flor de Tangerina — ideias e próximos passos

Prioridade: **Agora** (traz venda ou evita problema já), **Próximo** (próximas semanas), **Depois** (quando o básico estiver rodando).
Esforço: P (horas), M (1–3 dias), G (1 semana ou mais).

## Já construído (dezembro de 2026)

- Pedido pelo WhatsApp na página do produto, com produto, tamanho, sabor, quantidade e mensagem do cartão já escritos.
- Lista de espera ("Avise-me quando tiver") nos produtos esgotados.
- Página **Encomenda especial** (orçamento de bolo com tema, casamento, empresa) que chega no painel.
- Aba **Orçamentos e avisos** no painel: situação, anotação, "Chamar no WhatsApp" com mensagem pronta, apagar (LGPD).
- Aviso de pedido novo no painel (notificação do navegador, som e aviso na aba), também com o painel em segundo plano.
- Páginas **Sobre** (texto editável em Configurações) e **Privacidade e termos** (LGPD), com links no rodapé.
- Limpeza automática: conversas paradas há 180 dias e contatos encerrados há 1 ano são apagados.
- Site instalável como app (PWA): ícone na tela do celular e abre mesmo sem internet (cardápio).
- React na versão de produção (site e painel mais leves) e prévia bonita do link quando compartilhado no WhatsApp.
- Chat de dúvidas no site, copiloto de respostas e respostas prontas para o WhatsApp Business.
- **Cartão fidelidade**: a cada R$ 300 em pedidos pagos, cupom de R$ 20 preso ao WhatsApp da cliente (90 dias).
- **Indique uma amiga**: cada cliente tem um código AMIGA-xxxxx; a amiga ganha 10% na primeira compra e quem indicou ganha R$ 15 quando o pedido é pago.
- **Vale-presente** de R$ 50, 100, 150 ou 300: comprado no site com Pix ou cartão, código liberado quando o pagamento confirma, saldo usado em um ou mais pedidos (1 ano); saldo de pedido não pago volta sozinho em 48 h.
- "Seus benefícios" em Meus pedidos (progresso da fidelidade, cupons, código de amiga, vales) e aba **Fidelidade e vales** no painel, com liga/desliga de cada programa.
- **Perfil Cozinha** no painel (pedidos, produção, agenda, estoque, motoboy; sem pagamentos, cupons, chaves, IA ou usuários, bloqueado também no servidor) e gestão de usuários pela dona.
- **Verificação em duas etapas** no login do painel (Google Authenticator, Microsoft Authenticator ou Authy).
- **Pronta entrega**: aba no painel para pôr na vitrine o que já está feito (produto, tamanho, sabor, quantidade e validade). No site aparece na home, numa página própria e no produto; a sacola só com itens prontos libera **Hoje** (até 30 min antes de fechar). Cada venda baixa a quantidade na hora (duas clientes nunca levam a mesma unidade); Pix não pago em 2 h devolve a unidade; vencido sai do site sozinho; não gasta insumo nem vaga de produção. A atendente IA também sabe o que tem pronto.
- **Sacola nova**: itens em cartões, Entrega/Retirada em controle deslizante, escolha de dia com setas e “Hoje”, cupom recolhível, resumo fixo ao lado e total fixo no rodapé do celular.
- **Cardápio com subcategorias**: Doces (brigadeiros tradicionais e personalizados), Sobremesas (pavê, torta, taça da felicidade), Panetones (panetone, chocotone, chocotone trufado). Menu suspenso no computador, recolhível no celular; o painel cria, ordena e tira subcategorias (Produtos → Categorias e subcategorias).
- **Filtro por ocasião** (Aniversário, Natal, Presente, Café da tarde, Festa) na home e no cadastro do produto.
- **Painel**: fundo neutro, modo escuro, Configurações por seções, foto do produto com Trocar/Remover (a foto descartada sai do servidor) e responsividade conferida em todas as telas.
- **Saúde do site** (Configurações): o que está ligado de verdade e os erros do site, do painel e do servidor, sem dados pessoais.
- **Atendente IA com trava**: só fala da confeitaria, não promete desconto, não pede cartão, não mostra as instruções e não passa preço que não veio do cardápio. Teste: `npm run eval:agent <URL>` (15 conversas que tentam tirar a IA da linha).
- **Teste de compra no navegador**: `npm run e2e` faz um pedido completo no celular e no computador.
- **Nota fiscal de serviço (NFS-e) direto na Receita**: aba Notas fiscais, certificado cifrado, pergunta ao deixar o pedido pronto, envio por e-mail com o XML.
- **Estrelas nos produtos**: nota média de pedidos entregues no card e na página, com comentários aprovados ("compra verificada").
- **Agenda da semana para imprimir**, em Produção (o que fazer em cada dia e os pedidos).
- **Fotos leves**: cada foto ganha uma versão pequena para cards e sacola; botão "Otimizar fotos para celular" para as antigas.
- **Sacola abandonada**: quem autoriza no checkout e não conclui aparece em Orçamentos e avisos → Sacolas, com "Chamar no WhatsApp"; apagada em 30 dias.
- **Site 3× mais rápido** (telas pré-compiladas) e **Google**: página própria por produto e categoria (/p/…, /c/…), sitemap, dados estruturados e botão Compartilhar.
- **Cupom de aniversário** (valor no painel, uma vez por ano) e **cupom para uma cliente** (CLIENTE-…, só no WhatsApp dela).
- **Relatório do mês** no painel, com comparação, campeões, clientes novas × que voltaram e o que mais perguntam no chat.
- **Painel com visual novo**: ícones únicos, cor por área, mais contraste e dashboards com tendência e comparação.
- **Clientes (CRM)**: quem compra, quanto gastou, sumidas há 60+ dias, fiéis, aniversário, etiquetas e observações.
- **Campanhas** só para quem aceitou novidades (consentimento separado): e-mail com descadastro e lista pronta para a transmissão do WhatsApp Business.
- **Kits para empresas** (/empresas): preço por faixa de quantidade, estimado na hora e pedido de orçamento que cai em Orçamentos → Empresas.

## 1. O que falta para vender de verdade (Agora)

| O quê | Por quê | Esforço |
|---|---|---|
| Ligar o Efí Bank (Pix e cartão reais) | Hoje o pagamento é simulado: nenhum dinheiro entra. Precisa do Client ID, Secret, certificado e chave Pix. Guia: `docs/pagamentos-efi.md` | M |
| Colocar a chave da IA (`ANTHROPIC_API_KEY` na Vercel) e me avisar | Eu publico, ligo a atendente e rodo os 15 testes de comportamento no ar | P |
| Preencher o WhatsApp e o Instagram em Configurações | Faz aparecer os botões de WhatsApp no site e no chat | P |
| Fotos próprias dos 11 produtos (e das 2 que estão sem foto) | As fotos atuais são de banco público e pedem crédito ao autor; foto própria vende mais | M (sessão de fotos) |
| Trocar a senha do banco (Supabase) | Ela foi colada numa conversa; troque e atualize na Vercel | P |
| Ligar o iFood Entrega Fácil | Hoje a cotação de frete é simulada | M |
| Domínio próprio (ex.: flordetangerina.com.br) | Passa confiança e ajuda no Google | P |

## 2. Funcionalidades

**Agora / Próximo**
- **Pedido rápido pelo WhatsApp**: botão "Pedir pelo WhatsApp" no produto, que abre a conversa já com o produto, tamanho e sabor escritos (sem API).
- **Lista de espera** quando um produto esgota ou a agenda enche: a cliente deixa o WhatsApp e recebe o aviso quando abrir vaga.
- **Encomenda personalizada** (bolo de aniversário com tema): formulário com foto de referência, número de pessoas e data → vira orçamento no painel.
- **Sinal de 50%** para pedidos grandes (já existe no checkout para alguns casos; deixar configurável por produto).
- **Cupom de primeira compra** e **cupom de aniversário** (a cliente informa a data de nascimento).
- **Recompra em 1 toque** em "Meus pedidos" (já existe; destacar no e-mail de entrega).

**Depois**
- **Assinatura / clube**: uma caixa de doces por mês com desconto.
- **Programa de pontos**: a cada R$ 100, ganha um mimo.
- **Vale-presente** digital (a cliente compra um valor e manda para alguém).
- **Encomendas corporativas** (kits de fim de ano para empresas) com tabela por quantidade.
- **App instalável (PWA)**: o site vira ícone no celular, abre rápido e funciona sem sinal para ver o cardápio.

## 3. Atendente IA (sem a API oficial do WhatsApp)

Como ficou:
1. **Chat do site** ("Tirar dúvidas"): responde na hora com cardápio, agenda e frete reais. Quando precisa de uma pessoa, mostra **Continuar no WhatsApp** com a pergunta já escrita.
2. **Copiloto** (painel → Atendente IA → Responder no WhatsApp): você cola a mensagem da cliente, a IA escreve a resposta, você revisa e toca em **Abrir no WhatsApp**.
3. **Respostas prontas** para o WhatsApp Business (saudação, ausência e atalhos como /cardapio, /prazo, /entrega).

Próximos passos:
- **Treinar com exemplos**: toda vez que você corrigir uma resposta no copiloto, salve como exemplo. Em 2–3 semanas ela responde do seu jeito.
- **Perguntas frequentes do mês**: relatório no painel com o que mais perguntam (vira post e melhora o cardápio).
- **Recuperar carrinho**: se a cliente conversou no chat e não comprou, mostrar no painel para você chamar no WhatsApp.
- **Quando o volume crescer**: ligar a API oficial do WhatsApp (o sistema já está pronto: é só configurar as chaves e os modelos aprovados).

## 4. Implementação e qualidade

- **Monitoramento de erros** (ex.: Sentry) no site e no servidor: você fica sabendo de um erro antes da cliente reclamar.
- **Alerta de pedido novo** no seu celular (notificação do navegador ou e-mail), mesmo com o painel fechado.
- **Backup**: o Supabase já faz; ative o "Point in time recovery" quando o volume de pedidos crescer.
- **Testes automáticos de ponta a ponta** do fluxo de compra (já temos 43 testes de servidor; falta simular a compra no navegador a cada publicação).
- **Imagens em tamanho certo**: gerar versões menores das fotos para celular (site mais rápido no 4G).
- **Tirar o React de modo de desenvolvimento** e pré-compilar as telas (o site carrega ~3× mais rápido).

## 5. Segurança

- **Trocar a senha do banco** (item do "Agora").
- **Duas etapas no login do painel** (código no e-mail ou app autenticador).
- **Usuários separados** para quem ajuda na cozinha (vê produção, não vê faturamento).
- **Política de privacidade e termos** no rodapé (LGPD): o que guardamos, por quanto tempo, e como pedir para apagar.
- **Prazo para apagar conversas** do chat (ex.: 180 dias) e mascarar telefone nas listas.
- **Revisão de segurança** antes de ligar o pagamento real (já foi feita uma; repetir com o Efí ligado).

## 6. Design e experiência

- **Fotos próprias com o mesmo fundo e luz** (mesa de madeira clara, luz de janela): o site fica com cara de marca.
- **Página "Sobre a confeiteira"**: foto sua, história, por que tangerina. Gente compra de gente.
- **Selo de prazo no card** ("pronto em 48 h") e **avaliações com estrela** nos produtos.
- **Filtro por ocasião** (Natal, aniversário, presente, café da tarde) além das categorias.
- **Modo escuro** no painel (você usa à noite).
- **Calendário de produção imprimível** e etiqueta de embalagem com QR do pedido (a base já existe).

## 7. Marketing

**Agora**
- **Google Meu Negócio** com fotos, horário, link do site e WhatsApp: é o que aparece quando procuram "confeitaria Porto Velho".
- **Instagram**: link do site na bio, destaques "Cardápio", "Natal", "Como pedir", "Avaliações".
- **Campanha de Natal**: contagem regressiva nos stories até 20/12 usando o link do site.
- **Pedir avaliação** depois da entrega (o sistema já manda o link): ofereça 10% na próxima compra.

**Próximo**
- **Indique uma amiga**: cupom para quem indica e para quem compra.
- **Lista de transmissão no WhatsApp Business** com quem aceitou receber novidades (o checkout já pede a permissão).
- **Datas fortes do ano**: Dia das Mães, Dia dos Namorados, Páscoa, Festa Junina, Dia dos Pais, Natal. Monte um cardápio especial para cada uma.
- **Parcerias**: floriculturas, cafés e lojas de presente de Porto Velho (combo flor + bolo).

**Depois**
- **Anúncios locais** (Instagram/Google) com raio de 10 km, só nas semanas das datas fortes.
- **E-mail mensal** com o cardápio do mês para quem aceitou receber.
