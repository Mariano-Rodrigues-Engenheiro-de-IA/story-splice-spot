/* A tela da Biblioteca Insta Odonto (19/12/2026): prateleiras e assuntos, busca, um card por peça e, ao tocar, o vídeo grande
   com o botão Baixar. Com a chave do aluno o Baixar entrega o arquivo; sem ela é vitrine e o botão leva à compra. */
import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Images, Lock, Mic, Music, Play, Search, Sparkles, X } from 'lucide-react';
import { CHAVE_ALUNO, comSuasFotos, emBreve, pedidoDe, porPrateleira, totalVideos, videos, type Pedido, type VideoBiblioteca } from '@/lib/biblioteca';
import { CardPeca, VisorPeca } from '@/components/biblioteca-bonus';
import { carrosseis, FORMATOS, stories, type Formato, type Peca } from '@/lib/biblioteca-bonus';
import { eventoProprio } from '@/lib/pixel';

const capa = (src: string) => src.replace(/\.mp4$/, '.webp');
/** Versão leve só para assistir: o arquivo de baixar (até 25 MB) demorava até 15 s para começar. Gerada por dentista/bib6/ver_rapido.py. */
const paraVer = (id: string) => `/videos/biblioteca/ver/${id}.mp4`;

/** O que a tela mostra: um vídeo pronto (com arquivo) ou o que é feito com as fotos da pessoa (sem arquivo). */
type Item = Pick<VideoBiblioteca, 'id' | 'titulo' | 'procedimento' | 'previa' | 'pedido'> & Partial<VideoBiblioteca>;

/** "Fazer um igual": os passos e o prompt para copiar (era o que o Catálogo de Estilos entregava até 21/12). */
function FazerIgual({ id, pedido }: { id: string; pedido: Pedido }) {
  const [copiado, setCopiado] = useState(false);
  async function copiar() {
    try { await navigator.clipboard.writeText(pedido.prompt); }
    catch {
      const t = document.createElement('textarea');
      t.value = pedido.prompt; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } finally { t.remove(); }
    }
    setCopiado(true);
    setTimeout(() => setCopiado(false), 4000);
    eventoProprio('Biblioteca_Copiar', { video: id }, false);
  }
  return <div className="bib-igual">
    <h3>Faça o seu no {pedido.onde}</h3>
    <ol>{pedido.passos.map(p => <li key={p}>{p}</li>)}</ol>
    <button type="button" className={`bib-copiar ${copiado ? 'ok' : ''}`} onClick={copiar}>{copiado ? <><Check aria-hidden="true" /> Copiado</> : <><Copy aria-hidden="true" /> Copiar prompt</>}</button>
    {pedido.link && <a className="bib-abrir" href={pedido.link} target="_blank" rel="noopener noreferrer">Abrir o {pedido.onde} <ExternalLink aria-hidden="true" /></a>}
    <details><summary>Ver o prompt</summary><p className="bib-prompt">{pedido.prompt}</p></details>
  </div>;
}

/** Tirar o vídeo da tela não basta: o navegador segue baixando e atrasa o próximo. Isto encerra o download na hora. */
const soltar = (el: HTMLVideoElement) => { el.pause(); el.removeAttribute('src'); el.load(); };

function Card({ v, onAbrir }: { v: Item; onAbrir: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  // o src é ligado à mão (e não pelo React) para poder ser solto quando a prévia para
  const tocar = () => { const el = ref.current; if (!el) return; if (!el.getAttribute('src')) el.src = v.previa; void el.play().catch(() => undefined); };
  const parar = () => {
    const el = ref.current;
    if (!el?.getAttribute('src')) return;
    const inteiro = el.buffered.length > 0 && el.buffered.end(el.buffered.length - 1) >= el.duration - 0.5;
    if (inteiro) el.pause(); else soltar(el);
  };
  // No celular a prévia toca quando o card aparece. No computador cabem muitos na tela: toca ao passar o mouse.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined' || window.matchMedia('(hover: hover)').matches) return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) tocar(); else parar();
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); soltar(el); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <button type="button" className="bib-card" onClick={() => { parar(); onAbrir(); }} onPointerEnter={e => { if (e.pointerType === 'mouse') tocar(); }} onPointerLeave={e => { if (e.pointerType === 'mouse') parar(); }} aria-label={`Abrir: ${v.titulo}`}>
    <video ref={ref} poster={capa(v.previa)} muted loop playsInline preload="none" aria-hidden="true" />
    <span className="bib-card-tag">{v.procedimento}</span>
    <span className="bib-play" aria-hidden="true"><Play /></span>
    <span className="bib-card-pe"><strong>{v.titulo}</strong><small>{!v.arquivo ? <><Images aria-hidden="true" /> Você manda duas fotos</> : v.narrado ? <><Mic aria-hidden="true" /> Narrado</> : <><Music aria-hidden="true" /> Sem narração</>}</small></span>
  </button>;
}

function Aberto({ v, aluno, onFechar }: { v: Item; aluno: boolean; onFechar: () => void }) {
  const pedido = aluno ? pedidoDe(v.pedido) : null;
  const [igual, setIgual] = useState(!v.arquivo);
  const fimRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fonte = aluno && v.arquivo ? paraVer(v.id) : v.previa;
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.src = fonte;
    void el.play().catch(() => undefined);
    return () => soltar(el);
  }, [fonte]);
  useEffect(() => { if (igual && v.arquivo) fimRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [igual, v.arquivo]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onFechar(); };
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [onFechar]);
  return <div className="bib-modal" role="dialog" aria-modal="true" aria-label={v.titulo} onClick={onFechar}>
    <div className="bib-modal-caixa bib-video" onClick={e => e.stopPropagation()}>
      <button type="button" className="bib-fechar" onClick={onFechar} aria-label="Fechar"><X /></button>
      <video ref={videoRef} poster={capa(v.previa)} controls={aluno && !!v.arquivo} muted={!aluno || !v.arquivo} autoPlay loop playsInline />
      <div className="bib-modal-pe">
        <span className="bib-card-tag">{v.procedimento}</span>
        <h2>{v.titulo}</h2>
        <p>{!v.arquivo ? 'Este é o único que não vem pronto: ele é feito com as fotos do seu paciente.' : v.narrado ? 'Narrado. É só baixar e postar.' : 'Sem narração: poste assim ou grave a sua voz por cima.'}</p>
        {v.arquivo && (aluno
          ? <a className="bib-baixar" href={v.arquivo} download={v.nome} onClick={() => eventoProprio('Biblioteca_Baixar', { video: v.id }, false)}><Download aria-hidden="true" /> Baixar o vídeo</a>
          : <a className="bib-baixar" href="/dentista#oferta" onClick={() => eventoProprio('Biblioteca_Vitrine', { video: v.id }, false)}><Lock aria-hidden="true" /> Baixar o vídeo</a>)}
        {pedido && v.arquivo && !igual && <button type="button" className="bib-fazer" onClick={() => { setIgual(true); eventoProprio('Biblioteca_FazerIgual', { video: v.id }, false); }}><Sparkles aria-hidden="true" /> Fazer um igual</button>}
        <div ref={fimRef}>{pedido && igual && <FazerIgual id={v.id} pedido={pedido} />}</div>
        {v.arquivo && <small>{aluno ? 'Em alta qualidade, no formato do Reels. Você pode usar no seu perfil e nos seus anúncios.' : 'Disponível para quem tem o Insta Odonto.'}</small>}
      </div>
    </div>
  </div>;
}

const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
type Qualquer = Item | Peca;
const ehPeca = (x: Qualquer): x is Peca => 'formato' in x;
const NOME: Record<Formato, string> = { videos: 'vídeos', carrosseis: 'carrosséis', stories: 'stories' };

/** 22/12: tela inteira. No computador, a lista de assuntos fica fixa à esquerda, separada por prateleira, e a grade ocupa
 *  todo o resto; no celular, os assuntos viram uma faixa que desliza. */
export function Biblioteca({ chave, abrir, ver }: { chave?: string | undefined; /** id do vídeo que já abre na tela (link das aulas) */ abrir?: string | undefined; /** aba que já vem aberta (link dos módulos bônus) */ ver?: Formato | undefined }) {
  const aluno = chave === CHAVE_ALUNO;
  const [formato, setFormato] = useState<Formato>(aluno && ver ? ver : 'videos');
  /** '' = tudo; 'p:Nome' = uma prateleira; 'a:Nome' = um assunto */
  const [filtro, setFiltro] = useState('');
  const [busca, setBusca] = useState('');
  const [aberto, setAberto] = useState<Qualquer | null>(() => videos.find(v => v.id === abrir) ?? (aluno && abrir === comSuasFotos.id ? comSuasFotos : null));
  const acervo: Record<Formato, Qualquer[]> = { videos, carrosseis, stories };
  const todas = acervo[formato];
  const prateleiras = porPrateleira(todas);
  const q = semAcento(busca.trim());
  const bate = (x: Qualquer) => semAcento(`${x.titulo} ${x.procedimento}`).includes(q);
  const achados = q ? todas.filter(bate) : [];
  const visiveis = q ? (achados.length ? [{ nome: '', itens: achados }] : []) : prateleiras
    .filter(g => !filtro.startsWith('p:') || filtro === `p:${g.nome}`)
    .map(g => ({ nome: g.nome, itens: g.itens.filter(x => !filtro.startsWith('a:') || filtro === `a:${x.procedimento}`) }))
    .filter(g => g.itens.length > 0);
  const total = visiveis.reduce((s, g) => s + g.itens.length, 0);
  const escolher = (f: string) => { setFiltro(f); setBusca(''); window.scrollTo({ top: 0 }); };
  const trocar = (f: Formato) => { setFormato(f); setFiltro(''); window.scrollTo({ top: 0 }); };
  const titulo = filtro ? filtro.slice(2) : q ? 'Busca: ' + busca.trim() : `Todos os ${NOME[formato]}`;
  return <div className="bib">
    <header className="bib-topo">
      <img src="/img/marca/insta-odonto-logo-branco.webp" alt="Insta Odonto" className="bib-logo" />
      {aluno ? <div className="bib-formatos" role="tablist" aria-label="Tipo de conteúdo">
        {FORMATOS.map(f => <button key={f.id} type="button" role="tab" aria-selected={f.id === formato} className={f.id === formato ? 'on' : ''} onClick={() => trocar(f.id)}>{f.nome} <small>{q ? acervo[f.id].filter(bate).length : acervo[f.id].length}</small></button>)}
      </div> : <span className="bib-topo-rotulo">Biblioteca</span>}
      <label className="bib-busca"><Search aria-hidden="true" /><input type="search" value={busca} onChange={e => { setBusca(e.target.value); setFiltro(''); }} placeholder="Buscar: siso, implante, gengiva…" aria-label="Buscar na Biblioteca" /></label>
    </header>
    <div className="bib-corpo">
      <nav className="bib-lado" aria-label="Assuntos">
        <button type="button" className={`bib-lado-tudo ${filtro === '' ? 'on' : ''}`} onClick={() => escolher('')}>Tudo <small>{todas.length}</small></button>
        {prateleiras.map(g => <div key={g.nome} className="bib-lado-grupo">
          <button type="button" className={`bib-lado-nome ${filtro === `p:${g.nome}` ? 'on' : ''}`} onClick={() => escolher(`p:${g.nome}`)}>{g.nome} <small>{g.itens.length}</small></button>
          {g.procedimentos.length > 1 && g.procedimentos.map(p => <button key={p.nome} type="button" className={filtro === `a:${p.nome}` ? 'on' : ''} onClick={() => escolher(`a:${p.nome}`)}>{p.nome} <small>{p.total}</small></button>)}
        </div>)}
      </nav>
      <main className="bib-conteudo">
        <section className="bib-hero">
          <h1>Biblioteca <em>Insta Odonto</em></h1>
          <p>{aluno ? <><strong>{totalVideos + carrosseis.length + stories.length} peças prontas.</strong> Escolha, baixe e poste no Instagram da sua clínica.</> : <><strong>{totalVideos} vídeos prontos.</strong> Escolha, baixe e poste no Instagram da sua clínica.</>}</p>
        </section>
        <nav className="bib-abas" aria-label="Assuntos">
          <button type="button" className={filtro === '' ? 'on' : ''} onClick={() => escolher('')}>Tudo <small>{todas.length}</small></button>
          {prateleiras.flatMap(g => g.procedimentos).map(p => <button key={p.nome} type="button" className={filtro === `a:${p.nome}` ? 'on' : ''} onClick={() => escolher(`a:${p.nome}`)}>{p.nome} <small>{p.total}</small></button>)}
        </nav>
        {(filtro || q) && <div className="bib-titulo"><h2>{titulo}</h2><span>{total} {total === 1 ? (formato === 'videos' ? 'vídeo' : formato === 'stories' ? 'story' : 'carrossel') : NOME[formato]}</span><button type="button" onClick={() => escolher('')}>Ver tudo</button></div>}
        {total === 0 && <p className="bib-vazio">Nada com “{busca.trim()}” em {NOME[formato]}. Tente outra palavra ou olhe os outros formatos.</p>}
        {visiveis.map(g => <section key={g.nome} className="bib-prateleira" aria-label={g.nome || 'Resultado da busca'}>
          {!filtro && g.nome && <h2>{g.nome} <small>{g.itens.length}</small></h2>}
          <div className={`bib-grade ${formato}`}>{g.itens.map(x => ehPeca(x) ? <CardPeca key={x.id} p={x} onAbrir={() => setAberto(x)} /> : <Card key={x.id} v={x} onAbrir={() => setAberto(x)} />)}</div>
        </section>)}
        {formato === 'videos' && !filtro && !q && <>
          {aluno && <section className="bib-prateleira">
            <h2>Com as fotos do seu paciente</h2>
            <div className="bib-grade videos"><Card v={comSuasFotos} onAbrir={() => setAberto(comSuasFotos)} /></div>
          </section>}
          {emBreve.length > 0 && <section className="bib-breve">
            <h2>Chegando <em>nas próximas semanas</em></h2>
            <div className="bib-breve-lista">{emBreve.map(p => <span key={p}>{p}</span>)}</div>
          </section>}
        </>}
      </main>
    </div>
    {!aluno && <a className="bib-cta" href="/dentista#oferta"><Play aria-hidden="true" /> Quero acesso à biblioteca</a>}
    {aberto && (ehPeca(aberto) ? <VisorPeca key={aberto.id} p={aberto} onFechar={() => setAberto(null)} /> : <Aberto v={aberto} aluno={aluno} onFechar={() => setAberto(null)} />)}
  </div>;
}
