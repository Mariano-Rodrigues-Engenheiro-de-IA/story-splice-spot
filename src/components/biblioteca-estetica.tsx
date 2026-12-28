/* A tela da Biblioteca Insta Estética (28/12/2026), cópia adaptada da Biblioteca Insta Odonto (biblioteca.tsx): técnicas e
   procedimentos, busca, um card por peça e, ao tocar, o vídeo grande com o botão Baixar. Com a chave do aluno o Baixar
   entrega o arquivo; sem ela é vitrine e o botão leva à oferta da /harmonizacao. */
import { useEffect, useRef, useState } from 'react';
import { Download, Images, Lock, Mic, Music, Play, Search, X } from 'lucide-react';
import { capa, carrosseis, emBreve, FORMATOS_ESTETICA, paraVer, porTecnica, stories, totalPecas, totalVideos, videos, type FormatoEstetica, type PecaEstetica, type VideoEstetica } from '@/lib/biblioteca-estetica';
import { estetica } from '@/lib/estetica-config';
import { CardPeca, VisorPeca } from '@/components/biblioteca-bonus';
import { eventoProprio } from '@/lib/pixel';

const OFERTA = `${estetica.prefixo}#oferta`;

const soltar = (el: HTMLVideoElement) => { el.pause(); el.removeAttribute('src'); el.load(); };

function Card({ v, onAbrir }: { v: VideoEstetica; onAbrir: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const tocar = () => { const el = ref.current; if (!el) return; if (!el.getAttribute('src')) el.src = v.previa; void el.play().catch(() => undefined); };
  const parar = () => {
    const el = ref.current;
    if (!el?.getAttribute('src')) return;
    const inteiro = el.buffered.length > 0 && el.buffered.end(el.buffered.length - 1) >= el.duration - 0.5;
    if (inteiro) el.pause(); else soltar(el);
  };
  // No celular a prévia toca quando o card aparece. No computador: ao passar o mouse.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined' || window.matchMedia('(hover: hover)').matches) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) tocar(); else parar(); }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); soltar(el); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <button type="button" className="bib-card" onClick={() => { parar(); onAbrir(); }} onPointerEnter={e => { if (e.pointerType === 'mouse') tocar(); }} onPointerLeave={e => { if (e.pointerType === 'mouse') parar(); }} aria-label={`Abrir: ${v.titulo}`}>
    <video ref={ref} poster={capa(v.previa)} muted loop playsInline preload="none" aria-hidden="true" />
    <span className="bib-card-tag">{v.procedimento}</span>
    <span className="bib-play" aria-hidden="true"><Play /></span>
    <span className="bib-card-pe"><strong>{v.titulo}</strong><small>{v.tipo === 'simulacao' ? <><Images aria-hidden="true" /> Simulação</> : v.narrado ? <><Mic aria-hidden="true" /> Narrado</> : <><Music aria-hidden="true" /> Sem narração</>}</small></span>
  </button>;
}

function Aberto({ v, aluno, onFechar }: { v: VideoEstetica; aluno: boolean; onFechar: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fonte = aluno ? paraVer(v.id) : v.previa;
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.src = fonte;
    void el.play().catch(() => undefined);
    return () => soltar(el);
  }, [fonte]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onFechar(); };
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [onFechar]);
  return <div className="bib-modal" role="dialog" aria-modal="true" aria-label={v.titulo} onClick={onFechar}>
    <div className="bib-modal-caixa bib-video" onClick={e => e.stopPropagation()}>
      <button type="button" className="bib-fechar" onClick={onFechar} aria-label="Fechar"><X /></button>
      <video ref={videoRef} poster={capa(v.previa)} controls={aluno} muted={!aluno} autoPlay loop playsInline />
      <div className="bib-modal-pe">
        <span className="bib-card-tag">{v.tecnica} · {v.procedimento}</span>
        <h2>{v.titulo}</h2>
        <p>{v.tipo === 'simulacao' ? 'Simulação feita com uma pessoa criada por IA.' : v.narrado ? 'Narrado. É só baixar e postar.' : 'Sem narração: poste assim ou grave a sua voz por cima.'}</p>
        {aluno
          ? <a className="bib-baixar" href={v.arquivo} download={v.nome} onClick={() => eventoProprio('Biblioteca_Baixar', { video: v.id }, false)}><Download aria-hidden="true" /> Baixar o vídeo</a>
          : <a className="bib-baixar" href={OFERTA} onClick={() => eventoProprio('Biblioteca_Vitrine', { video: v.id }, false)}><Lock aria-hidden="true" /> Baixar o vídeo</a>}
        {aluno && <p className="bib-aviso">Ao postar, escreva "imagem ilustrativa" e o seu nome com o registro no conselho.{v.tipo === 'simulacao' ? ' Simulação: deixe sempre o aviso "simulação".' : ''}</p>}
        <small>{aluno ? 'Em alta qualidade, no formato do Reels. Você pode usar no seu perfil e nos seus anúncios.' : `Disponível para quem tem o ${estetica.nome}.`}</small>
      </div>
    </div>
  </div>;
}

const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
type Qualquer = VideoEstetica | PecaEstetica;
const ehPeca = (x: Qualquer): x is PecaEstetica => 'formato' in x;
const NOME: Record<FormatoEstetica, string> = { videos: 'vídeos', carrosseis: 'carrosséis', stories: 'stories' };

export function BibliotecaEstetica({ chave, abrir, ver }: { chave?: string | undefined; abrir?: string | undefined; ver?: FormatoEstetica | undefined }) {
  const aluno = chave === estetica.chaveAluno;
  const [formato, setFormato] = useState<FormatoEstetica>(aluno && ver ? ver : 'videos');
  /** '' = tudo; 'p:Nome' = uma técnica; 'a:Nome' = um procedimento */
  const [filtro, setFiltro] = useState('');
  const [busca, setBusca] = useState('');
  const [aberto, setAberto] = useState<Qualquer | null>(() => videos.find(v => v.id === abrir) ?? null);
  const acervo: Record<FormatoEstetica, Qualquer[]> = { videos, carrosseis, stories };
  const todas = acervo[formato];
  const prateleiras = porTecnica<Qualquer>(todas);
  const q = semAcento(busca.trim());
  const bate = (x: Qualquer) => semAcento(`${x.titulo} ${x.tecnica} ${x.procedimento}`).includes(q);
  const achados = q ? todas.filter(bate) : [];
  const visiveis = q ? (achados.length ? [{ nome: '', itens: achados }] : []) : prateleiras
    .filter(g => !filtro.startsWith('p:') || filtro === `p:${g.nome}`)
    .map(g => ({ nome: g.nome, itens: g.itens.filter(x => !filtro.startsWith('a:') || filtro === `a:${x.procedimento}`) }))
    .filter(g => g.itens.length > 0);
  const total = visiveis.reduce((s, g) => s + g.itens.length, 0);
  const escolher = (f: string) => { setFiltro(f); setBusca(''); window.scrollTo({ top: 0 }); };
  const trocar = (f: FormatoEstetica) => { setFormato(f); setFiltro(''); window.scrollTo({ top: 0 }); };
  const titulo = filtro ? filtro.slice(2) : q ? 'Busca: ' + busca.trim() : `Todos os ${NOME[formato]}`;
  const um = formato === 'videos' ? 'vídeo' : formato === 'stories' ? 'story' : 'carrossel';
  return <div className="bib bib-estetica">
    <header className="bib-topo">
      <img src={estetica.logoBranco} alt={estetica.nome} className="bib-logo" />
      {aluno ? <div className="bib-formatos" role="tablist" aria-label="Tipo de conteúdo">
        {FORMATOS_ESTETICA.map(f => <button key={f.id} type="button" role="tab" aria-selected={f.id === formato} className={f.id === formato ? 'on' : ''} onClick={() => trocar(f.id)}>{f.nome} <small>{q ? acervo[f.id].filter(bate).length : acervo[f.id].length}</small></button>)}
      </div> : <span className="bib-topo-rotulo">Biblioteca</span>}
      <label className="bib-busca"><Search aria-hidden="true" /><input type="search" value={busca} onChange={e => { setBusca(e.target.value); setFiltro(''); }} placeholder="Buscar: toxina, lábios, olheira…" aria-label="Buscar na Biblioteca" /></label>
    </header>
    <div className="bib-corpo">
      <nav className="bib-lado" aria-label="Técnicas">
        <button type="button" className={`bib-lado-tudo ${filtro === '' ? 'on' : ''}`} onClick={() => escolher('')}>Tudo <small>{todas.length}</small></button>
        {prateleiras.map(g => <div key={g.nome} className="bib-lado-grupo">
          <button type="button" className={`bib-lado-nome ${filtro === `p:${g.nome}` ? 'on' : ''}`} onClick={() => escolher(`p:${g.nome}`)}>{g.nome} <small>{g.itens.length}</small></button>
          {g.procedimentos.length > 1 && g.procedimentos.map(p => <button key={p.nome} type="button" className={filtro === `a:${p.nome}` ? 'on' : ''} onClick={() => escolher(`a:${p.nome}`)}>{p.nome} <small>{p.total}</small></button>)}
        </div>)}
      </nav>
      <main className="bib-conteudo">
        <section className="bib-hero">
          <h1>Biblioteca <em>{estetica.nome}</em></h1>
          <p>{aluno
            ? <><strong>{totalPecas} {totalPecas === 1 ? 'peça pronta' : 'peças prontas'}.</strong> Escolha, baixe e poste no seu Instagram.</>
            : <><strong>{totalVideos} {totalVideos === 1 ? 'vídeo pronto' : 'vídeos prontos'}.</strong> Escolha, baixe e poste no seu Instagram.</>}</p>
        </section>
        <nav className="bib-abas" aria-label="Procedimentos">
          <button type="button" className={filtro === '' ? 'on' : ''} onClick={() => escolher('')}>Tudo <small>{todas.length}</small></button>
          {prateleiras.flatMap(g => g.procedimentos).map(p => <button key={p.nome} type="button" className={filtro === `a:${p.nome}` ? 'on' : ''} onClick={() => escolher(`a:${p.nome}`)}>{p.nome} <small>{p.total}</small></button>)}
        </nav>
        {(filtro || q) && <div className="bib-titulo"><h2>{titulo}</h2><span>{total} {total === 1 ? um : NOME[formato]}</span><button type="button" onClick={() => escolher('')}>Ver tudo</button></div>}
        {total === 0 && (q
          ? <p className="bib-vazio">Nada com “{busca.trim()}” em {NOME[formato]}. Tente outra palavra ou olhe os outros formatos.</p>
          : <p className="bib-vazio">Os primeiros {NOME[formato]} entram nos próximos dias. Enquanto isso, veja os outros formatos.</p>)}
        {visiveis.map(g => <section key={g.nome} className="bib-prateleira" aria-label={g.nome || 'Resultado da busca'}>
          {!filtro && g.nome && <h2>{g.nome} <small>{g.itens.length}</small></h2>}
          <div className={`bib-grade ${formato}`}>{g.itens.map(x => ehPeca(x) ? <CardPeca key={x.id} p={x} onAbrir={() => setAberto(x)} /> : <Card key={x.id} v={x} onAbrir={() => setAberto(x)} />)}</div>
        </section>)}
        {formato === 'videos' && !filtro && !q && emBreve.length > 0 && <section className="bib-breve">
          <h2>Chegando <em>nas próximas semanas</em></h2>
          <div className="bib-breve-lista">{emBreve.map(t => <span key={t.nome}>{t.nome}</span>)}</div>
        </section>}
      </main>
    </div>
    {!aluno && <a className="bib-cta" href={OFERTA}><Play aria-hidden="true" /> Quero acesso à biblioteca</a>}
    {aberto && (ehPeca(aberto) ? <VisorPeca key={aberto.id} p={aberto} onFechar={() => setAberto(null)} /> : <Aberto v={aberto} aluno={aluno} onFechar={() => setAberto(null)} />)}
  </div>;
}
