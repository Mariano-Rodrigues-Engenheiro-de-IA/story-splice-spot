import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CheckCheck, ShieldCheck, Sparkles } from 'lucide-react';
import { Celular, VideoVivo } from '@/components/pro2';
import { LogoWhatsApp } from '@/components/marcas-ia';
import { CATEGORIAS_VITRINE, VitrineBiblioteca } from '@/components/vitrine-biblioteca';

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
        <h2>Por que o colega cobra mais caro <em>que você?</em></h2>
        <p><strong>Nem sempre ele é melhor dentista. Ele só parece melhor no Instagram.</strong> Antes de marcar, o paciente pesquisa. E ele não sabe avaliar uma lente bem feita ou um implante bem posicionado: ele avalia o que vê no perfil.</p>
      </div>
      <ul className="dx-numeros reveal" ref={lista}>
        {NUMEROS.map(n => (
          <li key={n.texto}><strong><Contador valor={n.valor} casas={n.casas} sufixo={n.sufixo} ativo={naTela} /></strong><span>{n.texto}</span></li>
        ))}
      </ul>
      <p className="dx-fonte reveal">Pesquisa da Simples Dental com 500 pacientes de todo o Brasil (2026), publicada no Mundo do Marketing.</p>
      <p className="dx-dor-tese reveal">Perfil com vídeo do procedimento passa a imagem de clínica grande, de quem domina a técnica. <span>Perfil com três fotos e o último post de semanas atrás passa a imagem contrária, mesmo quando o trabalho é melhor.</span></p>

      <div className="dx-dor-virada reveal">
        <div className="dx-dor-cel"><Celular className="p2-cel-mini" escura={false}><Galeria /></Celular></div>
        <div className="dx-dor-texto">
          <h3>Por que o seu perfil <em>ainda não é assim?</em></h3>
          <ul>
            <li>Gravar exige paciente que aceite aparecer.</li>
            <li>Editor ou agência custam caro e demoram.</li>
            <li>E tem que repetir toda semana, senão o perfil para.</li>
          </ul>
          <p className="dx-dor-agora"><Sparkles size={16} aria-hidden="true" /> Agora não precisa: o vídeo já vem pronto. Você baixa e posta em minutos.</p>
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

/** Fotos à esquerda e o celular à direita, lado a lado também no celular (não é o "celular no meio" das outras seções). */
export function FotosViramVideos() {
  const [secao, naTela] = useNaTela<HTMLElement>('150px 0px');
  const [i, setI] = useState(0);
  const caso = CASOS[i]!;
  return (
    <section className="section container dx-fotos" id="fotos-viram-videos" ref={secao}>
      <div className="section-heading reveal">
        <h2>Suas fotos de casos <em>viram vídeos.</em></h2>
        <p>As fotos do antes e do depois que você já tira no consultório. A IA monta o vídeo pronto pra postar.</p>
      </div>
      <div className="dx-abas reveal" role="tablist" aria-label="Casos">
        {CASOS.map((c, k) => (
          <button key={c.nome} role="tab" aria-selected={k === i} className={k === i ? 'ativa' : ''} onClick={() => setI(k)}>{c.nome} · {c.proc}</button>
        ))}
      </div>
      <div className="dx-fotos-palco reveal">
        <div className="dx-fotos-pilha" key={`f${i}`}>
          <figure className="dx-foto dx-foto-a"><img src={caso.antes} alt={`${caso.nome}: foto do antes`} loading="lazy" /><figcaption>Antes</figcaption></figure>
          <figure className="dx-foto dx-foto-b"><img src={caso.depois} alt={`${caso.nome}: foto do depois`} loading="lazy" /><figcaption>Depois</figcaption></figure>
        </div>
        <div className="dx-fotos-meio" aria-hidden="true">
          <span className="dx-fotos-ia"><Sparkles size={14} /> IA</span>
          <span className="dx-fluxo"><i /><i /><i /><i /></span>
          <ArrowRight size={20} />
        </div>
        <div className="dx-fotos-video">
          <Celular className="dx-fotos-cel">
            <VideoVivo key={caso.video} src={caso.video} ativo={naTela} perto={naTela} label={`${caso.nome}: vídeo editado pela IA a partir das fotos`} />
          </Celular>
          <span className="dx-fotos-selo">Vídeo pronto</span>
        </div>
      </div>
      <p className="dx-nota reveal"><ShieldCheck size={16} aria-hidden="true" /> Use fotos dos seus casos, com a autorização do paciente, como pede o CFO.</p>
    </section>
  );
}

/* ───────────── 2b. Anuncie mais (no lugar do "E o vídeo do seu anúncio?") ───────────── */

// 18/12: só vídeos que estão na biblioteca (o que a página mostra, o aluno encontra lá dentro)
const ANUNCIOS = [
  { video: '/videos/catalogo/dent-lente-trilha.mp4', nome: 'Anúncio 1' },
  { video: '/videos/catalogo/dent-implante-real.mp4', nome: 'Anúncio 2' },
  { video: '/videos/catalogo/dent-zigomatico.mp4', nome: 'Anúncio 3' },
];

/** Três anúncios em leque: o da frente toca e eles trocam de lugar sozinhos. */
export function AnuncieMais() {
  const [secao, naTela] = useNaTela<HTMLElement>('100px 0px');
  const [frente, setFrente] = useState(0);
  const [preso, setPreso] = useState(false);
  useEffect(() => {
    if (!naTela || preso || menosMovimento()) return;
    const id = window.setInterval(() => setFrente(f => (f + 1) % ANUNCIOS.length), 6000);
    return () => window.clearInterval(id);
  }, [naTela, preso]);
  return (
    <section className="section container dx-anuncie" id="anuncio" ref={secao}>
      <div className="section-heading reveal">
        <h2>Também serve <em>pro seu anúncio.</em></h2>
        <p>Vídeo de procedimento é o tipo de anúncio que mais roda entre as clínicas. Quando um cansar, você baixa o próximo.</p>
      </div>
      <div className="dx-leque reveal">
        {ANUNCIOS.map((a, k) => {
          const pos = (k - frente + ANUNCIOS.length) % ANUNCIOS.length; // 0 = frente, 1 = direita, 2 = esquerda
          return (
            <button key={a.nome} className={`dx-leque-item pos-${pos}`} onClick={() => { setFrente(k); setPreso(true); }} aria-label={`Ver ${a.nome}`} aria-pressed={pos === 0}>
              <Celular className="dx-leque-cel">
                <VideoVivo src={a.video} ativo={naTela && pos === 0} perto={naTela} label={a.nome} />
              </Celular>
              <span className="dx-leque-nome">{a.nome}</span>
            </button>
          );
        })}
      </div>
      <ul className="dx-anuncie-lista reveal">
        {[['Vídeo pronto', 'pra impulsionar ou anunciar'], ['Anúncio novo', 'sem esperar agência']].map(([t, l]) => (
          <li key={t}><Check size={16} strokeWidth={3} aria-hidden="true" /><span><strong>{t}</strong> {l}</span></li>
        ))}
      </ul>
    </section>
  );
}

/* ───────────── 3. Seu primeiro vídeo guiado ───────────── */

const PASSOS = [
  { n: 1, titulo: 'Entre no Insta Odonto', linha: 'O acesso chega no seu e-mail assim que o pagamento é aprovado.' },
  { n: 2, titulo: 'Me chama no WhatsApp', linha: 'Me manda o vídeo que você quer editar.' },
  { n: 3, titulo: 'Vamos fazer o primeiro juntos', linha: 'Eu te guio passo a passo até ele ficar pronto.' },
];

const MODULOS = [
  // 14/12: as capas e os nomes da área do Insta Odonto na Wiven
  { capa: '/img/recebe/io-modulo-01.webp', nome: 'Comece aqui' },
  { capa: '/img/recebe/io-modulo-02.webp', nome: 'Vídeos com IA no Muse' },
  { capa: '/img/recebe/io-modulo-03.webp', nome: 'Edição com IA' },
];

function AreaMembros() {
  return (
    <div className="dx-area">
      <div className="dx-area-topo"><img src="/img/marca/insta-odonto-logo-branco.webp" alt="Insta Odonto" /></div>
      <p className="dx-area-ola">Bem-vindo ao Insta Odonto 👋</p>
      <ul>{MODULOS.map((m, k) => (
        <li key={m.nome} style={{ animationDelay: `${0.15 + k * 0.15}s` }}><img src={m.capa} alt="" /><span>{m.nome}</span></li>
      ))}</ul>
    </div>
  );
}

function Conversa({ ativo }: { ativo: boolean }) {
  // as mensagens entram uma de cada vez enquanto o passo 2 está aceso
  const [vistas, setVistas] = useState(0);
  useEffect(() => {
    if (!ativo) { setVistas(0); return; }
    if (menosMovimento()) { setVistas(3); return; }
    const ids = [400, 1600, 2900].map((t, k) => window.setTimeout(() => setVistas(k + 1), t));
    return () => ids.forEach(clearTimeout);
  }, [ativo]);
  return (
    <div className="dx-zap">
      <div className="dx-zap-topo"><LogoWhatsApp className="dx-zap-logo" /><div><strong>Mariano · Insta Odonto</strong><span>online</span></div></div>
      <div className="dx-zap-corpo">
        {vistas >= 1 && <p className="dx-msg eu">Entrei no Insta Odonto! Quero fazer meu primeiro vídeo 🙌 <CheckCheck size={12} /></p>}
        {vistas >= 2 && <p className="dx-msg ele">Bora! Me manda o vídeo que você quer editar. A gente faz o primeiro juntos, passo a passo 👊</p>}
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
    const id = window.setInterval(() => setPasso(p => (p + 1) % 3), 4600);
    return () => window.clearInterval(id);
  }, [naTela, preso]);
  const escolher = (k: number) => { setPasso(k); setPreso(true); };
  return (
    <section className="section container dx-guiado" id="primeiro-video" ref={secao}>
      <div className="section-heading reveal">
        <h2>Seu primeiro vídeo <em>guiado.</em></h2>
        <p>Entrou no Insta Odonto, me chama no WhatsApp. A gente começa junto.</p>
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
          <Celular className="dx-guiado-tela">
            <div className={`dx-tela ${passo === 0 ? 'on' : ''}`} key={`a${passo === 0}`}><AreaMembros /></div>
            <div className={`dx-tela ${passo === 1 ? 'on' : ''}`}><Conversa ativo={naTela && passo === 1} /></div>
            <div className={`dx-tela ${passo === 2 ? 'on' : ''}`}><VideoVivo src={`${V}/lente-por-lente.mp4`} ativo={naTela && passo === 2} perto={naTela} label="O primeiro vídeo pronto" /></div>
          </Celular>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 4. O que muda na sua clínica ───────────── */

// 18/12: na narrativa do "parecer melhor"; vídeos só da biblioteca; sem prometer número de pacientes (CFO)
const MUDANCAS = [
  { titulo: 'Perfil de quem domina a técnica', linha: 'Quem entra no seu Instagram vê o procedimento acontecendo, não só o resultado.', video: '/videos/catalogo/dent-implante-real.mp4' },
  { titulo: 'O paciente chega entendendo o valor', linha: 'Ele já viu o trabalho antes de pedir o orçamento.', video: '/videos/catalogo/dent-explicacao.mp4' },
  { titulo: 'Perfil sempre movimentado', linha: 'Vídeo pronto pra postar, sem tirar tempo do consultório.', video: '/videos/catalogo/dent-lente-narrado.mp4' },
  { titulo: 'Padrão de clínica grande', linha: 'Acabamento de agência, sem pagar agência.', video: '/videos/catalogo/dent-zigomatico.mp4' },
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
        <h2>O que muda quando o seu perfil <em>mostra o procedimento.</em></h2>
        <p>O tratamento você já faz. O vídeo faz o paciente enxergar.</p>
      </div>
      <ul className="dx-muda-lista">{MUDANCAS.map((m, k) => <CartaoMuda key={m.titulo} {...m} n={k + 1} />)}</ul>
    </section>
  );
}


/* ───────────── 19/12: a Biblioteca na frente (vídeo pronto é a promessa; criar é bônus) ───────────── */

/** 18/12: a vitrine da biblioteca (notebook + celular com os vídeos rodando e o cursor escolhendo), as categorias e os
 *  3 passos. Saíram a gravação lenta da tela, as etiquetas "já na biblioteca / entrando" e o link para a biblioteca real. */
export function BibliotecaVitrine() {
  return (
    <section className="section container dx-bib" id="biblioteca">
      <div className="section-heading reveal">
        <span className="dx-bib-tag">Biblioteca Insta Odonto</span>
        <h2>Escolha o vídeo. <em>Baixe e poste.</em></h2>
        <p>Vídeos prontos de odontologia, separados por procedimento. Você não grava, não edita e não precisa saber nada de IA.</p>
      </div>
      <div className="reveal"><VitrineBiblioteca /></div>
      <div className="dx-bib-cats reveal">{CATEGORIAS_VITRINE.map(c => <span key={c}>{c}</span>)}<span>e muito mais</span></div>
      <ol className="dx-bib-passos dx-bib-passos-linha reveal">
        {[['Entre na biblioteca', 'O acesso chega no seu e-mail assim que o pagamento é aprovado.'],
          ['Escolha o vídeo', 'Separados por procedimento. É só tocar no que você quer.'],
          ['Baixe e poste', 'Em alta qualidade, no formato do Reels. Se quiser, com a sua logo.']].map(([t, l], k) => (
          <li key={t}><span className="dx-bib-n">{k + 1}</span><div><strong>{t}</strong><p>{l}</p></div></li>
        ))}
      </ol>
    </section>
  );
}

/** O bônus: aprender a criar os próprios vídeos. 18/12, pedido dele: a seção estava fraca ("umas fotinhas"); agora é
 *  um banner da área de membros (notebook com as aulas do Insta Odonto) e o que a pessoa aprende. */
const AULAS = [
  { capa: '/img/recebe/io-pg-modulo-00.webp', nome: 'Comece aqui', aulas: '3 aulas' },
  { capa: '/img/recebe/io-pg-modulo-01.webp', nome: 'Vídeos com IA', aulas: 'do zero ao pronto' },
  { capa: '/img/recebe/io-pg-modulo-02.webp', nome: 'Edição · parte 1', aulas: 'tela por tela' },
  { capa: '/img/recebe/io-pg-modulo-03.webp', nome: 'Edição · parte 2', aulas: 'tela por tela' },
];
const APRENDE = [
  ['O procedimento que ainda não está na biblioteca', 'Você cria o vídeo do tratamento que quiser, do zero, com IA.'],
  ['Com a sua cara', 'A sua voz, a sua logo e o jeito da sua clínica.'],
  ['Os vídeos que você grava, editados pela IA', 'Corte, legenda e o procedimento ilustrado enquanto você explica.'],
  ['Catálogo de Estilos', 'Mais de 10 modelos de vídeo, cada um com exemplo, pra criar no mesmo estilo.'],
];
export function BonusCriar() {
  return (
    <section className="section container dx-bonus2" id="bonus">
      <div className="dx-bonus2-grade">
        <div className="dx-bonus2-arte reveal" aria-hidden="true">
          <div className="vb-note dx-bonus2-note">
            <div className="vb-note-tela dx-area2">
              <aside><img src="/img/marca/insta-odonto-logo-branco.webp" alt="" /><b>Início</b><span>Biblioteca</span><span>Aulas</span><span>Suporte</span></aside>
              <div className="dx-area2-corpo">
                <p className="dx-area2-ola">Bem-vindo ao Insta Odonto 👋</p>
                <div className="dx-area2-cont"><img src="/img/recebe/io-pg-modulo-01.webp" alt="" /><div><small>Continuar assistindo</small><strong>Vídeos com IA · Aula 2</strong><span><i /></span></div></div>
                <p className="dx-area2-rot">Aprenda a criar os seus</p>
                <ul>{AULAS.map(a => <li key={a.nome}><img src={a.capa} alt="" loading="lazy" decoding="async" /><b>{a.nome}</b><small>{a.aulas}</small></li>)}</ul>
              </div>
            </div>
            <div className="vb-note-base" />
          </div>
          <span className="dx-bonus2-selo">Bônus incluso</span>
        </div>
        <div className="dx-bonus2-texto reveal">
          <span className="dx-bib-tag">Bônus</span>
          <h2>Quer ir além? <em>Aprenda a criar os seus.</em></h2>
          <p>Além da biblioteca, você leva as videoaulas do Insta Odonto. Curtas, tela por tela, pra quem nunca usou IA.</p>
          <ul>{APRENDE.map(([t, l]) => <li key={t}><Check size={17} strokeWidth={3} aria-hidden="true" /><div><strong>{t}</strong><span>{l}</span></div></li>)}</ul>
          <p className="dx-bonus2-nota">Tudo isso vem junto com a biblioteca, sem pagar nada a mais.</p>
        </div>
      </div>
    </section>
  );
}

/** "O que você vai receber", com a biblioteca como o principal e o resto como bônus. */
export function RecebeBiblioteca({ capas }: { capas: string[] }) {
  return (
    <section className="section container recebe2" id="recebe">
      <div className="section-heading reveal">
        <h2>O que você <em>vai receber?</em></h2>
        <p>Acesso na hora: o login chega no seu e-mail assim que o pagamento é aprovado.</p>
      </div>
      <div className="recebe-itens recebe-quatro">
        <article className="recebe-item reveal recebe-principal">
          <div className="recebe-arte recebe-arte-catalogo" aria-hidden="true">{capas.map(src => <img key={src} src={src} alt="" width={360} height={640} loading="lazy" decoding="async" />)}</div>
          <div className="recebe-texto"><span className="recebe-tag">O principal</span><h3>Biblioteca Insta Odonto</h3><p>Vídeos prontos dos procedimentos, organizados por tratamento, em alta qualidade e no formato do Reels. Você escolhe, baixa e posta. <b>Vídeos novos toda semana.</b></p></div>
        </article>
        <article className="recebe-item reveal">
          <div className="recebe-arte recebe-arte-modulos recebe-arte-niveis" aria-hidden="true">{['01', '02', '03'].map(n => <img key={n} src={`/img/recebe/io-pg-modulo-${n}.webp`} alt="" width={400} height={720} loading="lazy" decoding="async" />)}</div>
          <div className="recebe-texto"><span className="recebe-tag">Bônus</span><h3>Videoaulas pra criar os seus</h3><p>Curtas, tela por tela, do primeiro vídeo ao mais avançado. Pra quando quiser um vídeo que ainda não está na biblioteca.</p></div>
        </article>
        <article className="recebe-item reveal">
          <div className="recebe-arte recebe-arte-catalogo" aria-hidden="true">{['dent-dente-3d', 'antes-e-depois-dentes', 'dent-lente-por-lente'].map(id => <img key={id} src={`/videos/catalogo/${id}.webp`} alt="" width={360} height={640} loading="lazy" decoding="async" />)}</div>
          <div className="recebe-texto"><span className="recebe-tag">Bônus</span><h3>Catálogo de Estilos</h3><p>Mais de 10 modelos de vídeo, cada um com exemplo, pra você criar o seu no mesmo estilo.</p></div>
        </article>
        <article className="recebe-item reveal">
          <div className="recebe-arte recebe-arte-suporte" aria-hidden="true">
            <div className="recebe-zap">
              <p className="recebe-zap-eu">Qual vídeo eu posto primeiro?</p>
              <p className="recebe-zap-ele">Me fala o tratamento que você mais faz que eu te indico.</p>
            </div>
          </div>
          <div className="recebe-texto"><h3 className="recebe-h3-zap"><LogoWhatsApp /> Suporte no WhatsApp</h3><p>Ficou com dúvida sobre a biblioteca ou sobre as aulas? Você fala comigo direto.</p></div>
        </article>
      </div>
    </section>
  );
}
