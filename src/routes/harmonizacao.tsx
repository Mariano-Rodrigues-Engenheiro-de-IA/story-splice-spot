import { createFileRoute } from '@tanstack/react-router';
import { PaginaPro2 } from '@/components/pagina-pro2';
import { BonusCriarEstetica, DorEstetica, MudaNoPerfil, RecebeEstetica, SoIconeInstaEstetica, VitrineEstetica } from '@/components/estetica-secoes';
import { TudoNaEstetica } from '@/components/tudo-estetica';
import { tecnicasComConteudo } from '@/lib/biblioteca-estetica';
import { estetica } from '@/lib/estetica-config';
import type { Nicho } from '@/lib/nichos';
import esteticaCss from '../estetica.css?url';

/* /harmonizacao (28/12/2026): a página de vendas do Insta Estética, a biblioteca de peças prontas para o profissional de
   harmonização facial. Mesmo fluxo da /dentista (marca, promessa e vídeo grande; dor; vitrine; exemplos; o que muda;
   bônus; o que recebe; oferta de R$ 97 com a roleta 197→97; garantia; dúvidas; criador; fim), com checkout, pixel e
   conta de anúncio PRÓPRIOS (src/lib/estetica-config.ts). Os números saem da biblioteca (src/lib/biblioteca-estetica.ts).
   Nunca "Botox": sempre "toxina botulínica". Resultado feito com IA só como simulação, com o aviso. */
const V = '/videos/estetica';
const lista = (xs: string[]) => xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}`;
const tecnicas = tecnicasComConteudo.map(t => t.nome.toLowerCase());

const DESTAQUE = 'Vídeos prontos';                  // sem número: a quantidade é oculta (regra de 28/12)
const TEM_HOJE = `Já tem peças${tecnicas.length ? ` de ${lista(tecnicas)}` : ''}, e entram peças novas toda semana, das 8 técnicas: toxina botulínica, ácido hialurônico, bioestimulador, fios, qualidade da pele, gordura localizada, cirúrgicos e aparelhos.`;

const nicho: Nicho = {
  marca: { nome: estetica.nome, logo: estetica.logoEscuro, icone: estetica.icone },
  semSelo: true, // o selo "Para profissionais de harmonização facial" vem do estetica.css (a PaginaPro2 só mostra o texto do selo com `mudou`)
  slug: 'harmonizacao',
  selo: 'Para profissionais de harmonização facial',
  seloIA: true,
  vsl: { src: `${V}/vsl-insta-estetica.mp4`, poster: `${V}/vsl-insta-estetica.webp` },
  semCtaTopo: true,
  titulo: [`${DESTAQUE} para baixar`, 'ou aprenda a criar as suas com IA'],
  destaque: DESTAQUE,
  iaGratis: true,
  frase: 'Vídeos, carrosséis e stories de harmonização, prontos pro seu Instagram. Você entra, escolhe, baixa e posta. Sem gravar, sem editar e sem expor paciente.',
  publico: 'Harmonização facial',
  galeriaPrimeiro: 'Explicação em 3D',
  nome: 'Harmonização',
  ideias: [],
  regra: '',
  duvidasTodas: [
    ['O que exatamente eu estou comprando?', `O acesso à Biblioteca ${estetica.nome}: vídeos 3D do que cada procedimento faz no rosto, simulações de resultado com pessoa criada por IA, carrosséis e stories, prontos para baixar e postar, com peças novas toda semana. De bônus, as videoaulas para criar as suas.`],
    ['Preciso saber editar vídeo?', 'Não. A peça já vem pronta: você baixa e posta. Editar só se quiser, e as aulas mostram como.'],
    ['Tem peça do procedimento que eu faço?', TEM_HOJE],
    ['Posso postar isso? E o conselho?', 'As peças mostram só o mecanismo do procedimento: sem paciente real, sem preço, sem agulha e sem promessa de resultado. Ao postar, use "imagem ilustrativa" e o seu nome com o registro no conselho (CRBM, CRO, COREN, CRF ou o da sua profissão). A simulação de antes e depois sai sempre com o aviso "simulação".'],
    ['O antes e depois é de paciente real?', 'Não. As simulações são feitas com pessoas criadas por IA e trazem o aviso "simulação · imagem ilustrativa". Nas aulas você aprende a fazer a simulação a partir da foto da sua paciente, com a autorização dela e sempre com o aviso. Nunca como resultado real.'],
    ['Funciona no celular?', 'Funciona. Você abre a biblioteca no celular, baixa a peça e posta direto no Instagram.'],
    ['Posso colocar a minha logo?', 'Pode. Você posta como está ou coloca a sua logo, o seu nome e o seu WhatsApp.'],
    ['Outros profissionais vão postar a mesma peça?', 'A sua paciente vê o seu perfil, não o de um colega de outra cidade. E com a sua logo e a sua legenda, a peça fica com a sua cara.'],
    ['Posso usar no anúncio?', 'Pode, no seu perfil e nos seus anúncios. As peças explicam o procedimento, sem promessa de resultado.'],
    ['Preciso pagar alguma IA?', 'Para usar a biblioteca, não. Você baixa e posta.'],
    ['A minha secretária ou o meu social media pode usar?', 'Pode. Quem cuida do seu Instagram entra na biblioteca, baixa e posta.'],
    ['Como recebo o acesso?', 'O login chega no seu e-mail assim que o pagamento é aprovado. No PIX e no cartão é na hora.'],
    ['E se eu não gostar?', 'Você tem 7 dias de garantia. Pede o reembolso e recebe 100% do valor de volta.'],
  ],
  semDelegar: true,
  oferta: {
    titulo: ['Seu perfil com peça de procedimento', 'ainda hoje.'],
    topo: 'Pagamento único. Acesso na hora. 7 dias de garantia.',
    sub: 'A biblioteca de peças prontas de harmonização facial, com os bônus pra criar as suas',
    ancora: 'Um editor cobra por vídeo. Uma agência cobra de R$ 2 mil a R$ 8 mil por mês.',
  },
  provaTexto: ['Quem já faz vídeo', 'com IA comigo.', 'Profissionais de várias áreas: o que eles disseram e o vídeo que fizeram.'],
  printsAntes: [],
  criador: {
    cargo: 'Crio vídeos de procedimento com IA para clínicas',
    textos: [
      'Produzo conteúdo desde 2021 e hoje faço vídeos de procedimento com IA para clínicas.',
      'Uma coisa ficou clara: quem atende não precisa aprender a editar. Precisa da peça pronta, do jeito certo, pra postar.',
      `Por isso eu montei a Biblioteca ${estetica.nome}: as peças que eu faria para uma clínica de harmonização, prontas pra você baixar. E, para quem quiser ir além, eu ensino o caminho que eu uso.`,
    ],
  },
  fim: ['A paciente já está olhando o seu perfil.', 'Mostre o seu trabalho a ela hoje.'],
  checkout: { url: estetica.checkout, parcela: estetica.parcela },
  faixas: ['Pronto pra postar', 'Sem gravar', 'Sem editar', 'Sem expor paciente'],
  semSegure: true,
  semMenu: true,
  depoimentosNeutros: true,
  ofertaItens: [
    [`Biblioteca ${estetica.nome}`, 'Vídeos, carrosséis e stories prontos, pelas 8 técnicas, pra baixar e postar.'],
    ['Bônus: videoaulas pra criar as suas', 'Curtas, tela por tela, com a simulação de antes e depois no Muse.'],
    ['Suporte no WhatsApp', 'Ficou com dúvida? Você fala comigo direto.'],
    ['Peças novas toda semana', 'Entram na biblioteca assim que ficam prontas.'],
    ['Acesso na hora', 'Liberado assim que o pagamento é aprovado.'],
  ],
};

export const Route = createFileRoute('/harmonizacao')({
  head: () => ({ meta: [
    { title: `${estetica.nome} — ${DESTAQUE} para baixar ou aprenda a criar as suas com IA` },
    { name: 'description', content: `A Biblioteca ${estetica.nome}: vídeos, carrosséis e stories de harmonização facial prontos para baixar e postar, com peças novas toda semana. R$ ${estetica.preco}, pagamento único e 7 dias de garantia.` },
    { property: 'og:title', content: 'Peças de harmonização prontas pro seu Instagram. É só baixar e postar.' },
    { property: 'og:description', content: `Biblioteca ${estetica.nome}: vídeos, carrosséis e stories de harmonização facial prontos pra postar.` },
    { property: 'og:type', content: 'website' },
    { property: 'og:image', content: estetica.og },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:image', content: estetica.og },
  ], links: [
    { rel: 'stylesheet', href: esteticaCss },
    { rel: 'preload', as: 'image', href: nicho.vsl!.poster, fetchPriority: 'high' },
    { rel: 'icon', href: estetica.icone, type: 'image/webp' },
  ] }),
  component: () => <><SoIconeInstaEstetica /><PaginaPro2 nicho={nicho}
    antesGaleria={<><DorEstetica /><VitrineEstetica /></>}
    exemplos={<TudoNaEstetica />}
    extra={<MudaNoPerfil />}
    como={null}
    gratis={<BonusCriarEstetica />}
    recebe={<RecebeEstetica />} /></>,
});
