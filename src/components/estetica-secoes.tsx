import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Camera, Check, Droplet, Layers, Scissors, ShieldCheck, Sparkles, Sun, Waves, Wand2, Zap } from 'lucide-react';
import { Celular, VideoVivo } from '@/components/pro2';
import { LogoWhatsApp } from '@/components/marcas-ia';
import { capa, contarTecnica, mini, pecas, TECNICAS, videos } from '@/lib/biblioteca-estetica';
import { estetica } from '@/lib/estetica-config';

/* Seções só da /harmonizacao (Insta Estética, 28/12/2026), no molde das da /dentista (dentista-secoes.tsx):
   a dor, a vitrine das 8 técnicas, o que muda no perfil, o bônus "aprenda a criar" e o que a pessoa recebe.
   Tudo o que é imagem de peça sai de src/lib/biblioteca-estetica.ts: peça nova aparece aqui sozinha.
   Regras: nenhum dente, nenhum paciente real, nenhuma agulha, "toxina botulínica" (nunca o nome de marca),
   resultado feito com IA só como SIMULAÇÃO e com o aviso escrito. Números da dor conferidos na fonte
   (research_notes/Novo nicho para biblioteca IA/harmonizacao_mercado.md). */

const IMG = '/img/estetica';
/** Quadros da amostra da toxina (insta-estetica/biblioteca/artes_pagina.py): enchem o que a biblioteca ainda não tem. */
const QUADROS = [`${IMG}/toxina-musculo.webp`, `${IMG}/toxina-relaxa.webp`, `${IMG}/toxina-resultado.webp`, `${IMG}/toxina-inicio.webp`];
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

/* ───────────── 1. A dor ───────────── */

// Conferidos: ISAPS (pesquisa global com dados de 2025, divulgada em 29/09/2026) e Arch Health Invest 2023;12(2):220-226
// (384 perfis de Instagram de dentistas que fazem harmonização orofacial, coleta de 2021).
const NUMEROS = [
  { valor: 2, casas: 0, sufixo: 'º', texto: 'país do mundo em procedimentos estéticos' },
  { valor: 3.2, casas: 1, sufixo: ' mi', texto: 'de procedimentos no Brasil em um ano' },
  { valor: 95.8, casas: 1, sufixo: '%', texto: 'dos perfis analisados postam foto de paciente' },
];

/** O perfil parado: o Instagram desenhado, sem foto de ninguém. */
function PerfilParado() {
  return (
    <div className="est-perfil">
      <div className="est-perfil-topo"><i /><div><b>@seu.perfil</b><span>Harmonização facial</span></div></div>
      <div className="est-perfil-nums"><span><strong>9</strong>posts</span><span><strong>412</strong>seguidores</span><span><strong>380</strong>seguindo</span></div>
      <ul>
        <li className="texto">Agenda aberta</li><li><Camera size={16} /></li><li className="texto">Feliz Natal</li>
        <li><Camera size={16} /></li><li className="texto">Promoção?</li><li><Camera size={16} /></li>
      </ul>
      <p className="est-perfil-aviso">Último post: há 23 dias</p>
    </div>
  );
}

export function DorEstetica() {
  const [lista, naTela] = useNaTela<HTMLUListElement>('-10% 0px');
  return (
    <section className="section container dx-dor" id="paciente">
      <div className="section-heading reveal">
        <h2>A paciente escolhe <em>pelo Instagram.</em></h2>
        <p><strong>Antes de marcar, ela pesquisa o seu perfil.</strong> Ela não sabe avaliar uma técnica bem feita. Ela avalia o que vê: quem explica o procedimento passa segurança, quem não posta parece não ter movimento.</p>
      </div>
      <ul className="dx-numeros reveal" ref={lista}>
        {NUMEROS.map(n => (
          <li key={n.texto}><strong><Contador valor={n.valor} casas={n.casas} sufixo={n.sufixo} ativo={naTela} /></strong><span>{n.texto}</span></li>
        ))}
      </ul>
      <p className="dx-fonte reveal">ISAPS, pesquisa global com dados de 2025. Perfis: estudo com 384 perfis de harmonização orofacial no Instagram (Arch Health Invest, 2023).</p>
      <p className="dx-dor-tese reveal">Quase todo mundo posta o mesmo antes e depois, com foto de paciente. <span>O perfil que mostra o que acontece por dentro do rosto, com explicação bonita e sem expor ninguém, é o que se destaca.</span></p>

      <div className="dx-dor-virada reveal">
        <div className="dx-dor-cel"><Celular className="p2-cel-mini" escura={false}><PerfilParado /></Celular></div>
        <div className="dx-dor-texto">
          <h3>Por que o seu perfil <em>ainda não é assim?</em></h3>
          <ul>
            <li>Foto de paciente exige autorização e tem regra do conselho.</li>
            <li>Vídeo 3D de procedimento custa caro com editor ou agência.</li>
            <li>E tem que postar toda semana, senão o perfil para.</li>
          </ul>
        </div>
        <p className="dx-dor-agora"><Sparkles size={16} aria-hidden="true" /> Agora não precisa: a peça já vem pronta. Você baixa e posta em minutos.</p>
      </div>
    </section>
  );
}

/* ───────────── 2. A vitrine: as 8 técnicas ───────────── */

const ICONES = [Sparkles, Droplet, Layers, Waves, Sun, Wand2, Scissors, Zap];
/** Capa da técnica: a do primeiro vídeo dela, ou a primeira lâmina de um carrossel/story. */
function capaDa(nome: string) {
  const v = videos.find(x => x.tecnica === nome);
  if (v) return capa(v.previa);
  const p = pecas.find(x => x.tecnica === nome);
  return p?.arquivos[0] ? mini(p.arquivos[0]) : '';
}

export function VitrineEstetica() {
  return (
    <section className="section container dx-bib" id="biblioteca">
      <div className="section-heading reveal">
        <span className="dx-bib-tag">Biblioteca {estetica.nome}</span>
        <h2>Escolha a peça. <em>Baixe e poste.</em></h2>
        <p>Vídeos, carrosséis e stories de harmonização, separados pelas 8 técnicas. Você não grava, não edita e não precisa saber nada de IA.</p>
      </div>
      <ul className="est-tecnicas reveal">
        {TECNICAS.map((t, k) => {
          const n = contarTecnica(t.nome);
          const img = n ? capaDa(t.nome) : '';
          const Icone = ICONES[k] ?? Sparkles;
          return (
            <li key={t.nome} className={`est-tecnica ${img ? '' : 'vazia'}`}>
              {img ? <img src={img} alt="" loading="lazy" decoding="async" /> : <Icone aria-hidden="true" />}
              <div className="est-tecnica-pe">
                <strong>{t.nome}</strong>
                <small>{t.linha}</small>
                {!n && <span className="est-tecnica-n">Chegando</span>}
              </div>
            </li>
          );
        })}
      </ul>
      <ol className="dx-bib-passos dx-bib-passos-linha reveal">
        {[['Entre na biblioteca', 'O acesso chega no seu e-mail assim que o pagamento é aprovado.'],
          ['Escolha a peça', 'Separadas por técnica. É só tocar na que você quer.'],
          ['Baixe e poste', 'Em alta qualidade, no formato do Reels e do story. Se quiser, com a sua logo.']].map(([t, l], k) => (
          <li key={t}><span className="dx-bib-n">{k + 1}</span><div><strong>{t}</strong><p>{l}</p></div></li>
        ))}
      </ol>
    </section>
  );
}

/* ───────────── 3. O que muda no perfil ───────────── */

// sem prometer número de pacientes nem resultado (regra dos conselhos)
const MUDANCAS = [
  { titulo: 'Perfil de quem domina a técnica', linha: 'Quem entra no seu Instagram entende o que cada procedimento faz no rosto.' },
  { titulo: 'A paciente chega entendendo o valor', linha: 'Ela já viu a explicação antes de pedir o orçamento.' },
  { titulo: 'Perfil sempre movimentado', linha: 'Peça pronta pra postar, sem tirar tempo dos atendimentos.' },
  { titulo: 'Sem expor nenhuma paciente', linha: 'Só a explicação animada e a simulação com IA, sempre com o aviso.' },
];

function CartaoMuda({ titulo, linha, n }: { titulo: string; linha: string; n: number }) {
  const [el, naTela] = useNaTela<HTMLLIElement>('-20% 0px');
  const v = videos[n - 1];
  const quadro = QUADROS[(n - 1) % QUADROS.length]!;
  return (
    <li className="dx-muda-cartao reveal" ref={el}>
      <div className="dx-muda-video">
        {v ? <VideoVivo src={v.previa} ativo={naTela} perto={naTela} label={v.titulo} /> : <img className="est-muda-img" src={quadro} alt="" loading="lazy" decoding="async" />}
        <span className="est-selo-ilustrativa">Imagem ilustrativa</span>
      </div>
      <div className="dx-muda-texto"><span className="dx-muda-n">0{n}</span><h3>{titulo}</h3><p>{linha}</p></div>
    </li>
  );
}

export function MudaNoPerfil() {
  return (
    <section className="section container dx-muda" id="o-que-muda">
      <div className="section-heading reveal">
        <h2>O que muda quando o seu perfil <em>mostra o procedimento.</em></h2>
        <p>O procedimento você já faz. A peça faz a paciente enxergar.</p>
      </div>
      <ul className="dx-muda-lista">{MUDANCAS.map((m, k) => <CartaoMuda key={m.titulo} {...m} n={k + 1} />)}</ul>
    </section>
  );
}

/* ───────────── 4. Bônus: aprenda a criar as suas ───────────── */

const AULAS = [
  { nome: 'Comece aqui', aulas: 'primeiros passos' },
  { nome: 'Vídeos 3D com IA', aulas: 'do zero ao pronto' },
  { nome: 'Simulação no Muse', aulas: 'antes e depois' },
  { nome: 'Edição com IA', aulas: 'tela por tela' },
];
const APRENDE = [
  ['A técnica que ainda não está na biblioteca', 'Você cria o vídeo do procedimento que quiser, do zero, com IA.'],
  ['Simulação de antes e depois no Muse', 'A partir da foto da paciente, com a autorização dela, e sempre com o aviso "simulação". Nunca como resultado real.'],
  ['Com a sua cara', 'A sua voz, a sua logo, o seu nome e o seu registro no conselho.'],
];

export function BonusCriarEstetica() {
  return (
    <section className="section container dx-bonus2" id="bonus">
      <div className="dx-bonus2-grade">
        <div className="dx-bonus2-arte reveal" aria-hidden="true">
          <div className="vb-note dx-bonus2-note">
            <div className="vb-note-tela dx-area2">
              <aside><img src={estetica.logoBranco} alt="" /><b>Início</b><span>Biblioteca</span><span>Aulas</span><span>Suporte</span></aside>
              <div className="dx-area2-corpo">
                <p className="dx-area2-ola">Bem-vindo ao {estetica.nome} 👋</p>
                <div className="dx-area2-cont"><img src={QUADROS[1]} alt="" /><div><small>Continuar assistindo</small><strong>Vídeos 3D com IA · Aula 2</strong><span><i /></span></div></div>
                <p className="dx-area2-rot">Aprenda a criar as suas</p>
                <ul>{AULAS.map((a, k) => <li key={a.nome}><span className={`est-modulo m${k + 1}`}>{a.nome}</span><b>{a.nome}</b><small>{a.aulas}</small></li>)}</ul>
              </div>
            </div>
            <div className="vb-note-base" />
          </div>
          <span className="dx-bonus2-selo">Bônus incluso</span>
        </div>
        <div className="dx-bonus2-texto reveal">
          <span className="dx-bib-tag">Bônus</span>
          <h2>Quer ir além? <em>Aprenda a criar as suas.</em></h2>
          <p>Além da biblioteca, você leva as videoaulas do {estetica.nome}. Curtas, tela por tela, pra quem nunca usou IA.</p>
          <ul>{APRENDE.map(([t, l]) => <li key={t}><Check size={17} strokeWidth={3} aria-hidden="true" /><div><strong>{t}</strong><span>{l}</span></div></li>)}</ul>
          <div className="est-sim" role="img" aria-label="Simulação: a foto da paciente vira uma simulação com o aviso">
            <figure><div className="est-sim-foto"><span><Camera aria-hidden="true" />A foto da sua paciente</span></div><figcaption>Foto</figcaption></figure>
            <div className="est-sim-meio"><Sparkles aria-hidden="true" />Muse<ArrowRight aria-hidden="true" /></div>
            <figure className="sim"><img src={QUADROS[2]} alt="" loading="lazy" decoding="async" /><figcaption>Simulação</figcaption></figure>
            <p className="est-sim-aviso"><ShieldCheck size={14} aria-hidden="true" /><span>Toda simulação sai com o aviso "simulação · imagem ilustrativa". Ela mostra uma possibilidade, não promete resultado.</span></p>
          </div>
          <p className="dx-bonus2-nota">Tudo isso vem junto com a biblioteca, sem pagar nada a mais.</p>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 5. O que você vai receber ───────────── */

/** Capas da biblioteca (vídeos e a 1ª lâmina das peças); enquanto houver poucas, completa com os quadros da amostra. */
function capasDaBiblioteca() {
  const daBib = [...videos.map(v => capa(v.previa)), ...pecas.map(p => mini(p.arquivos[0] ?? ''))].filter(Boolean);
  return [...new Set([...daBib, ...QUADROS])].slice(0, 7);
}

export function RecebeEstetica() {
  return (
    <section className="section container recebe2" id="recebe">
      <div className="section-heading reveal">
        <h2>O que você <em>vai receber?</em></h2>
        <p>Acesso na hora: o login chega no seu e-mail assim que o pagamento é aprovado.</p>
      </div>
      <div className="recebe-itens recebe-quatro">
        <article className="recebe-item reveal recebe-principal">
          <div className="recebe-arte recebe-arte-catalogo" aria-hidden="true">{capasDaBiblioteca().map(src => <img key={src} src={src} alt="" width={360} height={640} loading="lazy" decoding="async" />)}</div>
          <div className="recebe-texto"><span className="recebe-tag">O principal</span><h3>Biblioteca {estetica.nome}</h3><p>Vídeos 3D do que cada procedimento faz no rosto, simulações de resultado com pessoa criada por IA, carrosséis e stories. Separados pelas 8 técnicas, prontos pra baixar e postar. <b>Peças novas toda semana.</b></p></div>
        </article>
        <article className="recebe-item reveal">
          <div className="recebe-arte recebe-arte-modulos recebe-arte-niveis" aria-hidden="true">{AULAS.slice(1).map((a, k) => <span key={a.nome} className={`est-modulo m${k + 2}`}>{a.nome}</span>)}</div>
          <div className="recebe-texto"><span className="recebe-tag">Bônus</span><h3>Videoaulas pra criar as suas</h3><p>Curtas, tela por tela: vídeos 3D com IA e a simulação de antes e depois no Muse a partir da foto da paciente, sempre com o aviso.</p></div>
        </article>
        <article className="recebe-item reveal">
          <div className="recebe-arte recebe-arte-suporte" aria-hidden="true">
            <div className="recebe-zap">
              <p className="recebe-zap-eu">Qual peça eu posto primeiro?</p>
              <p className="recebe-zap-ele">Me fala o procedimento que você mais faz que eu te indico.</p>
            </div>
          </div>
          <div className="recebe-texto"><h3 className="recebe-h3-zap"><LogoWhatsApp /> Suporte no WhatsApp</h3><p>Ficou com dúvida sobre a biblioteca ou sobre as aulas? Você fala comigo direto.</p></div>
        </article>
      </div>
    </section>
  );
}

/** A raiz do site põe o ícone do Modo Editor (/favicon.svg) e o Chrome prefere o SVG: aqui ele sai e fica o do Insta Estética. */
export function SoIconeInstaEstetica() {
  useEffect(() => {
    const tirados = [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"][href="/favicon.svg"]')];
    tirados.forEach(l => l.remove());
    return () => tirados.forEach(l => document.head.appendChild(l));
  }, []);
  return null;
}
