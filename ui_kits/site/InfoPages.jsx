const { Icon: IpIcon, Button: IpButton } = window.FlorDeTangerinaDesignSystem_d2b2d4;

const ipH1 = { margin: '0 0 12px', fontFamily: 'var(--font-serif)', fontWeight: 500, fontSize: 'clamp(32px, 4.6vw, 48px)', lineHeight: 1.05, color: 'var(--text-strong)' };
const ipH2 = { margin: '28px 0 8px', fontFamily: 'var(--font-serif)', fontWeight: 600, fontSize: 24, color: 'var(--text-strong)' };
const ipP = { margin: '0 0 10px', fontSize: 16.5, lineHeight: 1.65, color: 'var(--text-body)' };

const ABOUT_DEFAULT = 'A Flor de Tangerina é uma confeitaria artesanal de Porto Velho. Cada bolo, doce e panetone é feito à mão, sob encomenda, em pouca quantidade, com ingrediente de verdade.\n\nA tangerina dá nome à casa e aparece em muitas receitas: na casca cristalizada do panetone, no creme do bolo, no brownie. Trabalhamos com agenda: assim cada encomenda sai fresca, no dia em que você precisa.';

function AboutScreen({ go }) {
  const shop = window.useFdtStore().shop || {};
  const text = String(shop.about || ABOUT_DEFAULT);
  const photo = (window.FDT_PRODUCTS || []).find((p) => p.image);
  return (
    <main style={{ maxWidth: 'var(--container-max)', margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box' }}>
      <BackBar go={go} to="home" />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 'clamp(24px, 5vw, 56px)', alignItems: 'start' }}>
        <div>
          <h1 style={ipH1}>Sobre a Flor de Tangerina</h1>
          {text.split(/\n\s*\n/).map((t, i) => <p key={i} style={ipP}>{t}</p>)}
          <ul style={{ listStyle: 'none', margin: '20px 0 24px', padding: 0, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15.5 }}>
            <li style={{ display: 'flex', gap: 10 }}><IpIcon name="map-pin" size={20} color="var(--magenta-500)" />Ateliê: {window.FDT_ATELIE ? window.FDT_ATELIE.nome + ', ' + window.FDT_ATELIE.endereco : 'Porto Velho (RO)'}</li>
            <li style={{ display: 'flex', gap: 10 }}><IpIcon name="clock" size={20} color="var(--magenta-500)" />Atendimento: {shop.hours || '9h às 18h'}</li>
            <li style={{ display: 'flex', gap: 10 }}><IpIcon name="calendar" size={20} color="var(--magenta-500)" />Encomendas com 48 h de antecedência</li>
          </ul>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><IpButton onClick={() => go('catalog', 'Bolos')}>Ver cardápio</IpButton><IpButton variant="secondary" onClick={() => go('custom')}>Encomenda especial</IpButton></div>
        </div>
        {photo ? <img src={photo.image} alt={photo.name} style={{ width: '100%', aspectRatio: '4 / 5', objectFit: 'cover', borderRadius: 24, display: 'block' }} /> : null}
      </div>
    </main>
  );
}

function PrivacyScreen({ go }) {
  const email = (window.FDT_CONFIG && window.FDT_CONFIG.email) || 'contato@flordetangerina.com.br';
  const sec = (t, items) => (<><h2 style={ipH2}>{t}</h2>{items.map((x, i) => <p key={i} style={ipP}>{x}</p>)}</>);
  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: '16px var(--gutter) 80px', boxSizing: 'border-box' }}>
      <BackBar go={go} to="home" />
      <h1 style={ipH1}>Privacidade e termos</h1>
      <p style={{ ...ipP, color: 'var(--text-muted)', fontSize: 14 }}>Atualizado em dezembro de 2026. Em linguagem simples, como a gente cuida dos seus dados (Lei Geral de Proteção de Dados, LGPD) e como funcionam as encomendas.</p>
      {sec('Quais dados a gente pede e por quê', [
        'Nome, WhatsApp e e-mail: para confirmar o pedido e avisar cada etapa. CPF: o banco exige para pagamento por Pix e cartão. Endereço e CEP: só quando você escolhe entrega, para calcular o frete e entregar.',
        'Pedidos de orçamento e lista de espera: nome e WhatsApp, só para responder o que você pediu, com a sua autorização.',
        'Novidades e promoções: só se você marcar a caixinha no pedido ou ligar em "Meus pedidos". Mandamos o cardápio das datas especiais e promoções por e-mail e WhatsApp, poucas vezes por mês. Para sair, use o link no rodapé do e-mail, responda PARAR no WhatsApp ou desligue em "Meus pedidos". Não vendemos nem passamos seus dados para ninguém.',
        'Empresas (kits corporativos): nome da empresa, contato, WhatsApp e e-mail, só para preparar e responder o orçamento.',
        'Chat do site: as mensagens que você escreve, para a atendente virtual responder e para a equipe melhorar o atendimento. Não escreva dados de cartão no chat.',
      ])}
      {sec('Com quem compartilhamos', [
        'Só com quem precisa para o pedido acontecer: Efí Bank (pagamento por Pix e cartão; os dados do cartão vão direto para o banco, a gente não vê nem guarda), iFood (entrega por motoboy: nome, telefone e endereço), Anthropic (processa as mensagens do chat para gerar as respostas) e os serviços que hospedam o site e o banco de dados (Vercel e Supabase). Não vendemos nem alugamos seus dados.',
      ])}
      {sec('Por quanto tempo guardamos', [
        'Pedidos: pelo prazo exigido pela lei fiscal e de defesa do consumidor. Conversas do chat: apagadas automaticamente depois de 180 dias sem movimento. Orçamentos e lista de espera encerrados: apagados depois de 1 ano.',
      ])}
      {sec('Seus direitos', [
        'Você pode pedir para ver, corrigir ou apagar seus dados, e retirar uma autorização a qualquer momento. Para parar de receber mensagens do pedido, responda PARAR no WhatsApp ou use o link no rodapé do e-mail. Para os outros pedidos, fale com a gente pelo WhatsApp ou pelo e-mail ' + email + '.',
      ])}
      {sec('Cookies e dados no seu aparelho', [
        'Usamos só o necessário para o site funcionar: um cookie de sessão do chat e, no seu navegador, a lista dos pedidos feitos neste aparelho (para aparecer em "Meus pedidos"). Não usamos cookies de publicidade.',
      ])}
      {sec('Como funcionam as encomendas', [
        'Os produtos são feitos sob encomenda. O pedido entra na agenda depois que o pagamento é confirmado. O prazo mínimo aparece em cada produto (em geral 48 h).',
        'Troca de data ou cancelamento: até 48 h antes do dia marcado, sem custo. Com menos tempo, fale com a gente pelo WhatsApp.',
        'Entrega: feita por motoboy do iFood, com o valor calculado pelo CEP na hora do pedido. Retirada no ateliê é grátis, no dia e horário combinados.',
        'Alergias: nossa cozinha trabalha com leite, ovos, trigo e castanhas. Se você tem alergia ou restrição, fale com a gente antes de pedir.',
      ])}
      <div style={{ marginTop: 24 }}><IpButton variant="secondary" onClick={() => go('info')}>Dúvidas sobre pedido e entrega</IpButton></div>
    </main>
  );
}

Object.assign(window, { AboutScreen, PrivacyScreen, ABOUT_DEFAULT });
