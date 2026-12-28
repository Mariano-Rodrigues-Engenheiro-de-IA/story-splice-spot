/* Link do upsell do Insta Odonto que vai no WhatsApp de quem acabou de comprar.
   /dentista/oferta/<código>: o código é a data-limite em minutos (base 36), criada pelo painel de infoprodutos
   (infoprodutos-mariano/src/lib/blocos.ts, codigoDoPrazo).
   28/12/2026 (ele): o preço de lançamento (R$ 67, oferta XZM9BKJ) só vale na página /dentista/automatico, dentro do funil,
   como o vídeo de vendas diz. Pelo WhatsApp é R$ 97 (9ADAD2J), antes e depois do prazo: NÃO apontar este link para a
   XZM9BKJ. O prazo continua sendo lido só para separar as vendas nas UTMs. */
const CHECKOUT = 'https://checkout.wiven.com.br/checkout/cmxuwd3mw07ku01q2qt06in5f';
const WHATSAPP_97 = '9ADAD2J';
const MAXIMO = 3 * 24 * 60 * 60_000; // o painel nunca dá mais de 48 h

export function destinoDaOferta(codigo: string, agora: number): { url: string; valendo: boolean } {
  const prazo = /^[0-9a-z]{5,7}$/.test(codigo) ? Number.parseInt(codigo, 36) * 60_000 : 0;
  const valendo = prazo > agora && prazo - agora <= MAXIMO;
  const url = new URL(CHECKOUT);
  url.searchParams.set('offer', WHATSAPP_97);
  url.searchParams.set('utm_source', 'whatsapp');
  url.searchParams.set('utm_medium', 'upsell');
  url.searchParams.set('utm_campaign', valendo ? 'automatico-pos-compra' : 'automatico-depois-do-prazo');
  return { url: url.toString(), valendo };
}
