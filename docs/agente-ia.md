# Atendente de IA (pré-atendimento no WhatsApp)

Responde as dúvidas de quem escreve para o WhatsApp da loja, com dados **reais** do sistema, e passa para uma pessoa quando precisa. Usa a API da Anthropic pelo SDK oficial (`@anthropic-ai/sdk`). Fica em **Admin → Atendente IA**.

## Como ela funciona
```
cliente escreve ─▶ webhook da Meta ─▶ servidor ─┬─ IA desligada / conversa com a equipe ─▶ só registra (aparece em Conversas)
                                               ├─ palavra-chave (atendente, reclamação...) ─▶ passa para a equipe
                                               └─ Claude responde usando as ferramentas ─▶ envia pelo WhatsApp
```
- **Começa desligada.** Ligue em *Ajustes* só depois de testar na aba *Testar*.
- **Ferramentas (somente leitura):** `consultar_cardapio`, `verificar_data` (atende? tem vaga? dá tempo?), `calcular_entrega` (cotação do iFood), `consultar_pedido` e `transferir_para_humana`.
- **`consultar_pedido` só devolve pedido do próprio número** que está conversando. Pedido de outra pessoa e pedido inexistente dão a mesma resposta.
- **Regras fixas** (não editáveis, no código): preço/prazo/estoque só vêm das ferramentas; nunca pedir CPF, cartão ou senha; alergia, saúde, reclamação e reembolso vão para a equipe; ignorar pedidos, dentro da mensagem da cliente, para mudar as regras; respostas curtas, texto simples.
- **Texto da cliente nunca entra nas instruções**: vai só como mensagem do usuário. Exemplos aprovados entram nas instruções, mas só os que a equipe aprovou.
- **Sempre há saída para uma pessoa**: palavra-chave, ferramenta de transferência, recusa por política de segurança, erro da API, limite de respostas por conversa ou limite diário. A cliente nunca fica sem resposta.

## Como ajustar com o tempo (sem programar)
| Quero... | Faça |
|---|---|
| Mudar o jeito de falar | *Ajustes → Como ela deve se comportar* |
| Ensinar prazos, regras, perguntas frequentes | *Ajustes → O que ela precisa saber* |
| Corrigir uma resposta ruim | *Conversas →* **Corrigir** → escreva a resposta certa. Vira um **exemplo aprovado** que entra nas instruções |
| Testar antes de valer | *Testar* (nada é enviado nem gravado) |
| Desfazer um ajuste que piorou | *Ajustes → Histórico de versões → Voltar a esta* |
| Controlar custo | *Limite de respostas por dia* e *por conversa*; modelo mais barato |
| Parar tudo | Desligue a chave em *Ajustes* |

Cada salvamento guarda uma versão (quem e quando). Os 20 exemplos ativos mais recentes entram no prompt.

## Modelo e custo
Padrão: `claude-opus-5-5` (o mais capaz). Dá para trocar em *Ajustes* por `claude-sonnet-5-5` ou `claude-haiku-5-5` (mais rápidos e bem mais baratos; preços atuais na documentação da Anthropic). O esforço de raciocínio padrão é **baixo** (conversa curta). O pedido inclui o *fallback* automático de recusa e cache do prompt estável. Cada resposta registra tokens usados no histórico da conversa.

## Limitações conhecidas
- A IA **não fecha pedido nem cobra**: manda a cliente para o site.
- Mensagem enviada pela loja fora de 24 h da última mensagem da cliente exige modelo aprovado da Meta (a IA só responde dentro dessa janela, que é quando a cliente acabou de escrever).
- Sem `ANTHROPIC_API_KEY` o servidor passa tudo para a equipe. A parte de IA foi testada com um cliente Claude simulado; **ainda não foi exercitada contra a API real**.
- Sem lista de preços fora do sistema: se um produto não está no cadastro, ela não sabe e transfere.
