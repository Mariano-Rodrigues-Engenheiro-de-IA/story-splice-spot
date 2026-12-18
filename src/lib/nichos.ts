/**
 * Portas da página por profissão. A mesma página, o mesmo checkout e o mesmo pixel; o que muda com `?p=` é
 * a primeira dobra (selo, título, frase), a ordem da galeria, o cartão em destaque do "para quem é" e uma
 * pergunta a mais nas dúvidas. Sem `?p=` (ou com um valor desconhecido) vale o padrão, que fala com todo mundo.
 *
 * Uso no anúncio: https://modoeditor.zayloia.com/?p=psicologo&utm_source=... (as UTMs continuam passando).
 */
export type Nicho = {
  slug: string;
  /** texto do selo acima do título, ex.: "Pra psicólogos que postam" */
  selo: string;
  /** título em duas partes: a segunda vai em itálico colorido */
  titulo: [string, string];
  frase: string;
  /** título do cartão correspondente no "para quem é" (fica em destaque e vem primeiro) */
  publico: string;
  /** qual cena da galeria vem primeiro (título do cartão em index.tsx) */
  galeriaPrimeiro: string;
  /** pergunta extra, no topo das dúvidas */
  duvida?: [string, string];
  /** mostra a seção de aulas longas (só pra quem ensina) */
  aulas?: boolean;
  /** nome curto pro seletor de profissão */
  nome: string;
  /** 4 vídeos que a pessoa pode gravar esta semana: a pergunta do paciente (título), o que ela fala, o que a IA põe na tela */
  ideias: { pergunta: string; fala: string; tela: string }[];
  /** o que o conselho da profissão exige e como o Modo Editor respeita */
  regra: string;
  /** /pro2: a última palavra do título troca sozinha ("enquanto você trabalha. / atende. / almoça."…) */
  verbos?: string[];
  /* ── Página própria do nicho (14/11: /estetica, depois /dentista, /corretor…). Narrativa única do "conteúdo 2.0":
     o anúncio diz que a forma de postar conteúdo daquele nicho mudou; a página confirma com os exemplos do nicho. ── */
  /** dúvidas a mais do nicho, logo depois da `duvida` */
  duvidasExtras?: [string, string][];
  /** "o conteúdo mudou": pares do jeito antigo e do jeito novo, só com exemplos do nicho */
  mudou?: { titulo: [string, string]; sub: string; pares: { antes: string; agora: string }[] };
  /** estilos da esteira de exemplos (só vídeos reais) e o título dela */
  estilos?: { titulo: [string, string]; itens: { src: string; titulo: string; profissao: string; emoji: string; real?: string }[] };
  /** quanto custa ter esse conteúdo hoje (âncora antes da oferta) */
  custo?: { titulo: [string, string]; itens: { o: string; preco: string }[]; nota: string };
  /** título do bloco das regras do conselho (o texto é `regra`) */
  regraTitulo?: [string, string];
  /** título do fim da página */
  fim?: [string, string];
  /* ── 9/12 (/dentista): página de nicho que vende pelo checkout da página geral ── */
  /** no alto, "Funciona no ChatGPT e no Claude" com as logos mesmo com `mudou` (a regra dele: sempre as duas IAs) */
  seloIA?: boolean;
  /** vídeo de vendas próprio desta página e a capa (vazio = o da página geral) */
  vsl?: { src: string; poster: string };
  /** sem o botão de compra e a linha "Pagamento único" logo abaixo do vídeo de vendas */
  semCtaTopo?: boolean;
  /** vídeos prontos do celular no "Como funciona" (vazio = um de cada profissão) */
  feed?: { src: string; profissao: string; emoji: string }[];
  /** sem o selo acima do título ("Funciona no ChatGPT e no Claude"): a primeira dobra fica só marca, promessa e vídeo */
  semSelo?: boolean;
  /** 14/12: nome e logo do produto nesta página (a /dentista vende o Insta Odonto); sem isso, Modo Editor */
  marca?: { nome: string; logo: string; icone: string };
  /** checkout e parcela de 12x desta página (vazio = Kiwify da /pro) */
  checkout?: { url: string; parcela: number };
  /** palavras das fitas cruzadas (vazio = as da Black) */
  faixas?: string[];
  /** esconde o "segure para ver como foi gravado" (o par bruto/editado é de fisioterapia) */
  semSegure?: boolean;
  /** sem o menu de cima (Exemplos · Como funciona · Comprar) */
  semMenu?: boolean;
  /** depoimentos só com o nome da pessoa, sem a profissão */
  depoimentosNeutros?: boolean;
  /** "O que você vai receber" com a área em níveis e as capas do catálogo deste nicho */
  recebe?: { niveis: boolean; catalogo?: { capas: string[]; texto: string }; principal?: string };
  /** itens da oferta [título, texto] (vazio = os da /pro2) */
  ofertaItens?: string[][];
  /** a página não pede ChatGPT nem Claude pagos: promessa = gerar com IA e começar grátis (sem logos das IAs, sem "plano pago") */
  iaGratis?: boolean;
  /** 19/12 (/dentista, biblioteca): as dúvidas frequentes inteiras deste nicho (substitui a lista montada) */
  duvidasTodas?: [string, string][];
  /** 19/12: a frase sob "Comece hoje." e a linha sob o nome do produto na oferta.
   *  18/12 (copy da biblioteca): `titulo` no lugar de "Comece hoje.", `ancora` = comparação de valor acima do preço e
   *  `semLancamento` = sem "Preço de lançamento" nem o número girando de 197 (o preço aparece parado). */
  oferta?: { topo: string; sub: string; titulo?: [string, string]; ancora?: string; semLancamento?: boolean };
  /** 18/12: prints de WhatsApp só desta página, antes dos gerais (`selo` no lugar de "Aluno real") */
  printsAntes?: { src: string; quem: string; selo?: string }[];
  /** 18/12: trecho do título (titulo[0]) pintado de outra cor, ex.: "50 vídeos prontos" */
  destaque?: string;
  /** 18/12: título e linha dos depoimentos quando `depoimentosNeutros` (os alunos são de outras áreas) */
  provaTexto?: [string, string, string];
  /** 18/12: cargo e parágrafos do "Prazer, eu sou o Mariano" desta página (vazio = o texto geral, que fala de edição) */
  criador?: { cargo: string; textos: string[] };
  /** 19/12: sem o "Prefere delegar?" (serviço de edição) abaixo do preço */
  semDelegar?: boolean;
};

export const nichoPadrao: Nicho = {
  slug: '',
  selo: 'Funciona no ChatGPT e no Claude',
  titulo: ['A IA edita seus vídeos', 'enquanto você trabalha.'],
  verbos: ['trabalha.', 'atende.', 'almoça.', 'descansa.', 'vive.'],
  frase: 'Você grava no celular. O Modo Editor corta os erros, legenda e coloca na tela o que você explica. Volta pronto em minutos.',
  publico: '',
  galeriaPrimeiro: 'Explicação em 3D',
  nome: 'Todas',
  ideias: [],
  regra: '',
};

export const nichos: Nicho[] = [
  {
    slug: 'psicologo',
    selo: 'Pra psicólogos e terapeutas que postam',
    titulo: ['A IA edita seus vídeos', 'e o paciente entende.'],
    frase: 'Você grava no consultório como fala com o paciente. A IA corta, legenda e coloca na tela o sintoma, o padrão, a saída. Sem editor, sem programa de edição.',
    publico: 'Psicólogos e terapeutas',
    galeriaPrimeiro: 'Objeto 3D na mão',
    duvida: ['Serve pra psicólogo?', 'Serve. Você grava falando como fala com o paciente e pede, em português, o que quer na tela: um título, os sinais em lista, uma ilustração do que está explicando. A IA monta e devolve. Nada de promessa de resultado: o vídeo mostra o que você já diz no consultório.'],
    nome: 'Psicólogo',
    ideias: [
      { pergunta: 'Parece grosseria. Pode ser ansiedade.', fala: 'você explica os sinais que a família lê errado', tela: 'o título em cima, os três sinais acendem em lista enquanto você fala' },
      { pergunta: 'Terapia é só pra quem está mal?', fala: 'você responde como responde no consultório', tela: 'a pergunta vira título; as palavras-chave da resposta aparecem na tela' },
      { pergunta: 'Por que eu travo na hora de falar?', fala: 'você explica o corpo em alarme', tela: 'coração e respiração ilustrados ao lado da sua cabeça, só nesse trecho' },
      { pergunta: 'Como é a primeira sessão?', fala: 'você conta o passo a passo', tela: 'cada etapa entra num cartão, na ordem em que você fala' },
    ],
    regra: 'Sem promessa de resultado, sem depoimento de paciente, sem antes e depois; seu nome e CRP na tela. É o que o Código de Ética do CFP pede, e o Modo Editor já edita assim.',
  },
  {
    slug: 'nutricionista',
    selo: 'Pra nutricionistas que postam',
    titulo: ['A IA edita seus vídeos', 'e o paciente entende.'],
    frase: 'Você grava explicando o prato, a troca, a quantidade. A IA corta, legenda e coloca tudo na tela. Sem editor, sem programa de edição.',
    publico: 'Nutricionistas',
    galeriaPrimeiro: 'Título atrás de você',
    duvida: ['Serve pra nutricionista?', 'Serve. Você grava explicando e pede o que quer na tela: a comparação de dois pratos, a lista do que trocar, o título grande. A IA monta e devolve pronto.'],
    nome: 'Nutricionista',
    ideias: [
      { pergunta: 'Nutri, posso comer pizza?', fala: 'você responde como responde na consulta', tela: 'dois pratos lado a lado, a troca marcada' },
      { pergunta: 'Carboidrato à noite engorda?', fala: 'você desfaz o mito', tela: 'mito e verdade em dois cartões, na hora em que você fala' },
      { pergunta: 'O que levar da feira', fala: 'você fala item por item', tela: 'a lista acende item por item' },
      { pergunta: 'Rótulo: o que olhar primeiro', fala: 'você explica a tabela', tela: 'zoom no rótulo com o que importa destacado' },
    ],
    regra: 'Sem prometer emagrecimento em prazo, sem expor paciente; seu nome e CRN na tela. O Modo Editor já edita assim.',
  },
  {
    slug: 'fisioterapeuta',
    selo: 'Pra fisioterapeutas que postam',
    titulo: ['A IA edita seus vídeos', 'e o paciente entende.'],
    frase: 'Você grava na clínica. A IA corta, legenda e coloca na tela a coluna, o disco, o exercício certo. Sem editor, sem programa de edição.',
    publico: 'Fisioterapeutas e personais',
    galeriaPrimeiro: 'Explicação em 3D',
    duvida: ['Serve pra fisioterapeuta?', 'Serve. Você explica e pede o que quer na tela: a coluna em 3D, o músculo que trabalha, o passo a passo do exercício. A IA monta no tempo da sua fala.'],
    nome: 'Fisioterapeuta',
    ideias: [
      { pergunta: 'Por que dói de manhã e melhora andando?', fala: 'você explica o disco e a rigidez', tela: 'a coluna em 3D sobre o seu tronco, o disco em destaque' },
      { pergunta: 'Hérnia de disco é sentença?', fala: 'você explica o que muda com tratamento', tela: 'título em cima, as fases em cartões' },
      { pergunta: 'Postura errada é culpada de tudo?', fala: 'você desfaz o mito', tela: 'mito e verdade lado a lado' },
      { pergunta: 'Exercício certo e errado', fala: 'você demonstra os dois', tela: 'os dois lado a lado, o certo com selo' },
    ],
    regra: 'Sem promessa de cura, sem expor paciente; seu nome e CREFITO na tela. O Modo Editor já edita assim.',
  },
  {
    slug: 'dentista',
    selo: 'Pra dentistas que postam',
    titulo: ['A IA edita seus vídeos', 'e o paciente entende.'],
    frase: 'Você grava no consultório. A IA corta, legenda e coloca na tela o dente em corte, a cárie, o tratamento. Sem editor, sem programa de edição.',
    publico: 'Dentistas',
    galeriaPrimeiro: 'Explicação em 3D',
    duvida: ['Serve pra dentista?', 'Serve. O exemplo do dente em corte desta página foi feito assim: a gravação e um pedido em português. A IA monta o 3D no tempo da fala e devolve pronto.'],
    nome: 'Dentista',
    ideias: [
      { pergunta: 'Clareamento estraga o esmalte?', fala: 'você explica o que acontece no dente', tela: 'o dente em corte ao seu lado, com o esmalte destacado' },
      { pergunta: 'Por que o dente dói com gelado?', fala: 'você fala da dentina e do nervo', tela: 'o corte do dente, o caminho do frio até o nervo' },
      { pergunta: 'Preciso tirar o siso?', fala: 'você explica quando sim e quando não', tela: 'o siso em 3D na posição que você descreve' },
      { pergunta: 'Antes e depois do seu caso', fala: 'você comenta o tratamento', tela: 'as duas fotos lado a lado, sem mexer na imagem, com seu nome e CRO' },
    ],
    regra: 'Antes e depois só com autorização do paciente por escrito e com seu nome e CRO na tela, como a Resolução CFO 196 pede. Nada de vídeo do procedimento. O Modo Editor já edita assim.',
  },
  {
    slug: 'estetica',
    selo: 'Para clínicas de estética e harmonização',
    // 14/11: o anúncio diz "a forma de postar conteúdo na sua clínica mudou de uma vez por todas"; o título confirma
    // em duas linhas curtas (o selo de cima já diz estética e harmonização) e a frase vira a oportunidade para quem chegou
    titulo: ['O conteúdo de clínica', 'mudou de vez.'],
    frase: 'A sua clínica já pode postar o novo: antes e depois com as regiões marcadas, o procedimento por dentro em 3D e a sala com cara de estúdio. Você grava, e a IA devolve o vídeo pronto, sem editor e sem agência.',
    publico: 'Clínicas de estética',
    galeriaPrimeiro: 'Explicação em 3D',
    duvida: ['Serve para a minha clínica?', 'Serve para clínica de estética, harmonização e estética corporal. Você grava explicando ou manda as fotos do antes e depois, escolhe o estilo e a IA monta o vídeo pronto, com as regiões marcadas e sem mexer na foto.'],
    duvidasExtras: [['Posso postar antes e depois?', 'Pode, quando o seu conselho permite e o paciente assinou o termo. O Modo Editor não altera a foto: ele só coloca as marcações e os textos por cima. Nada de promessa de resultado.']],
    mudou: {
      titulo: ['O que mudou no', 'conteúdo de clínica.'],
      sub: 'O que antes pedia editor, designer 3D e estúdio, agora a IA faz com o que você grava na clínica.',
      pares: [
        { antes: 'A foto de antes e depois parada no feed.', agora: 'O antes e depois vira vídeo: as regiões tratadas aparecem uma a uma até a revelação.' },
        { antes: 'Explicar o procedimento falando parado para a câmera.', agora: 'Enquanto você explica, a pele, o colágeno ou a gordura aparecem por dentro, em 3D.' },
        { antes: 'Gravar na sala de atendimento do jeito que dá.', agora: 'A sala ganha cara de estúdio, com legenda, título e trilha no tempo da sua fala.' },
      ],
    },
    estilos: {
      titulo: ['Estilos de vídeo para', 'a sua clínica.'],
      itens: [
        { src: '/videos/estetica/antes-depois-facial.mp4', titulo: 'Antes e depois com as regiões', profissao: 'Harmonização', emoji: '✨' },
        { src: '/videos/karina-estria.mp4', titulo: 'A pele por dentro, em 3D', profissao: 'Estética corporal', emoji: '💆‍♀️', real: 'Aluna real' },
        { src: '/videos/galeria/cenario.mp4', titulo: 'A sala com cara de estúdio', profissao: 'Qualquer vídeo', emoji: '🎬' },
        { src: '/videos/cenas/titulo.mp4', titulo: 'O título atrás de você', profissao: 'Qualquer vídeo', emoji: '🎬' },
        { src: '/videos/cenas/legenda.mp4', titulo: 'A legenda que acompanha', profissao: 'Qualquer vídeo', emoji: '🎬' },
      ],
    },
    custo: {
      titulo: ['Quanto custa ter esse conteúdo', 'hoje.'],
      itens: [
        { o: 'App de antes e depois por assinatura', preco: 'R$ 197 por mês, 12 vídeos' },
        { o: 'Social media', preco: 'de R$ 500 a R$ 2.500 por mês' },
        { o: 'Editor de Reels', preco: 'de R$ 300 a R$ 700 por vídeo' },
        { o: 'Pack de Reels prontos', preco: 'R$ 47 a R$ 197, modelos que não são da sua clínica' },
      ],
      nota: 'O Modo Editor roda no plano da sua IA, a partir de US$ 20 por mês, pago direto para a OpenAI ou a Anthropic.',
    },
    regraTitulo: ['Dentro das regras', 'do seu conselho.'],
    // a linha de cima do fim não quebra (nowrap): no máximo ~33 caracteres, como "Seu próximo vídeo pode sair hoje."
    fim: ['O conteúdo novo começa hoje.', 'A decisão é sua.'],
    nome: 'Estética',
    ideias: [
      { pergunta: 'Antes e depois do seu procedimento', fala: 'você comenta o resultado', tela: 'as duas fotos lado a lado, região em destaque, sem mexer na imagem' },
      { pergunta: 'Dói? Quanto tempo dura?', fala: 'você responde as duas perguntas', tela: 'cada resposta num cartão, na hora em que você fala' },
      { pergunta: 'O que é bioestimulador?', fala: 'você explica o que ele faz na pele', tela: 'a pele em camadas ilustrada ao seu lado' },
      { pergunta: 'Cuidados nas primeiras 48 horas', fala: 'você lista os cuidados', tela: 'a lista acende item por item' },
    ],
    regra: 'Antes e depois só da sua clínica, com o termo assinado pelo paciente. A foto entra sem nenhuma alteração: o Modo Editor só coloca as marcações por cima, como o CFM exige. Nada de promessa de resultado, e o seu nome e registro na tela.',
  },
  {
    slug: 'arquiteto',
    selo: 'Pra arquitetos e designers de interiores',
    titulo: ['A IA edita seus vídeos', 'e o cliente enxerga.'],
    frase: 'Você grava no projeto ou na obra. A IA corta, legenda e coloca na tela o antes e depois, a medida, a mudança. Sem editor, sem programa de edição.',
    publico: 'Arquitetos e corretores',
    galeriaPrimeiro: 'Cenário novo',
    duvida: ['Serve pra arquiteto?', 'Serve. Você explica o projeto e pede o que quer na tela: o antes e depois, a cota, a opção cara e a barata. A IA monta e devolve pronto.'],
    nome: 'Arquiteto',
    ideias: [
      { pergunta: 'Sua sala pode parecer maior sem derrubar parede', fala: 'você explica cor, espelho, móvel com pé', tela: 'a sala muda item por item com você dentro; a cota aparece' },
      { pergunta: 'Opção cara e opção barata', fala: 'você compara os dois acabamentos', tela: 'os dois preços lado a lado' },
      { pergunta: 'Antes e depois da reforma', fala: 'você comenta o projeto', tela: 'as duas fotos lado a lado, sem mexer na imagem' },
      { pergunta: 'Por que a casa vira um forno?', fala: 'você explica sol, janela e ventilação', tela: 'o sol e a janela ilustrados enquanto você fala' },
    ],
    regra: 'Seu nome e CAU na tela, crédito do projeto certo. O Modo Editor já edita assim.',
  },
  {
    slug: 'personal',
    selo: 'Pra personais e professores de educação física',
    titulo: ['A IA edita seus vídeos', 'e o aluno entende.'],
    frase: 'Você grava na academia. A IA corta, legenda e coloca na tela o músculo, o erro comum e o jeito certo. Sem editor, sem programa de edição.',
    publico: 'Fisioterapeutas e personais',
    galeriaPrimeiro: 'Título atrás de você',
    duvida: ['Serve pra personal?', 'Serve. Você explica o exercício e pede o que quer na tela: o músculo que trabalha, o erro e o certo lado a lado, o título grande. A IA monta no tempo da fala.'],
    nome: 'Personal',
    ideias: [
      { pergunta: 'Joelho pode passar da ponta do pé?', fala: 'você explica o agachamento', tela: 'certo e errado lado a lado, o certo com selo' },
      { pergunta: 'Por que dói no dia seguinte?', fala: 'você explica o músculo', tela: 'o músculo destacado no corpo enquanto você fala' },
      { pergunta: 'Quantas vezes por semana?', fala: 'você responde por objetivo', tela: 'as opções em cartões' },
      { pergunta: 'Treino de 15 minutos em casa', fala: 'você demonstra', tela: 'a lista com o tempo de cada exercício' },
    ],
    regra: 'Sem promessa de resultado em prazo; seu nome e CREF na tela. O Modo Editor já edita assim.',
  },
  {
    slug: 'professor',
    selo: 'Pra quem dá aula e grava conteúdo',
    titulo: ['A IA edita as suas aulas', 'enquanto você ensina.'],
    frase: 'Você grava a aula de uma vez. A IA corta os erros, legenda, alterna o enquadramento e coloca as ilustrações no tempo da sua fala.',
    publico: 'Quem ensina',
    galeriaPrimeiro: 'Legenda que acompanha',
    aulas: true,
    nome: 'Professor',
    ideias: [
      { pergunta: 'A aula inteira, sem os erros', fala: 'você grava de uma vez', tela: 'as pausas e as repetições somem; a fala fica limpa' },
      { pergunta: 'O conceito aparece quando você explica', fala: 'você explica como em sala', tela: 'a ilustração entra ao seu lado no tempo da fala' },
      { pergunta: 'Título com a dúvida do aluno', fala: 'você responde', tela: 'a pergunta vira título grande' },
      { pergunta: 'Cortes para o Reels', fala: 'você grava a aula longa', tela: 'a IA tira os melhores trechos em 9:16' },
    ],
    regra: 'Seu nome e a escola ou curso na tela.',
  },
];

export const nichoPorSlug = (p?: string | null): Nicho => nichos.find(n => n.slug === (p || '').toLowerCase()) ?? nichoPadrao;
