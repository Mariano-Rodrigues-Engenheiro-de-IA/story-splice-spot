import { useContext, useEffect, useRef, useState } from 'react';
import { Marca } from '@/components/marca';
import {
  ArrowUp, Brain, Check, Clapperboard, GraduationCap, KeyRound, MonitorPlay, Play, Power, Ruler, Salad, Sparkles, Stethoscope, WandSparkles,
} from 'lucide-react';
import { Clip } from '@/components/clip';
import { siteConfig } from '@/lib/site-config';
import { LogoChatGPT, LogoClaude } from '@/components/marcas-ia';

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True while the element is on screen. */
function useInView<T extends Element>(margin = '0px') {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') { setInView(true); return; }
    const io = new IntersectionObserver(([entry]) => setInView(!!entry?.isIntersecting), { rootMargin: margin });
    io.observe(node);
    return () => io.disconnect();
  }, [margin]);
  return [ref, inView] as const;
}

/** Cycles 0..count-1 every `ms` while visible. Clicking a step restarts the timer. */
function useStepper(count: number, ms: number, active: boolean) {
  const [step, setStep] = useState(0);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!active || reduced()) return;
    const id = window.setTimeout(() => setStep(s => (s + 1) % count), ms);
    return () => window.clearTimeout(id);
  }, [step, tick, active, count, ms]);
  return [step, (s: number) => { setStep(s); setTick(t => t + 1); }] as const;
}

/* ───────────── Editando ao vivo ───────────── */

const liveSteps = [
  { title: 'Ouvindo a sua gravação.', note: 'A IA lê a fala inteira, palavra por palavra.' },
  { title: `Achei ${siteConfig.vslDemo.cuts} pausas e erros.`, note: 'Silêncio, "ééé" e a frase que travou.' },
  { title: `Cortei. ${siteConfig.vslDemo.rawLength} virou ${siteConfig.vslDemo.editedLength}.`, note: 'A fala fica corrida, sem buraco.' },
  { title: 'Legenda no tempo da sua fala.', note: 'Cada palavra acende quando você fala.' },
  { title: 'Pronto pra postar.', note: 'E você nem estava olhando.' },
];
const cutGroups: { from: number; to: number; label: string }[] = [
  { from: 9, to: 13, label: 'pausa 2,1 s' },
  { from: 22, to: 25, label: 'ééé' },
  { from: 33, to: 38, label: 'repetida' },
];
const bars = Array.from({ length: 48 }, (_, i) => ({
  h: (18 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.37)) * 72).toFixed(1),
  cut: cutGroups.find(g => i >= g.from && i <= g.to),
  first: cutGroups.find(g => g.from === i),
}));
const captionWords = ['Você', 'grava', 'do', 'seu', 'jeito', 'e', 'a', 'IA', 'edita'];

export function LiveDemo() {
  const [ref, inView] = useInView<HTMLDivElement>('-15% 0px');
  const [step, go] = useStepper(liveSteps.length, 2800, inView);
  const s = liveSteps[step] ?? liveSteps[0]!;
  return (
    <section className="section container" id="ao-vivo">
      <div className="section-heading reveal">
        <h2>Quanto tempo leva <em>para editar.</em></h2>
        <p>Você grava em 10 minutos. A IA edita sozinha enquanto você trabalha.</p>
      </div>
      <div ref={ref} className="live reveal" data-step={step}>
        <div className="live-phone">
          <Clip src={step >= 3 ? siteConfig.videos.cenas.aoVivoPronto : siteConfig.videos.cenas.aoVivoBruto} preset={step >= 3 ? 'pronto' : 'bruto'} opts={{ scene: 'studio', captions: step >= 3, zoom: step >= 4, offset: 0.5 }} />
          <span className={`live-badge ${step >= 4 ? 'done' : ''}`}>{step >= 4 ? '✓ Pronto' : '● Bruto'}</span>
        </div>
        <div className="live-panel">
          <div className="live-top">
            <span><i className="rec" />{step >= 4 ? 'Edição concluída' : 'Editando'}</span>
            <span className="live-time" key={step >= 2 ? 'b' : 'a'}>{step >= 2 ? siteConfig.vslDemo.editedLength : siteConfig.vslDemo.rawLength}</span>
          </div>
          <ol className="live-steps">
            {liveSteps.map((item, i) => (
              <li key={item.title} className={i === step ? 'on' : i < step ? 'done' : ''}>
                <button type="button" onClick={() => go(i)} aria-label={`Passo ${i + 1}: ${item.title}`}>
                  <span className="live-num">{i < step ? <Check size={11} /> : i + 1}</span>
                  <span className="live-bar"><i key={`${step}-${i}`} /></span>
                </button>
              </li>
            ))}
          </ol>
          <div className="live-copy" key={step}>
            <strong>{s.title}</strong>
            <p>{s.note}</p>
          </div>
          <div className="live-track">
            <span className="live-label">Fala</span>
            <div className="live-wave">
              {bars.map((b, i) => (
                <span key={i} className={b.cut ? (step >= 2 ? 'cut gone' : step >= 1 ? 'cut' : '') : ''} style={{ height: `${b.h}%` }}>
                  {b.first && step === 1 && <em className="cut-tag">{b.first.label}</em>}
                </span>
              ))}
              {step === 0 && <i className="live-head" />}
            </div>
          </div>
          <div className="live-track">
            <span className="live-label">Legenda</span>
            <div className="live-caps">
              {captionWords.map((w, i) => (
                <span key={w + i} className={step >= 3 ? 'on' : ''} style={{ transitionDelay: `${i * 70}ms` }}>{w}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="illustration-note">{`Gravação real do vídeo de vendas: ${siteConfig.vslDemo.rawLength} de bruto viraram ${siteConfig.vslDemo.editedLength}. Os números mudam com cada gravação.`}</p>
    </section>
  );
}

/* ───────────── Sem x com o Modo Editor ───────────── */

/** O que muda no vídeo com e sem o Modo Editor, dito como o profissional vê no vídeo pronto. */
const criteria = [
  ['Os erros somem', 'pausas, "éééé" e frases repetidas saem'],
  ['A explicação aparece na tela', 'o que você fala vira lista, imagem ou 3D'],
  ['Legenda certa', 'cada palavra na hora em que você fala'],
  ['Título com a dúvida do cliente', 'a pergunta dele em letras grandes'],
  ['Som e enquadramento', 'zoom na ênfase e música baixinha'],
] as const;

export function ModeSwitch() {
  // alterna sozinho entre a gravação crua e a editada; o toque no botão troca na hora e o ciclo continua
  const [on, setOn] = useState(false);
  const tela = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reduced()) return;
    const id = window.setTimeout(() => setOn(v => !v), on ? 4500 : 3000);
    return () => window.clearTimeout(id);
  }, [on]);
  // só o vídeo que está à mostra toca: o escondido fica pausado para não gastar o celular à toa
  useEffect(() => {
    const camadas = Array.from(tela.current?.querySelectorAll<HTMLElement>('.mode-camada') ?? []);
    const pausaEscondido = (e: Event) => { const v = e.target as HTMLVideoElement; if (!v.closest('.mode-camada.ativa')) v.pause(); };
    const videos = camadas.map(c => c.querySelector('video')).filter((v): v is HTMLVideoElement => !!v);
    videos.forEach(v => { v.addEventListener('play', pausaEscondido); if (v.closest('.mode-camada.ativa')) { if (v.src) void v.play().catch(() => undefined); } else v.pause(); });
    return () => videos.forEach(v => v.removeEventListener('play', pausaEscondido));
  }, [on]);
  return (
    <section className="section container" id="diferenca">
      <div className="section-heading reveal">
        <h2>A edição antes e depois <em>do Modo Editor.</em></h2>
        <p>Sem o Modo Editor, o ChatGPT e o Claude não sabem editar vídeo. Toque no botão e compare.</p>
      </div>
      <div className="reveal"><div className={`mode ${on ? 'is-on' : ''}`}>
        <div className="mode-head">
          <div className="mode-request"><small>Seu pedido</small>“Edita esse vídeo e deixa bonito.”</div>
          <button type="button" className="mode-toggle" role="switch" aria-checked={on} onClick={() => setOn(v => !v)}>
            <Power size={13} /> Modo Editor <span className="mode-knob"><i /></span> <b>{on ? 'ligado' : 'desligado'}</b>
          </button>
        </div>
        <div className="mode-body">
          <div className="mode-phone" ref={tela}>
            <div className={`mode-camada ${on ? '' : 'ativa'}`}><Clip src={siteConfig.videos.cenas.cruModo} preset="bruto" label="Gravação crua, sem edição" /></div>
            <div className={`mode-camada ${on ? 'ativa' : ''}`}><Clip src={siteConfig.videos.cenas.comModo} preset="pronto" label="Vídeo editado com o Modo Editor" /></div>
            <span className={`live-badge ${on ? 'done' : ''}`}>{on ? '✓ Editado' : '● Cru'}</span>
          </div>
          <ul className="mode-list">
            {criteria.map(([title, copy], i) => (
              <li key={title} style={{ transitionDelay: on ? `${i * 90}ms` : '0ms' }}>
                <span className="mode-check">{on ? <Check size={12} /> : '?'}</span>
                <div><strong>{title}</strong><p className="mode-copy"><span className={on ? 'vis' : ''}>{copy}</span><span className={on ? '' : 'vis'}>a IA sozinha não faz</span></p></div>
              </li>
            ))}
          </ul>
        </div>
        <div className="mode-foot"><span>{on ? 5 : 0}/5</span> {on ? 'coisas que o seu vídeo sai tendo' : 'coisas que o seu vídeo sai tendo'}</div>
      </div></div>
    </section>
  );
}

/* ───────────── Para quem é ───────────── */

/** Dente em traço, no mesmo desenho dos outros ícones (a biblioteca não tem um). */
function Dente({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 5.6c-1.4-1.3-2.9-2.1-4.4-2.1C5.1 3.5 3.5 5.5 3.5 8c0 2 .8 3.6 1.3 5.6.5 2.2.7 6.9 2.7 6.9 1.8 0 1.5-5 4.5-5s2.7 5 4.5 5c2 0 2.2-4.7 2.7-6.9.5-2 1.3-3.6 1.3-5.6 0-2.5-1.6-4.5-4.1-4.5-1.5 0-3 .8-4.4 2.1z" /></svg>;
}
/** Cada cartão é uma profissão que grava explicando o que faz. Com `?p=`, o cartão da profissão vem primeiro, em destaque. */
const personas = [
  { icon: Brain, title: 'Psicólogos e terapeutas', copy: 'Os sinais que você explica viram lista na tela.' },
  { icon: Dente, title: 'Dentistas', copy: 'O dente aparece em 3D enquanto você explica.' },
  { icon: Stethoscope, title: 'Fisioterapeutas e personais', copy: 'A coluna e o músculo aparecem na tela.' },
  { icon: Salad, title: 'Nutricionistas', copy: 'O prato e a troca aparecem ao seu lado.' },
  { icon: Sparkles, title: 'Clínicas de estética', copy: 'Antes e depois lado a lado.' },
  { icon: Ruler, title: 'Arquitetos e corretores', copy: 'A planta e o mapa do bairro na tela.' },
  { icon: GraduationCap, title: 'Quem ensina', copy: 'A aula gravada sai cortada e ilustrada.' },
  { icon: Clapperboard, title: 'Quem cria conteúdo e anuncia', copy: 'Gravou hoje, posta hoje.' },
] as const;

export function ForWho({ destaque = '' }: { destaque?: string }) {
  const lista = [...personas].sort((a, b) => Number(b.title === destaque) - Number(a.title === destaque));
  return (
    <section className="section container" id="para-quem">
      <div className="section-heading reveal">
        <h2>Pra quem quer postar melhor <em>todos os dias.</em></h2>
        <p>Sem passar horas editando e sem pagar editor.</p>
      </div>
      <div className="reveal"><div className="publico publico-8">
        {lista.map(p => (
          <div key={p.title} className={`publico-item ${p.title === destaque ? 'em-destaque' : ''}`}>
            <span className="publico-icon"><p.icon size={18} /></span>
            <div><strong>{p.title}</strong><p>{p.copy}</p></div>
          </div>
        ))}
      </div></div>
    </section>
  );
}

/* ───────────── Pedidos que funcionam ───────────── */

/** Conversas de exemplo: o pedido em português e o que a IA responde. O vídeo do fim é um efeito real feito pela IA. */
const conversas = [
  { quem: 'Dentista', pedido: 'Corta as pausas, coloca legenda e, quando eu explicar a cárie, mostra o dente em corte do lado da minha cabeça', passos: ['Ouvi a gravação inteira e tirei as pausas', 'Achei o trecho em que você explica a cárie', 'Dente em corte ao lado de você, no tempo da fala'], video: '/videos/cenas/dente.mp4' },
  { quem: 'Psicóloga', pedido: 'Tira os meus "éééé", coloca o título "Parece grosseria, pode ser ansiedade" e, quando eu falar dos três sinais, mostra eles em lista', passos: ['Tirei as pausas e os "éééé"', 'Título grande no topo', 'Os três sinais acendem um a um enquanto você fala'], video: '/videos/cenas/titulo.mp4' },
  { quem: 'Corretor', pedido: 'Tira as pausas, coloca legenda e, quando eu falar do bairro, mostra a localização no mapa de satélite', passos: ['Tirei as pausas e os erros', 'Achei o trecho em que você fala do bairro', 'Mapa de satélite descendo até o bairro, nesse trecho'], video: '/videos/cenas/mapa.mp4' },
];

export function RequestLibrary() {
  // 0 digitando · 1 enviado · 2, 3, 4 a IA trabalhando (um passo cada) · 5 pronto
  const [ref, visivel] = useInView<HTMLDivElement>('200px 0px');
  const [i, setI] = useState(0);
  const [chars, setChars] = useState(0);
  const [fase, setFase] = useState(0);
  const c = conversas[i] ?? conversas[0]!;
  useEffect(() => {
    if (reduced()) { setChars(c.pedido.length); setFase(5); return; }
    if (!visivel) return;
    let id: number;
    if (fase === 0) id = chars < c.pedido.length ? window.setTimeout(() => setChars(n => n + 1), 30) : window.setTimeout(() => setFase(1), 450);
    else if (fase < 5) id = window.setTimeout(() => setFase(f => f + 1), fase === 1 ? 700 : 900);
    else id = window.setTimeout(() => { setI(n => (n + 1) % conversas.length); setChars(0); setFase(0); }, 5000);
    return () => window.clearTimeout(id);
  }, [visivel, fase, chars, c.pedido.length]);
  return (
    <section className="section container" id="pedidos">
      <div className="section-heading reveal">
        <h2>Como você vai pedir a edição <em>para a IA.</em></h2>
        <p>Em português, como você falaria com um editor.</p>
      </div>
      <div className="reveal"><div className="ia-chat" ref={ref}>
        <div className="ia-topo"><span className="ia-avatar"><Sparkles size={12} /></span><strong>Sua IA</strong><small>ChatGPT ou Claude · Modo Editor ativo</small></div>
        <div className="ia-conversa" aria-live="polite">
          {fase === 0 && <p className="ia-vazio">{c.quem} mandando a gravação e o pedido…</p>}
          {fase >= 1 && (
            <div className="ia-eu" key={`eu-${i}`}>
              <div className="ia-anexo"><Play size={14} /><div><strong>gravacao.mp4</strong><small>{c.quem} · gravado no celular</small></div></div>
              <p>{c.pedido}</p>
            </div>
          )}
          {fase >= 2 && (
            <div className="ia-ela" key={`ela-${i}`}>
              <span className="ia-avatar"><Sparkles size={12} /></span>
              <div>
                <ul className="ia-passos">
                  {c.passos.map((p, k) => fase >= 2 + k && (
                    <li key={p} className={fase > 2 + k ? 'ok' : ''}>{fase > 2 + k ? <Check size={11} /> : <i className="ia-girando" />}{p}</li>
                  ))}
                </ul>
                {fase >= 5 && (
                  <div className="ia-pronto">
                    <div className="ia-video"><Clip src={c.video} label="Vídeo editado pela IA" /></div>
                    <p><strong>Pronto!</strong> Seu vídeo está editado. Quer mudar alguma coisa?</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        <div className="ia-entrada">
          <span className={fase === 0 ? '' : 'vazio'}>{fase === 0 ? <>{c.pedido.slice(0, chars)}<i className="caret" /></> : 'Mensagem para a IA'}</span>
          <span className="ia-enviar" aria-hidden="true"><ArrowUp size={14} /></span>
        </div>
      </div></div>
    </section>
  );
}

/* ───────────── O que você recebe ───────────── */

export function WhatYouGet() {
  return (
    <section className="section container" id="recebe">
      <div className="section-heading reveal">
        <h2>O que você <em>vai receber.</em></h2>
        <p>Tudo pra editar o seu primeiro vídeo ainda hoje.</p>
      </div>
      <div className="reveal"><div className="unbox">
        <div className="unbox-mail"><KeyRound size={18} /><div><strong>Acesso na hora</strong><small>o login da área de membros chega no seu e-mail assim que o pagamento é aprovado</small></div></div>
        <div className="unbox-files">
          <div className="unbox-file"><span className="unbox-icon"><MonitorPlay size={20} /></span><div><strong>1 · Videoaulas que te guiam do zero</strong><p>Curtas, tela por tela. Quem nunca mexeu com IA acompanha.</p></div></div>
          <div className="unbox-file principal">
            <span className="unbox-icon unbox-marca" aria-hidden="true"><span className="brand-icon"><Play /><span className="brand-dot" /></span></span>
            <div><strong>2 · O Modo Editor <em>o editor dentro da sua IA</em></strong><p>Você coloca no ChatGPT ou no Claude uma vez, seguindo a aula. Depois ele edita todos os seus vídeos.</p></div>
          </div>
          <div className="unbox-file"><span className="unbox-icon"><WandSparkles size={20} /></span><div><strong>3 · Gerador de Pedido</strong><p>Não sabe o que pedir? Clica nas opções e ele escreve o pedido pra você.</p></div></div>
          <div className="unbox-file"><span className="unbox-icon"><Sparkles size={20} /></span><div><strong>4 · Suporte no WhatsApp</strong><p>Travou na instalação ou no primeiro vídeo? Você fala com a gente e resolve.</p></div></div>
        </div>
        <div className="unbox-works"><span>Funciona no</span><b>ChatGPT</b><span>e no</span><b>Claude</b><small>você paga só o plano da sua IA, a partir de US$ 20 por mês</small></div>
      </div></div>
    </section>
  );
}


/* ───────────── Qual IA eu vou usar? ───────────── */

/** Tira a barreira "parece difícil": funciona nas duas IAs que a pessoa provavelmente já usa. */
export function QualIA() {
  return (
    <section className="section container" id="qual-ia">
      <div className="section-heading reveal">
        <h2>Qual IA você <em>vai usar?</em></h2>
        <p>O Modo Editor funciona nos dois. Você escolhe um.</p>
      </div>
      <div className="reveal"><div className="ias">
        <div className="ia-card"><LogoChatGPT /><div><strong>ChatGPT</strong><p>Plano Plus</p></div></div>
        <div className="ia-card"><LogoClaude /><div><strong>Claude</strong><p>Plano Pro</p></div></div>
      </div>
      <p className="ias-nota">Você edita no computador (Mac ou Windows). O celular serve pra gravar.</p></div>
    </section>
  );
}

/* ───────────── Entenda em 30 segundos ───────────── */

/** O que a pessoa está comprando, dito de uma vez, pra quem nunca ouviu falar de IA editando vídeo. */
export function Entenda() {
  const passos = [
    ['Você já tem o ChatGPT ou o Claude', 'Funciona nos dois, no plano pago. É o mesmo que você já usa pra tirar dúvida. Se ainda não tem nenhum, assina um deles direto no site.'],
    ['Você coloca o Modo Editor nele, uma vez', 'É um treinamento pronto. Você segue a aula de 5 minutos e o seu ChatGPT ou Claude passa a saber editar vídeo como um editor profissional: cortar os erros, legendar, colocar na tela o que você explica.'],
    ['Pronto: você tem um editor de vídeo no seu negócio', 'Todo vídeo é assim: você grava no celular, manda pra ele e pede em português. Ele edita e devolve pronto pra postar. Não cobra por vídeo, não atrasa, não tira férias.'],
  ] as const;
  return (
    <section className="section container" id="entenda">
      <div className="section-heading reveal">
        <span className="eyebrow">O método</span>
        <h2>Como isso <em>funciona?</em></h2>
        <p>É como contratar um editor de vídeo que trabalha dentro da sua IA. Em três passos, sem programa de edição, sem contratar ninguém.</p>
      </div>
      <div className="reveal"><ol className="entenda">
        {passos.map(([t, c], i) => (
          <li key={t}><span className="entenda-num">{i + 1}</span><div><strong>{t}</strong><p>{c}</p></div></li>
        ))}
      </ol></div>
    </section>
  );
}

/* ───────────── Quem está por trás (foto e a história do produtor) ───────────── */

export function Creator({ name, photo, cargo, textos }: { name: string; photo: string; /** 18/12: texto próprio da página (a /dentista não fala de edição) */ cargo?: string | undefined; textos?: string[] | undefined }) {
  const marca = useContext(Marca).nome;
  if (!photo) return null;
  return (
    <section className="section container produtor" id="quem">
      <div className="produtor-foto reveal">
        <img src={photo} alt={`${name}, criador do ${marca}`} width={820} height={1024} loading="lazy" decoding="async" />
        <span className="produtor-tag"><i className="record-dot" />Criador do {marca}</span>
      </div>
      <div className="produtor-texto reveal">
        <h2>Prazer, eu sou o <em>{name}.</em></h2>
        <p className="produtor-cargo">{cargo ?? 'Creator e estrategista de IA'}</p>
        {textos ? textos.map(t => <p key={t}>{t}</p>) : <>
        <p>Empreendo desde 2021 e, nesse tempo todo, nunca parei de produzir conteúdo. Sempre estive ativo na internet, e todo vídeo esbarrava no mesmo problema: ou eu editava na mão, ou pagava um editor e ficava esperando.</p>
        <p>Quando a IA abriu essa possibilidade, comecei a testar na minha própria operação. Validei, ajustei e uso até hoje. Os vídeos desta página foram editados assim.</p>
        <p>Aí os meus alunos começaram a pedir pra aprender do mesmo jeito. Foi daí que nasceu o {marca}: tudo o que eu sei de edição com IA, no método que eu uso todos os dias.</p></>}
      </div>
    </section>
  );
}

/** Fades in every `.reveal` element the first time it scrolls into view. */
/** Se o observador perder algum bloco (bloco que entrou depois, página atualizada no meio da edição, salto de rolagem),
 *  a cada rolagem quem já está na tela aparece mesmo assim. Fica preso à janela, uma vez só, para sobreviver às
 *  atualizações da página durante a edição (foi aí que a /dentista ficou com seções em branco, 9/12). */
function conferirReveal() {
  if (!document.documentElement.classList.contains('js-reveal')) return;
  const limite = window.innerHeight * 1.12;
  document.querySelectorAll<HTMLElement>('.reveal:not(.in)').forEach(n => { if (n.getBoundingClientRect().top < limite) n.classList.add('in'); });
}
function instalarGuardaReveal() {
  const w = window as Window & { __guardaReveal?: boolean };
  if (w.__guardaReveal) return;
  w.__guardaReveal = true;
  let quadro = 0;
  const agendar = () => { if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; conferirReveal(); }); };
  window.addEventListener('scroll', agendar, { passive: true });
  window.addEventListener('resize', agendar);
  window.setInterval(conferirReveal, 1500);
}

export function useReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    if (typeof IntersectionObserver === 'undefined' || reduced()) { nodes.forEach(n => n.classList.add('in')); return; }
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px 12% 0px' });
    nodes.forEach(n => io.observe(n));
    // rede de segurança (9/12, /dentista ficou com seções em branco): ver `guardaReveal` abaixo
    instalarGuardaReveal();
    const inicio = window.setTimeout(conferirReveal, 1200);
    return () => { io.disconnect(); window.clearTimeout(inicio); };
  }, []);
}
