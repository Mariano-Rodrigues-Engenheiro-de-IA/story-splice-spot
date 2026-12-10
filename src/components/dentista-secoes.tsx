import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Check, CheckCheck, ShieldCheck, Sparkles } from 'lucide-react';
import { Celular, VideoVivo } from '@/components/pro2';
import { LogoWhatsApp } from '@/components/marcas-ia';

/* Seções só da /dentista (10/12/2026), pedidas por ele para "convencer mais":
   1. a dor (o paciente procura no Instagram, os casos ficam parados na galeria), com números de pesquisa CONFERIDOS na fonte;
   2. "Suas fotos de casos viram vídeos": as fotos reais (autorizadas) de cada caso e o vídeo que saiu delas;
   3. "Seu primeiro vídeo, guiado": o bônus do WhatsApp em 3 passos;
   4. "O que muda na sua clínica": benefícios com vídeo, sem prometer resultado (regra do CFO). */

const V = '/videos/dentista';
const C = `${V}/casos`;
const menosMovimento = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useNaTela<T extends Element>(margem = '0px') {
  const ref = useRef<T>(null);
  const [na, setNa] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setNa(true); return; }
    const io = new IntersectionObserver(([e]) => setNa(!!e?.isIntersecting), { rootMargin: margem });
    io.observe(el);
    return () => io.disconnect();
  }, [margem]);
  return [ref, na] as const;
}

/** Número que conta de 0 até o valor quando aparece na tela (uma vez só). */
function Contador({ valor, casas = 0, sufixo = '', ativo }: { valor: number; casas?: number; sufixo?: string; ativo: boolean }) {
  const [n, setN] = useState(0);
  const feito = useRef(false);
  useEffect(() => {
    if (!ativo || feito.current) return;
    feito.current = true;
    if (menosMovimento()) { setN(valor); return; }
    let q = 0; const t0 = performance.now(), dur = 1400;
    const passo = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setN(valor * (1 - Math.pow(1 - p, 3)));
      if (p < 1) q = requestAnimationFrame(passo);
    };
    q = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(q);
  }, [ativo, valor]);
  return <>{n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })}{sufixo}</>;
}

/** Galeria de fotos do celular, com os casos do consultório (usada na dor e no passo 1). */
const GALERIA = [`${C}/a-antes-p.webp`, `${C}/b-depois-p.webp`, `${C}/c-1-p.webp`, `${C}/a-depois-p.webp`, `${C}/b-antes-p.webp`, `${C}/c-2-p.webp`, `${C}/b-depois-p.webp`, `${C}/a-antes-p.webp`, `${C}/c-1-p.webp`, `${C}/c-2-p.webp`, `${C}/a-depois-p.webp`, `${C}/b-antes-p.webp`, `${C}/a-antes-p.webp`, `${C}/c-1-p.webp`, `${C}/b-depois-p.webp`];
function Galeria({ marcadas = [] as number[], titulo = 'Recentes' }) {
  return (
    <div className="dx-galeria">
      <div className="dx-galeria-topo"><strong>{titulo}</strong><span>{GALERIA.length} fotos</span></div>
      <ul>{GALERIA.map((f, i) => (
        <li key={i} style={{ backgroundImage: `url(${f})` }}>{marcadas.includes(i) && <i className="dx-galeria-marca"><Check size={11} strokeWidth={3.5} /></i>}</li>
      ))}</ul>
    </div>
  );
}

/* ───────────── 1. A dor ───────────── */

const NUMEROS = [
  { valor: 47.8, casas: 1, sufixo: '%', texto: 'citam o Instagram na hora de escolher o dentista' },
  { valor: 70.1, casas: 1, sufixo: '%', texto: 'querem ver a explicação do procedimento' },
  { valor: 58.8, casas: 1, sufixo: '%', texto: 'querem ver o antes e depois de tratamentos' },
  { valor: 8, casas: 0, sufixo: ' em 10', texto: 'preferem vídeo curto' },
];

export function DorDentista() {
  const [lista, naTela] = useNaTela<HTMLUListElement>('-10% 0px');
  return (
    <section className="section container dx-dor" id="paciente">
      <div className="section-heading reveal">
        <h2>O paciente já procura você <em>no Instagram.</em></h2>
        <p>Antes de marcar, ele pesquisa. E o que ele quer ver é o que você já faz todo dia no consultório.</p>
      </div>
      <ul className="dx-numeros reveal" ref={lista}>
        {NUMEROS.map(n => (
          <li key={n.texto}><strong><Contador valor={n.valor} casas={n.casas} sufixo={n.sufixo} ativo={naTela} /></strong><span>{n.texto}</span></li>
        ))}
      </ul>
      <p className="dx-fonte reveal">Pesquisa da Simples Dental com 500 pacientes de todo o Brasil (2026), publicada no Mundo do Marketing.</p>

      <div className="dx-dor-virada reveal">
        <div className="dx-dor-cel"><Celular className="p2-cel-mini" escura={false}><Galeria /></Celular></div>
        <div className="dx-dor-texto">
          <h3>Mas o seu melhor trabalho está <em>parado na galeria do celular.</em></h3>
          <ul>
            <li>Você tira as fotos do antes e do depois de cada caso.</li>
            <li>Não sobra tempo para transformar isso em vídeo.</li>
            <li>E o perfil fica dias sem post novo.</li>
          </ul>
          <p className="dx-dor-agora"><Sparkles size={16} aria-hidden="true" /> Agora a IA transforma essas fotos em vídeo pra você.</p>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 2. Suas fotos viram vídeos ───────────── */

const CASOS = [
  { nome: 'Caso 1', proc: 'Lentes', antes: `${C}/a-antes.webp`, depois: `${C}/a-depois.webp`, video: `${V}/analise-do-sorriso.mp4` },
  { nome: 'Caso 2', proc: 'Lentes', antes: `${C}/b-antes.webp`, depois: `${C}/b-depois.webp`, video: `${V}/lente-por-lente.mp4` },
];

export function FotosViramVideos() {
  const [caixa, naTela] = useNaTela<HTMLDivElement>('150px 0px');
  const [i, setI] = useState(0);
  const caso = CASOS[i]!;
  return (
    <section className="section container dx-fotos" id="fotos-viram-videos">
      <div className="section-heading reveal">
        <h2>Suas fotos de casos <em>viram vídeos.</em></h2>
        <p>As fotos do antes e do depois que você já tira no consultório. A IA monta o vídeo pronto pra postar.</p>
      </div>
      <div className="dx-abas reveal" role="tablist" aria-label="Casos">
        {CASOS.map((c, k) => (
          <button key={c.nome} role="tab" aria-selected={k === i} className={k === i ? 'ativa' : ''} onClick={() => setI(k)}>{c.nome} · {c.proc}</button>
        ))}
      </div>
      <div className="dx-fotos-palco reveal" ref={caixa} key={i}>
        <div className="dx-fotos-lado">
          <span className="dx-rotulo">As fotos do celular</span>
          <div className="dx-fotos-par">
            <figure className="dx-foto dx-foto-a"><img src={caso.antes} alt={`${caso.nome}: foto do antes`} loading="lazy" /><figcaption>Antes</figcaption></figure>
            <figure className="dx-foto dx-foto-b"><img src={caso.depois} alt={`${caso.nome}: foto do depois`} loading="lazy" /><figcaption>Depois</figcaption></figure>
          </div>
        </div>
        <div className="dx-fotos-meio" aria-hidden="true">
          <span className="dx-fluxo"><i /><i /><i /></span>
          <span className="dx-fotos-ia"><Sparkles size={15} /> A IA monta</span>
          <ArrowDown className="dx-seta-cel" size={22} /><ArrowRight className="dx-seta-pc" size={22} />
        </div>
        <div className="dx-fotos-lado">
          <span className="dx-rotulo">O vídeo pronto</span>
          <Celular className="dx-fotos-cel">
            <VideoVivo src={caso.video} ativo={naTela} perto={naTela} label={`${caso.nome}: vídeo editado pela IA a partir das fotos`} />
          </Celular>
        </div>
      </div>
      <p className="dx-nota reveal"><ShieldCheck size={16} aria-hidden="true" /> Use fotos dos seus casos, com a autorização do paciente, como pede o CFO.</p>
    </section>
  );
}

/* ───────────── 3. Seu primeiro vídeo, guiado ───────────── */

const PASSOS = [
  { n: 1, titulo: 'Separe as fotos do caso', linha: 'O antes e o depois que já estão no seu celular.' },
  { n: 2, titulo: 'Me chama no WhatsApp', linha: 'Eu te mostro o que pedir pra IA, passo a passo.' },
  { n: 3, titulo: 'Poste o vídeo pronto', linha: 'Ele sai com legenda, efeitos e trilha.' },
];

function Conversa({ ativo }: { ativo: boolean }) {
  // as mensagens entram uma de cada vez enquanto o passo 2 está aceso
  const [vistas, setVistas] = useState(0);
  useEffect(() => {
    if (!ativo) { setVistas(0); return; }
    if (menosMovimento()) { setVistas(3); return; }
    const ids = [400, 1500, 2700].map((t, k) => window.setTimeout(() => setVistas(k + 1), t));
    return () => ids.forEach(clearTimeout);
  }, [ativo]);
  return (
    <div className="dx-zap">
      <div className="dx-zap-topo"><LogoWhatsApp className="dx-zap-logo" /><div><strong>Mariano · Modo Editor</strong><span>online</span></div></div>
      <div className="dx-zap-corpo">
        {vistas >= 1 && <p className="dx-msg eu">Separei as fotos do antes e depois. E agora? <CheckCheck size={12} /></p>}
        {vistas >= 2 && <p className="dx-msg ele">Abre o Catálogo, escolhe <b>Antes e depois</b> e manda as fotos pra IA. Te acompanho aqui até ficar pronto 👊</p>}
        {vistas >= 3 && <p className="dx-msg eu">Saiu! Ficou lindo 😍 <CheckCheck size={12} /></p>}
      </div>
    </div>
  );
}

export function PrimeiroGuiado() {
  const [secao, naTela] = useNaTela<HTMLElement>('-15% 0px');
  const [passo, setPasso] = useState(0);
  const [preso, setPreso] = useState(false);
  useEffect(() => {
    if (!naTela || preso || menosMovimento()) return;
    const id = window.setInterval(() => setPasso(p => (p + 1) % 3), 4200);
    return () => window.clearInterval(id);
  }, [naTela, preso]);
  const escolher = (k: number) => { setPasso(k); setPreso(true); };
  return (
    <section className="section container dx-guiado" id="primeiro-video" ref={secao}>
      <div className="section-heading reveal">
        <h2>Seu primeiro vídeo <em>sai comigo.</em></h2>
        <p>Você não começa sozinho. No primeiro vídeo eu te acompanho pelo WhatsApp até ele ficar pronto.</p>
      </div>
      <div className="dx-guiado-grade reveal">
        <ol className="dx-passos">
          {PASSOS.map((p, k) => (
            <li key={p.n} className={k === passo ? 'aceso' : k < passo ? 'feito' : ''}>
              <button onClick={() => escolher(k)} aria-pressed={k === passo}>
                <span className="dx-passo-n">{k < passo ? <Check size={15} strokeWidth={3} /> : p.n}</span>
                <span><strong>{p.titulo}</strong><small>{p.linha}</small></span>
              </button>
              {k === passo && <span className="dx-passo-barra" key={`${passo}-${preso}`} style={{ animationPlayState: preso ? 'paused' : 'running' }} />}
            </li>
          ))}
        </ol>
        <div className="dx-guiado-cel">
          <Celular className="dx-guiado-tela" escura={passo === 2}>
            <div className={`dx-tela ${passo === 0 ? 'on' : ''}`}><Galeria marcadas={[0, 3]} titulo="Caso · Lentes" /></div>
            <div className={`dx-tela ${passo === 1 ? 'on' : ''}`}><Conversa ativo={naTela && passo === 1} /></div>
            <div className={`dx-tela ${passo === 2 ? 'on' : ''}`}><VideoVivo src={`${V}/escaner-do-sorriso.mp4`} ativo={naTela && passo === 2} perto={naTela} label="O vídeo pronto, editado pela IA" /></div>
          </Celular>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 4. O que muda na sua clínica ───────────── */

const MUDANCAS = [
  { titulo: 'Perfil com post novo toda semana', linha: 'Cada caso que você termina vira vídeo, sem depender de agência.', video: `${V}/implantes.mp4` },
  { titulo: 'O paciente entende o tratamento', linha: 'A explicação em 3D mostra o que você faria na cadeira.', video: '/videos/cenas/dente.mp4' },
  { titulo: 'Seu resultado vira vitrine', linha: 'O antes e depois ganha cara de vídeo profissional.', video: `${V}/antes-depois-lentes.mp4` },
  { titulo: 'Padrão de clínica grande', linha: 'Vídeo com acabamento de agência, sem você abrir programa de edição.', video: `${V}/lente-por-lente.mp4` },
];

function CartaoMuda({ titulo, linha, video, n }: { titulo: string; linha: string; video: string; n: number }) {
  const [el, naTela] = useNaTela<HTMLLIElement>('-20% 0px');
  return (
    <li className="dx-muda-cartao reveal" ref={el}>
      <div className="dx-muda-video"><VideoVivo src={video} ativo={naTela} perto={naTela} label={titulo} /></div>
      <div className="dx-muda-texto"><span className="dx-muda-n">0{n}</span><h3>{titulo}</h3><p>{linha}</p></div>
    </li>
  );
}

export function MudaNaClinica() {
  return (
    <section className="section container dx-muda" id="o-que-muda">
      <div className="section-heading reveal">
        <h2>O que muda <em>na sua clínica.</em></h2>
        <p>O trabalho você já faz. O Modo Editor faz ele aparecer.</p>
      </div>
      <ul className="dx-muda-lista">{MUDANCAS.map((m, k) => <CartaoMuda key={m.titulo} {...m} n={k + 1} />)}</ul>
    </section>
  );
}
