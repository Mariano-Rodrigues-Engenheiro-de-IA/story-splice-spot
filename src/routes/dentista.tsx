import { createFileRoute } from '@tanstack/react-router';
import { PaginaPro2 } from '@/components/pagina-pro2';
import { AnuncieMais, DorDentista, FotosViramVideos, MudaNaClinica, PrimeiroGuiado } from '@/components/dentista-secoes';
import { siteConfig } from '@/lib/site-config';
import type { Nicho } from '@/lib/nichos';

/* /dentista (9/12/2026): o Modo Editor de sempre (mesmo produto, preço, checkout da Wiven e pixel da página geral),
   na página branca da /estetica, com tudo voltado para o dentista. Os vídeos são os de odontologia que já fizemos
   (public/videos/dentista); quando houver mais, é só somar na lista `estilos`. */
const V = '/videos/dentista';

const nicho: Nicho = {
  marca: { nome: 'Insta Odonto', logo: '/img/marca/insta-odonto-logo-escuro.webp', icone: '/img/marca/insta-odonto-icone.webp' }, // 14/12: o produto virou Insta Odonto (mesmo endereço, checkout e pixel)
  semSelo: true, // 10/12: primeira dobra = marca + promessa + vídeo grande
  slug: 'dentista',
  selo: 'Para dentistas e clínicas odontológicas',
  seloIA: true,
  vsl: { src: `${V}/vsl-dentista.mp4`, poster: `${V}/vsl-dentista.webp` },
  semCtaTopo: true,
  feed: [
    { src: `${V}/dent-5-tratamentos.mp4`, profissao: 'Tratamentos', emoji: '🦷' },
    { src: `${V}/dent-implante-passo.mp4`, profissao: 'Implante', emoji: '🦷' },
    { src: `${V}/dent-lente-completa.mp4`, profissao: 'Lentes', emoji: '✨' },
    { src: `${V}/implantes.mp4`, profissao: 'Implante', emoji: '🦷' },
    { src: `${V}/lente-por-lente.mp4`, profissao: 'Lentes', emoji: '🦷' },
    { src: `${V}/analise-do-sorriso.mp4`, profissao: 'Antes e depois', emoji: '✨' },
    { src: '/videos/cenas/dente.mp4', profissao: 'Explicação', emoji: '🦷' },
    { src: `${V}/antes-depois-lentes.mp4`, profissao: 'Antes e depois', emoji: '✨' },
  ],
  titulo: ['Eleve o nível do conteúdo', 'da sua clínica odontológica.'],
  iaGratis: true, // 13/12: o método não exige ChatGPT nem Claude pagos; a promessa é gerar com IA e começar grátis
  frase: 'Você escolhe o tratamento e a IA gera o vídeo pronto pra postar: roteiro, cenas, narração e edição, como a lente em 3D e o antes e depois. E dá pra começar grátis, sem assinar nenhuma IA.',
  publico: 'Dentistas',
  galeriaPrimeiro: 'Explicação em 3D',
  nome: 'Dentista',
  ideias: [],
  regra: '',
  duvida: ['Serve para a minha especialidade?', 'Serve: lente, implante, ortodontia, alinhador, clareamento, harmonização e clínica geral. Você grava explicando o seu tratamento ou manda as fotos do antes e depois, e a IA monta o vídeo pronto.'],
  duvidasExtras: [
    ['A minha secretária ou o meu social media pode usar?', 'Pode. Quem cuida do Instagram da clínica segue as aulas e faz os vídeos com a IA.'],
    ['Serve para o vídeo do anúncio?', 'Serve. A IA faz o vídeo e você sobe no anúncio. Quando ele cansar, pede uma versão nova com outro começo.'],
  ],
  estilos: {
    titulo: ['Vídeos de odontologia', 'feitos com IA.'],
    itens: [
      // 13/12: gerados com IA do zero (sem gravação), os mesmos do criativo 02
      { src: `${V}/dent-lente-completa.mp4`, titulo: 'A lente de contato, do começo ao fim', profissao: 'Lentes', emoji: '✨' },
      { src: `${V}/dent-5-tratamentos.mp4`, titulo: 'Cinco tratamentos, um vídeo', profissao: 'Tratamentos', emoji: '🦷' },
      { src: `${V}/dent-implante-passo.mp4`, titulo: 'O implante, passo a passo', profissao: 'Implante', emoji: '🦷' },
      { src: `${V}/implantes.mp4`, titulo: 'O sorriso novo com implantes', profissao: 'Implante', emoji: '🦷' },
      { src: `${V}/lente-por-lente.mp4`, titulo: 'Um sorriso, lente por lente', profissao: 'Lentes', emoji: '🦷' },
      { src: `${V}/analise-do-sorriso.mp4`, titulo: 'O sorriso analisado', profissao: 'Antes e depois', emoji: '✨' },
      { src: `${V}/escaner-do-sorriso.mp4`, titulo: 'O escâner do sorriso', profissao: 'Lentes', emoji: '🦷' },
      { src: `${V}/antes-depois-lentes.mp4`, titulo: 'Antes e depois das lentes', profissao: 'Antes e depois', emoji: '✨' },
      { src: '/videos/cenas/dente.mp4', titulo: 'O dente por dentro, em 3D', profissao: 'Explicação', emoji: '🦷' },
    ],
  },
  fim: ['O vídeo novo da sua clínica', 'começa hoje.'],
  checkout: { url: siteConfig.checkoutUrl, parcela: siteConfig.installmentValue },
  faixas: ['Odontologia', 'Editado pela IA', 'Vídeo novo toda semana'],
  semSegure: true,
  semMenu: true,
  depoimentosNeutros: true,
  recebe: {
    niveis: true,
    catalogo: {
      capas: ['/videos/catalogo/dent-lente-narrado.webp', `${V}/dent-5-tratamentos.webp`, '/videos/catalogo/antes-e-depois-dentes.webp', `${V}/lente-por-lente.webp`, `${V}/analise-do-sorriso.webp`, `${V}/escaner-do-sorriso.webp`, '/videos/cenas/dente.webp'],
      texto: 'Mais de 10 estilos de vídeo, cada um com vídeo de exemplo, do antes e depois do sorriso à explicação em 3D. Você escolhe o estilo, toca em Usar e o pedido já sai pronto: é só colar na IA e ela faz o seu vídeo naquele estilo.',
    },
    principal: 'O passo a passo pra gerar os vídeos da sua clínica com IA: roteiro, cenas, narração e edição. Você começa pelas opções gratuitas e vai até as mais avançadas, no seu ritmo.',
  },
  ofertaItens: [
    ['Insta Odonto: vídeos da clínica com IA', 'O passo a passo pra gerar os seus vídeos com IA, começando pelas opções gratuitas.'],
    ['Videoaulas que te guiam do zero', 'Curtas, tela por tela, até o seu primeiro vídeo pronto.'],
    ['Catálogo de Estilos', 'Mais de 10 estilos com vídeo de exemplo: você escolhe um e a IA faz o seu vídeo naquele estilo.'],
    ['Primeiro vídeo guiado no WhatsApp', 'Você me manda a sua gravação e eu te oriento no que pedir, até ele sair pronto.'],
    ['Acesso na hora', 'Liberado assim que o pagamento é aprovado. Dá pra começar grátis, sem assinar nenhuma IA.'],
  ],
};

export const Route = createFileRoute('/dentista')({
  head: () => ({ meta: [
    { title: 'Insta Odonto — Eleve o nível do conteúdo da sua clínica odontológica.' },
    { name: 'description', content: `A IA gera os vídeos da sua clínica: a lente em 3D, o antes e depois, com roteiro, narração e edição. Comece grátis. R$ ${siteConfig.price}, pagamento único e 7 dias de garantia.` },
    { property: 'og:title', content: 'Eleve o nível do conteúdo da sua clínica odontológica.' },
    { property: 'og:description', content: `Insta Odonto para dentistas: R$ ${siteConfig.price}, pagamento único.` },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ], links: [{ rel: 'preload', as: 'image', href: nicho.vsl!.poster, fetchPriority: 'high' }] }),
  component: () => <PaginaPro2 nicho={nicho} antesGaleria={<DorDentista />} extra={<><FotosViramVideos /><AnuncieMais /></>} depoisComo={<><PrimeiroGuiado /><MudaNaClinica /></>} />,
});
