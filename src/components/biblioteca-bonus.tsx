/* Carrosséis e Stories da Biblioteca (22/12/2026), só para o aluno: o card e o visor com todas as lâminas à vista. */
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Download, Eye, Images, X } from 'lucide-react';
import { mini, ver, type Peca } from '@/lib/biblioteca-bonus';
import { aparelho, buscar, entregar } from '@/lib/baixar-imagens';
import { eventoProprio } from '@/lib/pixel';

export function VisorPeca({ p, onFechar }: { p: Peca; onFechar: () => void }) {
  const story = p.formato === 'story';
  const n = p.arquivos.length;
  const [i, setI] = useState(0);
  const [copiado, setCopiado] = useState(false);
  const [estado, setEstado] = useState<'pronto' | 'baixando' | 'ok' | 'erro'>('pronto');
  const trilho = useRef<HTMLDivElement>(null);
  const tira = useRef<HTMLDivElement>(null);
  const arquivos = useRef<Promise<File[]> | null>(null);
  const ir = (k: number) => trilho.current?.scrollTo({ left: k * trilho.current.clientWidth, behavior: 'smooth' });

  /** Os originais (pesados) só começam a vir depois que a primeira lâmina apareceu, para não disputar a internet com ela. */
  const adiantar = () => { if (!arquivos.current) { const b = buscar(p.arquivos); b.catch(() => undefined); arquivos.current = b; } };
  useEffect(() => { tira.current?.children[i]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); }, [i]);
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
        <div className="bib-palco">
          <div className="bib-trilho" ref={trilho} onScroll={e => setI(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
            {p.arquivos.map((a, k) => <div key={a} className="bib-lamina" style={{ backgroundImage: `url(${mini(a)})` }}>
              <img src={ver(a)} alt={n > 1 ? `Lâmina ${k + 1} de ${n}` : p.titulo} loading={k < 2 ? 'eager' : 'lazy'} onLoad={k === 0 ? adiantar : undefined} />
            </div>)}
          </div>
          {n > 1 && <>
            <button type="button" className="bib-seta esq" onClick={() => ir(i - 1)} disabled={i === 0} aria-label="Lâmina anterior"><ChevronLeft /></button>
            <button type="button" className="bib-seta dir" onClick={() => ir(i + 1)} disabled={i === n - 1} aria-label="Próxima lâmina"><ChevronRight /></button>
            <span className="bib-conta">{i + 1} de {n}</span>
          </>}
        </div>
        {n > 1 && <div className="bib-tira" ref={tira} role="group" aria-label="Todas as lâminas">
          {p.arquivos.map((a, k) => <button key={a} type="button" className={k === i ? 'on' : ''} aria-current={k === i} onClick={() => ir(k)} aria-label={`Ver a lâmina ${k + 1}`}><img src={mini(a)} alt="" /></button>)}
        </div>}
      </div>
      <div className="bib-modal-pe">
        <span className="bib-card-tag">{p.procedimento}</span>
        <h2>{p.titulo}</h2>
        <p>{story ? 'Poste assim ou deixe com a sua cara no Instagram: caixinha de pergunta, uma frase sua ou a logo da clínica.' : 'Veja todas as lâminas. Gostou? Baixe, copie a legenda e poste na ordem.'}</p>
        <button type="button" className="bib-baixar" onClick={baixar} disabled={estado === 'baixando'}>
          {estado === 'ok' ? <><Check aria-hidden="true" /> Pronto</> : <><Download aria-hidden="true" /> {estado === 'baixando' ? 'Preparando…' : estado === 'erro' ? 'Tentar de novo' : rotulo}</>}
        </button>
        {estado === 'erro' && <p className="bib-dica">Não consegui baixar. Você também pode segurar o dedo na imagem e tocar em Salvar.</p>}
        {story && <Onde varias={false} />}
        {!story && <>
          <button type="button" className={`bib-copiar ${copiado ? 'ok' : ''}`} onClick={copiar}>{copiado ? <><Check aria-hidden="true" /> Legenda copiada</> : <><Copy aria-hidden="true" /> Copiar legenda</>}</button>
          <Onde varias />
          <div className="bib-legenda"><h3>Legenda do post</h3><p className="bib-prompt">{p.legenda}</p></div>
        </>}
      </div>
    </div>
  </div>;
}

function Onde({ varias }: { varias: boolean }) {
  const [a] = useState(aparelho);
  return <small>{a === 'ios' ? `Na janela que abrir, toque em "${varias ? 'Salvar imagens' : 'Salvar imagem'}".` : a === 'android' ? (varias ? 'As imagens vão para a sua galeria. Se o celular perguntar, permita vários downloads.' : 'A imagem vai para a sua galeria.') : varias ? 'As lâminas vêm juntas num arquivo .zip.' : 'Em alta qualidade, no tamanho do story.'}</small>;
}

export function CardPeca({ p, onAbrir }: { p: Peca; onAbrir: () => void }) {
  const n = p.arquivos.length;
  return <button type="button" className={`bib-peca-card ${p.formato}`} onClick={onAbrir} aria-label={`Abrir: ${p.titulo}`}>
    <img src={mini(p.arquivos[0] ?? '')} alt="" loading="lazy" />
    <span className="bib-peca-tag">{p.procedimento}</span>
    {n > 1 && <span className="bib-peca-n"><Images aria-hidden="true" /> {n}<span> lâminas</span></span>}
    <span className="bib-ver" aria-hidden="true"><Eye /> {n > 1 ? `Ver as ${n} lâminas` : 'Ver o story'}</span>
  </button>;
}
