import { createFileRoute } from '@tanstack/react-router';
import { PaginaPro2 } from '@/components/pagina-pro2';
import { AnuncieMais, BibliotecaVitrine, BonusCriar, DorDentista, MudaNaClinica, RecebeBiblioteca } from '@/components/dentista-secoes';
import { emBreve, procedimentos, videos } from '@/lib/biblioteca';
import { siteConfig } from '@/lib/site-config';
import type { Nicho } from '@/lib/nichos';

/* 19/12/2026: a promessa virou a BIBLIOTECA de vídeos prontos (baixar e postar); aprender a criar ficou como bônus.
   O vídeo de vendas não mudou. Os vídeos da biblioteca estão em src/lib/biblioteca.ts.
   /dentista (9/12/2026): o Modo Editor de sempre (mesmo produto, preço, checkout da Wiven e pixel da página geral),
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
  titulo: ['Vídeos prontos pra sua clínica.', 'É só baixar e postar.'],
  iaGratis: true, // 13/12: o método não exige ChatGPT nem Claude pagos; a promessa é gerar com IA e começar grátis
  frase: 'Uma biblioteca de vídeos de odontologia feitos com IA, organizados por procedimento, com vídeos novos toda semana. Você escolhe, baixa e posta. E, se quiser, aprende a criar os seus do zero.',
  publico: 'Dentistas',
  galeriaPrimeiro: 'Explicação em 3D',
  nome: 'Dentista',
  ideias: [],
  regra: '',
  duvida: ['Tem vídeo da minha especialidade?', 'Hoje a biblioteca tem implante e lentes de contato, e entram procedimentos novos toda semana, como canal, clareamento, implante zigomático e alinhador. Se o seu ainda não estiver lá, as aulas te mostram como criar.'],
  duvidasExtras: [],
  duvidasTodas: [
    ['O que exatamente eu estou comprando?', 'O acesso à Biblioteca Insta Odonto: vídeos prontos dos procedimentos para baixar e postar, com vídeos novos toda semana. De bônus, as videoaulas para criar os seus vídeos e o Catálogo de Estilos.'],
    ['Preciso saber editar vídeo?', 'Não. O vídeo já vem pronto: você baixa e posta. Editar só se quiser, e as aulas mostram como.'],
    ['Tem vídeo da minha especialidade?', 'Hoje a biblioteca tem implante e lentes de contato, e entram procedimentos novos toda semana, como canal, clareamento, implante zigomático e alinhador. Se o seu ainda não estiver lá, as aulas te mostram como criar.'],
    ['Funciona no celular?', 'Funciona. Você abre a biblioteca no celular, baixa o vídeo e posta direto no Instagram.'],
    ['Posso colocar a logo da minha clínica?', 'Pode. Você posta como está ou coloca a sua logo e o seu WhatsApp no vídeo.'],
    ['Outros dentistas vão postar o mesmo vídeo?', 'Pode acontecer, mas o seu paciente vê o seu perfil, não o de outro dentista. E com a sua legenda, a sua logo ou a sua voz, o vídeo fica com a cara da sua clínica.'],
    ['Posso usar no anúncio?', 'Pode, no seu perfil e nos seus anúncios. Os vídeos explicam o procedimento, sem promessa de resultado.'],
    ['Preciso pagar alguma IA?', 'Para usar a biblioteca, não. Se quiser criar os seus vídeos, as aulas começam pelas opções gratuitas.'],
    ['A minha secretária ou o meu social media pode usar?', 'Pode. Quem cuida do Instagram da clínica entra na biblioteca, baixa e posta.'],
    ['Como recebo o acesso?', 'O login chega no seu e-mail assim que o pagamento é aprovado. No PIX e no cartão é na hora.'],
    ['E se eu não gostar?', 'Você tem 7 dias de garantia. Pede o reembolso e recebe 100% do valor de volta.'],
  ],
  semDelegar: true,
  oferta: { topo: 'Pagamento único. Acesso na hora. 7 dias de garantia.', sub: 'A biblioteca de vídeos prontos para dentistas, com os bônus pra criar os seus' },
  estilos: {
    titulo: ['Mais vídeos de odontologia', 'feitos com IA.'],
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
  fim: ['O Instagram da sua clínica', 'com vídeo novo hoje.'],
  checkout: { url: siteConfig.checkoutUrl, parcela: siteConfig.installmentValue },
  faixas: ['Biblioteca de vídeos', 'Baixe e poste', 'Vídeo novo toda semana'],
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
    ['Biblioteca Insta Odonto', 'Vídeos prontos dos procedimentos, por tratamento, pra baixar e postar.'],
    ['Bônus: videoaulas pra criar os seus', 'Curtas, tela por tela, começando pelas IAs gratuitas.'],
    ['Bônus: Catálogo de Estilos', 'Mais de 10 modelos de vídeo com exemplo, pra criar no mesmo estilo.'],
    ['Suporte no WhatsApp', 'Ficou com dúvida? Você fala comigo direto.'],
    ['Vídeos novos toda semana', 'Acesso na hora, liberado assim que o pagamento é aprovado.'],
  ],
};

export const Route = createFileRoute('/dentista')({
  head: () => ({ meta: [
    { title: 'Insta Odonto — Vídeos prontos pra sua clínica. É só baixar e postar.' },
    { name: 'description', content: `A Biblioteca Insta Odonto: vídeos prontos dos procedimentos odontológicos para baixar e postar, com vídeos novos toda semana. R$ ${siteConfig.price}, pagamento único e 7 dias de garantia.` },
    { property: 'og:title', content: 'Vídeos prontos pra sua clínica. É só baixar e postar.' },
    { property: 'og:description', content: 'Biblioteca Insta Odonto: vídeos de odontologia prontos pra baixar e postar.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ], links: [{ rel: 'preload', as: 'image', href: nicho.vsl!.poster, fetchPriority: 'high' }] }),
  component: () => <PaginaPro2 nicho={nicho}
    antesGaleria={<><DorDentista /><BibliotecaVitrine prontos={procedimentos} chegando={emBreve} /></>}
    extra={<AnuncieMais />}
    como={null}
    depoisComo={<MudaNaClinica />}
    gratis={<BonusCriar />}
    recebe={<RecebeBiblioteca capas={videos.map(v => v.previa.replace(/\.mp4$/, '.webp'))} />} />,
});
