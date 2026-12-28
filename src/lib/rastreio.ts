// Rastreio próprio da página (15/12/2026): manda para o painel "Infoprodutos do Mariano" (aba Página) o que cada visita
// fez: de onde veio (UTMs e fbclid do anúncio), se ligou o som do vídeo de vendas, quais segundos assistiu, se viu o
// preço, se clicou em comprar ou no WhatsApp, quanto rolou e quanto a página demorou para aparecer.
// Nada de nome, e-mail ou telefone: a pessoa é só um código aleatório guardado no navegador.
// O aviso vai por navigator.sendBeacon (não atrasa a página nem a ida para o checkout) e nunca quebra nada se falhar.
import { siteConfig } from './site-config';

type Estado = {
  id: string;
  visitante_id: string;
  pagina: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  fbclid: string | null;
  origem: string | null;
  dispositivo: 'celular' | 'tablet' | 'computador';
  carregou_ms: number | null;
  rolagem_max: number;
  video: string | null;
  video_duracao: number | null;
  ativou_som: boolean;
  ativou_som_seg: number | null;
  viu_oferta: boolean;
  clicou_comprar: boolean;
  checkout_id: string | null;
  clicou_whatsapp: boolean;
};

const CHAVE_VISITANTE = 'rastreio-visitante';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

let estado: Estado | null = null;
let mapa = new Uint8Array(0); // 1 bit por segundo assistido com som (bit 0 = segundo 0)
let abriuEm = 0;
let visivelMs = 0;
let visivelDesde: number | null = null;
let ligado = false;

function novoId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = ((b[6] ?? 0) & 0x0f) | 0x40;
  b[8] = ((b[8] ?? 0) & 0x3f) | 0x80;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function lerVisitante(): string {
  try {
    const salvo = window.localStorage.getItem(CHAVE_VISITANTE);
    if (salvo && UUID.test(salvo)) return salvo;
    const novo = novoId();
    window.localStorage.setItem(CHAVE_VISITANTE, novo);
    return novo;
  } catch {
    return novoId();
  }
}

function aparelho(): Estado['dispositivo'] {
  const ua = navigator.userAgent;
  if (/iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'tablet';
  return /Mobi|Android|iPhone|iPod/i.test(ua) ? 'celular' : 'computador';
}

/** fbclid de quem veio do anúncio: do endereço ou, se a pessoa voltou depois, do cookie _fbc que o pixel da Meta guarda. */
function fbclid(params: URLSearchParams): string | null {
  let valor = params.get('fbclid');
  if (!valor) {
    const fbc = document.cookie.split('; ').find(c => c.startsWith('_fbc='))?.slice(5);
    const partes = fbc ? decodeURIComponent(fbc).split('.') : [];
    valor = partes.length >= 4 ? partes.slice(3).join('.') : null;
  }
  return valor && valor.length <= 400 && /^[A-Za-z0-9_\-.]+$/.test(valor) ? valor : null;
}

function origemExterna(): string | null {
  try {
    if (!document.referrer) return null;
    const host = new URL(document.referrer).hostname;
    return host && host !== window.location.hostname ? host.slice(0, 120) : null;
  } catch {
    return null;
  }
}

const caminho = (texto: string) => ('/' + texto.replace(/^\/+/, '').replace(/\/+$/, '')).replace(/[^A-Za-z0-9\-_/]/g, '').slice(0, 81) || '/';
const corta = (v: string | null) => (v ? v.slice(0, 300) : null);

function segundosNaPagina(): number {
  const agora = Date.now();
  return Math.min(86400, Math.round((visivelMs + (visivelDesde !== null ? agora - visivelDesde : 0)) / 1000));
}

function codificarMapa(): string | null {
  let ultimo = mapa.length - 1;
  while (ultimo >= 0 && mapa[ultimo] === 0) ultimo--;
  if (ultimo < 0) return null;
  let bruto = '';
  for (let i = 0; i <= ultimo; i++) bruto += String.fromCharCode(mapa[i] ?? 0);
  return btoa(bruto);
}

function enviar() {
  const url = siteConfig.rastreio.url;
  if (!estado || !url) return;
  const corpo = JSON.stringify({ ...estado, segundos_na_pagina: segundosNaPagina(), assistidos: codificarMapa() });
  try {
    // texto puro: o navegador manda direto, sem pedir licença antes (não atrasa a saída da página)
    if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([corpo], { type: 'text/plain;charset=UTF-8' }))) return;
  } catch {
    /* segue para o fetch */
  }
  void fetch(url, { method: 'POST', body: corpo, keepalive: true, mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=UTF-8' } }).catch(() => {});
}

/** Começa uma visita nova (ao abrir a página ou ao trocar de página dentro do site). */
function novaVisita(pathname: string) {
  const params = new URLSearchParams(window.location.search);
  estado = {
    id: novoId(),
    visitante_id: lerVisitante(),
    pagina: caminho(pathname),
    utm_source: corta(params.get('utm_source')),
    utm_medium: corta(params.get('utm_medium')),
    utm_campaign: corta(params.get('utm_campaign')),
    utm_content: corta(params.get('utm_content')),
    utm_term: corta(params.get('utm_term')),
    fbclid: fbclid(params),
    origem: origemExterna(),
    dispositivo: aparelho(),
    carregou_ms: null,
    rolagem_max: 0,
    video: null,
    video_duracao: null,
    ativou_som: false,
    ativou_som_seg: null,
    viu_oferta: false,
    clicou_comprar: false,
    checkout_id: null,
    clicou_whatsapp: false,
  };
  mapa = new Uint8Array(0);
  abriuEm = Date.now();
  visivelMs = 0;
  visivelDesde = document.visibilityState === 'visible' ? Date.now() : null;
}

/** Ligar uma vez, no navegador (src/routes/__root.tsx). Chamar de novo com outro endereço = visita nova. */
export function iniciarRastreio(pathname = typeof window !== 'undefined' ? window.location.pathname : '/') {
  if (typeof window === 'undefined' || !siteConfig.rastreio.url || pathname.startsWith('/dentista/clube')) return;
  if (estado && estado.pagina === caminho(pathname)) return;
  if (estado) enviar(); // fecha a visita da página anterior
  novaVisita(pathname);
  if (ligado) return;
  ligado = true;

  // tempo até a parte principal aparecer (Largest Contentful Paint), só da primeira página aberta
  try {
    const po = new PerformanceObserver(lista => {
      const ultimo = lista.getEntries().at(-1);
      if (ultimo && estado && !estado.carregou_ms) estado.carregou_ms = Math.min(120000, Math.round(ultimo.startTime));
    });
    po.observe({ type: 'largest-contentful-paint', buffered: true });
    window.setTimeout(() => po.disconnect(), 15000);
  } catch {
    /* navegador sem essa medida */
  }

  let agendado = false;
  window.addEventListener('scroll', () => {
    if (agendado) return;
    agendado = true;
    window.setTimeout(() => {
      agendado = false;
      if (!estado) return;
      const altura = document.documentElement.scrollHeight;
      const r = altura ? Math.min(100, Math.round(((window.scrollY + window.innerHeight) / altura) * 100)) : 0;
      if (r >= estado.rolagem_max + 5 || (r === 100 && estado.rolagem_max < 100)) {
        estado.rolagem_max = r;
      }
    }, 400);
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      if (visivelDesde !== null) visivelMs += Date.now() - visivelDesde;
      visivelDesde = null;
      enviar();
    } else {
      visivelDesde = Date.now();
      // voltou para a página (trocou de app, ou apertou "voltar" no checkout): avisa logo, já com tempo visível > 0
      window.setTimeout(() => { if (document.visibilityState === 'visible') enviar(); }, 1500);
    }
  });
  // "voltar" do checkout pode devolver a página guardada na memória do navegador, sem recarregar: avisa também
  window.addEventListener('pageshow', e => {
    if (e.persisted) window.setTimeout(() => { if (document.visibilityState === 'visible') enviar(); }, 1500);
  });
  window.addEventListener('pagehide', () => enviar());
  window.setTimeout(enviar, 4000);
  // Microsoft Clarity (gravação das sessões e mapa de calor): só depois que a página carregou, para não pesar no vídeo
  if (siteConfig.rastreio.clarityId) {
    if (document.readyState === 'complete') window.setTimeout(carregarClarity, 1500);
    else window.addEventListener('load', () => window.setTimeout(carregarClarity, 1500), { once: true });
  }
  // 28/12: aviso a cada 20 s enquanto a página está na tela, mesmo sem mudança: é o "estou aqui" da aba Ao vivo do
  // painel (sem aviso há 50 s, a pessoa saiu). Aba escondida não manda nada.
  window.setInterval(() => {
    if (document.visibilityState === 'visible') enviar();
  }, 20000);
}

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[] };

/** Código oficial do Clarity (reescrito em TS). Marca a sessão com o código da visita, para achar a gravação de quem
 *  aparece no painel. Textos digitados ficam mascarados pelo próprio Clarity. */
function carregarClarity() {
  const id = siteConfig.rastreio.clarityId;
  const w = window as unknown as { clarity?: Clarity };
  if (!id || w.clarity) return;
  const fila: Clarity = Object.assign((...args: unknown[]) => { (fila.q = fila.q || []).push(args); }, { q: [] as unknown[] });
  w.clarity = fila;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.clarity.ms/tag/${encodeURIComponent(id)}`;
  document.head.appendChild(s);
  if (estado) w.clarity('set', 'visita', estado.id);
}

/** Segundo assistido COM SOM do vídeo de vendas (chamar no timeupdate do player). Vale o primeiro vídeo da página. */
export function marcarSegundo(src: string, t: number, duracao: number) {
  if (!estado || !Number.isFinite(t) || !Number.isFinite(duracao) || duracao < 1) return;
  let endereco: string;
  try {
    endereco = new URL(src, window.location.href).pathname;
  } catch {
    return;
  }
  if (!/^\/[A-Za-z0-9\-_/.]+$/.test(endereco) || endereco.length > 200) return;
  if (estado.video && estado.video !== endereco) return;
  if (!estado.video) {
    estado.video = endereco;
    estado.video_duracao = Math.min(7200, Math.max(1, Math.round(duracao)));
  }
  const s = Math.floor(t);
  if (s < 0 || s >= (estado.video_duracao ?? 0)) return;
  const precisa = (s >> 3) + 1;
  if (mapa.length < precisa) {
    const maior = new Uint8Array(Math.ceil((estado.video_duracao ?? 0) / 8));
    maior.set(mapa);
    mapa = maior;
  }
  const antes = mapa[s >> 3] ?? 0;
  const depois = antes | (1 << (s & 7));
  if (depois !== antes) {
    mapa[s >> 3] = depois;
  }
}

type Acao = 'ativou_som' | 'viu_oferta' | 'clicou_comprar' | 'clicou_whatsapp';

/** Marca uma ação da visita. As que levam para fora da página (comprar, WhatsApp) avisam na hora. */
export function marcarAcao(acao: Acao) {
  if (!estado || estado[acao]) return;
  estado[acao] = true;
  if (acao === 'ativou_som') estado.ativou_som_seg = Math.min(86400, Math.round((Date.now() - abriuEm) / 1000));
  if (acao === 'clicou_comprar' || acao === 'clicou_whatsapp') enviar();
}

/** Clique num link de checkout: guarda qual checkout e devolve o código da visita para ir no link (`vid`).
 *  Com ele, a venda que a Wiven avisar ao painel fica ligada a esta visita (e ao quanto a pessoa assistiu). */
export function marcarCheckout(url: URL): string | null {
  if (!estado) return null;
  const id = url.pathname.match(/\/checkout\/([A-Za-z0-9_-]{1,60})/)?.[1] ?? null;
  if (id) estado.checkout_id = id;
  estado.clicou_comprar = true;
  enviar();
  return estado.id;
}
