/* Link do upsell do Insta Odonto que vai no WhatsApp de quem acabou de comprar.
   /dentista/oferta/<código>: o código é a data-limite em minutos (base 36), criada pelo painel de infoprodutos
   (infoprodutos-mariano/src/lib/blocos.ts, codigoDoPrazo).
   27/12/2026 (ele): o Acompanhamento saiu e entrou o "Insta Odonto no Automático" a R$ 67, preço de lançamento, igual para
   todo mundo: antes e depois do prazo o link abre a mesma oferta (XZM9BKJ). O prazo continua sendo lido só para separar as
   vendas nas UTMs e porque ele vai subir o preço: aí é só pôr a oferta mais cara em DEPOIS_DO_PRAZO. */
const CHECKOUT = 'https://checkout.wiven.com.br/checkout/cmxuwd3mw07ku01q2qt06in5f';
const LANCAMENTO_67 = 'XZM9BKJ';
const DEPOIS_DO_PRAZO = LANCAMENTO_67;
const MAXIMO = 3 * 24 * 60 * 60_000; // o painel nunca dá mais de 48 h

export function destinoDaOferta(codigo: string, agora: number): { url: string; valendo: boolean } {
  const prazo = /^[0-9a-z]{5,7}$/.test(codigo) ? Number.parseInt(codigo, 36) * 60_000 : 0;
  const valendo = prazo > agora && prazo - agora <= MAXIMO;
  const url = new URL(CHECKOUT);
  url.searchParams.set('offer', valendo ? LANCAMENTO_67 : DEPOIS_DO_PRAZO);
  url.searchParams.set('utm_source', 'whatsapp');
  url.searchParams.set('utm_medium', 'upsell');
  url.searchParams.set('utm_campaign', valendo ? 'automatico-pos-compra' : 'automatico-depois-do-prazo');
  return { url: url.toString(), valendo };
}
