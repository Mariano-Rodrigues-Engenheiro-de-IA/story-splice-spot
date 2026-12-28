/* /harmonizacao (28/12/2026): "Tudo isso já está lá dentro", a cópia da seção da /dentista (tudo-na-biblioteca.tsx) com
   as peças do Insta Estética. Mesmo id #exemplos (a barra de compra conta com ele). Tudo sai de
   src/lib/biblioteca-estetica.ts: peça nova aparece aqui sozinha, números e abas também (os zerados não aparecem).
   Ao tocar num vídeo, ele toca COM som por até 20 s e para com o convite; o arquivo inteiro só lá dentro. */
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Images, Lock, Mic, Music, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { capa, carrosseis, ehNovo, emBreve, mini, paraVer, ver, porTecnica, stories, videos, type PecaEstetica, type VideoEstetica } from '@/lib/biblioteca-estetica';

const PRIMEIROS = 10;
const LIMITE = 20;                     // regra do Mariano (28/12): a quantidade é oculta, a página só mostra exemplos
const AMOSTRA_S = 20;
const soltar = (el: HTMLVideoElement) => { el.pause(); el.removeAttribute('src'); el.load(); };
const menosMovimento = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const PROCS = porTecnica(videos).flatMap(g => g.procedimentos);
const TIPO: Record<VideoEstetica['tipo'], string> = { mecanismo: '3D', simulacao: 'Simulação', educativo: 'Educativo' };
const irOferta = () => window.setTimeout(() => document.getElementById('oferta')?.scrollIntoView({ behavior: 'smooth' }), 60);

function Card({ v, onAbrir }: { v: VideoEstetica; onAbrir: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined' || menosMovimento()) return;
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
    <span className="dx-tudo-card-topo"><span className="dx-tudo-proc">{v.procedimento}</span><span className="dx-tudo-tipo">{TIPO[v.tipo]}</span></span>
    <span className="dx-tudo-play" aria-hidden="true"><Play /></span>
    <span className="dx-tudo-card-pe">
      {ehNovo(v) && <span className="dx-tudo-novo">Novo</span>}
      <strong>{v.titulo}</strong>
      <small>{v.narrado ? <><Mic aria-hidden="true" /> Narrado</> : <><Music aria-hidden="true" /> Sem narração</>}</small>
    </span>
  </button>;
}

function Amostra({ v, onFechar }: { v: VideoEstetica; onFechar: () => void }) {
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
  return <div className="dx-tudo-modal" role="dialog" aria-modal="true" aria-label={v.titulo} onClick={onFechar}>
    <div className="dx-tudo-modal-caixa" onClick={e => e.stopPropagation()}>
      <button type="button" className="dx-tudo-fechar" onClick={onFechar} aria-label="Fechar"><X /></button>
      <div className="dx-tudo-tela">
        <video ref={ref} poster={capa(v.previa)} playsInline onTimeUpdate={andou} onEnded={() => setFim(true)} onClick={som} />
        <span className="dx-tudo-barra" aria-hidden="true"><i style={{ transform: `scaleX(${Math.min(1, t / limite.current)})` }} /></span>
        {!fim && <button type="button" className="dx-tudo-som" onClick={som} aria-label={mudo ? 'Ligar o som' : 'Desligar o som'}>{mudo ? <VolumeX /> : <Volume2 />}</button>}
        {fim && <div className="dx-tudo-convite">
          <Lock aria-hidden="true" />
          <p><strong>O vídeo inteiro está na biblioteca,</strong> pronto pra baixar e postar no seu perfil.</p>
          <a href="#oferta" className="dx-tudo-cta" onClick={e => { e.preventDefault(); onFechar(); irOferta(); }}>Quero acesso à biblioteca <ArrowRight aria-hidden="true" /></a>
          <button type="button" className="dx-tudo-denovo" onClick={deNovo}><RotateCcw aria-hidden="true" /> Ver de novo</button>
        </div>}
      </div>
      <div className="dx-tudo-modal-pe">
        <span className="dx-tudo-proc">{v.tecnica} · {v.procedimento}</span>
        <h3>{v.titulo}</h3>
        <p>{v.tipo === 'simulacao' ? 'Simulação com pessoa criada por IA, com o aviso "imagem ilustrativa".' : v.narrado ? 'Narrado e legendado. É só baixar e postar.' : 'Sem narração: poste assim ou grave a sua voz por cima.'}</p>
      </div>
    </div>
  </div>;
}

function VerPeca({ p, onFechar }: { p: PecaEstetica; onFechar: () => void }) {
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
        <a href="#oferta" className="dx-tudo-cta pequeno" onClick={e => { e.preventDefault(); onFechar(); irOferta(); }}><Lock aria-hidden="true" /> Baixar {p.formato === 'story' ? 'este story' : 'este carrossel'}</a>
      </div>
    </div>
  </div>;
}

function Fileira({ pecas, sentido, onAbrir }: { pecas: PecaEstetica[]; sentido: 'esq' | 'dir'; onAbrir: (p: PecaEstetica) => void }) {
  return <div className="dx-tudo-fileira">
    <div className={`dx-tudo-esteira ${sentido}`} style={{ animationDuration: `${Math.max(12, pecas.length * 3.2)}s` }}>
      {[...pecas, ...pecas].map((p, k) => <button key={`${p.id}-${k}`} type="button" className={`dx-tudo-peca ${p.formato}`} onClick={() => onAbrir(p)} aria-label={`Ver: ${p.titulo}`} tabIndex={k < pecas.length ? 0 : -1} aria-hidden={k >= pecas.length}>
        <img src={mini(p.arquivos[0] ?? '')} alt="" loading="lazy" decoding="async" />
        <span className="dx-tudo-proc">{p.procedimento}</span>
        {p.arquivos.length > 1 && <span className="dx-tudo-n"><Images aria-hidden="true" /> {p.arquivos.length}</span>}
      </button>)}
    </div>
  </div>;
}

/** Repete a fileira até ter peças bastante para a esteira não ficar com buraco (no começo são poucas). */
const encher = <T,>(l: T[], min = 8) => l.length ? Array.from({ length: Math.ceil(min / l.length) }, () => l).flat() : l;

export function TudoNaEstetica() {
  const [filtro, setFiltro] = useState('');
  const [todos, setTodos] = useState(false);
  const [aberto, setAberto] = useState<VideoEstetica | null>(null);
  const [peca, setPeca] = useState<PecaEstetica | null>(null);
  const lista = filtro ? videos.filter(v => v.procedimento === filtro) : videos;
  const mostrar = lista.slice(0, filtro || todos ? LIMITE : PRIMEIROS);
  return <section className="dx-tudo est-tudo" id="exemplos" aria-labelledby="est-tudo-titulo">
    <div className="container">
      <div className="dx-tudo-cabeca">
        <span className="dx-tudo-tag">Por dentro da Biblioteca</span>
        <h2 id="est-tudo-titulo">Tudo isso já está lá dentro, <em>pronto pra postar.</em></h2>
        <p>Alguns exemplos. Cada vídeo abaixo é um arquivo da biblioteca: você baixa e posta no seu perfil. Toque para assistir.</p>
      </div>
      {PROCS.length > 1 && <div className="dx-tudo-chips" role="group" aria-label="Procedimentos">
        <button type="button" className={filtro === '' ? 'on' : ''} onClick={() => setFiltro('')} aria-pressed={filtro === ''}>Todos</button>
        {PROCS.map(p => <button key={p.nome} type="button" className={filtro === p.nome ? 'on' : ''} onClick={() => setFiltro(p.nome)} aria-pressed={filtro === p.nome}>{p.nome}</button>)}
      </div>}
      <div className={`dx-tudo-grade ${mostrar.length < 4 ? 'poucos' : ''}`}>{mostrar.map(v => <Card key={v.id} v={v} onAbrir={() => setAberto(v)} />)}</div>
      {!filtro && !todos && lista.length > PRIMEIROS && <button type="button" className="dx-tudo-mais" onClick={() => setTodos(true)}>Ver mais exemplos <ChevronRight aria-hidden="true" /></button>}
    </div>

    {(carrosseis.length > 0 || stories.length > 0) && <div className="dx-tudo-bonus">
      <div className="container dx-tudo-cabeca menor">
        <h3>E não é só vídeo: <em>carrosséis e stories</em> prontos também.</h3>
        <p>Toque para ver as lâminas.</p>
      </div>
      {carrosseis.length > 0 && <Fileira pecas={encher(carrosseis)} sentido="esq" onAbrir={setPeca} />}
      {stories.length > 0 && <Fileira pecas={encher(stories)} sentido="dir" onAbrir={setPeca} />}
    </div>}

    <div className="container dx-tudo-fim">
      {emBreve.length > 0 && <div className="dx-tudo-breve"><span>Chegando nas próximas semanas</span><div>{emBreve.map(t => <i key={t.nome}>{t.nome}</i>)}</div></div>}
      <a href="#oferta" className="dx-tudo-cta">Quero acesso à biblioteca <ArrowRight aria-hidden="true" /></a>
      <p className="dx-tudo-nota">Peças novas toda semana. Pagamento único, acesso na hora.</p>
    </div>

    {aberto && <Amostra key={aberto.id} v={aberto} onFechar={() => setAberto(null)} />}
    {peca && <VerPeca key={peca.id} p={peca} onFechar={() => setPeca(null)} />}
  </section>;
}
