// Single place to configure the sales page. Leave fields empty until the real values exist.
export type Testimonial = { result: string; quote: string; name: string; handle: string };
/** Depoimento em vídeo (real e autorizado): vídeo vertical em public/videos, com a capa .webp ao lado. */
export type VideoTestimonial = { name: string; role: string; quote: string; video: string; destaque?: boolean; /** vídeo que a pessoa editou com o Modo Editor (aparece junto do depoimento na /pro2) */ resultado?: string };

export const siteConfig = {
  /** Checkout link. Empty = every purchase button scrolls to the offer.
   *  1/12/2026 (decisão dele): a página geral (/) passou a vender pelo checkout da WIVEN (oferta "Modo Editor 97").
   *  O da Kiwify era https://pay.kiwify.com.br/hFsZJIo (para voltar, é só trocar este link e a parcela lá embaixo).
   *  A /pro e a /clone seguem na Kiwify. */
  checkoutUrl: 'https://checkout.wiven.com.br/checkout/cmx2krzyx0vn001oqbwo7wcgi?offer=WZKU8CQ',
  /** Preço da página geral (/). Tem que bater com o checkout acima. 25/11/2026: de R$ 67 para R$ 97 (decisão dele). */
  price: 97,
  /** Página dos profissionais (/pro): oferta de R$ 97 do mesmo produto, com checkout próprio. O pixel é o mesmo. */
  pro: {
    price: 97,
    checkoutUrl: 'https://pay.kiwify.com.br/xNp75vQ',
    /** Parcela de 12x no cartão, lida no checkout da Kiwify em 9/11/2026 ("12x de R$ 10,03", parcelamento com acréscimo). 0 = some a linha. */
    installmentValue: 10.03,
    /** Depoimentos em vídeo só da /pro (o com `destaque` vira a vitrine). Vídeo vazio = não aparece. */
    videoTestimonials: [
      {
        name: 'Karina Guimarães',
        role: 'dona de clínica de estética · aluna do Modo Editor',
        quote: 'Eu tava quebrando a cabeça com vídeo, com edição, e não conseguia. Resultados extraordinários.',
        video: '/videos/depo-esteticista.mp4' as string, // capa: depo-esteticista.webp (vídeo 3:4, mandado pelo WhatsApp em 3/11)
        resultado: '/videos/karina-estria.mp4', // vídeo que ela editou com o Modo Editor (estria, pele em 3D)
        destaque: true,
      },
    ] as VideoTestimonial[],
    /** Prints de WhatsApp de alunos (autorizados), recortados só nos balões, em public/img/prints (9/11/2026). Vazio = não aparece. */
    prints: [
      { src: '/img/prints/print-4.webp', quem: 'Rafael · nutricionista' },
      { src: '/img/prints/print-1.webp', quem: 'Aluno do Modo Editor' },
      { src: '/img/prints/print-5.webp', quem: 'Rafael · nutricionista' },
      { src: '/img/prints/print-2.webp', quem: 'Profissional de marketing' },
      { src: '/img/prints/print-3.webp', quem: 'Aluno do Modo Editor' },
    ] as { src: string; quem: string }[],
  },
  /** Edição feita pela equipe, cobrada por vídeo. É a segunda porta da página: quem não quer editar fala no WhatsApp.
   *  `precoPorVideo` vazio = a página não mostra valor, só "peça o valor no WhatsApp". Ex.: 'a partir de R$ 60 por vídeo'. */
  servico: {
    ativo: true,
    precoPorVideo: '' as string,
    mensagem: 'Oi! Quero saber como funciona a edição por vídeo feita por vocês.',
  },
  /** Página geral (/): preço "de" riscado da Black Friday (11/11/2026); o preço gira dele até `price`. 0 = sem.
   *  25/11/2026: zerado na subida para R$ 97 (era "de R$ 97 por R$ 67"). */
  precoDe: 0,
  /** Preço depois do lançamento (o preço da oferta gira dele até `price`). 0 = sem preço de depois. */
  priceAfterLaunch: 197,
  /** Pós-compra do Modo Editor (upsell e downsell do Modo Clone, com 1 clique da Kiwify).
   *  /obrigado (upsell): a Kiwify manda para cá depois da compra aprovada. No "não", vai para `downsellUrl`.
   *  /ultima-chance (downsell): o mesmo curso por um preço menor. No "não", vai para a área de membros.
   *  `kiwifyCodigo`: o código de cada oferta no gerador de upsell da Kiwify (Produtos → Modo Editor → Configurações →
   *  "Página de obrigado e upsell" → gerador de upsell → Copiar HTML): em id="kiwify-upsell-trigger-XXXXXXX", vai só o XXXXXXX.
   *  Vazio = o botão de aceitar ainda não compra. O preço daqui tem que ser o mesmo da oferta na Kiwify.
   *  `vsl`: o vídeo de vendas (em public/videos), quando for gravado. Vazio = aparece a capa do Modo Clone.
   *  Preços decididos por ele em 13/11/2026: upsell R$ 97 e downsell R$ 67. O código antigo sIdHoBB era de uma oferta de R$ 47 sem downsell. */
  clone: {
    /** `revelarEm`: quantos segundos de recado ASSISTIDO (o vídeo do topo) antes de aparecerem o Sim, as parcelas e o resto
     *  da página (pedido dele, 14/11: pelo menos 30 s sem preço, como o pós-compra da Molise). Quando o recado de verdade
     *  for gravado, dá para trocar pelo segundo em que ele fala da oferta. `revelarMaximo`: plano B, em segundos de página:
     *  se o vídeo não estiver tocando (sem som e sem autoplay, modo pouca energia), mostra tudo mesmo assim. O "não" fica
     *  à vista desde o começo. 0 em `revelarEm` = mostra tudo de cara. */
    /* 16/11: o recado de verdade (2:58, falado pelo clone, editado; master em modo-clone-kiwify/recado-upsell/final).
       revelarEm 30 = o combinado dele (14/11): o Sim e o resto aparecem com uns 30 s de recado. Eu tinha posto 131 (o ponto do
       preço) sem perguntar, e ele assistiu quase até o fim sem ver o botão: NÃO mudar sem o ok dele. */
    upsell: { price: 97, kiwifyCodigo: 'sIdHoBB' as string, vsl: '/videos/clone/recado.mp4' as string, vslPoster: '/videos/clone/recado.webp' as string, revelarEm: 30, revelarMaximo: 30 },
    /* /ultima-chance SEM vídeo (decisão dele, 16/11): oferta só com texto e a capa. installmentValue = a parcela que a Kiwify
       mostra para esta oferta (12x R$ 6,93, conferida em 13/11). */
    downsell: { price: 67, kiwifyCodigo: '88iQ0d2' as string, installmentValue: 6.93 },
    downsellUrl: '/ultima-chance',
    /** Wiven (1/12/2026, em teste ao lado da Kiwify): o funil do Modo Editor lá (Produtos → Modo Editor → Funil de vendas →
     *  Configurações → Script de integração). Quem compra pelo checkout da Wiven chega nestas mesmas páginas com
     *  OCB_FUNNEL_ID no endereço: aí os botões são os da Wiven (um quadro com o Sim e o Não, que ela mesma desenha; o texto
     *  e a cor de cada um se mudam no painel dela, em "Personalizar botões" de cada etapa). Sem isso no endereço, vale a Kiwify.
     *  Medido em 1/12 (px de tela, sem ampliar): o botão "Sim, quero o Modo Clone por R$ 97" tem 269 x 37 e a recusa usa
     *  letra de ~12 px (~6 px por letra) e NÃO quebra de linha: frase mais larga que o quadro vira barra de rolagem. Por
     *  isso a recusa na Wiven tem de ser curta (até ~42 letras); a frase inteira da Kiwify (62 letras, 369 px) não cabe
     *  em celular nenhum. `escala` amplia o quadro inteiro (1,2 deixa o botão com 323 x 44, perto do Sim desta página).
     *  `larguraMinima`: largura de que o conteúdo precisa antes de ampliar; em tela mais estreita a ampliação diminui.
     *  `alturaBotoes`: altura do quadro antes de ampliar (botão + recusa ≈ 85). Vazio em `funilId` = só Kiwify. */
    wiven: { funilId: 'cmx4nu0e9070101ojajwcokgu' as string, alturaBotoes: 96, escala: 1.2, larguraMinima: 300,
      /** 12x da última chance (R$ 67) na Wiven: 67 x 1,4313 / 12 = R$ 7,99 (mesma conta que deu 11,57 para 97, 2,03 para 17 e
       *  3,22 para 27 no checkout dela). Na Kiwify é R$ 6,93 (`downsell.installmentValue`). */
      parcelaDownsell: 7.99 },
    /** /clone (16/11): a página de vendas do Modo Clone, vendido sozinho (link da bio do @mariano_creator e anúncios).
     *  `checkoutUrl`: o link de checkout normal do produto Modo Clone na Kiwify (pay.kiwify.com.br/...). Vazio = o botão
     *  de compra desce até a oferta. 25/11: R$ 147 e 12x de R$ 15,20 (conferidos no checkout aberto); aluno paga R$ 97 no pós-compra e na área de membros (a parcela tem de ser a
     *  que a Kiwify mostra). `vsl`: o vídeo de vendas falado pelo clone (roteiro em
     *  modo-clone-kiwify/ROTEIRO-VENDAS-CLONE-v1.txt); vazio = o vídeo provisório do clone. */
    vendas: { price: 147, installmentValue: 15.2, checkoutUrl: 'https://pay.kiwify.com.br/jsMRGYM' as string, vsl: '' as string, vslPoster: '' as string },
    /** "Pergunte ao clone" na /obrigado: cada dúvida respondida pelo próprio clone em vídeo 9:16 (public/videos/clone, com a
     *  capa .webp ao lado). Sem gastar crédito (decisão dele, 13/11): são frases que o clone já falou na aula 2, recortadas do
     *  bruto D:/aula2clone/bruto/aula2.mp4 (pagar 23,39-28,14 s; tempo 90,08-94,13 s; voz 138,78-143,58 s), conferidas por
     *  transcrição. Vídeo vazio = a pergunta não aparece; nenhuma com vídeo = a página mostra as dúvidas em texto. */
    perguntas: [
      { pergunta: 'Preciso pagar a ferramenta do clone?', video: '/videos/clone/pergunta-pagar.mp4' },
      { pergunta: 'Quanto tempo eu tenho que gravar?', video: '/videos/clone/pergunta-tempo.mp4' },
      { pergunta: 'Fica com a minha voz?', video: '/videos/clone/pergunta-voz.mp4' },
    ] as { pergunta: string; video: string }[],
  },
  /** Conteúdo Automático com Muse (7/12/2026; nasceu como "Modo Muse"): guia do Muse, a IA da Meta, vendido sozinho na /muse.
   *  R$ 47, pagamento único, checkout da Wiven (oferta VO08B77). `pixelId`: pixel próprio do produto (vazio = usa o do Modo
   *  Editor, para não ficar sem pixel). O mesmo pixel vai na Wiven (Integração de pixels do produto), que dispara a compra. */
  muse: {
    price: 47,
    checkoutUrl: 'https://checkout.wiven.com.br/checkout/cmxcsddut044q01q0e92m05ow?offer=VO08B77',
    pixelId: '1906196780372053' as string, // PIXEL - CONTEÚDO AUTOMÁTICO MUSE (portfólio Zaylo, criado em 7/12)
  },
  /** Clube Insta Odonto (21/12/2026): assinatura de R$ 97 por mês, vendida na /clube. Produto separado do curso, no cartão, pela
   *  Wiven (oferta IMNI7F5). O preço tem que bater com o checkout. `vsl`: o vídeo de vendas; vazio = a tela do Clube ocupa o topo.
   *  `procedimentos`: SÓ os que têm peça em estoque para começar (painel, aba Clube). */
  clube: {
    price: 97,
    checkoutUrl: 'https://checkout.wiven.com.br/checkout/cmxxo8u9m00jt01on83s3rgwb?offer=IMNI7F5',
    vsl: '' as string,
    vslPoster: '' as string,
    procedimentos: ['prevenção', 'implante'],
  },
  /** Pixel da Meta. id vazio = pixel desligado. Mapa dos eventos em src/lib/pixel.ts. */
  /** Rastreio próprio (15/12/2026): a página avisa o painel "Infoprodutos do Mariano" (aba Página) de cada visita, de
   *  quem ligou o som, dos segundos assistidos do vídeo de vendas e dos cliques. Vazio = desligado.
   *  `clarityId`: projeto do Microsoft Clarity (gravação das sessões e mapa de calor). Vazio = não carrega. */
  rastreio: {
    url: 'https://pixel-perfect-replay-41988.lovable.app/api/public/rastreio' as string,
    clarityId: 'ztp0y64s84' as string, // projeto "Mariano" no Clarity (conta Zaylo), 15/12/2026
  },
  pixel: {
    id: '1455677936481047' as string,
    /** true = dispara InitiateCheckout no clique do botão (aí desligue esse evento na Kiwify para não contar duas vezes). */
    initiateCheckoutNoBotao: false as boolean,
    /** Pixel do TikTok "Modo Editor" (16/11/2026, conta Mariano Rodrigues_adv). Vazio = não carrega. O mesmo pixel vai
     *  nos produtos da Kiwify, que disparam InitiateCheckout e CompletePayment no checkout. */
    tiktokId: 'DBTKQBRC77U7CBT64J30' as string,
  },
  /** Parcela de 12x no cartão da página geral (R$ 97), lida no checkout público da WIVEN em 1/12/2026: "12x de R$ 11,57"
   *  (na Kiwify era R$ 10,03). A Wiven cobra 12x = preço x 1,4313 / 12 (conferido também nos extras de 17 e 27). 0 = some a linha. */
  installmentValue: 11.57,
  /** ISO date when the bonus ends, e.g. '2026-11-01T23:59:00-03:00'. Empty = no countdown. */
  bonusEndsAt: '',
  videos: {
    hero: '/videos/criativo06.mp4',
    /** Vídeo de vendas (player com aviso de som e barra sem duração). Preenchido, ele substitui o vídeo do topo. */
    vsl: '/videos/vsl-97.mp4' as string,
    vslPoster: '/videos/vsl_capa.webp' as string,
    raw: '/videos/antes_mapa.mp4',
    edited: '/videos/depois_mapa.mp4',
    /* antes e depois da página geral (/): criativo 10 de 11,3 a 26,8 s (sem cortes, o bruto e o final batem quadro a quadro):
       parede branca e microfone x estúdio, título, objeto 3D girando, gráfico e passos (ele preferiu este ao criativo 08) */
    rawGeral: '/videos/antes_estudio.mp4',
    editedGeral: '/videos/depois_estudio.mp4',
    gallery: [] as string[],
    /** Cenas do vídeo de vendas espalhadas pela página (cada lugar com uma cena diferente). */
    cenas: {
      pronto: '/videos/cenas/pronto.mp4',
      legendaTroca: '/videos/cenas/legenda_troca.mp4',
      zoom: '/videos/cenas/zoom.mp4',
      fundoBruto: '/videos/cenas/fundo_bruto.mp4',
      fundoNovo: '/videos/cenas/fundo_novo.mp4',
      aoVivoBruto: '/videos/cenas/ao_vivo_bruto.mp4',
      aoVivoPronto: '/videos/cenas/ao_vivo_pronto.mp4',
      cruModo: '/videos/cenas/cru_modo.mp4',
      comModo: '/videos/cenas/com_modo.mp4',
    },
  },
  /** Real numbers of the raw/edited pair above (shown in the stats and the live demo). Update when the videos change. */
  demo: { cuts: 68, rawLength: '5:09', editedLength: '1:50', secondsSaved: 199 },
  /** Números reais do criativo 10 inteiro (40 s), o vídeo do antes e depois da página geral: palavras da legenda
   *  palavra por palavra e efeitos sonoros (D:/criativo10/work/linha.json e som.json). */
  demoGeral: { palavras: 139, efeitos: 96, duracao: '40 segundos' },
  /** Números reais do vídeo de vendas (gravação de 17/10/2026), usados na demonstração "ao vivo" com as cenas dele. */
  vslDemo: { cuts: 119, rawLength: '13:13', editedLength: '5:25' },
  /** Seção do produtor: foto em public/img. */
  creator: { name: 'Mariano Rodrigues', photo: '/img/mariano.webp' },
  /** Depoimentos em texto, reais e autorizados (o Mariano tem vários no WhatsApp: colar aqui).
   *  result = uma linha curta com a profissão ou o resultado ("Psicóloga · 2 vídeos por semana"); handle = @ ou cidade. */
  testimonials: [] as Testimonial[],
  /** Depoimentos em vídeo (reais e autorizados). O primeiro com `destaque` vira a vitrine, acima dos outros.
   *  Vídeo vazio = o depoimento não aparece (fica aqui esperando o arquivo). */
  videoTestimonials: [
    {
      name: 'Isaque',
      role: 'aluno do Modo Editor',
      quote: 'Depois que eu deixei o primeiro vídeo do jeito que eu gostei, o segundo e o terceiro vieram com muito mais facilidade.',
      video: '/videos/depo-isaque.mp4',
    },
  ] as VideoTestimonial[],
  /** WhatsApp de dúvidas (DDI + DDD + número, só dígitos). Vazio = sem botão flutuante. */
  whatsapp: '5561983012868',
  legal: {
    termsUrl: '/termos',
    privacyUrl: '/privacidade',
    supportUrl: 'https://api.whatsapp.com/send?phone=5561983012868&text=Oi!%20Tenho%20uma%20d%C3%BAvida%20sobre%20o%20Modo%20Editor.',
  },
};
