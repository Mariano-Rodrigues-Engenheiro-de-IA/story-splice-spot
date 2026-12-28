/* Insta Estética (28/12/2026): a biblioteca de harmonização facial, no molde do Insta Odonto, com checkout, pixel e
   conta de anúncio PRÓPRIOS. Tudo o que é do produto fica aqui, num lugar só. */

export const estetica = {
  nome: 'Insta Estética',
  /** Link do checkout da Wiven (oferta de R$ 97). Oferta LAAXR3A criada em 28/12/2026. */
  checkout: 'https://checkout.wiven.com.br/checkout/cmy6qfcyi3fm001olvunl2ubv?offer=LAAXR3A' as string,
  /** Tem que bater com o checkout. */
  preco: 97,
  /** 12x no cartão: a mesma parcela que a Wiven mostra para R$ 97 (lida em 1/12/2026 no checkout do Insta Odonto). */
  parcela: 11.57,
  /** PIXEL - INSTA ESTETICA (portfólio Zaylo, conta de anúncios "Insta Estética", criado em 28/12/2026). */
  pixelId: '1540168744926798',
  /** Chave do link do aluno da Biblioteca (vai na área de membros da Wiven). Não é cofre: só não entrega de graça. */
  chaveAluno: 'he7q2m',
  /** Páginas que são deste produto (pixel próprio, sem o TikTok do Modo Editor). */
  prefixo: '/harmonizacao',
  logoEscuro: '/img/marca/insta-estetica-logo-escuro.webp',
  logoBranco: '/img/marca/insta-estetica-logo-branco.webp',
  icone: '/img/marca/insta-estetica-icone.webp',
  og: 'https://modoeditor.zayloia.com/img/marca/insta-estetica-og.jpg',
} as const;

/** Constante única pedida: troque só `estetica.checkout` acima. */
export const CHECKOUT_ESTETICA = estetica.checkout;
/** O checkout ainda não foi criado: os botões descem até a oferta em vez de abrir um link quebrado. */
export const checkoutPronto = () => !/PENDENTE/.test(estetica.checkout);
export const naEstetica = () => typeof window !== 'undefined' && window.location.pathname.startsWith(estetica.prefixo);
