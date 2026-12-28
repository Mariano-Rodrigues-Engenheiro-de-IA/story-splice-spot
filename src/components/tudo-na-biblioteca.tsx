/* /dentista, 28/12/2026, pedido dele: "o cara cair na página e ficar deslumbrado com tanta coisa que tem lá dentro".
   Entra no lugar da esteira "Alguns vídeos que já estão na biblioteca" (mesmo id #exemplos: a barra de compra conta
   com ele). Um pedaço da própria Biblioteca, escuro como ela: os números, TODOS os vídeos separados por procedimento
   (tocando sozinhos quando aparecem), os carrosséis e os stories passando, e o que chega nas próximas semanas.
   Tudo sai de src/lib/biblioteca.ts e biblioteca-bonus.ts: vídeo novo na Biblioteca aparece aqui sozinho.
   Ao tocar num vídeo, ele toca COM som por até 20 s e para com o convite; o arquivo inteiro só lá dentro. */
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Images, Lock, Mic, Music, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { emBreve, porPrateleira, procedimentos, totalVideos, videos, type VideoBiblioteca } from '@/lib/biblioteca';
import { carrosseis, mini, stories, ver, type Peca } from '@/lib/biblioteca-bonus';
import { NumberTicker } from '@/components/number-ticker';

/** Os que entraram por último ganham a etiqueta "Novo". */
const NOVOS = new Set(['dente-que-falta', 'siso-quando-tirar', 'sorriso-gengival', 'mau-halito', 'fabrica-de-lentes']);
/** Quantos aparecem antes do "Ver todos" (só em "Todos"). */
const PRIMEIROS = 10;
/** Até onde o vídeo toca aqui na página. */
const AMOSTRA_S = 20;

const capa = (src: string) => src.replace(/\.mp4$/, '.webp');
const paraVer = (id: string) => `/videos/biblioteca/ver/${id}.mp4`;
/** Tirar o vídeo da tela não basta: o navegador segue baixando. Isto encerra o download na hora. */
const soltar = (el: HTMLVideoElement) => { el.pause(); el.removeAttribute('src'); el.load(); };
const menosMovimento = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A ordem dos procedimentos é a das prateleiras da Biblioteca (implante e estética na frente). */
const PROCS = porPrateleira(videos).flatMap(g => g.procedimentos);

function Card({ v, onAbrir }: { v: VideoBiblioteca; onAbrir: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined' || menosMovimento()) return;
    // toca a prévia muda quando o card aparece inteiro e solta quando sai (a página tem muitos)
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) { if (!el.getAttribute('src')) el.src = v.previa; void el.play().catch(() => undefined); }
      else if (el.getAttribute('src')) {
        const inteiro = el.buffered.length > 0 && el.buffered.end(el.buffered.length - 1) >= el.duration - 0.5;
        if (inteiro) el.pause(); else soltar(el);
      }
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); soltar(el); };
  }, [v.previa]);
  return <button type="button" className="dx-tudo-card" onClick={onAbrir} aria-label={`Assistir: ${v.titulo}`}>
    <video ref={ref} poster={capa(v.previa)} muted loop playsInline preload="none" aria-hidden="true" />
    <span className="dx-tudo-card-topo"><span className="dx-tudo-proc">{v.procedimento}</span></span>
    <span className="dx-tudo-play" aria-hidden="true"><Play /></span>
    <span className="dx-tudo-card-pe">
      {NOVOS.has(v.id) && <span className="dx-tudo-novo">Novo</span>}
      <strong>{v.titulo}</strong>
      <small>{v.narrado ? <><Mic aria-hidden="true" /> Narrado</> : <><Music aria-hidden="true" /> Sem narração</>}</small>
    </span>
  </button>;
}

/** O vídeo aberto: toca com som até AMOSTRA_S e para com o convite. */
function Amostra({ v, onFechar }: { v: VideoBiblioteca; onFechar: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [fim, setFim] = useState(false);
  const [mudo, setMudo] = useState(false);
  const [t, setT] = useState(0);
  const limite = useRef(AMOSTRA_S);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.src = paraVer(v.id);
    el.muted = false;
    // o toque no card libera o som; se o navegador barrar, toca mudo e mostra o botão do som
    el.play().catch(() => { el.muted = true; setMudo(true); void el.play().catch(() => undefined); });
    return () => soltar(el);
  }, [v.id]);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') onFechar(); };
    document.addEventListener('keydown', tecla);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', tecla); document.body.style.overflow = ''; };
  }, [onFechar]);
  const andou = () => {
    const el = ref.current;
    if (!el) return;
    limite.current = Math.min(AMOSTRA_S, el.duration || AMOSTRA_S);
    setT(el.currentTime);
    if (el.currentTime >= AMOSTRA_S) { el.pause(); setFim(true); }
  };
  const deNovo = () => { const el = ref.current; if (!el) return; el.currentTime = 0; setFim(false); void el.play().catch(() => undefined); };
  const som = () => { const el = ref.current; if (!el) return; el.muted = !el.muted; setMudo(el.muted); };
  const comprar = () => { onFechar(); window.setTimeout(() => document.getElementById('oferta')?.scrollIntoView({ behavior: 'smooth' }), 60); };
  return <div className="dx-tudo-modal" role="dialog" aria-modal="true" aria-label={v.titulo} onClick={onFechar}>
    <div className="dx-tudo-modal-caixa" onClick={e => e.stopPropagation()}>
      <button type="button" className="dx-tudo-fechar" onClick={onFechar} aria-label="Fechar"><X /></button>
      <div className="dx-tudo-tela">
        <video ref={ref} poster={capa(v.previa)} playsInline onTimeUpdate={andou} onEnded={() => setFim(true)} onClick={som} />
        <span className="dx-tudo-barra" aria-hidden="true"><i style={{ transform: `scaleX(${Math.min(1, t / limite.current)})` }} /></span>
        {!fim && <button type="button" className="dx-tudo-som" onClick={som} aria-label={mudo ? 'Ligar o som' : 'Desligar o som'}>{mudo ? <VolumeX /> : <Volume2 />}</button>}
        {fim && <div className="dx-tudo-convite">
          <Lock aria-hidden="true" />
          <p><strong>O vídeo inteiro está na biblioteca,</strong> pronto pra baixar e postar no perfil da sua clínica.</p>
          <a href="#oferta" className="dx-tudo-cta" onClick={e => { e.preventDefault(); comprar(); }}>Quero acesso à biblioteca <ArrowRight aria-hidden="true" /></a>
          <button type="button" className="dx-tudo-denovo" onClick={deNovo}><RotateCcw aria-hidden="true" /> Ver de novo</button>
        </div>}
      </div>
      <div className="dx-tudo-modal-pe">
        <span className="dx-tudo-proc">{v.procedimento}</span>
        <h3>{v.titulo}</h3>
        <p>{v.narrado ? 'Narrado e legendado. É só baixar e postar.' : 'Sem narração: poste assim ou grave a sua voz por cima.'}</p>
      </div>
    </div>
  </div>;
}

/** Um carrossel ou story aberto: as lâminas para ver; baixar só lá dentro. */
function VerPeca({ p, onFechar }: { p: Peca; onFechar: () => void }) {
  const trilho = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const n = p.arquivos.length;
  const ir = (k: number) => { const el = trilho.current; if (el) el.scrollTo({ left: Math.max(0, Math.min(n - 1, k)) * el.clientWidth, behavior: 'smooth' }); };
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') onFechar(); if (e.key === 'ArrowRight') ir(i + 1); if (e.key === 'ArrowLeft') ir(i - 1); };
    document.addEventListener('keydown', tecla);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', tecla); document.body.style.overflow = ''; };
  });
  const comprar = () => { onFechar(); window.setTimeout(() => document.getElementById('oferta')?.scrollIntoView({ behavior: 'smooth' }), 60); };
  return <div className="dx-tudo-modal" role="dialog" aria-modal="true" aria-label={p.titulo} onClick={onFechar}>
    <div className={`dx-tudo-modal-caixa peca ${p.formato}`} onClick={e => e.stopPropagation()}>
      <button type="button" className="dx-tudo-fechar" onClick={onFechar} aria-label="Fechar"><X /></button>
      <div className="dx-tudo-laminas" ref={trilho} onScroll={e => setI(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {p.arquivos.map((a, k) => <img key={a} src={ver(a)} alt={`${p.titulo}, lâmina ${k + 1} de ${n}`} loading={k < 2 ? 'eager' : 'lazy'} />)}
      </div>
      {n > 1 && <>
        <button type="button" className="dx-tudo-seta esq" onClick={() => ir(i - 1)} disabled={i === 0} aria-label="Lâmina anterior"><ChevronLeft /></button>
        <button type="button" className="dx-tudo-seta dir" onClick={() => ir(i + 1)} disabled={i === n - 1} aria-label="Próxima lâmina"><ChevronRight /></button>
      </>}
      <div className="dx-tudo-modal-pe">
        <span className="dx-tudo-proc">{p.procedimento}</span>
        <h3>{p.titulo}</h3>
        {n > 1 && <p className="dx-tudo-pontos" aria-hidden="true">{p.arquivos.map((a, k) => <i key={a} className={k === i ? 'on' : ''} />)}</p>}
        <a href="#oferta" className="dx-tudo-cta pequeno" onClick={e => { e.preventDefault(); comprar(); }}><Lock aria-hidden="true" /> Baixar {p.formato === 'story' ? 'este story' : 'este carrossel'}</a>
      </div>
    </div>
  </div>;
}

/** Uma fileira de carrosséis ou stories passando sem fim (para quando o mouse para em cima). */
function Fileira({ pecas, sentido, onAbrir }: { pecas: Peca[]; sentido: 'esq' | 'dir'; onAbrir: (p: Peca) => void }) {
  return <div className="dx-tudo-fileira">
    <div className={`dx-tudo-esteira ${sentido}`} style={{ animationDuration: `${pecas.length * 3.2}s` }}>
      {[...pecas, ...pecas].map((p, k) => <button key={`${p.id}-${k}`} type="button" className={`dx-tudo-peca ${p.formato}`} onClick={() => onAbrir(p)} aria-label={`Ver: ${p.titulo}`} tabIndex={k < pecas.length ? 0 : -1} aria-hidden={k >= pecas.length}>
        <img src={mini(p.arquivos[0] ?? '')} alt="" loading="lazy" decoding="async" />
        <span className="dx-tudo-proc">{p.procedimento}</span>
        {p.arquivos.length > 1 && <span className="dx-tudo-n"><Images aria-hidden="true" /> {p.arquivos.length}</span>}
      </button>)}
    </div>
  </div>;
}

/** Fileira variada: metade dos carrosséis é de prevenção, então ela alterna com os outros procedimentos
 *  (estes, um de cada assunto antes de repetir) em vez de vir tudo junto. */
function variado(l: Peca[]) {
  const grupos = new Map<string, Peca[]>();
  l.forEach(p => grupos.set(p.procedimento, [...(grupos.get(p.procedimento) ?? []), p]));
  const [maior, ...resto] = [...grupos.values()].sort((x, y) => y.length - x.length);
  const outros: Peca[] = [];
  for (let k = 0; resto.some(g => g[k]); k++) resto.forEach(g => { if (g[k]) outros.push(g[k]!); });
  const pos = new Map<Peca, number>();
  outros.forEach((p, k) => pos.set(p, k / outros.length));
  (maior ?? []).forEach((p, k) => pos.set(p, (k + 0.5) / maior!.length));
  return [...l].sort((x, y) => pos.get(x)! - pos.get(y)!);
}

/** Os stories são dos mesmos assuntos dos carrosséis: a fileira deles começa do meio para não mostrar o mesmo assunto em cima e embaixo. */
const meio = <T,>(l: T[]) => [...l.slice(l.length >> 1), ...l.slice(0, l.length >> 1)];

export function TudoNaBiblioteca() {
  const [filtro, setFiltro] = useState('');
  const [todos, setTodos] = useState(false);
  const [aberto, setAberto] = useState<VideoBiblioteca | null>(null);
  const [peca, setPeca] = useState<Peca | null>(null);
  const lista = filtro ? videos.filter(v => v.procedimento === filtro) : videos;
  const mostrar = filtro || todos ? lista : lista.slice(0, PRIMEIROS);
  const pecas = carrosseis.length + stories.length;
  const NUMEROS: [number, string][] = [[totalVideos, 'vídeos prontos'], [carrosseis.length, 'carrosséis'], [stories.length, 'stories'], [procedimentos.length, 'procedimentos']];
  return <section className="dx-tudo" id="exemplos" aria-labelledby="dx-tudo-titulo">
    <div className="container">
      <div className="dx-tudo-cabeca">
        <span className="dx-tudo-tag">Por dentro da Biblioteca</span>
        <h2 id="dx-tudo-titulo">Tudo isso já está lá dentro, <em>pronto pra postar.</em></h2>
        <p>São {totalVideos + pecas} peças. Cada vídeo abaixo é um arquivo da biblioteca: você baixa e posta no perfil da sua clínica. Toque em qualquer um para assistir.</p>
      </div>
      <ul className="dx-tudo-numeros">
        {NUMEROS.map(([n, rotulo]) => <li key={rotulo}><NumberTicker value={n} className="dx-tudo-num" /><span>{rotulo}</span></li>)}
      </ul>
      <div className="dx-tudo-chips" role="group" aria-label="Procedimentos">
        <button type="button" className={filtro === '' ? 'on' : ''} onClick={() => setFiltro('')} aria-pressed={filtro === ''}>Todos <small>{totalVideos}</small></button>
        {PROCS.map(p => <button key={p.nome} type="button" className={filtro === p.nome ? 'on' : ''} onClick={() => setFiltro(p.nome)} aria-pressed={filtro === p.nome}>{p.nome} <small>{p.total}</small></button>)}
      </div>
      <div className="dx-tudo-grade">{mostrar.map(v => <Card key={v.id} v={v} onAbrir={() => setAberto(v)} />)}</div>
      {!filtro && !todos && lista.length > PRIMEIROS && <button type="button" className="dx-tudo-mais" onClick={() => setTodos(true)}>Ver todos os {lista.length} vídeos <ChevronRight aria-hidden="true" /></button>}
    </div>

    <div className="dx-tudo-bonus">
      <div className="container dx-tudo-cabeca menor">
        <h3>E não é só vídeo: <em>carrosséis e stories</em> prontos também.</h3>
        <p>{carrosseis.length} carrosséis e {stories.length} stories dos mesmos procedimentos. Toque para ver as lâminas.</p>
      </div>
      <Fileira pecas={variado(carrosseis)} sentido="esq" onAbrir={setPeca} />
      <Fileira pecas={meio(variado(stories))} sentido="dir" onAbrir={setPeca} />
    </div>

    <div className="container dx-tudo-fim">
      {emBreve.length > 0 && <div className="dx-tudo-breve"><span>Chegando nas próximas semanas</span><div>{emBreve.map(p => <i key={p}>{p}</i>)}</div></div>}
      <a href="#oferta" className="dx-tudo-cta">Quero acesso à biblioteca <ArrowRight aria-hidden="true" /></a>
      <p className="dx-tudo-nota">Vídeos novos toda semana. Pagamento único, acesso na hora.</p>
    </div>

    {aberto && <Amostra key={aberto.id} v={aberto} onFechar={() => setAberto(null)} />}
    {peca && <VerPeca key={peca.id} p={peca} onFechar={() => setPeca(null)} />}
  </section>;
}
