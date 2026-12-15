import { createFileRoute } from '@tanstack/react-router';
import { LinkSuporte, PaginaLegal, Secao } from '@/components/pagina-legal';
import { siteConfig } from '@/lib/site-config';

export const Route = createFileRoute('/privacidade')({
  head: () => ({ meta: [
    { title: 'Política de privacidade · Modo Editor' },
    { name: 'description', content: 'Quais dados o site do Modo Editor coleta, para que servem e como pedir a exclusão.' },
  ] }),
  component: Privacidade,
});

function Privacidade() {
  return <PaginaLegal titulo="Política de privacidade" intro={<>Esta página explica quais dados são coletados quando você visita o site do Modo Editor ou compra o produto, para que eles servem e como pedir a exclusão. O responsável é {siteConfig.creator.name}, criador do Modo Editor.</>}>
    <Secao titulo="1. Quando você visita o site">
      <p>O site usa ferramentas de medição de anúncios: o pixel da Meta (Facebook e Instagram), o pixel do TikTok e a UTMify. Elas usam cookies e identificadores do seu navegador para registrar de qual anúncio você veio e o que fez na página, como assistir ao vídeo ou tocar no botão de compra.</p>
      <p>A página de vendas não tem formulário: ela não pede o seu nome nem o seu e-mail.</p>
      <p>Também temos uma medição própria: o site guarda no seu navegador um código aleatório e registra, sem nome, e-mail ou telefone, de qual anúncio você veio, quanto do vídeo de vendas foi assistido com som, até onde a página foi rolada e quais botões foram tocados. Serve para entendermos o que funciona na página.</p>
      {siteConfig.rastreio.clarityId && <p>Usamos ainda o Microsoft Clarity, que registra como a página é usada (cliques, rolagem e movimentos na tela) para melhorarmos o site. Ele esconde o que for digitado.</p>}
    </Secao>
    <Secao titulo="2. Quando você compra">
      <p>A compra é feita na plataforma de pagamento indicada no checkout. É ela que coleta e guarda os dados do pagamento, como cartão ou Pix. Nós não temos acesso ao número do seu cartão.</p>
      <p>Recebemos da plataforma os dados necessários para entregar o produto: nome, e-mail, telefone e o que foi comprado.</p>
    </Secao>
    <Secao titulo="3. Quando você fala com a gente">
      <p>No WhatsApp, ficam registrados o seu número e as mensagens e os arquivos que você enviar. A gravação que você manda para o primeiro vídeo guiado é usada só para te orientar na edição.</p>
      <p>Depois da compra, podemos enviar mensagens sobre o seu acesso pelo e-mail e pelo WhatsApp informados no checkout.</p>
    </Secao>
    <Secao titulo="4. Para que usamos os dados">
      <ul>
        <li>Liberar o seu acesso e dar suporte.</li>
        <li>Saber quais anúncios trazem visitas e vendas, e mostrar anúncios para quem já visitou o site.</li>
        <li>Cumprir obrigações legais e fiscais.</li>
      </ul>
    </Secao>
    <Secao titulo="5. Com quem os dados são compartilhados">
      <ul>
        <li>Com a plataforma de pagamento e de área de membros, que processa a compra e libera o acesso.</li>
        <li>Com a Meta, o TikTok e a UTMify, para a medição dos anúncios.</li>
        {siteConfig.rastreio.clarityId && <li>Com a Microsoft (Clarity), para entender como a página é usada.</li>}
        <li>Com o WhatsApp, quando a conversa acontece por lá.</li>
      </ul>
      <p>Não vendemos os seus dados.</p>
    </Secao>
    <Secao titulo="6. Depoimentos">
      <p>Depoimentos, mensagens e vídeos de alunos só aparecem no site com a autorização de quem enviou.</p>
    </Secao>
    <Secao titulo="7. Os seus direitos">
      <p>Pela Lei Geral de Proteção de Dados (LGPD), você pode pedir para saber quais dados temos sobre você, corrigir, excluir ou deixar de receber mensagens. É só pedir pelo <LinkSuporte />.</p>
      <p>Os cookies podem ser bloqueados ou apagados nas configurações do seu navegador.</p>
    </Secao>
    <Secao titulo="8. Por quanto tempo guardamos">
      <p>Os dados da compra ficam guardados pelo tempo necessário para manter o seu acesso e cumprir obrigações legais e fiscais.</p>
    </Secao>
    <Secao titulo="9. Mudanças nesta política">
      <p>Esta política pode ser atualizada. A versão em vigor é sempre a que está nesta página.</p>
    </Secao>
  </PaginaLegal>;
}
