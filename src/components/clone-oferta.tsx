import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUp, Check, ChevronsDown, CircleCheck, MessageCircleQuestionMark, PenLine, Play, RotateCcw, ShieldCheck, Sparkles, TriangleAlert, Volume2, VolumeX } from 'lucide-react';
import { VslPlayer } from '@/components/vsl-player';
import { Esteira, VideoVivo } from '@/components/pro2';
import { eventoProprio } from '@/lib/pixel';
import { siteConfig } from '@/lib/site-config';

/* Partes das páginas de pós-compra do Modo Clone: /obrigado (upsell) e /ultima-chance (downsell).
   Estrutura (pesquisa de mercado de 13/11/2026): primeira dobra só com progresso, aviso, vídeo e os dois botões;
   depois, a prova (cenas feitas pelo clone), como funciona, as aulas, duas dúvidas e o fecho, que sobe para o botão.
   Os botões seguem o código que o gerador de upsell da Kiwify cria (script v2):
   caixa id="kiwify-upsell-CODIGO" (data-upsell-url / data-downsell-url), botão id="kiwify-upsell-trigger-CODIGO"
   e recusa id="kiwify-upsell-cancel-trigger-CODIGO". No "não", se a caixa tiver data-downsell-url, o script da Kiwify
   leva para essa página junto com o token da compra; sem ele, leva para a área de membros. Os ids só podem existir
   uma vez na página: o botão do fecho só sobe até o botão de cima. */

const SCRIPT_KIWIFY = 'https://snippets.kiwify.com/upsell-v2/upsell.min.js';

export const brl = (v: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: v % 1 ? 2 : 0 }).format(v);

/** O script da Kiwify vai no fim da página, depois que os botões existem (ele procura os ids na hora em que carrega).
 *  `ativo` = false enquanto não se sabe de qual checkout a pessoa veio, e quando ela veio da Wiven (aí o script não entra). */
export function useScriptKiwify(codigo: string, pagina: string, ativo = true) {
  useEffect(() => {
    if (!ativo) return;
    if (!codigo) console.warn(`[${pagina}] sem o código da Kiwify: o botão de aceitar ainda não compra. Gere o código no gerador de upsell.`);
    if (document.querySelector(`script[src="${SCRIPT_KIWIFY}"]`)) return;
    const s = document.createElement('script');
    s.src = SCRIPT_KIWIFY;
    document.body.appendChild(s);
  }, [codigo, pagina, ativo]);
}

/* Wiven (1/12/2026): quem compra pelo checkout dela chega aqui com OCB_FUNNEL_ID, OCB_SEC_TOKEN e
   OCB_FUNNEL_CURRENT_STEP_ID no endereço. Os botões de comprar e de recusar ficam DENTRO de um quadro (iframe) que a
   própria Wiven desenha, e o script dela passa esses dados do endereço para o quadro e leva a pessoa para a etapa seguinte.
   O script dela só pode entrar quando esses dados existem: sem eles, ele abre um aviso de erro na tela (alert), e é o que
   aconteceria com quem compra pela Kiwify. Por isso as duas páginas escolhem o checkout pelo endereço. */
const SCRIPT_WIVEN = 'https://app.wiven.com.br/scripts/product-funnel.js';

/** De qual checkout a pessoa veio: null = ainda não sei (primeira pintura, igual no servidor e no navegador). */
export function useVeioDaWiven() {
  const [wiven, setWiven] = useState<boolean | null>(null);
  useEffect(() => {
    setWiven(!!siteConfig.clone.wiven.funilId && new URLSearchParams(window.location.search).has('OCB_FUNNEL_ID'));
  }, []);
  return wiven;
}

/** O Sim e o Não da Wiven. O quadro vai como HTML pronto, fora do controle do React, porque o script da Wiven troca o
 *  elemento por outro (`outerHTML`) depois de pôr os dados da compra no endereço dele.
 *  `esperando`: o quadro fica escondido (carregado, mas sem altura) e aparece só o `textoPular`, que mostra os botões na hora
 *  (na Wiven o Não mora dentro do quadro, junto do Sim: não dá para deixar só ele à vista). */
export function BotoesWiven({ evento, esperando = false, textoPular, aoPular, titulo = 'Sim ou não para o Modo Clone' }: { evento: string; esperando?: boolean; textoPular?: string; aoPular?: () => void; titulo?: string }) {
  const { funilId, alturaBotoes, escala, larguraMinima } = siteConfig.clone.wiven;
  useEffect(() => {
    eventoProprio(`${evento}_Wiven`);
    if (document.querySelector(`script[src="${SCRIPT_WIVEN}"]`)) return;
    const s = document.createElement('script');
    s.src = SCRIPT_WIVEN;
    document.body.appendChild(s);
  }, [evento]);
  // a frase da recusa não quebra de linha dentro do quadro: se ele ficar mais estreito que ela, aparece barra de rolagem.
  // Por isso a ampliação se ajusta à largura da tela (no celular estreito amplia menos, e a frase continua inteira).
  const caixa = useRef<HTMLDivElement>(null);
  const [amplia, setAmplia] = useState(1);
  useEffect(() => {
    const medir = () => { const l = caixa.current?.clientWidth ?? 0; if (l) setAmplia(Math.max(1, Math.min(escala, l / larguraMinima))); };
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, [escala, larguraMinima]);
  const quadro = `<iframe id="product-funnel-${funilId}" src="https://checkout.wiven.com.br/ext/funnel/${funilId}" title="${titulo}" width="100%" height="${alturaBotoes}" frameborder="0" allowtransparency="true" allow="payment *"></iframe>`;
  return <div className={`clone-wiven${esperando ? ' esperando' : ''}`}>
    <div ref={caixa} className="clone-wiven-quadro" style={{ '--wiven-escala': amplia, '--wiven-altura': `${alturaBotoes}px` } as React.CSSProperties} dangerouslySetInnerHTML={{ __html: quadro }} />
    {esperando && textoPular && <button type="button" className="clone-nao" onClick={aoPular}>{textoPular}</button>}
  </div>;
}

/** Topo: aviso para não fechar, compra aprovada e passo do pedido. Barra em 3 partes com a etapa 1 concluída em verde
 *  (regra da ClickBank: o progresso tem de mostrar que a compra já terminou). Vidro escuro, nada de faixa amarela. */
export function Progresso({ passo }: { passo: 2 | 3 }) {
  return <>
    <div className="clone-alerta" role="alert"><TriangleAlert aria-hidden="true" /><b>Não feche nem atualize esta página</b></div>
    <div className="clone-progresso" role="status">
      <p><CircleCheck aria-hidden="true" /><b>Compra aprovada</b><span>Passo {passo} de 3</span></p>
      <div className="clone-progresso-barra" aria-hidden="true">
        {[1, 2, 3].map(n => <i key={n} className={n < passo ? 'feito' : n === passo ? 'agora' : undefined} />)}
      </div>
    </div>
  </>;
}

/** Sem vídeo de vendas ainda: um vídeo de verdade do clone (os 15 primeiros segundos do criativo 13) tocando sem som.
 *  Nada de play que não faz nada (13/11: a moldura vazia confundia quem acabou de comprar). */
export const VIDEO_TOPO = '/videos/clone/topo-clone.mp4';
export function MidiaClone({ vsl, poster, aviso }: { vsl: string; poster: string; aviso?: string }) {
  // o recado de verdade (16/11): o player do vídeo de vendas, com o ponto onde parou guardado só para este vídeo e o
  // cartão de som no visual desta página (sem desfocar o vídeo, embaixo, para o rosto e a legenda do clone aparecerem)
  if (vsl) return <div className="clone-video clone-vsl"><VslPlayer src={vsl} poster={poster || undefined} chave={`vsl-posicao:${vsl}`} aviso={[aviso ?? 'Seu recado já começou', 'Toque para ouvir']} /></div>;
  return <VideoDoClone aviso={aviso} />;
}

/** O vídeo da frente: toca sem som, com o aviso de vidro "Toque para ouvir" no centro do vídeo (padrão do
 *  VTurb e da Molise; no Vidalytics, o aviso no centro venceu o teste A/B). Tocar em qualquer parte do vídeo também liga o
 *  som e volta ao começo. Depois, seta e pílula somem
 *  e fica só um botãozinho de vidro no canto para tirar o som. */
function VideoDoClone({ aviso = 'Seu recado já começou' }: { aviso?: string | undefined }) {
  const video = useRef<HTMLVideoElement>(null);
  const [som, setSom] = useState(false);
  const [pausado, setPausado] = useState(false);
  useEffect(() => { void video.current?.play().catch(() => undefined); }, []);
  const ligar = () => {
    const v = video.current;
    if (!v || som) return;
    v.currentTime = 0;
    v.muted = false;
    void v.play().catch(() => { v.muted = true; setSom(false); });
    setSom(true);
    setPausado(false);
    eventoProprio('Clone_TopoOuvir');
  };
  const desligar = () => { const v = video.current; if (v) v.muted = true; setSom(false); };
  // 14/11: dá para pausar. Com som ligado, tocar no vídeo pausa; tocar de novo continua de onde parou.
  const pausarOuContinuar = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) { void v.play().catch(() => undefined); setPausado(false); } else { v.pause(); setPausado(true); }
  };
  return <>
    <div className={`clone-video clone-topo-video${som ? ' com-som' : ''}`} onClick={som ? pausarOuContinuar : ligar}>
      <video ref={video} src={VIDEO_TOPO} poster="/videos/clone/topo-clone.webp" muted loop playsInline autoPlay aria-label="Recado em vídeo, gravado pelo meu clone" />
      {som && pausado && <button type="button" className="clone-pausa" onClick={e => { e.stopPropagation(); pausarOuContinuar(); }} aria-label="Continuar o vídeo"><Play aria-hidden="true" /></button>}
      {som
        ? <button type="button" className="clone-som-canto" onClick={e => { e.stopPropagation(); desligar(); }} aria-label="Tirar o som"><Volume2 aria-hidden="true" /></button>
        : <button type="button" className="clone-som" onClick={e => { e.stopPropagation(); ligar(); }}>
            <small>{aviso}</small>
            <span className="clone-som-ic" aria-hidden="true"><VolumeX /></span>
            <b>Toque para ouvir</b>
          </button>}
      <span className="clone-topo-selo">Gravado pelo meu clone</span>
    </div>
  </>;
}

/** Revela o resto da página depois de `segundos` de recado ASSISTIDO (pedido dele, 14/11: pelo menos 30 s sem preço; conta
 *  o tempo tocando, porque o vídeo provisório tem 15 s e repete). Plano B: se o vídeo não estiver tocando (sem autoplay,
 *  modo pouca energia), revela com `maximo` segundos de página; e nunca passa de `segundos` + 40 s de página. Quem já viu
 *  (recarregou) vê tudo de cara.
 *  16/11 (recado de verdade): vale o que chegar primeiro, o tempo tocando ou o ponto do vídeo (a pessoa pode pular para
 *  frente ao "continuar de onde parei"), para o botão nunca ficar escondido. */
export function useRevelarDepoisDoRecado(segundos: number, maximo: number) {
  const [revelado, setRevelado] = useState(segundos <= 0);
  useEffect(() => {
    if (segundos <= 0) return;
    try { if (sessionStorage.getItem('clone-revelado') === '1') { setRevelado(true); return; } } catch { /* sem armazenamento: segue */ }
    const inicio = performance.now();
    let antes = inicio, assistido = 0, ponto = 0;
    const id = window.setInterval(() => {
      const agora = performance.now();
      const v = document.querySelector<HTMLVideoElement>('.clone-dobra .clone-video video');
      const tocando = !!v && !v.paused && !v.ended && v.readyState > 2;
      if (tocando) assistido += (agora - antes) / 1000;
      if (v && v.readyState >= 1) ponto = Math.max(ponto, v.currentTime);
      antes = agora;
      const pagina = (agora - inicio) / 1000;
      const visto = Math.max(ponto, assistido);
      const como = visto >= segundos ? 'recado' : !tocando && assistido < 1 && pagina >= maximo ? 'sem-video' : pagina >= segundos + 40 ? 'teto' : '';
      if (!como) return;
      window.clearInterval(id);
      setRevelado(true);
      try { sessionStorage.setItem('clone-revelado', '1'); } catch { /* ok */ }
      eventoProprio('Upsell_Revelou', { como });
    }, 400);
    return () => window.clearInterval(id);
  }, [segundos, maximo]);
  return revelado;
}

/** O botão de aceitar e o de recusar, dentro da caixa que o script da Kiwify lê. */
export function BotoesKiwify({ codigo, downsellUrl = '', textoSim, textoNao, evento, esperando = false }: { codigo: string; downsellUrl?: string; textoSim: React.ReactNode; textoNao: string; evento: string; esperando?: boolean }) {
  const k = codigo;
  // ATENÇÃO (14/11): os botões NÃO podem ter onClick do React. O script da Kiwify liga a compra de 1 clique pondo
  // `botao.onclick = ...`, e o React, ao redesenhar um botão com onClick (aqui, quando o resto da página aparece aos 30 s),
  // troca esse `onclick` por uma função vazia: o Sim e o Não paravam de funcionar. O evento do pixel vai por addEventListener.
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const sim = caixa.current?.querySelector('.clone-sim');
    const nao = caixa.current?.querySelector('.clone-nao');
    const aoSim = () => eventoProprio(`${evento}_Sim`);
    const aoNao = () => eventoProprio(`${evento}_Nao`);
    sim?.addEventListener('click', aoSim);
    nao?.addEventListener('click', aoNao);
    return () => { sim?.removeEventListener('click', aoSim); nao?.removeEventListener('click', aoNao); };
  }, [evento]);
  // `esperando`: o Sim e as parcelas ficam escondidos por CSS (continuam no DOM, para o script da Kiwify ligar o clique)
  return <div ref={caixa} id={k ? `kiwify-upsell-${k}` : undefined} data-upsell-url="" data-downsell-url={downsellUrl} className={`clone-kiwify${esperando ? ' esperando' : ''}`}>
    <button type="button" id={k ? `kiwify-upsell-trigger-${k}` : undefined} className="clone-sim">
      {textoSim}
    </button>
    <button type="button" id={k ? `kiwify-upsell-cancel-trigger-${k}` : undefined} className="clone-nao">
      {textoNao}
    </button>
  </div>;
}

/* Vídeos diferentes que o clone já gravou (um trecho curto de cada, sem som). Aqui não importa a edição de cada um,
   e sim a quantidade e a variedade: anúncios em pé, YouTube e as aulas deitados (sem cortar para 9:16, que cortava
   legenda e painéis). Fontes: criativos 13, 09 e 10; youtube/01-capcut-morreu; aulas 1 e 2 do Modo Clone; aula 3 =
   o vídeo do clone gerado (a edição ainda não estava pronta em 13/11). Na aula 2, o trecho de 2:36 a 5:12 é ele de
   verdade: o recorte daqui é de antes disso. */
type VideoClone = { src: string; tipo: string; titulo: string; duracao: string };
const anuncios: VideoClone[] = [
  { src: '/videos/clone/anuncio-ilustra.mp4', tipo: 'Anúncio', titulo: 'A IA ilustra o que você fala', duracao: '1 min' },
  { src: '/videos/clone/anuncio-profissoes.mp4', tipo: 'Anúncio', titulo: 'Psicólogo, fisio e arquiteto', duracao: '1 min 20 s' },
  { src: '/videos/clone/anuncio-descoberta.mp4', tipo: 'Anúncio', titulo: 'A IA que você já usa edita vídeo', duracao: '40 s' },
];
const longos: VideoClone[] = [
  { src: '/videos/clone/youtube-capcut.mp4', tipo: 'YouTube', titulo: 'O CapCut morreu?', duracao: '8 min' },
  { src: '/videos/clone/aula-1.mp4', tipo: 'Aula', titulo: 'Aula 1 do Modo Clone', duracao: '3 min' },
  { src: '/videos/clone/aula-2.mp4', tipo: 'Aula', titulo: 'Aula 2 do Modo Clone', duracao: '8 min' },
  { src: '/videos/clone/aula-3.mp4', tipo: 'Aula', titulo: 'Aula 3 do Modo Clone', duracao: '10 min' },
];

function CartaoClone({ v, deitado, copia, ativo, perto }: { v: VideoClone; deitado?: boolean; copia: boolean; ativo: boolean; perto: boolean }) {
  return <li className={`clone-cena${deitado ? ' deitado' : ''}`} aria-hidden={copia || undefined}>
    {/* a legenda fica embaixo do vídeo, não por cima: a boca do clone falando é a prova */}
    <div className="clone-cena-video" style={{ backgroundImage: `url(${v.src.replace(/\.mp4$/, '.webp')})` }}>
      <VideoVivo src={v.src} ativo={ativo} perto={perto} label={`${v.tipo}: ${v.titulo}`} />
      <span className="gallery-tag">{v.tipo}</span>
    </div>
    <p className="clone-cena-legenda"><strong>{v.titulo}</strong><span>{v.tipo} de {v.duracao}</span></p>
  </li>;
}

/** A prova: vários vídeos que o clone já gravou e o Modo Editor editou, em duas esteiras (anúncios em pé; YouTube e
 *  aulas deitados). O gatilho (ideia dele, 13/11): o clone é a peça que falta para quem já comprou o Modo Editor. */
export function GaleriaClone() {
  return <section className="clone-secao clone-galeria" aria-labelledby="clone-galeria-titulo">
    {/* 13/11: ele trocou o "Modo Clone + Modo Editor = combo perfeito" (quem acabou de comprar pode nem saber o que é o
        Modo Editor) por este título, na mesma tipografia grande: linha fina itálica + linha forte em roxo */}
    <div className="clone-secao-topo">
      <h2 id="clone-galeria-titulo" className="clone-titulo-grande"><span className="clone-t-fina">Vídeos gerados</span> <span className="clone-t-forte">pelo meu clone</span></h2>
      <p>Anúncios, aulas e vídeo para o YouTube. Eu só escrevi o texto, e ele falou com o meu rosto e a minha voz.</p>
    </div>
    <Esteira itens={anuncios} velocidade={45} rotulo="Anúncios gravados pelo clone" render={(v, i, e) => <CartaoClone key={i} v={v} {...e} />} />
    <Esteira itens={longos} velocidade={45} reverso rotulo="Aulas e vídeo do YouTube gravados pelo clone" render={(v, i, e) => <CartaoClone key={i} v={v} deitado {...e} />} />
  </section>;
}

/** Liga quando o elemento entra na tela (e desliga quando sai). Só troca estado; a animação fica no CSS. */
export function useNaTelaClone<T extends HTMLElement>(limiar = 0.35) {
  const ref = useRef<T>(null);
  const [na, setNa] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNa(!!e?.isIntersecting), { threshold: limiar });
    io.observe(el);
    return () => io.disconnect();
  }, [limiar]);
  return [ref, na] as const;
}

/** Fica true quando o elemento chega perto da tela (700 px antes): os vídeos começam a carregar antes de aparecer, para
 *  já tocarem sem demora quando a pessoa chega neles (14/11: "os vídeos demoram um pouquinho a começar"). */
export function usePertoClone<T extends HTMLElement>(ref: React.RefObject<T | null>, margem = '700px 0px') {
  const [perto, setPerto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || perto) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setPerto(true); io.disconnect(); } }, { rootMargin: margem });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margem, perto]);
  return perto;
}

/* ───────── Eu e o meu clone (pedido dele, 13/11): os dois em 9:16, lado a lado, falando; toque para ouvir cada um ─────────
   Eu: a gravação real da DICA da aula 2 (Desktop/MATERIAL PARA AULA 2 - MODO CLONE/DICA.mp4, 187,9 s + 8,1 s: "se eu colocar
   aqui lado a lado com o clone, ele fica fazendo as mesmas expressões que eu"). Clone: o bruto do clone da aula 2
   (D:/aula2clone/bruto/aula2.mp4, 103,8 s + 9,4 s, frase sem o nome da ferramenta). Os dois com a mesma camisa preta. */
const ladoALado = [
  { src: '/videos/clone/eu-real.mp4', quem: 'Eu', nota: 'gravado de verdade', classe: 'real' },
  { src: '/videos/clone/eu-clone.mp4', quem: 'Meu clone', nota: 'eu só escrevi o texto', classe: 'clone' },
];

export function EuEClone() {
  const [caixa, naTela] = useNaTelaClone<HTMLDivElement>(0.3);
  const perto = usePertoClone(caixa);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [som, setSom] = useState<number | null>(null);
  useEffect(() => {
    videos.current.forEach(v => { if (!v) return; if (naTela) void v.play().catch(() => undefined); else { v.pause(); v.muted = true; } });
    if (!naTela) setSom(null);
  }, [naTela]);
  // o som liga dentro do próprio toque (o iPhone só deixa assim)
  const ouvir = (i: number) => {
    const v = videos.current[i];
    if (!v) return;
    if (som === i) { v.muted = true; setSom(null); return; }
    videos.current.forEach((o, j) => { if (o && j !== i) o.muted = true; });
    v.currentTime = 0;
    v.muted = false;
    void v.play().catch(() => { v.muted = true; setSom(null); });
    setSom(i);
    eventoProprio('Clone_Ouvir', { quem: ladoALado[i]!.classe });
  };
  return <section className="clone-secao clone-lado" aria-labelledby="clone-lado-titulo">
    <div className="clone-secao-topo">
      <h2 id="clone-lado-titulo" className="clone-titulo-grande"><span className="clone-t-fina">Lado a lado:</span> <span className="clone-t-forte">eu e o meu clone</span></h2>
      <p>A mesma pessoa, a mesma camisa. Um eu gravei. O outro, eu só escrevi o texto. Toque em cada um para ouvir.</p>
    </div>
    <div className="clone-lado-par" ref={caixa}>
      {ladoALado.map((l, i) => <figure key={l.classe} className={`clone-lado-item ${l.classe}${som === i ? ' ouvindo' : ''}`}>
        <div className="clone-lado-video">
          <video ref={el => { videos.current[i] = el; }} src={l.src} poster={l.src.replace(/\.mp4$/, '.webp')} muted loop playsInline preload={perto ? 'auto' : 'none'} aria-label={l.quem} />
          <span className="clone-lado-quem">{l.quem}</span>
          <button type="button" className="clone-lado-ouvir" onClick={() => ouvir(i)} aria-pressed={som === i}>
            {som === i ? <><Volume2 aria-hidden="true" />Ouvindo</> : <><VolumeX aria-hidden="true" />Ouvir</>}
          </button>
        </div>
        <figcaption>{l.nota}</figcaption>
      </figure>)}
    </div>
  </section>;
}

/* ───────── Você escreve, ele fala: o texto aparece sendo digitado; no "Gerar", o clone fala e cada palavra acende ─────────
   Texto e vídeo reais do criativo 13 (TEXTO-CLONE.txt; bruto do clone criativos/13-a-ia-ilustra/bruto/heygen.mp4 de 28,6 s
   a 40,2 s). O tempo de cada palavra vem de D:/criativo13/work/linha.json (mesma linha do tempo do bruto, conferido). */
const roteiro = 'Agora pensa no próximo vídeo que você vai gravar. Aquele em que você explica uma coisa que só você sabe explicar. Imagina que, enquanto você fala, a explicação aparece na tela.';
const temposRoteiro = [0.32, 0.44, 0.72, 0.92, 1.12, 1.48, 1.64, 1.8, 1.96, 2.92, 3.2, 3.48, 3.64, 3.88, 4.28, 4.4, 4.72, 5.24, 5.48, 5.76, 6.08, 7.52, 7.8, 8.56, 8.76, 9.08, 9.96, 10.08, 10.44, 10.8, 11.08];

export function VoceEscreve() {
  const palavras = roteiro.split(' ');
  const [caixa, naTela] = useNaTelaClone<HTMLDivElement>(0.4);
  const perto = usePertoClone(caixa);
  const [digitou, setDigitou] = useState(false);
  const [estado, setEstado] = useState<'espera' | 'falando' | 'fim'>('espera');
  const video = useRef<HTMLVideoElement>(null);
  const spans = useRef<(HTMLSpanElement | null)[]>([]);
  const quadro = useRef(0);
  const marcar = (atual: number) => spans.current.forEach((s, i) => { if (!s) return; s.classList.toggle('dita', i < atual); s.classList.toggle('agora', i === atual); });
  useEffect(() => { if (naTela) setDigitou(true); }, [naTela]);
  useEffect(() => () => cancelAnimationFrame(quadro.current), []);
  useEffect(() => {
    const v = video.current;
    if (!naTela && v && !v.paused) { v.pause(); cancelAnimationFrame(quadro.current); setEstado('espera'); marcar(-1); }
  }, [naTela]);
  const acompanhar = () => {
    const v = video.current;
    if (!v) return;
    let atual = -1;
    for (let i = 0; i < temposRoteiro.length; i++) if (v.currentTime >= temposRoteiro[i]!) atual = i;
    marcar(atual);
    if (!v.paused && !v.ended) quadro.current = requestAnimationFrame(acompanhar);
  };
  const gerar = () => {
    const v = video.current;
    if (!v) return;
    marcar(-1);
    v.currentTime = 0;
    v.muted = false;
    void v.play().then(() => { setEstado('falando'); cancelAnimationFrame(quadro.current); quadro.current = requestAnimationFrame(acompanhar); }).catch(() => undefined);
    eventoProprio('Clone_Gerar');
  };
  return <section className="clone-secao clone-escreve" aria-labelledby="clone-escreve-titulo">
    <div className="clone-secao-topo">
      <h2 id="clone-escreve-titulo" className="clone-titulo-grande"><span className="clone-t-fina">Você escreve,</span> <span className="clone-t-forte">ele fala</span></h2>
      <p>Este texto eu escrevi para um anúncio. O vídeo é o que o clone gravou com ele. Toque em gerar.</p>
    </div>
    <div className={`clone-escreve-palco${digitou ? ' digitando' : ''}`} data-estado={estado} ref={caixa}>
      <div className="clone-roteiro">
        <div className="clone-roteiro-topo"><PenLine aria-hidden="true" /><span>Roteiro</span><i>o texto que eu escrevi</i></div>
        <p>{palavras.map((p, i) => <span key={i} ref={el => { spans.current[i] = el; }} style={{ '--i': i } as React.CSSProperties}>{p} </span>)}<b className="clone-cursor" aria-hidden="true" /></p>
      </div>
      <div className="clone-escreve-video">
        <video ref={video} src="/videos/clone/escreve.mp4" poster="/videos/clone/escreve.webp" playsInline preload={perto ? 'auto' : 'none'}
          onEnded={() => { cancelAnimationFrame(quadro.current); setEstado('fim'); marcar(temposRoteiro.length); }} aria-label="O clone falando o texto do roteiro" />
        {estado !== 'falando' && <button type="button" className="clone-gerar" onClick={gerar}>
          {estado === 'fim' ? <><RotateCcw aria-hidden="true" />Gerar de novo</> : <><Sparkles aria-hidden="true" />Gerar o vídeo</>}
        </button>}
      </div>
    </div>
  </section>;
}

/* ───────── Por dentro do clone: o que vem de onde (fatos ditos pelo próprio clone na aula 2) ─────────
   "quem define a aparência é a foto"; "o vídeo capta o movimento dos seus olhos e da sua boca ao falar"; "o avatar só faz
   os gestos que você grava, e o áudio desse vídeo vira sua voz"; "ela cria 3 opções, ouça cada uma". Vídeo: bruto do clone
   da aula 1 (D:/aula1clone/bruto2/heygen_fundo.mp4, 80 s + 7 s). */
const partes = [
  { nome: 'Rosto', texto: 'Vem de uma foto sua. É ela que define a aparência.', lado: 'dir', y: 17 },
  { nome: 'Olhos e boca', texto: 'O vídeo de movimento ensina como eles se mexem quando você fala.', lado: 'esq', y: 47 },
  { nome: 'Voz', texto: 'Sai do áudio da sua gravação. Você ouve as opções e fica com a que soa como você.', lado: 'dir', y: 64 },
  { nome: 'Gestos', texto: 'Ele só faz os gestos que você gravou.', lado: 'esq', y: 84 },
];

export function PorDentro() {
  const [caixa, naTela] = useNaTelaClone<HTMLDivElement>(0.35);
  const perto = usePertoClone(caixa);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => { const v = video.current; if (!v) return; if (naTela) void v.play().catch(() => undefined); else v.pause(); }, [naTela]);
  return <section className="clone-secao clone-dentro" aria-labelledby="clone-dentro-titulo">
    <div className="clone-secao-topo">
      <h2 id="clone-dentro-titulo" className="clone-titulo-grande"><span className="clone-t-fina">Por dentro</span> <span className="clone-t-forte">do clone</span></h2>
      <p>Não é uma foto com a boca mexendo. Cada parte vem de você.</p>
    </div>
    <div className={`clone-dentro-palco${naTela ? ' ligado' : ''}`} ref={caixa}>
      <video ref={video} src="/videos/clone/anatomia.mp4" poster="/videos/clone/anatomia.webp" muted loop playsInline preload={perto ? 'auto' : 'none'} aria-hidden="true" />
      <span className="clone-dentro-varre" aria-hidden="true" />
      {partes.map((p, i) => <span key={p.nome} className={`clone-dentro-pino ${p.lado}`} style={{ top: `${p.y}%`, '--i': i } as React.CSSProperties} aria-hidden="true"><i />{p.nome}</span>)}
    </div>
    <ol className="clone-dentro-lista">
      {partes.map((p, i) => <li key={p.nome}><b>{String(i + 1).padStart(2, '0')}</b><div><strong>{p.nome}</strong><p>{p.texto}</p></div></li>)}
    </ol>
  </section>;
}

/* ───────── Uma gravação, vídeos para sempre: a gravação real se divide em 4, 9 e 16 vídeos do clone ─────────
   14/11: a versão com capas em código travava na troca no iPhone dele (2 vezes). Agora é UM vídeo pronto
   (videos/clone/uma-gravacao.mp4, 10 s, montado no ffmpeg: gravação real até 2,6 s, depois trocas suaves para 4 (2,6 s),
   9 (3,7 s) e 16 (4,8 s) quadradinhos, cada um um vídeo diferente do clone mexendo). O celular só toca o vídeo; o contador
   por cima acompanha o tempo do vídeo (só troca um atributo). Toca uma vez quando aparece e para no quadro de 16. */
const TROCAS_GRAVACAO = [2.6, 3.7, 4.8];
const CONTADOR = [{ n: '1', t: 'gravação' }, { n: '4', t: 'vídeos' }, { n: '9', t: 'vídeos' }, { n: '16', t: 'vídeos' }];

export function UmaGravacao() {
  const [caixa, naTela] = useNaTelaClone<HTMLDivElement>(0.45);
  const perto = usePertoClone(caixa);
  const video = useRef<HTMLVideoElement>(null);
  const [etapa, setEtapa] = useState(0);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!naTela) { v.pause(); v.currentTime = 0; setEtapa(0); return; }
    v.currentTime = 0;
    void v.play().catch(() => { v.currentTime = 9.5; setEtapa(3); }); // sem autoplay: mostra o quadro final, de 16
    // o número troca no meio de cada troca do vídeo (0,2 s depois do início): quadro a quadro onde dá (requestVideoFrameCallback),
    // senão pelo timeupdate
    const acompanha = () => { const t = v.currentTime; setEtapa(TROCAS_GRAVACAO.filter(x => t >= x + .2).length); };
    let id = 0, vivo = true;
    const quadro = () => { if (!vivo) return; acompanha(); id = v.requestVideoFrameCallback(quadro); };
    const quadroAQuadro = typeof HTMLVideoElement.prototype.requestVideoFrameCallback === 'function';
    if (quadroAQuadro) id = v.requestVideoFrameCallback(quadro);
    else v.addEventListener('timeupdate', acompanha);
    return () => { vivo = false; if (quadroAQuadro) v.cancelVideoFrameCallback(id); v.removeEventListener('timeupdate', acompanha); };
  }, [naTela]);
  return <section className="clone-secao clone-mult" aria-labelledby="clone-mult-titulo">
    <div className="clone-secao-topo">
      <h2 id="clone-mult-titulo" className="clone-titulo-grande"><span className="clone-t-fina">Uma gravação.</span> <span className="clone-t-forte">Vídeos para sempre.</span></h2>
      <p>Você grava uma vez para criar o clone. Depois, cada vídeo novo é só um texto novo.</p>
    </div>
    <div className="clone-mult-palco" data-etapa={etapa} ref={caixa} role="img" aria-label="Uma gravação de verdade que vira 4, 9 e 16 vídeos do clone">
      <video ref={video} src="/videos/clone/uma-gravacao.mp4" poster="/videos/clone/uma-gravacao.webp" muted playsInline preload={perto ? 'auto' : 'none'} />
      <div className="clone-mult-conta" aria-hidden="true">
        {/* 13/11: frases grandes, em cor viva, no meio, número e palavra na mesma linha, em Bricolage Grotesque */}
        {CONTADOR.map((c, k) => <span key={k} className={k === etapa ? 'on' : undefined}><b>{c.n}</b><i>{c.t}</i></span>)}
      </div>
    </div>
  </section>;
}

const modulos = [
  { capa: '/img/clone/modulo-01.webp', numero: '01', titulo: 'Comece aqui', texto: 'O que é um clone, as três partes dele (aparência, movimento e voz) e o que você vai precisar.' },
  { capa: '/img/clone/modulo-02.webp', numero: '02', titulo: 'Criando o seu avatar', texto: 'Tela por tela: a conta, a sua foto, a gravação do seu movimento e a sua voz clonada.' },
  { capa: '/img/clone/modulo-03.webp', numero: '03', titulo: 'Criando o vídeo', texto: 'Do texto ao vídeo pronto: a voz em português, a pronúncia certa, o teste de 10 segundos e o download para editar.' },
];

/** As 3 aulas. Cada capa aparece "sendo gerada", com uma linha roxa varrendo de cima para baixo, quando entra na tela. */
export function Modulos() {
  const [caixa, naTela] = useNaTelaClone<HTMLDivElement>(0.25);
  const [viu, setViu] = useState(false);
  useEffect(() => { if (naTela) setViu(true); }, [naTela]);
  return <section className="clone-secao" aria-labelledby="clone-aulas">
    <div className="clone-secao-topo"><h2 id="clone-aulas" className="clone-titulo-grande"><span className="clone-t-fina">O que tem</span> <span className="clone-t-forte">dentro</span></h2><p>Um mini curso direto ao ponto, em 3 aulas.</p></div>
    <div className={`clone-modulos${viu ? ' revelado' : ''}`} ref={caixa}>
      {modulos.map((m, i) => <article key={m.numero} className="clone-modulo" style={{ '--i': i } as React.CSSProperties}>
        <span className="clone-modulo-capa"><img src={m.capa} width={640} height={960} alt={`Aula ${m.numero}: ${m.titulo}`} loading="lazy" /></span>
        <div><span>Aula {m.numero}</span><strong>{m.titulo}</strong><p>{m.texto}</p></div>
      </article>)}
    </div>
  </section>;
}

const perguntas = [
  { p: 'Preciso pagar a ferramenta do clone?', r: 'Dá para começar no plano grátis da ferramenta, sem cadastrar cartão. No grátis, o vídeo sai com marca d’água e com até um minuto. Para vídeos maiores e sem marca, é o plano pago dela.' },
  { p: 'Preciso saber editar?', r: 'Não. O clone grava, e você manda o vídeo para o Modo Editor, que você acabou de comprar.' },
];

/** Dúvidas. Quando existirem os vídeos do clone respondendo (siteConfig.clone.perguntas), viram "Pergunte ao clone". */
export function Duvidas() {
  const comVideo = siteConfig.clone.perguntas.filter(q => q.video);
  if (comVideo.length) return <PergunteAoClone itens={comVideo} />;
  return <section className="clone-secao" aria-labelledby="clone-duvidas">
    <div className="clone-secao-topo"><h2 id="clone-duvidas" className="clone-titulo-grande"><span className="clone-t-fina">Ficou alguma</span> <span className="clone-t-forte">dúvida?</span></h2></div>
    <dl className="clone-faq">
      {perguntas.map(q => <div key={q.p}><dt>{q.p}</dt><dd>{q.r}</dd></div>)}
    </dl>
  </section>;
}

/** "Pergunte ao clone" (ideia das páginas da Tavus e da D-ID): a pessoa toca numa dúvida e o próprio clone responde em vídeo.
 *  As respostas são frases que o clone já falou na aula 2 (ver siteConfig.clone.perguntas); o som liga no próprio toque. */
const ESPERA_PERGUNTA = '/videos/clone/pergunte-espera.mp4';

function PergunteAoClone({ itens }: { itens: { pergunta: string; video: string }[] }) {
  // 14/11: a imagem parada parecia travada (boca torta). Enquanto espera, o clone fica mexendo, sem som, em loop
  // (bruto do clone da aula 2, 40 s + 6 s, começando com a boca natural); a resposta entra no lugar com som.
  const [caixa, naTela] = useNaTelaClone<HTMLDivElement>(0.3);
  const perto = usePertoClone(caixa);
  const video = useRef<HTMLVideoElement>(null);
  const [atual, setAtual] = useState<number | null>(null);
  useEffect(() => { const v = video.current; if (!v) return; if (naTela) void v.play().catch(() => undefined); else v.pause(); }, [naTela]);
  const esperar = () => {
    const v = video.current;
    if (!v) return;
    v.muted = true; v.loop = true; v.src = ESPERA_PERGUNTA;
    void v.play().catch(() => undefined);
    setAtual(null);
  };
  const perguntar = (i: number) => {
    const v = video.current;
    if (!v) return;
    v.loop = false; v.src = itens[i]!.video; v.muted = false;
    void v.play().catch(() => undefined);
    v.parentElement?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); // a resposta fica à vista
    setAtual(i);
    eventoProprio('Clone_Pergunta', { pergunta: itens[i]!.pergunta });
  };
  return <section className="clone-secao clone-pergunte" aria-labelledby="clone-pergunte-titulo">
    <div className="clone-secao-topo">
      <h2 id="clone-pergunte-titulo" className="clone-titulo-grande"><span className="clone-t-fina">Ficou com dúvida?</span> <span className="clone-t-forte">Pergunte ao clone</span></h2>
      <p>Quem responde é o meu clone, com som.</p>
    </div>
    <div className={`clone-pergunte-palco${atual === null ? ' esperando' : ''}`} ref={caixa}>
      <div className="clone-pergunte-video">
        <video ref={video} src={ESPERA_PERGUNTA} poster="/videos/clone/pergunte-espera.webp" muted loop playsInline preload={perto ? 'auto' : 'none'}
          onEnded={esperar} aria-label="O clone respondendo" />
        {atual !== null && <span className="clone-pergunte-legenda">{itens[atual]!.pergunta}</span>}
      </div>
      {/* indicação para tocar (14/11: "senão ele não vai saber que tem que clicar") */}
      <p className="clone-pergunte-dica" aria-hidden="true"><ChevronsDown />Toque numa pergunta</p>
      <ul className="clone-pergunte-lista">
        {itens.map((q, i) => <li key={q.pergunta} style={{ '--i': i } as React.CSSProperties}>
          <button type="button" className={atual === i ? 'ativa' : undefined} onClick={() => perguntar(i)}>
            <MessageCircleQuestionMark aria-hidden="true" /><span>{q.pergunta}</span><b>{atual === i ? 'Respondendo' : 'Perguntar'}</b>
          </button>
        </li>)}
      </ul>
    </div>
  </section>;
}

/** Fecho: o resumo da oferta com a garantia, e um botão que sobe até os botões da Kiwify, no topo. */
const itensFecho = ['3 aulas, tela por tela', 'Começa no plano grátis da ferramenta, sem cartão', 'Feito para usar junto com o Modo Editor'];
/** `href`/`aoClicar`/`itens`/`parcela`/`id`: a página de vendas (/clone) usa o mesmo cartão como oferta, com o checkout. */
export function Fecho({ preco, precoDe = 0, frase, textoBotao, href = '#oferta', aoClicar, itens = itensFecho, parcela = 0, id }: { preco: number; precoDe?: number; frase: React.ReactNode; textoBotao: string; href?: string; aoClicar?: (a: HTMLAnchorElement) => void; itens?: string[]; parcela?: number; id?: string }) {
  const sobe = href.startsWith('#');
  return <section className="clone-secao clone-fim" id={id} aria-labelledby="clone-fim-titulo">
    <div className="clone-fim-caixa">
      <div className="clone-oferta-marca"><img src="/img/clone/icone.webp" width={44} height={44} alt="" /><h2 id="clone-fim-titulo">Modo Clone</h2></div>
      <p className="clone-fim-frase">{frase}</p>
      <ul className="clone-oferta-lista">
        {itens.map(i => <li key={i}><Check aria-hidden="true" />{i}</li>)}
      </ul>
      <div className="clone-preco">
        {precoDe > preco && <s className="clone-preco-de">de {brl(precoDe)}</s>}
        <strong>{brl(preco)}</strong><span>{parcela > 0 ? <>ou 12x de {brl(parcela)} no cartão · </> : null}pagamento único, sem mensalidade</span>
      </div>
      <a href={href} className={`clone-sim${sobe ? ' clone-sim-sobe' : ''}${href.includes('whatsapp') ? ' zap-link' : ''}`} target={!sobe && href.includes('whatsapp') ? '_blank' : undefined} rel={!sobe ? 'noopener noreferrer' : undefined} onClick={e => aoClicar?.(e.currentTarget)}>{textoBotao} {sobe ? <ArrowUp aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}</a>
      <p className="clone-garantia"><ShieldCheck aria-hidden="true" />7 dias de garantia. Se não gostar, você pede o reembolso.</p>
    </div>
  </section>;
}
