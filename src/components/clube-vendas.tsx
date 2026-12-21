/* Página de vendas do Clube Insta Odonto (/clube, 21/12/2026): assinatura de R$ 97 por mês. É outro produto, com página,
   checkout e área próprios; o curso (/dentista) não muda. A tela do assinante é /dentista/clube (src/components/clube.tsx).
   Só entra aqui o que o Clube entrega hoje: o ritmo é o de src/lib/clube-fila.ts (2 Reels, 1 carrossel, 3 stories por
   semana). A logo da clínica nas peças ainda não existe: não prometer. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Check, ChevronDown, Clock, Copy, Layers, Link2, Loader2, Play, ShieldCheck, Smartphone, Sparkles, UserCheck, VideoOff, X } from 'lucide-react';
import { VslPlayer } from '@/components/vsl-player';
import { LogoWhatsApp } from '@/components/marcas-ia';
import { cliqueComprar, evento, eventoProprio, linkCheckout } from '@/lib/pixel';
import { siteConfig } from '@/lib/site-config';

const { price, checkoutUrl, vsl, vslPoster, procedimentos } = siteConfig.clube;
const IMG = '/img/clube';
const ICONE = { Reels: Play, Carrossel: Layers, Story: Smartphone } as const;
const SEMANA = [['Seg', 'Reels'], ['Ter', 'Story'], ['Qua', 'Carrossel'], ['Qui', 'Story'], ['Sex', 'Reels'], ['Sáb', 'Story']] as const;

/** Sem preço de concorrente: só o que muda no trabalho de quem posta. */
const DIFERENCA = [
  ['Quem monta o post', 'Você, no Canva', 'Chega pronto'],
  ['Reels', 'Modelo para você gravar e editar', 'Vídeo pronto, com o procedimento explicado'],
  ['Legenda', 'Você escreve', 'Já vem escrita'],
  ['Conteúdo novo', 'Comprou, acabou', 'Toda semana, de segunda a sábado'],
] as const;
const FAIXA = ['Sem gravar', 'Sem editar', 'Legenda pronta', 'Cancele quando quiser'];
const BENEFICIOS = [
  [VideoOff, 'Sem gravar nada', 'Você não precisa aparecer, montar cenário nem tirar tempo da agenda.'],
  [Sparkles, 'Sem editar nada', 'O vídeo, o carrossel e o story chegam prontos para subir.'],
  [Clock, 'Sem pensar no que postar', 'Cada dia da semana já tem o seu conteúdo separado.'],
  [Copy, 'Legenda escrita', 'Nos Reels e no carrossel, é só copiar e colar.'],
  [Smartphone, 'Tudo pelo celular', 'Abre, baixa e posta em poucos minutos, de onde estiver.'],
  [UserCheck, 'A secretária pode postar', 'Passe o link para quem cuida do Instagram e pronto.'],
] as const;
const ANTES = ['Pensar no tema do post', 'Gravar e regravar', 'Editar o vídeo', 'Escrever a legenda', 'Começar tudo de novo na semana seguinte'];
const DEPOIS = ['Abrir o link', 'Baixar o conteúdo do dia', 'Postar'];
const PARA_QUEM: [boolean, string][] = [
  [true, 'Quer o perfil da clínica ativo sem gravar nem editar'],
  [true, 'Atende prevenção ou implante, os primeiros temas do Clube'],
  [true, 'Posta pelo celular, você mesmo ou a sua secretária'],
  [false, 'Quer vídeos gravados na sua clínica, com você aparecendo'],
  [false, 'Quer alguém que poste e responda os pacientes por você'],
];

const zap = (texto: string) => `https://api.whatsapp.com/send?phone=${siteConfig.whatsapp}&text=${encodeURIComponent(texto)}`;
const contato = () => evento('Contact', { content_name: 'Clube Insta Odonto' });

const DUVIDAS: [string, ReactNode][] = [
  ['Como eu recebo o conteúdo?', 'Depois da assinatura, você recebe um link pessoal no WhatsApp informado na compra. Ele abre a sua tela do Clube, sem senha. A cada dia, de segunda a sábado, tem um conteúdo novo nela.'],
  ['Tem fidelidade ou multa?', `Não. São R$ ${price} por mês no cartão, com renovação automática. Para cancelar, chame no WhatsApp. Você continua com acesso até o fim do mês que já pagou.`],
  ['Tem conteúdo da minha especialidade?', <>O Clube abre com {lista(procedimentos).toLowerCase()}. Outros procedimentos entram aos poucos. Se o seu não está aí, <a className="zap-link" href={zap('Oi! Quero saber se o Clube Insta Odonto já tem conteúdo do procedimento que eu atendo.')} target="_blank" rel="noopener noreferrer" onClick={contato}>pergunte antes de assinar</a>.</>],
  ['Preciso saber editar?', 'Não. Tudo chega pronto. Você baixa o arquivo e posta.'],
  ['A minha secretária pode postar?', 'Pode. É só abrir o link no celular de quem cuida do Instagram da clínica.'],
  ['Posso colocar a logo da clínica?', 'Pode. Você posta como está ou acrescenta a sua logo no arquivo.'],
  ['Outra clínica pode postar o mesmo conteúdo?', 'Pode acontecer, porque o conteúdo é feito para os assinantes do Clube. O seu paciente vê o seu perfil, com o seu nome e a sua clínica.'],
  ['E o CFO?', 'Os conteúdos não mostram paciente real, preço nem promessa de resultado. Confira cada um antes de postar, use o aviso "imagem ilustrativa" e mantenha o seu nome e o CRO no perfil.'],
  ['Não postei no dia. Perco o conteúdo?', 'Não. O que você já recebeu continua na sua tela enquanto a assinatura estiver ativa. Você posta quando quiser.'],
  ['Já comprei o curso Insta Odonto. É a mesma coisa?', 'Não. São dois produtos separados, e o seu curso continua como está. O Clube é uma assinatura: a semana do Instagram chega montada, com Reels, carrossel e stories.'],
  ['E se eu não gostar?', 'Você tem 7 dias de garantia. Peça o reembolso nesse prazo e receba todo o valor de volta.'],
];

function lista(xs: readonly string[]) { return xs.length < 2 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} e ${xs[xs.length - 1]}`; }

/** Está na tela? Vídeo e carrossel só andam quando alguém vê. */
function useVendo<T extends Element>() {
  const ref = useRef<T>(null);
  const [vendo, setVendo] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVendo(!!e?.isIntersecting), { rootMargin: '80px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, vendo] as const;
}
const parado = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Acima da oferta o botão desce até ela (preço, renovação e garantia antes de pagar); só o da oferta abre o checkout. */
function Botao({ local, checkout, children }: { local: string; checkout?: boolean; children: ReactNode }) {
  const [abrindo, setAbrindo] = useState(false);
  useEffect(() => {
    const volta = () => setAbrindo(false);
    window.addEventListener('pageshow', volta);
    return () => window.removeEventListener('pageshow', volta);
  }, []);
  if (!checkout) return <a className="ckv-botao" href="#oferta" onClick={(e) => { e.preventDefault(); eventoProprio('IrParaOferta', { local }, false); document.getElementById('oferta')?.scrollIntoView({ behavior: 'smooth' }); }}>{children} <ArrowRight aria-hidden="true" /></a>;
  return <a className="ckv-botao" href={checkoutUrl} aria-busy={abrindo} onClick={(e) => { e.currentTarget.href = linkCheckout(e.currentTarget.href); cliqueComprar(local); setAbrindo(true); window.setTimeout(() => setAbrindo(false), 8000); }}>
    {abrindo ? <><Loader2 className="ckv-gira" aria-hidden="true" /> Abrindo o pagamento</> : <>{children} <ArrowRight aria-hidden="true" /></>}
  </a>;
}

function ReelsVivo() {
  const [ref, vendo] = useVendo<HTMLVideoElement>();
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (vendo && !parado()) void v.play().catch(() => {}); else v.pause();
  }, [ref, vendo]);
  return <video ref={ref} src={vendo ? '/videos/catalogo/dent-zigomatico.mp4' : undefined} poster={`${IMG}/reel.webp`} muted loop playsInline preload="none" aria-label="Reels sobre implante zigomático" />;
}

function CarrosselVivo() {
  const [ref, vendo] = useVendo<HTMLDivElement>();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!vendo || parado()) return;
    const id = window.setInterval(() => setN((x) => (x + 1) % 5), 2400);
    return () => window.clearInterval(id);
  }, [vendo]);
  return <div ref={ref} className="ckv-carrossel" role="img" aria-label="Carrossel: como um implante substitui o dente">
    <div style={{ transform: `translateX(${-n * 100}%)` }}>{[1, 2, 3, 4, 5].map((i) => <img key={i} src={`${IMG}/carrossel-${i}.webp`} alt="" width={640} height={800} loading="lazy" />)}</div>
    <span aria-hidden="true">{n + 1}/5</span>
  </div>;
}

const Celular = ({ src, alt }: { src: string; alt: string }) => <div className="ckv-cel"><img src={src} alt={alt} width={585} height={1200} loading="lazy" /></div>;

function Barra() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const oferta = document.getElementById('oferta'), fim = document.getElementById('fim');
    const vistos = new Set<Element>();
    const ver = () => setOn(window.scrollY > window.innerHeight * 0.9 && vistos.size === 0);
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) vistos.add(e.target); else vistos.delete(e.target); });
      if (oferta && vistos.has(oferta)) eventoProprio('ViuOferta');
      ver();
    });
    if (oferta) io.observe(oferta);
    if (fim) io.observe(fim);
    window.addEventListener('scroll', ver, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', ver); };
  }, []);
  return <div className={`ckv-barra${on ? ' on' : ''}`} inert={!on}><p><strong>R$ {price} por mês</strong>Cancele quando quiser</p><Botao local="barra-fixa">Assinar</Botao></div>;
}

export function ClubeVendas() {
  return <div className="ckv">
    <header className="ckv-hero">
      <div className="ckv-largura">
        <img className="ckv-logo" src="/img/marca/insta-odonto-logo-branco.webp" alt="Insta Odonto" width={150} height={34} />
        <div className="ckv-hero-grade">
          <div className="ckv-hero-texto">
            <h1><span>O Instagram da sua clínica</span> <mark>no automático</mark></h1>
            <div className="ckv-vsl">
              {vsl
                ? <VslPlayer src={vsl} poster={vslPoster || undefined} chave={`vsl-posicao:${vsl}`} aviso={['Seu vídeo já começou', 'Toque para ouvir']} />
                : <div className="ckv-vsl-vazio" role="img" aria-label="Espaço do vídeo de apresentação do Clube"><span className="ckv-play"><Play aria-hidden="true" /></span><b>Vídeo de apresentação</b><small>Em breve</small></div>}
            </div>
            <p className="ckv-frase">Reels, stories e carrossel de odontologia chegam prontos todos os dias, de segunda a sábado. Você não grava, não edita e não pensa no que postar: só baixa e posta.</p>
            <Botao local="topo">Quero o meu Instagram no automático</Botao>
            <p className="ckv-nota">R$ {price} por mês. Cancele quando quiser. 7 dias de garantia.</p>
          </div>
        </div>
      </div>
    </header>

    <main>
      <section className="ckv-faixa" aria-label="Benefícios">
        <ul className="ckv-largura">{FAIXA.map((t) => <li key={t}><Check aria-hidden="true" />{t}</li>)}</ul>
      </section>

      <section className="ckv-secao">
        <div className="ckv-largura">
          <h2>Reels, stories e carrossel no automático</h2>
          <p className="ckv-sub">Um conteúdo novo por dia, de segunda a sábado. Estes são conteúdos reais do Clube.</p>
          <div className="ckv-formatos">
            <article><div className="ckv-midia"><ReelsVivo /></div><h3>2 Reels por semana</h3><p>O procedimento explicado em vídeo, do jeito que o paciente entende. Pronto para subir.</p></article>
            <article><div className="ckv-midia"><CarrosselVivo /></div><h3>1 carrossel por semana</h3><p>O passo a passo em imagens, com a legenda já escrita.</p></article>
            <article><div className="ckv-midia"><img src={`${IMG}/story.webp`} alt="Story: você sabia que o implante faz o papel da raiz do dente?" width={540} height={960} loading="lazy" /></div><h3>3 stories por semana</h3><p>Uma informação rápida por vez, para o perfil nunca ficar parado.</p></article>
          </div>
          <h3 className="ckv-dias-titulo">A sua semana já vem montada</h3>
          <ol className="ckv-dias" aria-label="O que chega em cada dia da semana">{SEMANA.map(([dia, f]) => { const I = ICONE[f]; return <li key={dia}><b>{dia}</b><I aria-hidden="true" /><span>{f}</span></li>; })}</ol>
        </div>
      </section>

      <section className="ckv-secao ckv-azul">
        <div className="ckv-largura">
          <h2>Rápido, fácil e sem dor de cabeça</h2>
          <div className="ckv-beneficios">{BENEFICIOS.map(([I, t, d]) => <div key={t}><I aria-hidden="true" /><h3>{t}</h3><p>{d}</p></div>)}</div>
          <Botao local="beneficios">Quero o meu Instagram no automático</Botao>
        </div>
      </section>

      <section className="ckv-secao">
        <div className="ckv-largura">
          <h2>A sua rotina de Instagram, antes e depois do Clube</h2>
          <div className="ckv-rotina">
            <div className="antes"><h3>Sem o Clube</h3><ol>{ANTES.map((t) => <li key={t}><X aria-hidden="true" />{t}</li>)}</ol></div>
            <div className="depois"><h3>Com o Clube</h3><ol>{DEPOIS.map((t) => <li key={t}><Check aria-hidden="true" />{t}</li>)}</ol><p>E amanhã tem outro conteúdo esperando.</p></div>
          </div>
        </div>
      </section>

      <section className="ckv-secao ckv-clara">
        <div className="ckv-largura">
          <h2>Pronto para postar. Não é modelo para editar.</h2>
          <div className="ckv-tabela" role="table" aria-label="Pacote de artes para editar comparado ao Clube">
            <div role="row" className="ckv-tabela-topo"><span role="columnheader" /><span role="columnheader">Pacote de artes para editar</span><span role="columnheader">Clube Insta Odonto</span></div>
            {DIFERENCA.map(([o, pacote, clube]) => <div role="row" key={o}><span role="rowheader">{o}</span><span role="cell"><X aria-hidden="true" />{pacote}</span><span role="cell"><Check aria-hidden="true" />{clube}</span></div>)}
          </div>
        </div>
      </section>

      <section className="ckv-secao ckv-azul">
        <div className="ckv-largura ckv-dor">
          <div>
            <h2>O paciente olha o seu Instagram antes de marcar</h2>
            <p>Perfil parado passa a impressão de clínica parada. Com o Clube, o seu perfil recebe conteúdo novo todos os dias, sem você parar o atendimento para gravar.</p>
          </div>
          <dl>
            <div><dt>47,8%</dt><dd>citam o Instagram na hora de escolher o dentista</dd></div>
            <div><dt>70,1%</dt><dd>querem ver a explicação do procedimento</dd></div>
          </dl>
          <small>Pesquisa da Simples Dental com 500 pacientes de todo o Brasil (2026), publicada no Mundo do Marketing.</small>
        </div>
      </section>

      <section className="ckv-secao" id="como-funciona">
        <div className="ckv-largura">
          <h2>Do WhatsApp ao seu feed em 3 passos</h2>
          <ol className="ckv-passos">
            <li>
              <div className="ckv-cena"><div className="ckv-zap"><p><b>Mariano · Insta Odonto</b>Sua assinatura do Clube está ativa ✅ Este é o seu link pessoal. É por ele que você entra, sem senha:<u>modoeditor.zayloia.com/…</u></p></div></div>
              <h3>1. Receba o seu link</h3><p>Ele chega no seu WhatsApp depois da assinatura. Não tem senha para decorar.</p>
            </li>
            <li>
              <div className="ckv-cena"><Celular src={`${IMG}/tela-dados.webp`} alt="Tela do Clube em que o dentista marca os procedimentos que atende" /></div>
              <h3>2. Marque o que você atende</h3><p>O Clube separa o conteúdo da semana para os seus procedimentos.</p>
            </li>
            <li>
              <div className="ckv-cena"><Celular src={`${IMG}/tela-peca.webp`} alt="Tela do Clube com o conteúdo do dia pronto para baixar" /></div>
              <h3>3. Baixe e poste</h3><p>Cada dia já tem o seu conteúdo. Toque em baixar, copie a legenda e poste.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="ckv-secao ckv-clara">
        <div className="ckv-largura ckv-quem">
          <img src="/img/mariano.webp" alt="Mariano" width={820} height={1024} loading="lazy" />
          <div>
            <h2>Quem prepara a sua semana</h2>
            <p>Sou o Mariano e faço vídeos de procedimento para clínicas odontológicas. No Clube, eu preparo o conteúdo e você só confere e posta.</p>
            <figure><img src="/img/prints/print-denyson.webp" alt="Mensagem no WhatsApp: perfeito amigo, muito bom, top demais" width={800} height={650} loading="lazy" /><figcaption>Dr. Denyson, dentista, ao receber um vídeo feito por mim</figcaption></figure>
          </div>
        </div>
      </section>

      <section className="ckv-secao">
        <div className="ckv-largura ckv-quem-e">
          <h2>Para quem é o Clube</h2>
          <div>
            <ul>{PARA_QUEM.filter(([sim]) => sim).map(([, t]) => <li key={t}><Check aria-hidden="true" />{t}</li>)}</ul>
            <p>Não é para você se:</p>
            <ul className="nao">{PARA_QUEM.filter(([sim]) => !sim).map(([, t]) => <li key={t}><X aria-hidden="true" />{t}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="ckv-secao ckv-hero ckv-oferta-secao" id="oferta">
        <div className="ckv-largura">
          <div className="ckv-oferta">
            <div className="ckv-oferta-lista">
              <h2>Clube Insta Odonto</h2>
              <ul>{[
                'Um conteúdo novo por dia, de segunda a sábado',
                '2 Reels, 1 carrossel e 3 stories toda semana',
                'Legenda pronta nos Reels e no carrossel',
                `Conteúdo de ${lista(procedimentos).toLowerCase()}, e novos procedimentos aos poucos`,
                'Tela só sua, com o que postar em cada dia',
                'Suporte pelo WhatsApp',
              ].map((t) => <li key={t}><Check aria-hidden="true" />{t}</li>)}</ul>
            </div>
            <div className="ckv-preco">
              <p className="ckv-valor"><small>R$</small>{price}<span>por mês</span></p>
              <p>São 24 conteúdos a cada 4 semanas. Dá cerca de R$ 4 por conteúdo.</p>
              <Botao local="oferta" checkout>Assinar agora</Botao>
              <p className="ckv-miudo">No cartão de crédito. Renova todo mês até você cancelar, sem fidelidade e sem multa.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="ckv-secao ckv-clara">
        <div className="ckv-largura ckv-garantia">
          <ShieldCheck aria-hidden="true" />
          <div>
            <h2>7 dias para testar sem risco</h2>
            <p>Assine, entre na sua tela, baixe e poste. Se em 7 dias achar que não é para você, peça o reembolso pelo WhatsApp e receba todo o valor de volta. Sem burocracia.</p>
          </div>
        </div>
      </section>

      <section className="ckv-secao" id="duvidas">
        <div className="ckv-largura ckv-faq">
          <h2>Dúvidas frequentes</h2>
          <div>{DUVIDAS.map(([p, r]) => <details key={p}><summary>{p}<ChevronDown aria-hidden="true" /></summary><p>{r}</p></details>)}</div>
        </div>
      </section>

      <section className="ckv-secao ckv-azul ckv-fim" id="fim">
        <div className="ckv-largura">
          <h2>Amanhã o seu Instagram já pode estar no automático</h2>
          <Botao local="fim">Quero o meu Instagram no automático</Botao>
          <a className="ckv-zap-link zap-link" href={zap('Oi! Tenho uma dúvida sobre o Clube Insta Odonto.')} target="_blank" rel="noopener noreferrer" onClick={contato}><LogoWhatsApp /> Tirar uma dúvida no WhatsApp</a>
        </div>
      </section>
    </main>

    <footer className="ckv-rodape"><div className="ckv-largura"><span>© 2026 Insta Odonto</span><nav aria-label="Links legais"><a href={siteConfig.legal.termsUrl}>Termos de uso</a><a href={siteConfig.legal.privacyUrl}>Privacidade</a></nav></div></footer>
    <Barra />
  </div>;
}
