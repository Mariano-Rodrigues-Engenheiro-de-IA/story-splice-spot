/* Catálogo de Estilos do Modo Editor (17/11/2026). Biblioteca de estilos de EDIÇÃO (não de produção de vídeo):
   a pessoa vê o exemplo, toca em "Usar", copia o prompt e manda para a IA junto com o vídeo. Os estilos são camadas
   que se misturam (ex.: troca de fundo + motion design). O Dark tem variações.

   Regras dele (17/11): nome genérico (sem cor nem objeto: "Ilustração 3D", não "estúdio roxo com iPhone"), nada de
   explicar demais na página; o texto que explica vai dentro do prompt.

   REGRA ("ele tem que funcionar"): um estilo só aparece para o público depois de TESTADO numa instalação limpa, só com
   o que o aluno recebe, editando uma gravação que não é a do exemplo. Enquanto `testado` for false ele só aparece com
   ?previa no endereço.

   Estilo novo: uma ficha abaixo + em public/videos/catalogo/ os arquivos <id>.mp4 (6-14 s sem som, 360x640),
   <id>-som.mp4 (o mesmo com som, 720x1280) e <id>.webp (capa). A skill precisa da ficha com o mesmo nome em
   biblioteca/estilos-catalogo/. */

export type GrupoEstilo = 'voce' | 'dark';

/** 11/12/2026 (ele): dois catálogos. 'geral' = /catalogo, o de sempre (quem comprou na Kiwify), com todos os estilos de
    antes do dentista; 'odonto' = /dentista/estilos, o do produto atualizado (Wiven), só de dentista. */
export type AreaCatalogo = 'geral' | 'odonto';
export const noCatalogo = (e: Estilo, area: AreaCatalogo) => area === 'odonto' ? !e.oculto : !e.id.startsWith('dent-');

export const gruposEstilo: { id: GrupoEstilo; nome: string }[] = [
  { id: 'voce', nome: 'Você aparece' },
  { id: 'dark', nome: 'Dark' },
];

/** exemplo: id do vídeo curto em public/videos/catalogo/ (aparece na janela do Usar quando o tipo é escolhido) */
export type Variante = { id: string; nome: string; instrucao: string; exemplo?: string };

/** As IAs que fazem o estilo (ícones de app no cartão). */
export type IA = 'claude' | 'chatgpt' | 'muse' | 'flow';

/** Estilo feito FORA do Modo Editor (Muse, Flow): o "Usar" mostra o passo a passo e o prompt para colar lá. */
export type Fora = { onde: string; link: string; passos: string[]; prompt: string; dica?: string;
  /** vídeo pronto que a pessoa pode baixar e postar (10/12, ele: quem comprou tem o direito de usar) */
  baixar?: { arquivo: string; nome: string } };

export type Estilo = {
  id: string;
  /** IAs que fazem o estilo; sem isso = Claude ou ChatGPT com o Modo Editor */
  ias?: IA[];
  fora?: Fora;
  /** tem o vídeo, mas o Modo Editor ainda não faz igual (a receita ainda não passou no teste): cartão sem "Usar" */
  emBreve?: boolean;
  /** fora do catálogo odonto (/dentista/estilos); no geral (/catalogo) aparece */
  oculto?: boolean;
  nome: string;
  grupo: GrupoEstilo;
  /** o que a IA tem que fazer, em palavras simples (vai dentro do prompt) */
  instrucao: string;
  variantes?: Variante[];
  /** false = ainda sem vídeo de exemplo: o cartão aparece como "Em breve" (sem Usar) */
  temExemplo: boolean;
  testado: boolean;
  novo?: boolean;
  /** os vídeos do estilo (a SEÇÃO), o primeiro é o melhor e é a capa do cartão. Cada um tem um CÓDIGO que vai no prompt:
      o Modo Editor liga o código à receita exata daquele vídeo (biblioteca/estilos-catalogo/codigos.md). Arquivos em
      public/videos/catalogo/<id>.mp4 (loop), <id>-som.mp4 e <id>.webp. */
  exemplos: Exemplo[];
};

/** Um vídeo do catálogo. O código é PERMANENTE (não reaproveite um código para outro vídeo). Cada exemplo é uma gravação
    DIFERENTE (regra dele, 20/11): nunca dois trechos do mesmo vídeo, nem no mesmo estilo. */
export type Exemplo = { id: string; codigo: string; titulo: string; formato?: '9:16' | '16:9' };

export const estilos: Estilo[] = [
  // ───────── 10/12/2026 (ele): por enquanto o catálogo é SÓ de dentista. Cada estilo diz a IA que faz ("ias"); os que
  // o Claude/ChatGPT não fazem (procedimento em 3D, foto animada) são feitos no Muse ou no Flow e trazem o passo a passo
  // ("fora"). Os prompts do Muse são os dos testes que passaram (9/12, dentista/muse/MODELO-VIDEO-CLINICA.md).
  {
    id: 'dent-implante-3d',
    nome: 'Procedimento em 3D',
    grupo: 'voce',
    ias: ['muse'],
    instrucao: '',
    temExemplo: true,
    exemplos: [{ id: 'dent-implante-3d', codigo: 'MUS-01', titulo: 'Implante: parafuso, pilar e coroa' }],
    testado: true,
    novo: true,
    fora: {
      onde: 'Muse',
      link: 'https://muse.ai',
      passos: [
        'Entre no site muse.ai (ou no app Muse, da Meta) e crie a sua conta.',
        'Toque em "Copiar prompt" aqui embaixo.',
        'Cole na conversa do Muse e envie. Em poucos minutos o vídeo de 10 segundos fica pronto para baixar.',
      ],
      prompt: 'Gera agora, sem me perguntar nada, um vídeo vertical 9:16 de 10 segundos para o Instagram de um dentista. Estilo: animação 3D realista de material odontológico, fundo cinza-claro liso, luz de estúdio suave, sem pessoa, sem rosto, sem texto na tela e sem música. Uma cena só, com a câmera parada, vista de lado, mostrando um corte da gengiva rosa e do osso da mandíbula com um espaço vazio onde falta um dente, entre dois dentes naturais. Siga esta ordem exata: (1) de 0 a 3 segundos, um parafuso de implante de titânio prateado desce girando e entra no osso; (2) de 3 a 6 segundos, um pilar de metal se encaixa em cima do parafuso; (3) de 6 a 10 segundos, uma coroa branca de porcelana desce e encaixa no pilar, ficando alinhada com os dois dentes vizinhos. Não mude o ângulo da câmera, não corte para outra cena e não mostre a boca inteira.',
      dica: 'Funciona melhor com UMA cena, câmera parada e a ordem em segundos, como está no prompt. Implante e restauração de cárie saem bem nesse estilo. Para lente de contato, use os estilos "Lentes de contato".',
    },
  },
  {
    id: 'dent-explicacao',
    nome: 'Explicação: implante dentário',
    grupo: 'voce',
    ias: ['muse'],
    instrucao: '',
    temExemplo: true,
    // 10/12: troca pelo v3 (50 s, sem o chamado "comenta modo editor" do fim), com o vídeo pronto para baixar
    exemplos: [{ id: 'dent-explicacao', codigo: 'MUS-02', titulo: 'Como funciona o implante' }],
    testado: true,
    novo: true,
    fora: {
      onde: 'Muse',
      link: 'https://muse.ai',
      passos: [
        'Quer postar já? Baixe o vídeo pronto aqui embaixo: ele é seu para usar no seu perfil, sem pagar nada a mais.',
        'Quer um vídeo seu, no mesmo estilo? Entre no site muse.ai (ou no app Muse, da Meta) e crie a sua conta.',
        'Copie o prompt e cole no Muse. A voz e as imagens 3D são feitas pelo próprio Muse.',
        'Para mudar o texto, você tem três jeitos: troque você mesmo a narração entre aspas; ou peça ao Muse "muda o roteiro para falar de clareamento" (ou outro tratamento); ou escreva o seu roteiro do zero e cole no lugar.',
        'Se a montagem parar por muitos minutos, mande: "A montagem parece travada. Termina o vídeo e me mostra aqui."',
      ],
      prompt: 'Gera agora, sem me perguntar nada, um vídeo EXPLICATIVO para o Instagram de um dentista, vertical 9:16, entre 48 e 55 segundos. Neste vídeo NÃO tem dentista, NÃO tem paciente e ninguém encenando: uma narração explica o tema e, por cima, passam vídeos curtos que mostram exatamente o que a voz fala naquele momento. Tudo em animação 3D realista de material odontológico, fundo claro de consultório, luz de estúdio, sem texto na tela e sem legenda. VOZ: masculina, natural, ritmo de vídeo de Reels, animada e firme, sem pausas longas. CORTES: troca de imagem a cada 3 segundos, nunca mais de 4 segundos na mesma cena. MOVIMENTO: todos os visuais são vídeo com movimento o tempo todo (câmera se aproximando, girando ou o objeto se mexendo); nenhuma imagem parada, nunca congelar, desacelerar nem câmera lenta; se um clipe for curto, coloque outro clipe em vez de esticar. NARRAÇÃO, exatamente este texto, sem trocar nenhuma palavra: "Como funciona o implante dentário? Olha só: quando você perde um dente, não é só o sorriso que muda. O osso ali embaixo começa a diminuir, porque fica sem a raiz. O implante entra justamente no lugar dessa raiz: é um pino de titânio colocado dentro do osso, com anestesia, num procedimento planejado antes pela tomografia. É ela que mostra se você tem osso suficiente e onde o pino pode entrar com segurança. Se faltar osso, às vezes precisa de enxerto antes. Depois da colocação, o osso precisa grudar nesse pino. Essa fase se chama osseointegração e pode levar algumas semanas ou meses, dependendo do caso. Só depois vem a parte de cima: o dente novo, feito sob medida para combinar com os outros. Resumindo: primeiro planeja, depois coloca o pino, espera o osso fixar e, por fim, encaixa o dente novo." VISUAIS, 16 clipes nesta ordem, cada um entrando quando a voz fala daquilo: (1) dente 3D girando sobre uma base de vidro com um ponto de interrogação de luz; (2) um dente se soltando da gengiva; (3) corte lateral do osso, câmera descendo até o espaço sem raiz e o osso afinando; (4) pino de implante de titânio brilhante girando no ar; (5) o pino descendo e entrando no osso no corte lateral; (6) tela de computador no consultório com a tomografia 3D do crânio girando; (7) linha de luz azul medindo a altura do osso no corte lateral; (8) close do pino dentro do osso, câmera passando de lado; (9) grânulos de enxerto preenchendo o osso em volta do pino; (10) o osso crescendo e abraçando as roscas do pino; (11) pilar de metal se encaixando em cima do pino; (12) coroa branca flutuando e descendo até o pilar; (13) a coroa encaixada entre os dentes vizinhos; (14) corte lateral com pino, pilar e coroa juntos, câmera girando; (15) o pino firme no osso, câmera se afastando; (16) arcada completa com o dente novo, câmera se afastando. Junte tudo num vídeo só, só com a narração, sem música.',
      dica: 'Antes de postar, leia a narração: ela tem que valer para a sua clínica (prazo e enxerto variam de caso a caso). Quer legenda? Mande o vídeo para o Modo Editor e peça a legenda.',
      baixar: { arquivo: '/videos/catalogo/baixar/explicacao-implante-dentario.mp4', nome: 'explicacao-implante-dentario.mp4' },
    },
  },
  {
    id: 'dent-implante-real',
    nome: 'Implante do começo ao fim',
    grupo: 'voce',
    ias: ['muse'],
    instrucao: '',
    temExemplo: true,
    // 15/12 (ele): o vídeo do implante em macro real (feito para a Lumini), SEM a marca da clínica e cortado em "pode durar a
    // vida toda". testado: false até (1) a cena da escova sair no Muse e (2) o prompt passar num teste no Muse.
    exemplos: [{ id: 'dent-implante-real', codigo: 'MUS-06', titulo: 'O implante do começo ao fim, na boca real' }],
    testado: false,
    novo: true,
    fora: {
      onde: 'Muse',
      link: 'https://muse.ai',
      passos: [
        'Quer postar já? Baixe o vídeo pronto aqui embaixo: ele é seu para usar no seu perfil, sem pagar nada a mais.',
        'Quer um vídeo seu, no mesmo estilo? Entre no site muse.ai (ou no app Muse, da Meta) e crie a sua conta.',
        'Na conversa do Muse, toque no clipe e anexe o vídeo que você baixou aqui: ele é a referência do estilo.',
        'Copie o prompt, cole junto com o vídeo e envie. O Muse faz as cenas, junta tudo e confere sozinho.',
        'Para outro tratamento, peça ao Muse "muda o roteiro e as cenas para falar de clareamento" (ou outro tratamento), ou troque você mesmo a narração entre aspas.',
        'Se a montagem parar por muitos minutos, mande: "A montagem parece travada. Termina o vídeo e me mostra aqui."',
      ],
      prompt: 'Gera agora, sem me perguntar nada, um vídeo NOVO do zero (não anima imagem) para o Instagram de um dentista: vertical 9:16, cerca de 1 minuto, narrado, explicando o implante dentário do começo ao fim. ESTILO, igual ao vídeo que eu anexei: macro realista dentro de uma boca de verdade (dentes, gengiva e brilho de saliva reais, luz quente de estúdio, fundo escuro), alternando com cenas curtas de uma paciente real; UM estilo só do começo ao fim, nada de desenho nem de corte 3D de mentira. CÂMERA EM TRIPÉ, PARADA, sem tremor e sem ficar avançando: o movimento vem da AÇÃO de cada cena (uma peça encaixa, a gengiva fecha, o osso cresce, a pessoa ri). Um corte a cada 2 ou 3 segundos. A MESMA boca (mesmos dentes vizinhos, mesma gengiva, mesmo ângulo) em todas as cenas de boca e a MESMA mulher (uns 45 anos, cabelo castanho ondulado, blusa verde-oliva) em todas as cenas de pessoa. CENAS, nesta ordem, cada uma entrando quando a voz fala daquilo: (1) uma coroa de porcelana desce e encaixa no pilar entre dois dentes; (2) a câmera desliza devagar pela arcada; (3) a coroa sobe de volta, como um vídeo rebobinando; (4) um dente natural sobe e sai da gengiva mostrando as raízes e deixa o buraco; (5) a gengiva no lugar do dente vai afundando; (6) a mulher, num bar com amigos, ri e cobre a boca com a mão; (7) um dente natural e um implante de titânio girando lado a lado sobre uma mesa escura; (8) a tomografia 3D da mandíbula girando no monitor do consultório; (9) uma linha dourada medindo a altura do osso no corte da tomografia; (10) ela na cadeira do dentista fecha os olhos e relaxa; (11) ela abre os olhos e sorri, calma; (12) a gengiva se abre num pequeno acesso; (13) a broca prepara o osso; (14) o implante desce girando e entra no lugar da raiz; (15) a gengiva cicatriza em volta da tampa do implante; (16) raio-X no monitor: o osso enche a sombra em volta das roscas; (17) a tampa de cicatrização sai; (18) o pilar encaixa; (19) a coroa desce e encaixa; (20) close do sorriso dela se abrindo; (21) ela morde uma maçã na cozinha; (22) ela conversa e ri no bar; (23) a câmera desliza pelos dentes vizinhos inteiros; (24) o raio-X aproxima do osso alto em volta do implante; (25) uma escova macia, do tamanho real, escova o dente novo; (26) ela abre os braços rindo num parque. NARRAÇÃO: voz masculina brasileira, natural e corrida de Reels, sem pausas longas, falando EXATAMENTE: "Sabe como um dente perdido volta pro lugar? Firme como se fosse seu? Olha isso aqui. Quando um dente sai, não fica só o buraco. Sem a raiz, o osso ali vai perdendo volume e muita gente passa a esconder o sorriso. O implante resolve isso substituindo a raiz. Primeiro, a tomografia mostra se tem osso suficiente pra ele. No dia, a anestesia deixa tudo dormente e você não sente dor. O dentista abre um pequeno acesso na gengiva e prepara o osso. Aí entra o implante, um pino de titânio, no lugar da raiz. E agora vem a parte mais incrível. Em alguns meses, o osso cresce e se une ao implante. É a osseointegração. Com tudo firme, encaixa o pilar e por cima a coroa feita sob medida pra você. O resultado? Um dente fixo, que não sai do lugar, pra você mastigar, falar e sorrir sem medo. Sem desgastar os dentes vizinhos e ainda ajudando a preservar o osso. Com os cuidados certos, ele pode durar a vida toda." SOM: trilha bem baixa por baixo da voz e um clique suave em cada encaixe; nada de brilho, subida ou efeito de desenho animado. O QUE NÃO PODE: câmera tremendo ou avançando sozinha; dente extra, faltando ou deformado; escova gigante; sangue forte; o rosto dela mudando entre as cenas; texto, legenda ou logo. CONFERÊNCIA: antes de me entregar, confere a duração (cerca de 1 minuto), confere a narração palavra por palavra e refaz qualquer cena que tremer, ficar parada ou sair de outro estilo.',
      dica: 'Antes de postar, leia a narração: ela tem que valer para a sua clínica. O vídeo pronto já vem com legenda.',
      baixar: { arquivo: '/videos/catalogo/baixar/implante-do-comeco-ao-fim.mp4', nome: 'implante-do-comeco-ao-fim.mp4' },
    },
  },
  {
    id: 'dent-lente-narrado',
    nome: 'Lentes de contato - narrado',
    grupo: 'voce',
    ias: ['muse'],
    instrucao: '',
    temExemplo: true,
    // 13/12 (ele): estilo do gancho do criativo 1 (estúdio preto, afastador, macro, cortes de 1-2 s), aprovado "muito bom"
    exemplos: [{ id: 'dent-lente-narrado', codigo: 'MUS-04', titulo: 'Lente de contato: como é colocada' }],
    testado: true,
    novo: true,
    fora: {
      onde: 'Muse',
      link: 'https://muse.ai',
      passos: [
        'Quer postar já? Baixe o vídeo pronto aqui embaixo: ele é seu para usar no seu perfil, sem pagar nada a mais.',
        'Quer um vídeo seu, no mesmo estilo? Entre no site muse.ai (ou no app Muse, da Meta) e crie a sua conta.',
        'Na conversa do Muse, toque no clipe e anexe o vídeo que você baixou aqui: ele é a referência do estilo.',
        'Copie o prompt, cole junto com o vídeo e envie. O Muse faz as cenas, junta tudo e confere sozinho.',
        'Para outro tratamento, peça ao Muse "muda o roteiro e as cenas para falar de clareamento" (ou outro tratamento), ou troque você mesmo a narração entre aspas.',
        'Se a montagem parar por muitos minutos, mande: "A montagem parece travada. Termina o vídeo e me mostra aqui."',
      ],
      prompt: 'Gera agora, sem me perguntar nada, um vídeo NOVO do zero (não anima imagem) para o Instagram de um dentista: vertical 9:16, cerca de 1 minuto, narrado, sobre lente de contato dental. ESTILO, igual ao vídeo que eu anexei: pessoa real hiper-realista em estúdio com fundo preto, afastador de boca preto, closes macro extremos dentro da boca real mostrando o procedimento acontecendo, reações expressivas (olhos arregalados, sorriso, piscada, virar o rosto), câmera sempre em movimento, um corte a cada 1 ou 2 segundos e nenhum plano parado por mais de 2 segundos. Gera várias cenas e junta tudo num vídeo só, com a MESMA mulher (uns 35 anos, cabelo escuro, camiseta preta), os MESMOS dentes, mesma luz e mesmo ângulo de boca em todas as cenas. CENAS, cada uma mostrando exatamente o que a voz fala naquele momento: ela chega de afastador com os olhos arregalados; macro dos dentes da frente de cima amarelados e com bordas lascadas, câmera deslizando de lado; o rosto dela com uma arcada digital de luz azul sobre os dentes (planejamento digital); macro do dente sendo levemente desgastado na frente; malha digital de escaneamento passando sobre os dentes; lâminas finíssimas de porcelana girando no ar sobre fundo preto (laboratório); gel azul sobre o dente; as lâminas encaixando uma a uma; luz azul acendendo sobre cada lente; a arcada inteira branca natural brilhando, câmera passando de um lado ao outro; ela pisca, sorri e vira o rosto; tira o afastador e mostra o sorriso com a câmera se afastando. NARRAÇÃO: voz masculina brasileira, rápida e animada de Reels, sem pausas longas, falando EXATAMENTE: "Sabe como a lente de contato dental é colocada? Olha só. Primeiro, o dentista avalia o sorriso: cor, formato e tamanho de cada dente. Depois vem o planejamento digital, onde dá pra ver como o sorriso pode ficar antes de começar. Em muitos casos, o dente recebe um preparo mínimo, bem superficial, só pra lente encaixar sem ficar volumosa. Aí é feito o escaneamento, e o laboratório produz cada lâmina de porcelana sob medida, finíssima, quase da espessura de uma lente de contato. Na colagem, o dente é limpo, recebe um gel que prepara a superfície, e a lente é posicionada com um cimento especial. Uma luz azul endurece o cimento em segundos. No final, o dentista faz o acabamento e confere a mordida. O resultado depende de cada caso, e só uma avaliação mostra se a lente é indicada pra você." Trilha baixa por baixo da voz e um clique em cada encaixe. O QUE NÃO PODE: luva ou mão de dentista; dente extra, faltando ou deformado; o rosto mudando entre as cenas; texto, legenda ou logo. CONFERÊNCIA: antes de me entregar, confere a duração (cerca de 1 minuto), compara com o vídeo anexado, confere a narração palavra por palavra e refaz qualquer cena que não estiver no mesmo nível.',
      dica: 'Antes de postar, leia a narração: ela tem que valer para a sua clínica. Quer legenda? Mande o vídeo para o Modo Editor e peça a legenda.',
      baixar: { arquivo: '/videos/catalogo/baixar/lente-de-contato-narrado.mp4', nome: 'lente-de-contato-narrado.mp4' },
    },
  },
  {
    id: 'dent-lente-trilha',
    nome: 'Lentes de contato - sem narração',
    grupo: 'voce',
    ias: ['muse'],
    instrucao: '',
    temExemplo: true,
    // 13/12 (ele): estilo do gancho do criativo 1 (estúdio preto, afastador, macro, cortes de 1-2 s), aprovado "muito bom"
    exemplos: [{ id: 'dent-lente-trilha', codigo: 'MUS-05', titulo: 'Lente de contato do começo ao fim' }],
    testado: true,
    novo: true,
    fora: {
      onde: 'Muse',
      link: 'https://muse.ai',
      passos: [
        'Quer postar já? Baixe o vídeo pronto aqui embaixo: ele é seu para usar no seu perfil, sem pagar nada a mais.',
        'Quer um vídeo seu, no mesmo estilo? Entre no site muse.ai (ou no app Muse, da Meta) e crie a sua conta.',
        'Na conversa do Muse, toque no clipe e anexe o vídeo que você baixou aqui: ele é a referência do estilo.',
        'Copie o prompt, cole junto com o vídeo e envie. O Muse faz as cenas, junta tudo e confere sozinho.',
        'Para outro tratamento, peça ao Muse "faz o mesmo vídeo mostrando o clareamento" (ou outro tratamento).',
        'Se a montagem parar por muitos minutos, mande: "A montagem parece travada. Termina o vídeo e me mostra aqui."',
      ],
      prompt: 'Gera agora, sem me perguntar nada, um vídeo NOVO do zero (não anima imagem) para o Instagram de um dentista: vertical 9:16, no mínimo 30 segundos, SEM narração, só trilha, mostrando a lente de contato dental do começo ao fim. ESTILO, igual ao vídeo que eu anexei: pessoa real hiper-realista em estúdio com fundo preto, afastador de boca preto, closes macro extremos dentro da boca real mostrando o procedimento acontecendo, reações expressivas (olhos arregalados, sorriso, piscada, virar o rosto), câmera sempre em movimento, um corte a cada 1 ou 2 segundos e nenhum plano parado por mais de 2 segundos. Gera várias cenas e junta tudo num vídeo só, com a MESMA mulher (uns 35 anos, cabelo escuro, camiseta preta), os MESMOS dentes, mesma luz e mesmo ângulo de boca em todas as cenas. CENAS, nesta ordem: ela chega de afastador com os olhos arregalados, câmera avançando rápido até o rosto; macro dos dentes da frente de cima amarelados e com bordas lascadas; câmera girando em volta da arcada; macro do dente sendo levemente desgastado na frente; lâminas finíssimas de porcelana flutuando e encaixando uma a uma na frente dos dentes; luz azul acendendo sobre cada lente; a arcada inteira branca natural brilhando, câmera passando de um lado ao outro; ela pisca, sorri e vira o rosto; tira o afastador e puxa os lábios com os dedos mostrando o sorriso; câmera se afasta com ela sorrindo. SOM: trilha cinematográfica envolvente, com batidas marcando os cortes e um clique em cada encaixe. O QUE NÃO PODE: luva ou mão de dentista; dente extra, faltando ou deformado; o rosto mudando entre as cenas; texto, legenda ou logo. CONFERÊNCIA: antes de me entregar, confere a duração (30 segundos ou mais), compara com o vídeo anexado e refaz qualquer cena que não estiver no mesmo nível.',
      dica: 'Como toda IA, às vezes uma cena sai errada: peça ao Muse para refazer só aquela cena.',
      baixar: { arquivo: '/videos/catalogo/baixar/lente-de-contato-trilha.mp4', nome: 'lente-de-contato-trilha.mp4' },
    },
  },
  {
    id: 'dent-foto-animada',
    nome: 'Sua foto ganha vida',
    grupo: 'voce',
    ias: ['muse'],
    instrucao: '',
    temExemplo: true,
    exemplos: [{ id: 'dent-foto-animada', codigo: 'MUS-03', titulo: 'A dentista acena e mostra o consultório' }],
    testado: true,
    novo: true,
    fora: {
      onde: 'Muse',
      link: 'https://muse.ai',
      passos: [
        'Entre no site muse.ai (ou no app Muse, da Meta) e crie a sua conta.',
        'Na conversa, toque no clipe e anexe uma foto SUA no consultório, de frente, do peito para cima.',
        'Copie o prompt, cole junto com a foto e envie. Troque o gesto se quiser (por exemplo, "mostra o polegar para cima").',
      ],
      prompt: 'Anima esta foto que eu mandei, sem me perguntar nada e sem mudar o rosto, a roupa nem o consultório: vídeo vertical 9:16, 8 segundos, câmera parada. A mesma pessoa da foto sorri, levanta a mão direita e acena para a câmera, depois aponta com o dedo para a cadeira odontológica atrás e volta a olhar para a câmera sorrindo. Ela não fala nada. Sem texto na tela e sem música.',
      dica: 'Use só foto sua ou da sua equipe, com autorização. Nunca anime foto de paciente.',
    },
  },
  {
    id: 'dent-antes-depois',
    nome: 'Antes e depois',
    grupo: 'voce',
    ias: ['claude', 'chatgpt'],
    instrucao: 'vídeo de antes e depois do sorriso a partir das fotos do caso que eu vou te mandar: as fotos de antes e depois alinhadas sem alterar nada nelas, a análise dos dentes com linhas e marcações elegantes, a transformação e, no fim, o nome da minha clínica. O paciente aparece sem os olhos (só do nariz para baixo). Me pergunte o procedimento e o nome da clínica.',
    temExemplo: true,
    // 10/12: corrigido (sem olhos, encaixe pelos dentes, cartão) e aprovado no reteste de aluno
    exemplos: [{ id: 'antes-e-depois-dentes', codigo: 'ANT-04', titulo: 'Lentes: o sorriso antes e depois' }],
    testado: true,
  },
  {
    id: 'dent-dente-3d',
    nome: 'O dente por dentro, em 3D',
    grupo: 'voce',
    ias: ['claude', 'chatgpt'],
    instrucao: 'eu gravo explicando um tratamento e, quando eu falo do dente, aparece um dente em 3D realista na metade de cima da tela (eu fico embaixo), mostrando por dentro o que eu explico (esmalte, dentina, nervo, cárie), com etiquetas curtas nas partes, sem cobrir o meu rosto.',
    temExemplo: true,
    // 10/12: teste de aluno REPROVOU (enquadramento apertado no modo metade, visual diferente, sem peça de cárie): Em breve
    emBreve: true,
    exemplos: [{ id: 'dent-dente-3d', codigo: 'I3D-04', titulo: 'A cárie por dentro do dente' }],
    testado: true,
  },
  {
    id: 'dent-lente-por-lente',
    nome: 'Lente por lente',
    grupo: 'voce',
    ias: ['flow', 'claude', 'chatgpt'],
    instrucao: '',
    temExemplo: true,
    emBreve: true,
    exemplos: [{ id: 'dent-lente-por-lente', codigo: 'LEN-01', titulo: 'As lentes encaixando uma a uma' }],
    testado: true,
  },
  {
    id: 'dent-analise-sorriso',
    nome: 'Análise do sorriso',
    grupo: 'voce',
    ias: ['claude', 'chatgpt'],
    instrucao: '',
    temExemplo: true,
    emBreve: true,
    exemplos: [{ id: 'dent-analise-sorriso', codigo: 'ANT-06', titulo: 'Escâner, análise e transformação' }],
    testado: true,
  },
  {
    id: 'dent-escaner',
    nome: 'Do escâner ao sorriso',
    grupo: 'voce',
    ias: ['flow', 'claude', 'chatgpt'],
    instrucao: '',
    temExemplo: true,
    emBreve: true,
    exemplos: [{ id: 'dent-escaner', codigo: 'ANT-07', titulo: 'O caso contado do escâner ao resultado' }],
    testado: true,
  },

  // 20/11 (ele): todos lado a lado; cada estilo é uma SEÇÃO com os vídeos dele; cada vídeo tem um código.
  // REGRAS dele para os exemplos: só vídeo BOM e aprovado; cada exemplo é uma gravação diferente (nunca o mesmo vídeo em
  // dois lugares) e de preferência com roupa diferente; nunca ele duplicado na tela; sem bom exemplo = "Em breve".
  // O primeiro vídeo de cada estilo é a CAPA (o melhor).
  {
    id: 'documentario',
    oculto: true,
    nome: 'Documentário',
    grupo: 'dark',
    instrucao: 'ninguém aparece, só a narração. Uma mesa de investigador vista de cima, com papéis datilografados, objetos e um fio vermelho ligando tudo: a câmera passeia pela mesa sem cortar, e cada palavra importante é datilografada, circulada ou carimbada na hora em que é falada. No fim, a câmera recua e mostra a mesa inteira.',
    temExemplo: true,
    exemplos: [{ id: 'documentario', codigo: 'DOC-01', titulo: 'A história da IA' }],
    testado: true,
    novo: true,
  },
  {
    id: 'motion-3d',
    oculto: true,
    nome: 'Motion 3D',
    grupo: 'dark',
    instrucao: 'ninguém aparece, só a narração. Tudo o que é falado vira um objeto 3D grande e brilhante na cor da minha marca, num estúdio claro, um virando o outro no ritmo da fala e com a câmera sempre em movimento. Os objetos são criados do zero para o meu assunto e para o que o meu público precisa (me pergunte a minha profissão, o meu público, a cor da marca e o formato antes de começar).',
    temExemplo: true,
    // capa = o criativo 14 ("esse vídeo inteiro foi feito com IA"), o melhor (pedido dele 20/11)
    exemplos: [
      { id: 'motion-3d-c14', codigo: 'M3D-02', titulo: 'Estúdio roxo com vidro e telas' },
      { id: 'motion-3d', codigo: 'M3D-01', titulo: 'Estúdio claro na cor da marca' },
    ],
    testado: true,
    novo: true,
  },
  {
    // 25/11 (ele): o Reels "Rolando a tela" (Google Flow + 3D). Nome dele: Google Flow (antes Claude + Google Flow) (imagens e vídeos em transições
    // rápidas). Liberado na página por pedido dele antes do kit: o Modo Editor aprende este código na versão 1.8.
    id: 'google-flow',
    oculto: true,
    nome: 'Google Flow',
    grupo: 'voce',
    instrucao: 'eu falo para a câmera e, a cada frase, imagens e vídeos realistas do que eu digo entram em transições rápidas: ora eu apareço em tela cheia, ora a tela se divide, com a cena em cima e eu embaixo. A câmera entra de uma cena na outra sem corte (pelo olho, pela tela do celular, pela porta), e a palavra que eu falo vira a própria coisa. Se eu ensinar um passo a passo, cada passo abre com o número e a minha tela gravada. Me diga quais imagens faltam antes de começar (eu mando, você gera no Google Flow com a minha conta ou busca em banco gratuito).',
    temExemplo: true,
    exemplos: [{ id: 'google-flow', codigo: 'GFL-01', titulo: 'Cada frase vira uma cena' }],
    testado: true,
    novo: true,
  },
  {
    id: 'ilustracao-3d',
    oculto: true,
    nome: 'Ilustração 3D',
    grupo: 'voce',
    instrucao: 'quando eu citar um objeto, um produto ou uma parte do corpo, aparece uma ilustração 3D realista dele na tela, no momento em que eu falo, sem cobrir o meu rosto.',
    temExemplo: true,
    exemplos: [
      // 20/11: o criativo 10 (I3D-02, órbita) foi para a Troca de fundo (pedido dele); nunca o mesmo vídeo em dois estilos
      { id: 'ilustracao-3d-c09', codigo: 'I3D-03', titulo: 'Corpo humano em 3D realista' },
    ],
    testado: true,
  },
  {
    id: 'antes-e-depois',
    oculto: true,
    nome: 'Antes e depois',
    grupo: 'voce',
    instrucao: 'vídeo de antes e depois do meu procedimento (estética, odontologia, corpo): as fotos de antes e depois alinhadas sem alterar nada nelas, a análise do rosto ou da região com linhas e marcações elegantes, a transformação e, no fim, o nome da minha clínica. Me pergunte o procedimento, as regiões tratadas e o nome da clínica.',
    temExemplo: true,
    // 20/11 (ele): tudo de estética no mesmo lugar, todos os aprovados (rosto, perfil, dentes, corpo)
    exemplos: [
      { id: 'antes-e-depois-rosto', codigo: 'ANT-01', titulo: 'Rosto: análise e transformação' },
      { id: 'antes-e-depois-perfil', codigo: 'ANT-02', titulo: 'Perfil: linha do contorno' },
      { id: 'antes-e-depois-trailer', codigo: 'ANT-03', titulo: 'Rosto: trailer por região' },
      { id: 'antes-e-depois-dentes', codigo: 'ANT-04', titulo: 'Dentes: lentes' },
      { id: 'antes-e-depois-corpo', codigo: 'ANT-05', titulo: 'Corpo: criolipólise' },
    ],
    testado: true,
    novo: true,
  },
  {
    id: 'youtube',
    oculto: true,
    nome: 'YouTube',
    grupo: 'voce',
    instrucao: 'vídeo para o YouTube (16:9): cortes nas pausas e nos erros, zoom no rosto com ritmo, painéis e textos que mostram o que eu explico, efeitos sonoros suaves e uma abertura que prende. Me ajude também com título, capa e capítulos.',
    temExemplo: true,
    exemplos: [{ id: 'youtube-01', codigo: 'YT-01', titulo: 'O CapCut morreu?', formato: '16:9' }],
    testado: true,
    novo: true,
  },
  {
    id: 'aula',
    oculto: true,
    nome: 'Aula',
    grupo: 'voce',
    instrucao: 'aula gravada (16:9): edição calma, cortes nas pausas e nos erros, painéis com os passos e os termos explicados ao lado de mim, sem pressa e sem efeito chamativo.',
    temExemplo: true,
    exemplos: [
      { id: 'aula-clone', codigo: 'AUL-01', titulo: 'Aula com painéis ao lado', formato: '16:9' },
      { id: 'aula-boas-vindas', codigo: 'AUL-02', titulo: 'Aula de boas-vindas', formato: '16:9' },
    ],
    testado: true,
    novo: true,
  },
  {
    id: 'troca-de-fundo',
    nome: 'Troca de fundo',
    grupo: 'voce',
    instrucao: 'troque o fundo atrás de mim por um cenário bonito e realista, sem mexer na minha imagem, e mostre a troca acontecendo na tela: o fundo se desfaz em quadradinhos e vira o cenário novo. Se eu não disser qual cenário, me mostre 3 opções antes.',
    temExemplo: true,
    // 20/11 (ele): o exemplo tem de MOSTRAR a troca na hora (o quarto pronto, FUN-02, nem parecia troca e saiu)
    exemplos: [
      { id: 'troca-de-fundo-c10', codigo: 'FUN-01', titulo: 'Parede branca vira estúdio na hora' },
      { id: 'troca-de-fundo-c13', codigo: 'FUN-03', titulo: 'Troca de cenário em um clique' },
    ],
    testado: true,
  },
  {
    id: 'motion-design',
    nome: 'Motion design',
    grupo: 'voce',
    instrucao: 'enquanto eu falo, aparecem na tela elementos animados em 2D ligados ao que eu digo (textos, ícones, listas, gráficos, setas, passos), nos momentos certos e sem cobrir o meu rosto.',
    temExemplo: true,
    exemplos: [
      { id: 'motion-design', codigo: 'MOT-01', titulo: 'Painéis 2D na fala' },
      { id: 'motion-design-c08', codigo: 'MOT-02', titulo: 'Painéis da IA editando' },
    ],
    testado: true,
  },
  {
    // o id continua "dark" (links de anúncio antigos: /catalogo?estilo=dark); era o tipo "com imagens e vídeos" do Dark
    id: 'dark',
    oculto: true,
    nome: 'Colagem',
    grupo: 'dark',
    instrucao: 'ninguém aparece, só a narração. Tudo o que é narrado aparece em imagens e vídeos, montados em colagem com movimento e com as palavras-chave na tela.',
    temExemplo: true,
    exemplos: [{ id: 'dark', codigo: 'COL-01', titulo: 'Colagem' }],
    testado: true,
  },
  {
    // era o tipo "em desenho" do Dark
    id: 'dark-desenho',
    oculto: true,
    nome: 'Desenho',
    grupo: 'dark',
    instrucao: 'ninguém aparece, só a narração. Tudo o que é narrado vai sendo desenhado na tela, em traço, como se alguém desenhasse a história enquanto ela é contada.',
    temExemplo: true,
    exemplos: [{ id: 'dark-desenho', codigo: 'DES-01', titulo: 'Desenho em traço' }],
    testado: true,
  },
  {
    id: 'clean',
    nome: 'Clean',
    grupo: 'voce',
    instrucao: 'edição limpa e profissional: cortes nas pausas e nos erros, legenda discreta, luz, cor e som ajustados de leve e, só de vez em quando, um elemento simples na tela. Nada espalhafatoso.',
    // 20/11 (ele): o exemplo antigo ficou fraco ("tô todo corcunda"); fica "Em breve" até ele gravar um novo
    temExemplo: false,
    exemplos: [],
    testado: true,
  },
  {
    id: 'imagens-e-videos',
    oculto: true,
    nome: 'Imagens e vídeos',
    grupo: 'voce',
    instrucao: 'quando eu falar de algo que dá para mostrar, entra por cima um vídeo ou uma imagem real daquilo (em tela cheia ou recortado ao meu lado) e depois volta para mim. Busque em bancos gratuitos com licença de uso comercial e anote os créditos.',
    // 20/11 (ele): o exemplo antigo ficou ruim (ele duplicado na bolinha); fica "Em breve" até ele gravar um novo
    temExemplo: false,
    exemplos: [],
    testado: true,
  },
];

export const arquivosEstilo = (id: string) => ({
  loop: `/videos/catalogo/${id}.mp4`,
  som: `/videos/catalogo/${id}-som.mp4`,
  capa: `/videos/catalogo/${id}.webp`,
});

const PREVIA = 'Antes de fazer o vídeo inteiro, me mostre uma prévia de 10 segundos.';

/** O prompt que a pessoa copia: um estilo (no vídeo escolhido, pelo CÓDIGO) ou uma mistura de estilos. */
export function montarPrompt(principal: Estilo, extras: Estilo[], variante?: Variante, codigo?: string): string {
  const cod = codigo ?? principal.exemplos[0]?.codigo;
  const comCodigo = (e: Estilo, c?: string) => `"${e.nome}"${(c ?? e.exemplos[0]?.codigo) ? ` (código ${c ?? e.exemplos[0]?.codigo})` : ''}`;
  if (principal.grupo === 'dark') {
    const v = variante ?? principal.variantes?.[0];
    return [
      `Faça um vídeo no estilo "${principal.nome}${v ? ` (${v.nome.charAt(0).toLowerCase()}${v.nome.slice(1)})` : ''}"${cod ? ` (código ${cod})` : ''} do Catálogo de Estilos do Modo Editor, com a narração que eu vou te mandar.`,
      `Como eu quero: ${principal.instrucao}${v ? ` ${v.instrucao.charAt(0).toUpperCase()}${v.instrucao.slice(1)}` : ''}`,
      PREVIA,
    ].join('\n\n');
  }
  if (extras.length === 0) {
    return [
      `Edite o vídeo que eu vou te mandar no estilo ${comCodigo(principal, cod)} do Catálogo de Estilos do Modo Editor.`,
      `Como eu quero: ${principal.instrucao}`,
      PREVIA,
    ].join('\n\n');
  }
  const todos = [principal, ...extras];
  return [
    `Edite o vídeo que eu vou te mandar misturando estes estilos do Catálogo de Estilos do Modo Editor: ${todos.map((e, k) => comCodigo(e, k === 0 ? cod : undefined)).join(' + ')}.`,
    todos.map(e => `- ${e.nome}: ${e.instrucao}`).join('\n'),
    PREVIA,
  ].join('\n\n');
}
