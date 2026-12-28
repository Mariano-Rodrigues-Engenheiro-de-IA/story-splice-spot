import { useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { PaginaPro2 } from '@/components/pagina-pro2';
import { AnuncieMais, BibliotecaVitrine, BonusCriar, DorDentista, MudaNaClinica, RecebeBiblioteca } from '@/components/dentista-secoes';
import { ClinicasQueUsam } from '@/components/clinicas-que-usam';
import { TudoNaBiblioteca } from '@/components/tudo-na-biblioteca';
import { procedimentos, totalVideos, videos } from '@/lib/biblioteca';
import { siteConfig } from '@/lib/site-config';
import type { Nicho } from '@/lib/nichos';

/* 19/12/2026: a promessa virou a BIBLIOTECA de vídeos prontos (baixar e postar); aprender a criar ficou como bônus.
   O vídeo de vendas não mudou. Os vídeos da biblioteca estão em src/lib/biblioteca.ts.
   /dentista (9/12/2026): o Modo Editor de sempre (mesmo produto, preço, checkout da Wiven e pixel da página geral),
   na página branca da /estetica, com tudo voltado para o dentista. Os vídeos são os de odontologia que já fizemos
   (public/videos/dentista); quando houver mais, é só somar na lista `estilos`. */
const V = '/videos/dentista';
/** "a, b e c" */
const lista = (xs: string[]) => xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}`;
// 18/12: a resposta acompanha a biblioteca (muda sozinha quando entra procedimento novo)
const ESPECIALIDADE = `Hoje a biblioteca tem ${lista(procedimentos)}, e entram procedimentos novos toda semana. Se o seu ainda não estiver lá, as aulas te mostram como criar.`;

const nicho: Nicho = {
  marca: { nome: 'Insta Odonto', logo: '/img/marca/insta-odonto-logo-escuro.webp', icone: '/img/marca/insta-odonto-icone.webp' }, // 14/12: o produto virou Insta Odonto (mesmo endereço, checkout e pixel)
  semSelo: true, // 10/12: primeira dobra = marca + promessa + vídeo grande
  slug: 'dentista',
  selo: 'Para dentistas e clínicas odontológicas',
  seloIA: true,
  vsl: { src: `${V}/vsl-insta-odonto.mp4`, poster: `${V}/vsl-insta-odonto.webp` },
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
  // 18/12: página genérica ("pega pronto e posta" + narrativa do colega); o procedimento fica só no anúncio
  // 18/12 (ele): o topo é a PROMESSA, com o número em outra cor
  // 18/12 (ele escolheu): promessa clara em 2 linhas do mesmo tamanho, o trecho em verde
  titulo: ['+100 peças prontas para baixar', 'ou aprenda a criar as suas com IA'],
  destaque: '+100 peças prontas',
  iaGratis: true, // 13/12: o método não exige ChatGPT nem Claude pagos; a promessa é gerar com IA e começar grátis
  frase: 'Vídeos, carrosséis e stories de odontologia, prontos pra postar no Instagram da sua clínica. Você entra, escolhe, baixa e posta. Sem gravar, sem editar e sem expor paciente.',
  publico: 'Dentistas',
  galeriaPrimeiro: 'Explicação em 3D',
  nome: 'Dentista',
  ideias: [],
  regra: '',
  duvida: ['Tem vídeo da minha especialidade?', ESPECIALIDADE],
  duvidasExtras: [],
  duvidasTodas: [
    ['O que exatamente eu estou comprando?', 'O acesso à Biblioteca Insta Odonto: vídeos prontos dos procedimentos para baixar e postar, com vídeos novos toda semana. De bônus, as videoaulas para criar os seus próprios vídeos.'],
    ['Preciso saber editar vídeo?', 'Não. O vídeo já vem pronto: você baixa e posta. Editar só se quiser, e as aulas mostram como.'],
    ['Tem vídeo da minha especialidade?', ESPECIALIDADE],
    ['Quantos vídeos tem hoje?', `Hoje são ${totalVideos} vídeos prontos, de ${lista(procedimentos)}. Vídeos novos entram toda semana.`],
    ['Funciona no celular?', 'Funciona. Você abre a biblioteca no celular, baixa o vídeo e posta direto no Instagram.'],
    ['Posso colocar a logo da minha clínica?', 'Pode. Você posta como está ou coloca a sua logo e o seu WhatsApp no vídeo.'],
    ['Outros dentistas vão postar o mesmo vídeo?', 'O seu paciente vê o seu perfil, não o de um dentista de outra cidade. E com a sua logo e a sua legenda, o vídeo fica com a cara da sua clínica.'],
    ['Posso postar isso? E o CFO?', 'Os vídeos explicam o procedimento sem paciente real, sem preço e sem promessa de resultado. Ao postar, use o aviso "imagem ilustrativa" e o seu nome e CRO, como pede o CFO para a publicidade.'],
    ['Posso usar no anúncio?', 'Pode, no seu perfil e nos seus anúncios. Os vídeos explicam o procedimento, sem promessa de resultado.'],
    ['Preciso pagar alguma IA?', 'Para usar a biblioteca, não. Você baixa e posta.'],
    ['A minha secretária ou o meu social media pode usar?', 'Pode. Quem cuida do Instagram da clínica entra na biblioteca, baixa e posta.'],
    ['Como recebo o acesso?', 'O login chega no seu e-mail assim que o pagamento é aprovado. No PIX e no cartão é na hora.'],
    ['E se eu não gostar?', 'Você tem 7 dias de garantia. Pede o reembolso e recebe 100% do valor de volta.'],
  ],
  semDelegar: true,
  oferta: {
    titulo: ['Seu perfil com vídeo de procedimento', 'ainda hoje.'],
    topo: 'Pagamento único. Acesso na hora. 7 dias de garantia.',
    sub: 'A biblioteca de vídeos prontos para dentistas, com os bônus pra criar os seus',
    // 18/12: âncora de valor no lugar do "Preço de lançamento" de 197 (que não tinha prazo e não batia com o checkout)
    ancora: 'Um editor cobra por vídeo. Uma agência cobra de R$ 2 mil a R$ 8 mil por mês.',
    // 19/12 (ele): a roleta do preço volta (gira de 197 e para em 97)
  },
  provaTexto: ['Quem já faz vídeo', 'com IA comigo.', 'Dentistas e profissionais de várias áreas: o que eles disseram e o vídeo que fizeram.'],
  // 18/12: o Denyson é dentista e CLIENTE do serviço de vídeos (pacote de 6), não aluno: selo "Cliente real".
  // Print recortado sem a foto de perfil dele (família); a mensagem é sobre o vídeo do implante zigomático com a voz dele.
  printsAntes: [{ src: '/img/prints/print-denyson.webp', quem: 'Dr. Denyson, dentista', selo: 'Cliente real' }],
  criador: {
    cargo: 'Crio vídeos com IA para clínicas odontológicas',
    textos: [
      'Produzo conteúdo desde 2021 e hoje faço vídeos de procedimento com IA para clínicas odontológicas.',
      'Uma coisa ficou clara: o dentista não precisa aprender a editar. Ele precisa do vídeo pronto, do jeito certo, pra postar.',
      'Por isso eu montei a Biblioteca Insta Odonto: os vídeos que eu faria para uma clínica, prontos pra você baixar. E, para quem quiser ir além, eu ensino o caminho que eu uso.',
    ],
  },
  estilos: {
    // 18/12: a esteira mostra SÓ o que está na biblioteca (o que o dentista vê aqui, ele encontra lá dentro)
    titulo: ['Alguns vídeos', 'que já estão na biblioteca.'],
    itens: videos.map(v => ({ src: v.previa, titulo: v.titulo, profissao: v.procedimento, emoji: '🦷' })),
  },
  fim: ['O paciente já está olhando o seu perfil.', 'Mostre o seu trabalho a ele hoje.'],
  checkout: { url: siteConfig.checkoutUrl, parcela: siteConfig.installmentValue },
  faixas: ['Pronto pra postar', 'Sem gravar', 'Sem editar', 'Sem aparecer'],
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
    ['Bônus: videoaulas pra criar os seus', 'Curtas, tela por tela, do primeiro vídeo ao mais avançado.'],
    ['Suporte no WhatsApp', 'Ficou com dúvida? Você fala comigo direto.'],
    ['Vídeos novos toda semana', 'Entram na biblioteca assim que ficam prontos.'],
    ['Acesso na hora', 'Liberado assim que o pagamento é aprovado.'],
  ],
};

/** 18/12: a raiz do site põe o ícone do Modo Editor (/favicon.svg) e o Chrome prefere o SVG: nesta página ele sai e fica
 *  só o do Insta Odonto (declarado no head da rota). */
function SoIconeInstaOdonto() {
  useEffect(() => {
    const tirados = [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"][href="/favicon.svg"]')];
    tirados.forEach(l => l.remove());
    return () => tirados.forEach(l => document.head.appendChild(l));
  }, []);
  return null;
}

export const Route = createFileRoute('/dentista')({
  head: () => ({ meta: [
    { title: 'Insta Odonto — +100 peças prontas para baixar ou aprenda a criar as suas com IA' },
    { name: 'description', content: `A Biblioteca Insta Odonto: vídeos prontos dos procedimentos odontológicos para baixar e postar, com vídeos novos toda semana. R$ ${siteConfig.price}, pagamento único e 7 dias de garantia.` },
    { property: 'og:title', content: 'Vídeos prontos pra sua clínica. É só baixar e postar.' },
    { property: 'og:description', content: 'Biblioteca Insta Odonto: vídeos de odontologia prontos pra baixar e postar.' },
    { property: 'og:type', content: 'website' },
    { property: 'og:image', content: 'https://modoeditor.zayloia.com/img/marca/insta-odonto-og.jpg' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:image', content: 'https://modoeditor.zayloia.com/img/marca/insta-odonto-og.jpg' },
  ], links: [{ rel: 'preload', as: 'image', href: nicho.vsl!.poster, fetchPriority: 'high' },
    // 18/12: ícone da aba do Insta Odonto (o do site é o play do Modo Editor)
    { rel: 'icon', href: '/img/marca/insta-odonto-icone.webp', type: 'image/webp' }] }),
  component: () => <><SoIconeInstaOdonto /><PaginaPro2 nicho={nicho}
    antesGaleria={<><DorDentista /><BibliotecaVitrine /></>}
    exemplos={<TudoNaBiblioteca />}
    extra={<><MudaNaClinica /><AnuncieMais /></>}
    como={null}
    gratis={<BonusCriar />}
    ctaDepoisDoGratis
    antesDaProva={<ClinicasQueUsam />}
    semProva
    recebe={<RecebeBiblioteca capas={videos.map(v => v.previa.replace(/\.mp4$/, '.webp'))} />} /></>,
});
