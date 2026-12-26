/* Link do Acompanhamento com prazo de verdade (WhatsApp de quem acabou de comprar o Insta Odonto).
   /dentista/oferta/<código>: o código é a data-limite em minutos (base 36), criada pelo painel de infoprodutos
   (infoprodutos-mariano/src/lib/blocos.ts, codigoDoPrazo). Antes do prazo abre a oferta pós-compra; depois, a de prazo vencido.
   Código que não existe, ou com prazo longe demais para ter saído do painel, também cai no prazo vencido.
   26/12 (ele): pós-compra R$ 297 (oferta XZM9BKJ, era R$ 127), prazo vencido R$ 397 (9ADAD2J, era a de R$ 197),
   área de membros R$ 497 (JF81SVS, era R$ 197; essa não passa por aqui). */
const CHECKOUT = 'https://checkout.wiven.com.br/checkout/cmxuwd3mw07ku01q2qt06in5f';
const POS_COMPRA_297 = 'XZM9BKJ';
const PRAZO_VENCIDO_397 = '9ADAD2J';
const MAXIMO = 3 * 24 * 60 * 60_000; // o painel nunca dá mais de 48 h

export function destinoDaOferta(codigo: string, agora: number): { url: string; valendo: boolean } {
  const prazo = /^[0-9a-z]{5,7}$/.test(codigo) ? Number.parseInt(codigo, 36) * 60_000 : 0;
  const valendo = prazo > agora && prazo - agora <= MAXIMO;
  const url = new URL(CHECKOUT);
  url.searchParams.set('offer', valendo ? POS_COMPRA_297 : PRAZO_VENCIDO_397);
  url.searchParams.set('utm_source', 'whatsapp');
  url.searchParams.set('utm_medium', 'upsell');
  url.searchParams.set('utm_campaign', valendo ? 'acompanhamento-pos-compra' : 'acompanhamento-prazo-vencido');
  return { url: url.toString(), valendo };
}
