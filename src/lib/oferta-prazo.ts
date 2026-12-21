/* Link do Acompanhamento com prazo de verdade (WhatsApp de quem acabou de comprar o Insta Odonto).
   /dentista/oferta/<código>: o código é a data-limite em minutos (base 36), criada pelo painel de infoprodutos
   (infoprodutos-mariano/src/lib/blocos.ts, codigoDoPrazo). Antes do prazo abre a oferta de R$ 127; depois, a de R$ 197.
   Código que não existe, ou com prazo longe demais para ter saído do painel, também cai em R$ 197. */
const CHECKOUT = 'https://checkout.wiven.com.br/checkout/cmxuwd3mw07ku01q2qt06in5f';
const POS_COMPRA_127 = 'XZM9BKJ';
const ALUNO_197 = 'JF81SVS';
const MAXIMO = 3 * 24 * 60 * 60_000; // o painel nunca dá mais de 48 h

export function destinoDaOferta(codigo: string, agora: number): { url: string; valendo: boolean } {
  const prazo = /^[0-9a-z]{5,7}$/.test(codigo) ? Number.parseInt(codigo, 36) * 60_000 : 0;
  const valendo = prazo > agora && prazo - agora <= MAXIMO;
  const url = new URL(CHECKOUT);
  url.searchParams.set('offer', valendo ? POS_COMPRA_127 : ALUNO_197);
  url.searchParams.set('utm_source', 'whatsapp');
  url.searchParams.set('utm_medium', 'upsell');
  url.searchParams.set('utm_campaign', valendo ? 'acompanhamento-pos-compra' : 'acompanhamento-prazo-vencido');
  return { url: url.toString(), valendo };
}
