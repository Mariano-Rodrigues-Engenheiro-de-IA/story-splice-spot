import { createFileRoute } from '@tanstack/react-router';
import { LinkSuporte, PaginaLegal, Secao } from '@/components/pagina-legal';
import { siteConfig } from '@/lib/site-config';

export const Route = createFileRoute('/termos')({
  head: () => ({ meta: [
    { title: 'Termos de uso · Modo Editor' },
    { name: 'description', content: 'Termos de uso do Modo Editor: o que você recebe, o que precisa ter, garantia de 7 dias e regras de uso.' },
  ] }),
  component: Termos,
});

function Termos() {
  return <PaginaLegal titulo="Termos de uso" intro="Estes termos valem para quem compra e usa o Modo Editor. Ao comprar, você concorda com eles.">
    <Secao titulo="1. O que é o Modo Editor">
      <p>O Modo Editor é um produto digital criado por {siteConfig.creator.name}. Ele inclui:</p>
      <ul>
        <li>o treinamento que você instala no seu ChatGPT ou Claude para a IA editar os seus vídeos;</li>
        <li>as videoaulas de instalação e de uso;</li>
        <li>o Catálogo de Estilos;</li>
        <li>a orientação no seu primeiro vídeo, pelo WhatsApp.</li>
      </ul>
    </Secao>
    <Secao titulo="2. O que você precisa ter">
      <ul>
        <li>Um plano pago do ChatGPT ou do Claude. Ele é contratado e pago direto à OpenAI ou à Anthropic e não está incluído no valor do Modo Editor.</li>
        <li>Um computador com Mac ou Windows para editar. O celular serve para gravar.</li>
      </ul>
    </Secao>
    <Secao titulo="3. Pagamento e acesso">
      <p>O pagamento é único e é processado pela plataforma de pagamento indicada no checkout. Assim que ele é aprovado, o acesso à área de membros chega no e-mail informado na compra.</p>
      <p>O acesso é individual: não pode ser dividido nem repassado para outra pessoa.</p>
    </Secao>
    <Secao titulo="4. Garantia de 7 dias">
      <p>Você tem 7 dias, contados da compra, para pedir o reembolso de 100% do valor, sem precisar explicar o motivo. O pedido é feito pela própria plataforma de pagamento ou pelo nosso <LinkSuporte />.</p>
    </Secao>
    <Secao titulo="5. O que você pode e o que não pode fazer">
      <p><strong>Pode:</strong> usar o Modo Editor para editar os seus vídeos e os vídeos dos seus clientes. O Modo Editor não cobra por vídeo; o limite de uso é o do plano da sua IA.</p>
      <p><strong>Não pode:</strong> revender, copiar, publicar ou distribuir o Modo Editor, as aulas ou o Catálogo de Estilos, nem compartilhar o seu acesso.</p>
    </Secao>
    <Secao titulo="6. Sobre os resultados">
      <p>A qualidade de cada vídeo depende da sua gravação, do que você pede e da IA que você usa. Os vídeos mostrados na página são exemplos reais de edição. Eles não são promessa de alcance, de vendas nem de ganho financeiro.</p>
    </Secao>
    <Secao titulo="7. ChatGPT e Claude">
      <p>ChatGPT é uma marca da OpenAI e Claude é uma marca da Anthropic. O Modo Editor é um produto independente, sem vínculo com essas empresas.</p>
      <p>Elas podem mudar planos, preços, limites e recursos a qualquer momento, e isso pode afetar o funcionamento do Modo Editor. As atualizações do Modo Editor ficam disponíveis na área de membros.</p>
    </Secao>
    <Secao titulo="8. Suporte">
      <p>Dúvidas sobre a compra, o acesso ou a instalação: fale com a gente pelo <LinkSuporte />.</p>
    </Secao>
    <Secao titulo="9. Mudanças nestes termos">
      <p>Estes termos podem ser atualizados. A versão em vigor é sempre a que está nesta página.</p>
    </Secao>
  </PaginaLegal>;
}
