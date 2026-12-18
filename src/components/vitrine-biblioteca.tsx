import { useEffect, useRef, useState } from 'react';
import { Check, Download, Search } from 'lucide-react';

/* 18/12/2026, pedido dele: a vitrine da biblioteca tem que impressionar "de relance". Notebook e celular lado a lado,
   com fileiras de vídeos rodando sem fim (estilo Netflix). Um cursor escolhe um vídeo, ele salta para fora e flutua
   tocando, aparece "Baixar vídeo → Pronto pra postar ✓", e ele volta. Depois o cursor escolhe outro.
   Os clipes (public/videos/vitrine) são os mesmos trechos que o criativo 04 usou para simular a biblioteca:
   capa .webp leve nas fileiras e .mp4 de 3 s só no vídeo escolhido. A v17 saiu (mostrava o Mariano na tela dividida). */

type Clipe = { id: string; titulo: string; cat: string };
const CLIPES: Clipe[] = [
  { id: 'v01', titulo: 'A arte do sorriso', cat: 'Estética' }, { id: 'v02', titulo: 'Lente de resina', cat: 'Resina' },
  { id: 'v03', titulo: 'Clareamento', cat: 'Clareamento' }, { id: 'v04', titulo: 'Lentes: resultado', cat: 'Lentes' },
  { id: 'v05', titulo: 'Clareamento: resultado', cat: 'Clareamento' }, { id: 'v06', titulo: 'Resina: acabamento', cat: 'Resina' },
  { id: 'v07', titulo: 'Facetas em resina', cat: 'Facetas' }, { id: 'v08', titulo: 'Cimentação da lente', cat: 'Lentes' },
  { id: 'v09', titulo: 'Lente de contato', cat: 'Lentes' }, { id: 'v10', titulo: 'Fotopolimerização', cat: 'Resina' },
  { id: 'v11', titulo: 'Luz do clareamento', cat: 'Clareamento' }, { id: 'v12', titulo: 'Preparo para lentes', cat: 'Lentes' },
  { id: 'v13', titulo: 'Contorno estético', cat: 'Resina' }, { id: 'v14', titulo: 'Clareamento caseiro', cat: 'Clareamento' },
  { id: 'v15', titulo: 'Sorriso novo', cat: 'Estética' }, { id: 'v16', titulo: 'Avaliação do sorriso', cat: 'Lentes' },
  { id: 'v18', titulo: 'Coroa sobre implante', cat: 'Implante' }, { id: 'v19', titulo: 'Tratamento de canal', cat: 'Canal' },
  { id: 'v20', titulo: 'Aparelho fixo', cat: 'Ortodontia' }, { id: 'v21', titulo: 'Implante 3D', cat: 'Implante' },
  { id: 'v22', titulo: 'Implante passo a passo', cat: 'Implante' }, { id: 'v23', titulo: 'Implante zigomático', cat: 'Implante' },
  { id: 'v24', titulo: 'Como funciona o implante', cat: 'Implante' }, { id: 'v25', titulo: 'Implante do começo ao fim', cat: 'Implante' },
  { id: 'v26', titulo: 'Coroa sobre implante 3D', cat: 'Implante' }, { id: 'v27', titulo: 'Sorriso branco', cat: 'Clareamento' },
  { id: 'v28', titulo: 'Resina: resultado', cat: 'Resina' },
];
const D = '/videos/vitrine';
const porId = new Map(CLIPES.map(c => [c.id, c]));
const ESTETICA = CLIPES.filter(c => !['Implante', 'Canal', 'Ortodontia'].includes(c.cat));
const IMPLANTE = CLIPES.filter(c => ['Implante', 'Canal', 'Ortodontia'].includes(c.cat));
const MISTURA = [...CLIPES].reverse();
const FILEIRAS: { titulo: string; itens: Clipe[]; sentido: 'esq' | 'dir'; seg: number }[] = [
  { titulo: 'Estética: lente, resina e clareamento', itens: ESTETICA, sentido: 'esq', seg: 46 },
  { titulo: 'Implante, canal e ortodontia', itens: IMPLANTE, sentido: 'dir', seg: 38 },
  { titulo: 'Novos esta semana', itens: MISTURA, sentido: 'esq', seg: 54 },
];
export const CATEGORIAS_VITRINE = [...new Set(CLIPES.map(c => c.cat))];

/** Onde o cursor vai clicar, em % do palco (alternando notebook e celular). */
const ALVOS = [{ x: 30, y: 27 }, { x: 84, y: 60 }, { x: 52, y: 50 }, { x: 77, y: 82 }, { x: 18, y: 50 }];

const menosMovimento = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Cartao({ c }: { c: Clipe }) {
  return (
    <span className="vb-card" data-clipe={c.id}>
      <img src={`${D}/${c.id}.webp`} alt="" width={270} height={480} loading="lazy" decoding="async" />
      <i>{c.cat}</i>
    </span>
  );
}

function Fileira({ titulo, itens, sentido, seg }: (typeof FILEIRAS)[number]) {
  return (
    <div className="vb-fileira">
      <p>{titulo}</p>
      <div className="vb-trilho"><div className={`vb-esteira ${sentido}`} style={{ animationDuration: `${seg}s` }}>
        {[...itens, ...itens].map((c, k) => <Cartao key={k} c={c} />)}
      </div></div>
    </div>
  );
}

type Fase = 'indo' | 'clicou' | 'baixando' | 'pronto' | 'voltando';

export function VitrineBiblioteca() {
  const palco = useRef<HTMLDivElement>(null);
  const [naTela, setNaTela] = useState(false);
  const [alvo, setAlvo] = useState(0);
  const [fase, setFase] = useState<Fase>('indo');
  const [escolhido, setEscolhido] = useState<{ c: Clipe; x: number; y: number } | null>(null);

  useEffect(() => {
    const el = palco.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setNaTela(true); return; }
    const io = new IntersectionObserver(([e]) => setNaTela(!!e?.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // o ciclo: o cursor chega (1,1 s) → clica → o vídeo salta e toca → baixa → pronto → volta → próximo alvo
  useEffect(() => {
    if (!naTela || menosMovimento()) return;
    const ids: number[] = [];
    const depois = (ms: number, f: () => void) => ids.push(window.setTimeout(f, ms));
    setFase('indo');
    depois(1150, () => {
      const p = palco.current;
      const a = ALVOS[alvo % ALVOS.length]!;
      let c: Clipe | undefined;
      if (p) {
        const r = p.getBoundingClientRect();
        const card = document.elementFromPoint(r.left + (r.width * a.x) / 100, r.top + (r.height * a.y) / 100)?.closest<HTMLElement>('[data-clipe]');
        c = card ? porId.get(card.dataset['clipe'] ?? '') : undefined;
        card?.classList.add('vb-tocado');
        if (card) depois(900, () => card.classList.remove('vb-tocado'));
      }
      c ??= CLIPES[(alvo * 7) % CLIPES.length]!;
      setEscolhido({ c, x: a.x, y: a.y });
      setFase('clicou');
    });
    depois(2300, () => setFase('baixando'));
    depois(3700, () => setFase('pronto'));
    depois(4900, () => setFase('voltando'));
    depois(5400, () => { setEscolhido(null); setAlvo(n => n + 1); });
    return () => ids.forEach(clearTimeout);
  }, [naTela, alvo]);

  const a = ALVOS[alvo % ALVOS.length]!;
  const parado = fase !== 'indo';
  return (
    <div className={`vb-palco ${naTela ? 'on' : ''} ${parado ? 'parado' : ''}`} ref={palco} aria-label="A biblioteca por dentro: vídeos separados por procedimento, prontos para baixar e postar" role="img">
      <div className="vb-note">
        <div className="vb-note-tela">
          <div className="vb-barra">
            <img src="/img/marca/insta-odonto-logo-branco.webp" alt="" />
            <span className="vb-abas"><b>Biblioteca</b><span>Procedimentos</span><span>Novos</span></span>
            <span className="vb-busca"><Search size={9} /> Buscar procedimento</span>
          </div>
          {FILEIRAS.map(f => <Fileira key={f.titulo} {...f} />)}
        </div>
        <div className="vb-note-base" />
      </div>

      <div className="vb-cel">
        <div className="vb-cel-tela">
          <div className="vb-cel-topo"><img src="/img/marca/insta-odonto-logo-branco.webp" alt="" /></div>
          <div className="vb-chips">{['Todos', 'Implante', 'Lentes', 'Resina', 'Clareamento'].map((t, k) => <span key={t} className={k === 0 ? 'on' : ''}>{t}</span>)}</div>
          <div className="vb-grade-trilho"><div className="vb-grade">
            {[...CLIPES, ...CLIPES].map((c, k) => <Cartao key={k} c={c} />)}
          </div></div>
        </div>
      </div>

      {escolhido && (
        <div className={`vb-pop fase-${fase}`} style={{ '--ox': `${escolhido.x}%`, '--oy': `${escolhido.y}%` } as React.CSSProperties}>
          <video src={`${D}/${escolhido.c.id}.mp4`} poster={`${D}/${escolhido.c.id}.webp`} muted autoPlay loop playsInline />
          <div className="vb-pop-info">
            <i>{escolhido.c.cat}</i>
            <strong>{escolhido.c.titulo}</strong>
            <span className={`vb-baixar ${fase === 'pronto' || fase === 'voltando' ? 'ok' : ''}`}>
              <span className="vb-baixar-barra" />
              {fase === 'pronto' || fase === 'voltando' ? <><Check size={12} strokeWidth={3} /> Pronto pra postar</> : <><Download size={12} strokeWidth={2.6} /> Baixar vídeo</>}
            </span>
          </div>
        </div>
      )}

      <svg className={`vb-cursor ${fase === 'clicou' ? 'clique' : ''}`} style={{ left: `${a.x}%`, top: `${a.y}%` }} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 2.5v17.2l4.6-4.3 3 6.6 3-1.4-3-6.4h6.3L4 2.5Z" fill="#fff" stroke="#0b1b1a" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
