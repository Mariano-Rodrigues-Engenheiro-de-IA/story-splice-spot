/* As abas Carrosséis e Stories da Biblioteca (22/12/2026), só para o aluno: é o que os dois módulos bônus do curso abrem. */
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Download, Images, X } from 'lucide-react';
import { carrosseis, mini, stories, type Peca } from '@/lib/biblioteca-bonus';
import { aparelho, buscar, entregar } from '@/lib/baixar-imagens';
import { eventoProprio } from '@/lib/pixel';

function Aberta({ p, onFechar }: { p: Peca; onFechar: () => void }) {
  const story = p.formato === 'story';
  const n = p.arquivos.length;
  const [i, setI] = useState(0);
  const [copiado, setCopiado] = useState(false);
  const [estado, setEstado] = useState<'pronto' | 'baixando' | 'ok' | 'erro'>('pronto');
  const trilho = useRef<HTMLDivElement>(null);
  const arquivos = useRef<Promise<File[]> | null>(null);
  const ir = (k: number) => trilho.current?.scrollTo({ left: k * trilho.current.clientWidth, behavior: 'smooth' });

  useEffect(() => { const b = buscar(p.arquivos); b.catch(() => undefined); arquivos.current = b; }, [p]);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar();
      const el = trilho.current;
      if (el && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) el.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * el.clientWidth, behavior: 'smooth' });
    };
    document.addEventListener('keydown', tecla);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', tecla); document.body.style.overflow = ''; };
  }, [onFechar]);

  async function baixar() {
    setEstado('baixando');
    try {
      const f = await (arquivos.current ?? buscar(p.arquivos));
      const r = await entregar(f, p.id);
      setEstado(r === 'ok' ? 'ok' : 'pronto');
      if (r === 'ok') setTimeout(() => setEstado('pronto'), 4000);
      if (r === 'ok') eventoProprio('Biblioteca_Baixar', { video: p.id }, false);
    } catch { arquivos.current = null; setEstado('erro'); }
  }
  async function copiar() {
    try { await navigator.clipboard.writeText(p.legenda); }
    catch {
      const t = document.createElement('textarea');
      t.value = p.legenda; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } finally { t.remove(); }
    }
    setCopiado(true); setTimeout(() => setCopiado(false), 4000);
  }

  const rotulo = story ? 'Baixar o story' : `Baixar as ${n} lâminas`;
  return <div className="bib-modal" role="dialog" aria-modal="true" aria-label={p.titulo} onClick={onFechar}>
    <div className={`bib-modal-caixa bib-peca ${story ? 'story' : 'carrossel'}`} onClick={e => e.stopPropagation()}>
      <button type="button" className="bib-fechar" onClick={onFechar} aria-label="Fechar"><X /></button>
      <div className="bib-visor">
        <div className="bib-trilho" ref={trilho} onScroll={e => setI(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
          {p.arquivos.map((a, k) => <img key={a} src={a} alt={n > 1 ? `Lâmina ${k + 1} de ${n}` : p.titulo} loading={k < 2 ? 'eager' : 'lazy'} />)}
        </div>
        {n > 1 && <>
          {i > 0 && <button type="button" className="bib-seta esq" onClick={() => ir(i - 1)} aria-label="Lâmina anterior"><ChevronLeft /></button>}
          {i < n - 1 && <button type="button" className="bib-seta dir" onClick={() => ir(i + 1)} aria-label="Próxima lâmina"><ChevronRight /></button>}
          <span className="bib-conta">{i + 1}/{n}</span>
        </>}
      </div>
      <div className="bib-modal-pe">
        <span className="bib-card-tag">{p.procedimento}</span>
        <h2>{p.titulo}</h2>
        <p>{story ? 'Poste assim ou deixe com a sua cara no Instagram: caixinha de pergunta, uma frase sua ou a logo da clínica.' : 'Baixe, copie a legenda e poste as lâminas na ordem.'}</p>
        <button type="button" className="bib-baixar" onClick={baixar} disabled={estado === 'baixando'}>
          {estado === 'ok' ? <><Check aria-hidden="true" /> Pronto</> : <><Download aria-hidden="true" /> {estado === 'baixando' ? 'Preparando…' : estado === 'erro' ? 'Tentar de novo' : rotulo}</>}
        </button>
        {estado === 'erro' && <p className="bib-dica">Não consegui baixar. Você também pode segurar o dedo na imagem e tocar em Salvar.</p>}
        {!story && <>
          <button type="button" className={`bib-copiar ${copiado ? 'ok' : ''}`} onClick={copiar}>{copiado ? <><Check aria-hidden="true" /> Legenda copiada</> : <><Copy aria-hidden="true" /> Copiar legenda</>}</button>
          <details className="bib-legenda"><summary>Ver a legenda</summary><p className="bib-prompt">{p.legenda}</p></details>
        </>}
        <Onde varias={n > 1} />
      </div>
    </div>
  </div>;
}

function Onde({ varias }: { varias: boolean }) {
  const [a] = useState(aparelho);
  return <small>{a === 'ios' ? `Na janela que abrir, toque em "${varias ? 'Salvar imagens' : 'Salvar imagem'}".` : a === 'android' ? (varias ? 'As imagens vão para a sua galeria. Se o celular perguntar, permita vários downloads.' : 'A imagem vai para a sua galeria.') : varias ? 'No computador, as lâminas vêm juntas em um arquivo .zip.' : 'Em alta qualidade, no tamanho do story.'}</small>;
}

export function PecasBonus({ formato }: { formato: 'carrosseis' | 'stories' }) {
  const todas = formato === 'stories' ? stories : carrosseis;
  const procs = [...new Set(todas.map(p => p.procedimento))];
  const [aba, setAba] = useState('Todos');
  const [aberta, setAberta] = useState<Peca | null>(null);
  const lista = aba === 'Todos' ? todas : todas.filter(p => p.procedimento === aba);
  return <>
    <nav className="bib-abas" aria-label="Assuntos">
      {['Todos', ...procs].map(p => <button key={p} type="button" className={p === aba ? 'on' : ''} onClick={() => setAba(p)}>{p}{p !== 'Todos' && <small>{todas.filter(v => v.procedimento === p).length}</small>}</button>)}
    </nav>
    <section className="bib-grade" aria-label={formato === 'stories' ? 'Stories' : 'Carrosséis'}>
      {lista.map(p => <button key={p.id} type="button" className={`bib-peca-card ${formato}`} onClick={() => setAberta(p)} aria-label={`Abrir: ${p.titulo}`}>
        <img src={mini(p.arquivos[0] ?? '')} alt="" loading="lazy" />
        <span className="bib-peca-tag">{p.procedimento}</span>
        {p.arquivos.length > 1 && <span className="bib-peca-n"><Images aria-hidden="true" /> {p.arquivos.length}</span>}
      </button>)}
    </section>
    {aberta && <Aberta key={aberta.id} p={aberta} onFechar={() => setAberta(null)} />}
  </>;
}
