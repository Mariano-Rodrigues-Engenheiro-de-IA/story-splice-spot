/* /dentista, 28/12/2026, pedido dele: "o cara cair na página e ficar deslumbrado com tanta coisa que tem lá dentro".
   Entra no lugar da esteira "Alguns vídeos que já estão na biblioteca" (mesmo id #exemplos: a barra de compra conta
   com ele). Um pedaço da própria Biblioteca, escuro como ela: os números, TODOS os vídeos separados por procedimento
   (tocando sozinhos quando aparecem), os carrosséis e os stories passando, e o que chega nas próximas semanas.
   Tudo sai de src/lib/biblioteca.ts e biblioteca-bonus.ts: vídeo novo na Biblioteca aparece aqui sozinho.
   28/12 (pedido dele): é um CATÁLOGO. Nada abre nem toca com som ao clicar: os vídeos só passam a prévia muda
   (sem play, sem modal) e os carrosséis e stories só passam na esteira. Assistir e baixar, só lá dentro.
   REGRA dele (28/12): a quantidade de peças é oculta. Nada de número (vídeos, carrosséis, stories, peças) nesta seção;
   ela só mostra EXEMPLOS, e nunca a lista inteira. */
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronRight, Images, Mic, Music } from 'lucide-react';
import { emBreve, porPrateleira, videos, type VideoBiblioteca } from '@/lib/biblioteca';
import { carrosseis, mini, stories, type Peca } from '@/lib/biblioteca-bonus';

/** Os que entraram por último ganham a etiqueta "Novo". */
const NOVOS = new Set(['dente-que-falta', 'siso-quando-tirar', 'sorriso-gengival', 'mau-halito', 'fabrica-de-lentes']);
/** Quantos aparecem antes do "Ver mais exemplos", e o máximo depois dele: a lista inteira nunca aparece (a quantidade é oculta). */
const PRIMEIROS = 10;
const MAIS = 20;

const capa = (src: string) => src.replace(/\.mp4$/, '.webp');
/** Tirar o vídeo da tela não basta: o navegador segue baixando. Isto encerra o download na hora. */
const soltar = (el: HTMLVideoElement) => { el.pause(); el.removeAttribute('src'); el.load(); };
const menosMovimento = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A ordem dos procedimentos é a das prateleiras da Biblioteca (implante e estética na frente). */
const PROCS = porPrateleira(videos).flatMap(g => g.procedimentos);

function Card({ v }: { v: VideoBiblioteca }) {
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
  return <div className="dx-tudo-card" role="img" aria-label={`${v.procedimento}: ${v.titulo}`}>
    <video ref={ref} poster={capa(v.previa)} muted loop playsInline preload="none" aria-hidden="true" />
    <span className="dx-tudo-card-topo"><span className="dx-tudo-proc">{v.procedimento}</span></span>
    <span className="dx-tudo-card-pe">
      {NOVOS.has(v.id) && <span className="dx-tudo-novo">Novo</span>}
      <strong>{v.titulo}</strong>
      <small>{v.narrado ? <><Mic aria-hidden="true" /> Narrado</> : <><Music aria-hidden="true" /> Sem narração</>}</small>
    </span>
  </div>;
}

/** Uma fileira de carrosséis ou stories passando sem fim (para quando o mouse para em cima). */
function Fileira({ pecas, sentido }: { pecas: Peca[]; sentido: 'esq' | 'dir' }) {
  return <div className="dx-tudo-fileira">
    <div className={`dx-tudo-esteira ${sentido}`} style={{ animationDuration: `${pecas.length * 3.2}s` }}>
      {[...pecas, ...pecas].map((p, k) => <div key={`${p.id}-${k}`} className={`dx-tudo-peca ${p.formato}`} role="img" aria-label={`${p.procedimento}: ${p.titulo}`} aria-hidden={k >= pecas.length || undefined}>
        <img src={mini(p.arquivos[0] ?? '')} alt="" loading="lazy" decoding="async" />
        <span className="dx-tudo-proc">{p.procedimento}</span>
        {p.arquivos.length > 1 && <span className="dx-tudo-n" aria-label="Carrossel"><Images aria-hidden="true" /></span>}
      </div>)}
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
  const lista = filtro ? videos.filter(v => v.procedimento === filtro) : videos;
  const mostrar = filtro ? lista : lista.slice(0, todos ? MAIS : PRIMEIROS);
  return <section className="dx-tudo" id="exemplos" aria-labelledby="dx-tudo-titulo">
    <div className="container">
      <div className="dx-tudo-cabeca">
        <span className="dx-tudo-tag">Por dentro da Biblioteca</span>
        <h2 id="dx-tudo-titulo">Tudo isso já está lá dentro, <em>pronto pra postar.</em></h2>
        <p>Alguns exemplos do que você encontra lá dentro. Cada vídeo é um arquivo da biblioteca: lá dentro você assiste, baixa e posta no perfil da sua clínica.</p>
      </div>
      <div className="dx-tudo-chips" role="group" aria-label="Procedimentos">
        <button type="button" className={filtro === '' ? 'on' : ''} onClick={() => setFiltro('')} aria-pressed={filtro === ''}>Todos</button>
        {PROCS.map(p => <button key={p.nome} type="button" className={filtro === p.nome ? 'on' : ''} onClick={() => setFiltro(p.nome)} aria-pressed={filtro === p.nome}>{p.nome}</button>)}
      </div>
      <div className="dx-tudo-grade">{mostrar.map(v => <Card key={v.id} v={v} />)}</div>
      {!filtro && !todos && lista.length > PRIMEIROS && <button type="button" className="dx-tudo-mais" onClick={() => setTodos(true)}>Ver mais exemplos <ChevronRight aria-hidden="true" /></button>}
    </div>

    <div className="dx-tudo-bonus">
      <div className="container dx-tudo-cabeca menor">
        <h3>E não é só vídeo: <em>carrosséis e stories</em> prontos também.</h3>
        <p>Dos mesmos procedimentos, prontos para postar.</p>
      </div>
      <Fileira pecas={variado(carrosseis)} sentido="esq" />
      <Fileira pecas={meio(variado(stories))} sentido="dir" />
    </div>

    <div className="container dx-tudo-fim">
      {emBreve.length > 0 && <div className="dx-tudo-breve"><span>Chegando nas próximas semanas</span><div>{emBreve.map(p => <i key={p}>{p}</i>)}</div></div>}
      <a href="#oferta" className="dx-tudo-cta">Quero acesso à biblioteca <ArrowRight aria-hidden="true" /></a>
      <p className="dx-tudo-nota">Vídeos novos toda semana. Pagamento único, acesso na hora.</p>
    </div>
  </section>;
}
