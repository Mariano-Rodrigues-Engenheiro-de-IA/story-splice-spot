/* A tela da Biblioteca Insta Odonto (19/12/2026): abas por procedimento, um card por vídeo e, ao tocar, o vídeo grande
   com o botão Baixar. Com a chave do aluno o Baixar entrega o arquivo; sem ela é vitrine e o botão leva à compra. */
import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Images, Lock, Mic, Music, Play, Sparkles, X } from 'lucide-react';
import { CHAVE_ALUNO, comSuasFotos, emBreve, pedidoDe, procedimentos, totalVideos, videos, type Pedido, type VideoBiblioteca } from '@/lib/biblioteca';
import { PecasBonus } from '@/components/biblioteca-bonus';
import { carrosseis, FORMATOS, stories, type Formato } from '@/lib/biblioteca-bonus';
import { eventoProprio } from '@/lib/pixel';

const capa = (src: string) => src.replace(/\.mp4$/, '.webp');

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

function Card({ v, onAbrir }: { v: Item; onAbrir: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [perto, setPerto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      const na = !!e?.isIntersecting;
      setPerto(p => p || na);
      if (na) void el.play().catch(() => undefined); else el.pause();
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <button type="button" className="bib-card" onClick={onAbrir} aria-label={`Abrir: ${v.titulo}`}>
    <video ref={ref} src={perto ? v.previa : undefined} poster={capa(v.previa)} muted loop playsInline preload="none" aria-hidden="true" />
    <span className="bib-card-tag">{v.procedimento}</span>
    <span className="bib-card-pe"><strong>{v.titulo}</strong><small>{!v.arquivo ? <><Images aria-hidden="true" /> Você manda duas fotos</> : v.narrado ? <><Mic aria-hidden="true" /> Narrado</> : <><Music aria-hidden="true" /> Sem narração</>}</small></span>
  </button>;
}

function Aberto({ v, aluno, onFechar }: { v: Item; aluno: boolean; onFechar: () => void }) {
  const pedido = aluno ? pedidoDe(v.pedido) : null;
  const [igual, setIgual] = useState(!v.arquivo);
  const fimRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (igual && v.arquivo) fimRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [igual, v.arquivo]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onFechar(); };
    document.addEventListener('keydown', esc);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = ''; };
  }, [onFechar]);
  return <div className="bib-modal" role="dialog" aria-modal="true" aria-label={v.titulo} onClick={onFechar}>
    <div className="bib-modal-caixa" onClick={e => e.stopPropagation()}>
      <button type="button" className="bib-fechar" onClick={onFechar} aria-label="Fechar"><X /></button>
      <video src={aluno && v.arquivo ? v.arquivo : v.previa} poster={capa(v.previa)} controls={aluno && !!v.arquivo} muted={!aluno || !v.arquivo} autoPlay loop playsInline />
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

export function Biblioteca({ chave, abrir, ver }: { chave?: string | undefined; /** id do vídeo que já abre na tela (link das aulas) */ abrir?: string | undefined; /** aba que já vem aberta (link dos módulos bônus) */ ver?: Formato | undefined }) {
  const aluno = chave === CHAVE_ALUNO;
  const [formato, setFormato] = useState<Formato>(aluno && ver ? ver : 'videos');
  const [aba, setAba] = useState('Todos');
  const [aberto, setAberto] = useState<Item | null>(() => videos.find(v => v.id === abrir) ?? (aluno && abrir === comSuasFotos.id ? comSuasFotos : null));
  const lista = aba === 'Todos' ? videos : videos.filter(v => v.procedimento === aba);
  return <div className="bib">
    <header className="bib-topo">
      <img src="/img/marca/insta-odonto-logo-branco.webp" alt="Insta Odonto" className="bib-logo" />
      <span className="bib-topo-rotulo">Biblioteca</span>
    </header>
    <section className="bib-hero">
      <span className="bib-selo">{aluno ? 'Área do aluno' : 'Veja por dentro'}</span>
      <h1>Biblioteca <em>Insta Odonto</em></h1>
      <p>{aluno ? 'Vídeos, carrosséis e stories prontos. Escolha, baixe e poste no Instagram da sua clínica.' : 'Vídeos prontos dos procedimentos. Escolha, baixe e poste no Instagram da sua clínica.'}</p>
      <div className="bib-numeros"><span><strong>{totalVideos}</strong> vídeos prontos</span>{aluno ? <><span><strong>{carrosseis.length}</strong> carrosséis</span><span><strong>{stories.length}</strong> stories</span></> : <span><strong>{procedimentos.length}</strong> procedimentos</span>}<span>Novos toda semana</span></div>
    </section>
    {aluno && <div className="bib-formatos" role="tablist" aria-label="Tipo de conteúdo">
      {FORMATOS.map(f => <button key={f.id} type="button" role="tab" aria-selected={f.id === formato} className={f.id === formato ? 'on' : ''} onClick={() => setFormato(f.id)}>{f.nome}</button>)}
    </div>}
    {formato !== 'videos' ? <PecasBonus key={formato} formato={formato} /> : <>
    <nav className="bib-abas" aria-label="Procedimentos">
      {['Todos', ...procedimentos].map(p => <button key={p} type="button" className={p === aba ? 'on' : ''} onClick={() => setAba(p)}>{p}{p !== 'Todos' && <small>{videos.filter(v => v.procedimento === p).length}</small>}</button>)}
    </nav>
    <section className="bib-grade" aria-label="Vídeos">{lista.map(v => <Card key={v.id} v={v} onAbrir={() => setAberto(v)} />)}</section>
    {aluno && aba === 'Todos' && <section className="bib-fotos">
      <h2>Com as fotos do seu paciente</h2>
      <div className="bib-grade"><Card v={comSuasFotos} onAbrir={() => setAberto(comSuasFotos)} /></div>
    </section>}
    {emBreve.length > 0 && <section className="bib-breve">
      <h2>Chegando <em>nas próximas semanas</em></h2>
      <div className="bib-breve-lista">{emBreve.map(p => <span key={p}>{p}</span>)}</div>
    </section>}
    </>}
    {!aluno && <a className="bib-cta" href="/dentista#oferta"><Play aria-hidden="true" /> Quero acesso à biblioteca</a>}
    {aberto && <Aberto v={aberto} aluno={aluno} onFechar={() => setAberto(null)} />}
  </div>;
}
