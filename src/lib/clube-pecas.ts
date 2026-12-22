import type { Formato } from './clube-fila';

/* Peças do Clube (21/12/2026). Cada vídeo da Biblioteca vira três peças: o próprio vídeo como Reels, um carrossel e um
   story feitos com as imagens dele (dentista/clube/pecas/gerar.py). O texto é só o que o vídeo já fala: nada clínico
   inventado, sem preço e sem promessa de resultado. Sem logo: a peça sai no perfil da clínica do assinante.
   Caminho que começa com "/" sai da raiz do site; os outros, da pasta das peças de teste. A ordem conta: a fila pega a
   primeira peça ainda não usada de cada procedimento e formato. */

// `laminas` = lâminas de conteúdo; todo carrossel ganha mais uma no fim, a chamada (salvar e seguir, ou agendar avaliação).
export type Peca = { id: string; ambiente: string; formato: Formato; titulo: string; procedimento: string; arquivos: string[]; legenda: string; capa?: string };

const FIM = 'Cada caso precisa de avaliação com o cirurgião-dentista.\n\nImagens ilustrativas criadas com inteligência artificial.';

type Video = {
  id: string; ambiente: string; procedimento: string;
  /** o Reels: arquivo inteiro da Biblioteca e a capa dele; sem `reel` quando o Reels já existe no Clube */
  reel?: { titulo: string; arquivo: string; capa: string; legenda: string };
  carrossel: { titulo: string; laminas: number; legenda: string };
  story: string;
  tags: string;
};

const VIDEOS: Video[] = [
  { id: 'implante-rapido', ambiente: 'implante', procedimento: 'Implante', tags: '#odontologia #implantedentario',
    reel: { titulo: 'Implante explicado em 28 segundos', arquivo: '/videos/biblioteca/implante-rapido-baixar.mp4', capa: '/videos/biblioteca/implante-rapido.webp',
      legenda: 'Como funciona o implante dentário, em menos de 30 segundos.\n\nPino no lugar da raiz, dente novo por cima. E, antes de tudo, a tomografia mostra se tem osso suficiente.' },
    carrossel: { titulo: 'Como funciona o implante dentário?', laminas: 6, legenda: 'Quando você perde um dente, o osso fica sem a raiz. O implante entra justamente no lugar dela.\n\nArrasta para o lado e entenda.' },
    story: 'Implante: um pino no lugar da raiz e um dente novo por cima' },
  { id: 'implante-explicacao', ambiente: 'implante', procedimento: 'Implante', tags: '#odontologia #implantedentario',
    reel: { titulo: 'Como funciona o implante', arquivo: '/videos/catalogo/baixar/explicacao-implante-dentario.mp4', capa: '/videos/catalogo/dent-explicacao.webp',
      legenda: 'Do planejamento ao dente novo: como funciona o implante dentário.\n\nPrimeiro planeja, depois coloca o pino, espera o osso fixar e, por fim, encaixa o dente novo.' },
    carrossel: { titulo: 'Implante em 4 fases: você sabe quais são?', laminas: 6, legenda: 'Planejar, colocar o pino, esperar o osso fixar e encaixar o dente novo.\n\nA fase em que o osso se une ao pino pode levar semanas ou meses, dependendo do caso.' },
    story: 'Depois do implante, o osso se une ao pino' },
  { id: 'implante-zigomatico', ambiente: 'implante', procedimento: 'Implante zigomático', tags: '#odontologia #implantedentario #implantezigomatico',
    carrossel: { titulo: 'Ouviu que não tem osso para implante?', laminas: 6, legenda: 'Quando os dentes de cima se perdem, o osso da maxila vai diminuindo com os anos.\n\nO implante zigomático é bem mais longo e busca apoio num osso firme, o da maçã do rosto. Tudo começa na tomografia.' },
    story: 'Sem osso para implante? O zigomático se apoia no osso da maçã do rosto' },
  { id: 'protocolo', ambiente: 'implante', procedimento: 'Protocolo sobre implantes', tags: '#odontologia #protocolo #implantedentario',
    reel: { titulo: 'Protocolo: dentes fixos sobre implantes', arquivo: '/videos/biblioteca/protocolo-baixar.mp4', capa: '/videos/biblioteca/protocolo.webp',
      legenda: 'Quem perdeu todos os dentes pode voltar a ter dentes fixos?\n\nNo protocolo, a prótese fica presa em implantes. Diferente da dentadura, ela não fica solta.' },
    carrossel: { titulo: 'Quem perdeu todos os dentes pode voltar a ter dentes fixos?', laminas: 6, legenda: 'Alguns implantes no osso, geralmente de 4 a 6, e por cima uma prótese com todos os dentes, presa por parafusos.\n\nPrecisa de limpeza todo dia e de revisão no consultório.' },
    story: 'Protocolo: dentes fixos presos em implantes' },
  { id: 'porcelana-ou-resina', ambiente: 'lentes', procedimento: 'Lentes', tags: '#odontologia #lentesdecontato #facetas',
    reel: { titulo: 'Lente de porcelana ou de resina?', arquivo: '/videos/biblioteca/porcelana-ou-resina-baixar.mp4', capa: '/videos/biblioteca/porcelana-ou-resina.webp',
      legenda: 'Lente de porcelana ou lente de resina?\n\nAs duas deixam o sorriso mais bonito, mas são bem diferentes. Qual é a melhor depende do seu dente, da sua mordida e do resultado que você quer.' },
    carrossel: { titulo: 'Lente de porcelana ou de resina?', laminas: 6, legenda: 'A de porcelana é feita em laboratório. A de resina é feita direto na boca, em uma sessão.\n\nArrasta para o lado e veja a diferença.' },
    story: 'Porcelana ou resina? Depende do seu dente e da sua mordida' },
  { id: 'lente-narrado', ambiente: 'lentes', procedimento: 'Lentes', tags: '#odontologia #lentesdecontato',
    reel: { titulo: 'Lente de contato: como é colocada', arquivo: '/videos/catalogo/baixar/lente-de-contato-narrado.mp4', capa: '/videos/catalogo/dent-lente-narrado.webp',
      legenda: 'Sabe como a lente de contato dental é colocada?\n\nAvaliação, planejamento digital, preparo mínimo quando preciso, lâminas sob medida e a colagem. O resultado depende de cada caso.' },
    carrossel: { titulo: 'Como a lente de contato dental é colocada?', laminas: 7, legenda: 'Da avaliação à colagem: o passo a passo da lente de contato dental.\n\nArrasta para o lado.' },
    story: 'Lente de contato dental: lâminas finíssimas, feitas sob medida' },
  { id: 'faceta-em-resina', ambiente: 'lentes', procedimento: 'Faceta em resina', tags: '#odontologia #facetaderesina #facetas',
    reel: { titulo: 'Faceta em resina passo a passo', arquivo: '/videos/biblioteca/faceta-em-resina-baixar.mp4', capa: '/videos/biblioteca/faceta-em-resina.webp',
      legenda: 'Você sabe como se faz uma faceta em resina?\n\nA cor, o preparo, as camadas esculpidas uma por uma e o polimento no final.' },
    carrossel: { titulo: 'Como se faz uma faceta em resina?', laminas: 6, legenda: 'Camada por camada, para imitar o dente natural.\n\nArrasta para o lado e veja o passo a passo.' },
    story: 'Faceta em resina: feita em camadas, direto no dente' },
  { id: 'lente-de-resina', ambiente: 'lentes', procedimento: 'Lentes', tags: '#odontologia #lentederesina',
    reel: { titulo: 'Lente de resina do começo ao fim', arquivo: '/videos/biblioteca/lente-de-resina-baixar.mp4', capa: '/videos/biblioteca/lente-de-resina.webp',
      legenda: 'Lente de resina do começo ao fim.\n\nFeita direto na boca, camada por camada.' },
    carrossel: { titulo: 'Dá para fazer lente direto na boca?', laminas: 5, legenda: 'Feita direto na boca, em camadas.\n\nArrasta para o lado.' },
    story: 'Lente de resina: feita direto na boca' },
  { id: 'lente-trilha', ambiente: 'lentes', procedimento: 'Lentes', tags: '#odontologia #lentesdecontato',
    reel: { titulo: 'Lente de contato do começo ao fim', arquivo: '/videos/catalogo/baixar/lente-de-contato-trilha.mp4', capa: '/videos/catalogo/dent-lente-trilha.webp',
      legenda: 'Lente de contato dental do começo ao fim.\n\nDo preparo ao acabamento.' },
    carrossel: { titulo: 'Como a lente de contato é colada no dente?', laminas: 5, legenda: 'O preparo, a lente no lugar e o acabamento.\n\nArrasta para o lado.' },
    story: 'Lente de contato dental: do preparo ao acabamento' },
  { id: 'clareamento', ambiente: 'clareamento', procedimento: 'Clareamento', tags: '#odontologia #clareamentodental',
    reel: { titulo: 'Clareamento do começo ao fim', arquivo: '/videos/biblioteca/clareamento-baixar.mp4', capa: '/videos/biblioteca/clareamento.webp',
      legenda: 'Clareamento no consultório, do começo ao fim.\n\nO resultado depende de cada caso.' },
    carrossel: { titulo: 'O que acontece numa sessão de clareamento?', laminas: 5, legenda: 'A gengiva protegida, o gel clareador e a luz.\n\nArrasta para o lado. O resultado depende de cada caso.' },
    story: 'Dentes amarelados? Pergunte ao seu dentista sobre o clareamento' },
  { id: 'alinhador', ambiente: 'aparelho', procedimento: 'Alinhador invisível', tags: '#odontologia #alinhadorinvisivel #ortodontia',
    reel: { titulo: 'Como o alinhador invisível alinha os dentes', arquivo: '/videos/biblioteca/alinhador-baixar.mp4', capa: '/videos/biblioteca/alinhador.webp',
      legenda: 'Dá para alinhar os dentes com uma placa transparente? Em muitos casos, dá.\n\nVárias placas sob medida, cada uma um pouco diferente da outra, trocadas de tempos em tempos.' },
    carrossel: { titulo: 'Dá para alinhar os dentes com uma placa transparente?', laminas: 6, legenda: 'O escaneamento, o plano de cada dente e as placas sob medida.\n\nPara comer e escovar os dentes, é só tirar.' },
    story: 'Várias placas, cada uma um pouco diferente: é assim que o alinhador move os dentes' },
  { id: 'canal', ambiente: 'canal', procedimento: 'Canal', tags: '#odontologia #tratamentodecanal #endodontia',
    reel: { titulo: 'O que acontece no tratamento de canal', arquivo: '/videos/biblioteca/canal-baixar.mp4', capa: '/videos/biblioteca/canal.webp',
      legenda: 'Sabe o que acontece dentro do seu dente num tratamento de canal?\n\nO dentista remove o nervo inflamado, limpa os canais por dentro, preenche, sela e restaura o dente.' },
    carrossel: { titulo: 'O que acontece dentro do dente num tratamento de canal?', laminas: 6, legenda: 'Tudo começa com um buraquinho que avança até o nervo.\n\nArrasta para o lado e veja cada etapa.' },
    story: 'Quando a cárie chega no nervo, o canal limpa o dente por dentro' },
  { id: 'siso', ambiente: 'siso', procedimento: 'Extração do siso', tags: '#odontologia #siso',
    reel: { titulo: 'Precisa mesmo tirar o siso?', arquivo: '/videos/biblioteca/siso-baixar.mp4', capa: '/videos/biblioteca/siso.webp',
      legenda: 'Será que você precisa mesmo tirar o siso?\n\nQuando falta espaço, ele nasce inclinado e pode trazer dor, inflamação e até cárie no dente vizinho. Mas nem todo siso precisa sair.' },
    carrossel: { titulo: 'Precisa mesmo tirar o siso?', laminas: 6, legenda: 'Nem todo siso precisa sair. Quem mostra é a avaliação e o raio X.\n\nArrasta para o lado.' },
    story: 'Nem todo siso precisa sair' },
];

const pasta = (id: string) => `/clube/pecas/${id}`;

const daBiblioteca: Peca[] = VIDEOS.flatMap((v) => [
  ...(v.reel ? [{ id: `reel-${v.id}`, ambiente: v.ambiente, formato: 'reel' as const, titulo: v.reel.titulo, procedimento: v.procedimento,
    arquivos: [v.reel.arquivo], capa: v.reel.capa, legenda: `${v.reel.legenda}\n\n${FIM}\n\n${v.tags}` }] : []),
  { id: `carrossel-${v.id}`, ambiente: v.ambiente, formato: 'carrossel', titulo: v.carrossel.titulo, procedimento: v.procedimento,
    arquivos: Array.from({ length: v.carrossel.laminas + 1 }, (_, i) => `${pasta(v.id)}/carrossel-${v.id}-${i + 1}.jpg`), legenda: `${v.carrossel.legenda}\n\n${FIM}\n\n${v.tags}` },
  { id: `story-${v.id}`, ambiente: v.ambiente, formato: 'story', titulo: v.story, procedimento: v.procedimento,
    arquivos: [`${pasta(v.id)}/story-${v.id}.jpg`], legenda: '' },
]);


/* Prevenção: cuidados gerais que valem para todo consultório (metade da fila). Só carrossel e story por enquanto;
   o Reels de prevenção ainda não existe, e a fila põe um de procedimento no lugar. */
const FIM_PREV = 'Conteúdo informativo. Para o seu caso, converse com o seu dentista.\n\nImagens ilustrativas criadas com inteligência artificial.';
type Prev = { id: string; titulo: string; laminas: number; legenda: string; story: string; tags: string };
const PREV: Prev[] = [
  { id: 'escovacao', titulo: 'Você escova os dentes do jeito certo?', laminas: 6, story: 'Escova macia, 2 minutos, 2 vezes por dia', tags: '#saudebucal #escovacao #odontologia',
    legenda: 'Escovar, todo mundo escova. Mas do jeito certo?\n\nPelo menos 2 vezes por dia, por uns 2 minutos, com escova macia e movimentos suaves. Arrasta para o lado.' },
  { id: 'fio-dental', titulo: 'A escova não limpa tudo', laminas: 5, story: 'A escova não chega entre os dentes. O fio dental chega', tags: '#saudebucal #fiodental #odontologia',
    legenda: 'Entre os dentes, a escova não alcança. E é justamente ali que a placa se acumula.\n\nO fio dental limpa esse espaço. Uma vez por dia já faz diferença.' },
  { id: 'gengiva-sangrando', titulo: 'Sua gengiva sangra quando você escova?', laminas: 5, story: 'Gengiva sangrando não é normal', tags: '#saudebucal #gengivite #gengiva #odontologia',
    legenda: 'Gengiva sangrando não é normal, mesmo que seja só um pouquinho.\n\nMuitas vezes é sinal de gengiva inflamada. Não pare de escovar: escove com suavidade, passe o fio e, se continuar, procure o seu dentista.' },
  { id: 'tartaro', titulo: 'Essa crosta amarelada no dente tem nome', laminas: 6, story: 'Tártaro não sai com escova', tags: '#saudebucal #tartaro #limpezadental #odontologia',
    legenda: 'Tártaro é a placa bacteriana que endureceu no dente. Ele gruda tão firme que a escova não tira.\n\nSó sai com a limpeza no consultório. Escova e fio todo dia ajudam a evitar que ele volte.' },
  { id: 'mau-halito', titulo: 'Mau hálito: de onde ele vem?', laminas: 5, story: 'Limpar a língua também faz parte da escovação', tags: '#saudebucal #mauhalito #odontologia',
    legenda: 'Na maioria das vezes, o mau hálito começa na própria boca, e a língua tem um papel grande nisso.\n\nLimpe a língua todo dia. Se não melhorar, vale uma avaliação com o seu dentista.' },
  { id: 'sensibilidade', titulo: 'Dói quando toma algo gelado?', laminas: 5, story: 'Dente sensível ao gelado? Fale com o seu dentista', tags: '#saudebucal #sensibilidadedental #odontologia',
    legenda: 'Aquela pontada no dente com algo gelado pode ser sensibilidade.\n\nAcontece quando a parte de dentro do dente fica exposta. A causa precisa ser avaliada pelo seu dentista.' },
  { id: 'acucar', titulo: 'Com o açúcar, não é quanto. É quantas vezes.', laminas: 5, story: 'Com o açúcar, conta quantas vezes por dia', tags: '#saudebucal #carie #odontologia',
    legenda: 'As bactérias da boca usam o açúcar e produzem ácido, que ataca o esmalte do dente.\n\nPor isso, quanto mais vezes por dia, mais ataques. Arrasta para o lado.' },
  { id: 'troca-da-escova', titulo: 'Quando foi a última vez que você trocou a sua escova?', laminas: 4, story: 'Cerdas abertas? Hora de trocar a escova', tags: '#saudebucal #escovadedentes #odontologia',
    legenda: 'O ideal é trocar a escova a cada 3 meses, mais ou menos, ou antes, se as cerdas estiverem abertas.\n\nCerda aberta limpa menos. Dá uma olhada na sua hoje.' },
  { id: 'eletrica-ou-manual', titulo: 'Escova elétrica ou manual?', laminas: 5, story: 'Elétrica ou manual? A melhor é a que você usa direito', tags: '#saudebucal #escovaeletrica #odontologia',
    legenda: 'As duas limpam bem, se usadas do jeito certo.\n\nO que mais importa é a técnica: todos os dentes, uns 2 minutos, cerdas macias.' },
  { id: 'enxaguante', titulo: 'Enxaguante bucal substitui a escova?', laminas: 4, story: 'Enxaguante não substitui escova e fio', tags: '#saudebucal #enxaguantebucal #odontologia',
    legenda: 'Não. O enxaguante não remove a placa grudada no dente: quem faz isso é a escova e o fio.\n\nEle pode ser um complemento. Qual usar e por quanto tempo, o dentista orienta.' },
  { id: 'consulta-de-rotina', titulo: 'Por que ir ao dentista sem sentir dor?', laminas: 5, story: 'Não espere doer para ir ao dentista', tags: '#saudebucal #prevencao #odontologia',
    legenda: 'Muitos problemas começam sem doer, como a cárie no início e a gengivite.\n\nNa consulta, o dentista vê o que você não vê no espelho. De quanto em quanto tempo voltar, ele indica.' },
];

const daPrevencao: Peca[] = PREV.flatMap((v) => [
  { id: `carrossel-${v.id}`, ambiente: 'prevencao', formato: 'carrossel' as const, titulo: v.titulo, procedimento: 'Prevenção',
    arquivos: Array.from({ length: v.laminas + 1 }, (_, i) => `${pasta(v.id)}/carrossel-${v.id}-${i + 1}.jpg`), legenda: `${v.legenda}\n\n${FIM_PREV}\n\n${v.tags}` },
  { id: `story-${v.id}`, ambiente: 'prevencao', formato: 'story' as const, titulo: v.story, procedimento: 'Prevenção',
    arquivos: [`${pasta(v.id)}/story-${v.id}.jpg`], legenda: '' },
]);

/** Os stories de cada procedimento vão na ordem inversa dos Reels: no dia em que o Reels é de um vídeo, o story é de outro. */
function inverterStories(pecas: Peca[]): Peca[] {
  const outras = pecas.filter((p) => p.formato !== 'story');
  const porAmbiente = new Map<string, Peca[]>();
  for (const p of pecas) if (p.formato === 'story') porAmbiente.set(p.ambiente, [...(porAmbiente.get(p.ambiente) ?? []), p]);
  const stories = [...porAmbiente.values()].flatMap((l) => [...l].reverse());
  return [...outras, ...stories];
}

/** As três primeiras foram as do teste com a IA; só o Reels ainda está na pasta de teste (22/12). */
export const PECAS: Peca[] = [
  { id: 'reel-implante-zigomatico', ambiente: 'implante', formato: 'reel', titulo: 'Como funciona o implante zigomático', procedimento: 'Implante zigomático',
    arquivos: ['reel-implante-zigomatico.mp4'], capa: 'reel-implante-zigomatico-capa.jpg',
    legenda: 'Você já ouviu falar em implante zigomático?\n\nNo vídeo, o passo a passo de como ele funciona.\n\nCada caso precisa de avaliação e exames com o cirurgião-dentista.\n\nImagens ilustrativas criadas com inteligência artificial.\n\n#odontologia #implantedentario #implantezigomatico' },
  { id: 'carrossel-implante', ambiente: 'implante', formato: 'carrossel', titulo: 'Como um implante substitui o dente?', procedimento: 'Implante',
    arquivos: [1, 2, 3, 4, 5, 6].map((n) => `${pasta('implante')}/carrossel-implante-${n}.jpg`),
    legenda: 'O espaço, o implante, o pilar e a coroa: arrasta para o lado e entenda cada parte.\n\nCada caso precisa de avaliação com o cirurgião-dentista.\n\nImagens ilustrativas criadas com inteligência artificial.\n\n#odontologia #implantedentario' },
  { id: 'story-implante', ambiente: 'implante', formato: 'story', titulo: 'Você sabia? O implante faz o papel da raiz', procedimento: 'Implante',
    arquivos: [`${pasta('implante')}/story-implante.jpg`], legenda: '' },
  ...inverterStories([...daBiblioteca, ...daPrevencao]),
];
