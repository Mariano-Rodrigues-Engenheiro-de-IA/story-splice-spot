// Pixel da Meta (Facebook/Instagram). Sem ID em site-config, nada carrega e as funções não fazem nada.
//
// Mapa de eventos da página:
//   PageView + ViewContent ......... ao abrir a página
//   VSL_AtivouSom .................. tocou em "ativar o som" do vídeo de vendas
//   VSL_25 / VSL_50 / VSL_75 ....... assistiu 25%, 50% e 75% do vídeo (com som)
//   VSL_Concluiu ................... assistiu até o fim
//   ViuOferta ...................... a seção do preço apareceu na tela
//   IrParaOferta {local} ........... tocou num botão de compra acima da oferta (desce até a oferta)
//   CliqueComprar {local} .......... tocou num botão que abre o checkout (oferta ou fim da página)
//   Contact ........................ tocou no botão flutuante do WhatsApp
//   InitiateCheckout / Purchase .... disparados pela Kiwify no checkout (configure o mesmo pixel lá).
//   TikTok (siteConfig.pixel.tiktokId): PageView + ViewContent ao abrir, ClickButton no botão de compra, Contact no
//                                    WhatsApp; InitiateCheckout e CompletePayment vêm da Kiwify (mesmo pixel no produto).
//                                    Se preferir o InitiateCheckout no clique do botão, ligue
//                                    siteConfig.pixel.initiateCheckoutNoBotao (e desligue na Kiwify para não duplicar).
import { siteConfig } from './site-config';
import { estetica, naEstetica } from './estetica-config';
import { marcarAcao, marcarCheckout } from './rastreio';

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
type Ttq = { page: () => void; track: (nome: string, params?: Record<string, unknown>) => void; load: (id: string) => void };
declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
    ttq?: Ttq;
  }
}

let iniciado = false;
const disparados = new Set<string>();
/** A /pro e a página geral vendem a R$ 97 (a geral subiu de R$ 67 em 25/11). O valor enviado ao pixel segue a página. */
const naPro = () => typeof window !== 'undefined' && window.location.pathname.startsWith('/pro');
const naClone = () => typeof window !== 'undefined' && window.location.pathname.startsWith('/clone');
const naMuse = () => typeof window !== 'undefined' && window.location.pathname.startsWith('/muse');
const naClube = () => typeof window !== 'undefined' && window.location.pathname.startsWith('/clube');
const PRODUTO = () => naEstetica()
  ? ({ content_name: 'Insta Estética', content_type: 'product', content_ids: ['insta-estetica'], value: estetica.preco, currency: 'BRL' })
  : naClube()
  ? ({ content_name: 'Clube Insta Odonto', content_type: 'product', content_ids: ['clube-insta-odonto'], value: siteConfig.clube.price, currency: 'BRL' })
  : naMuse()
  ? ({ content_name: 'Conteúdo Automático com Muse', content_type: 'product', content_ids: ['conteudo-automatico-muse'], value: siteConfig.muse.price, currency: 'BRL' })
  : naClone()
  ? ({ content_name: 'Modo Clone', content_type: 'product', content_ids: ['modo-clone'], value: siteConfig.clone.vendas.price, currency: 'BRL' })
  : ({ content_name: 'Modo Editor', content_type: 'product', content_ids: ['modo-editor'], value: naPro() ? siteConfig.pro.price : siteConfig.price, currency: 'BRL' });

/** Os dados do produto no formato do TikTok. */
const PRODUTO_TT = () => {
  const p = PRODUTO();
  return { contents: [{ content_id: p.content_ids[0], content_type: 'product', content_name: p.content_name }], value: p.value, currency: 'BRL' };
};

let ttIniciado = false;
/** Pixel do TikTok (código-base oficial, reescrito em TS). Baixa assim que a página abre. */
function iniciarTikTok() {
  const id = siteConfig.pixel.tiktokId;
  // o pixel do TikTok é o do Modo Editor: na /muse e na /harmonizacao ele não carrega
  if (!id || ttIniciado || typeof window === 'undefined' || naMuse() || naEstetica()) return;
  ttIniciado = true;
  const metodos = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent'];
  const adiar = (alvo: unknown[], m: string) => { (alvo as unknown as Record<string, unknown>)[m] = (...args: unknown[]) => { alvo.push([m, ...args]); }; };
  const fila: unknown[] = (window.ttq as unknown as unknown[]) || [];
  const t = fila as unknown as Record<string, unknown>;
  t['methods'] = metodos;
  metodos.forEach(m => adiar(fila, m));
  const inst: Record<string, unknown[]> = {};
  t['_i'] = inst;
  t['_t'] = {} as Record<string, number>;
  t['_o'] = {} as Record<string, unknown>;
  t['instance'] = (nome: string) => { const i = inst[nome] || []; metodos.forEach(m => adiar(i, m)); return i; };
  t['load'] = (e: string) => {
    const r = 'https://analytics.tiktok.com/i18n/pixel/events.js';
    inst[e] = Object.assign([], { _u: r });
    (t['_t'] as Record<string, number>)[e] = +new Date();
    (t['_o'] as Record<string, unknown>)[e] = {};
    const sc = document.createElement('script');
    sc.async = true;
    sc.src = `${r}?sdkid=${e}&lib=ttq`;
    document.head.appendChild(sc);
  };
  (window as unknown as Record<string, unknown>)['TiktokAnalyticsObject'] = 'ttq';
  window.ttq = fila as unknown as Ttq;
  const carregar = () => {
    const q = window.ttq!;
    q.load(id);
    q.page();
    q.track('ViewContent', PRODUTO_TT());
  };
  carregar(); // sem esperar o vídeo de vendas carregar (quem sai cedo também conta)
}

/** Evento do TikTok (nomes padrão: ClickButton, Contact...). */
function eventoTT(nome: string, params?: Record<string, unknown>) {
  if (typeof window !== 'undefined' && window.ttq && siteConfig.pixel.tiktokId) window.ttq.track(nome, params);
}

/** Carrega os pixels (Meta e TikTok) e dispara PageView + ViewContent. Chamar uma vez, no navegador. */
export function iniciarPixel() {
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/dentista/clube')) return; // área de cliente
  iniciarTikTok();
  // a /muse usa o pixel do Conteúdo Automático com Muse (siteConfig.muse.pixelId); sem ele, o do Modo Editor
  // a /harmonizacao (Insta Estética, 28/12) usa o pixel dele (estetica.pixelId), nunca o do Modo Editor
  const id = naEstetica() ? (estetica.pixelId || siteConfig.pixel.id) : naMuse() ? (siteConfig.muse.pixelId || siteConfig.pixel.id) : siteConfig.pixel.id;
  if (!id || iniciado || typeof window === 'undefined') return;
  iniciado = true;
  // o código-base no HTML (src/routes/__root.tsx) já carregou o pixel e mandou o PageView: aqui só o ViewContent
  if ((window as unknown as { __pixelMeta?: number }).__pixelMeta && window.fbq) {
    window.fbq('track', 'ViewContent', PRODUTO());
    return;
  }
  if (!window.fbq) {
    const n: Fbq = function (...args: unknown[]) {
      if (n.callMethod) n.callMethod(...args);
      else n.queue!.push(args);
    } as Fbq;
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    window.fbq = n;
    window._fbq = n;
    // Os eventos entram na fila na hora; o código da Meta (~270 KB) só baixa depois que a página terminou de
    // carregar, para não disputar o celular com o vídeo de vendas. Ao chegar, ele envia a fila inteira.
    const carregar = () => {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(s);
    };
    carregar();
  }
  window.fbq!('init', id);
  window.fbq!('track', 'PageView');
  window.fbq!('track', 'ViewContent', PRODUTO());
}

/** Evento padrão da Meta (ex.: InitiateCheckout). O Contact (WhatsApp) também vai para o TikTok. */
export function evento(nome: string, params?: Record<string, unknown>) {
  if (nome === 'Contact') marcarAcao('clicou_whatsapp'); // rastreio próprio (painel, aba Página)
  if (typeof window !== 'undefined' && window.fbq) window.fbq('track', nome, params);
  if (nome === 'Contact') eventoTT('Contact', PRODUTO_TT());
}

/** Evento personalizado (ex.: VSL_50). `unico` = dispara só uma vez por visita. */
export function eventoProprio(nome: string, params?: Record<string, unknown>, unico = true) {
  // rastreio próprio (painel, aba Página): vale mesmo sem o pixel da Meta carregado
  if (nome === 'ViuOferta') marcarAcao('viu_oferta');
  else if (nome === 'VSL_AtivouSom') marcarAcao('ativou_som');
  if (typeof window === 'undefined' || !window.fbq) return;
  if (unico) {
    if (disparados.has(nome)) return;
    disparados.add(nome);
  }
  window.fbq('trackCustom', nome, params);
}

/** Clique num botão de compra: registra de onde veio e (opcional) o InitiateCheckout. */
export function cliqueComprar(local: string) {
  marcarAcao('clicou_comprar');
  eventoProprio('CliqueComprar', { local, ...PRODUTO() }, false);
  eventoTT('ClickButton', { ...PRODUTO_TT(), description: local });
  if (siteConfig.pixel.initiateCheckoutNoBotao) evento('InitiateCheckout', PRODUTO());
}

/** Link do checkout com os UTMs e o fbclid de quem chegou pelo anúncio (a venda fica atribuída à campanha).
 *  Recebe o link como está no botão: o que a UTMify já colocou nele fica, aqui só entra o que faltar. */
export function linkCheckout(base: string) {
  if (typeof window === 'undefined' || !base.startsWith('http')) return base;
  try {
    const url = new URL(base);
    const daPagina = new URLSearchParams(window.location.search);
    daPagina.forEach((v, k) => {
      if (/^(utm_|src$|sck$|fbclid$|xcod$)/i.test(k) && !url.searchParams.has(k)) url.searchParams.set(k, v);
    });
    // código da visita: o painel liga a venda ao quanto a pessoa assistiu do vídeo (rastreio próprio, aba Página).
    // A Wiven apaga o `vid` (parâmetro que ela não conhece) mas guarda o utm_id: ele leva o código quando o link
    // ainda não tem um (quem vem do anúncio já tem, e o painel liga essa venda pelo fbclid).
    const vid = marcarCheckout(url);
    if (vid) {
      url.searchParams.set('vid', vid);
      if (!url.searchParams.has('utm_id')) url.searchParams.set('utm_id', vid);
    }
    return url.toString();
  } catch {
    return base;
  }
}
