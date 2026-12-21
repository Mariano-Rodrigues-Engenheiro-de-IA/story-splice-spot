/* Página de vendas do Clube Insta Odonto (/clube, refeita em 21/12/2026): assinatura de R$ 97 por mês. É outro produto,
   com página, checkout e área próprios; o curso (/dentista) não muda. A tela do assinante é /dentista/clube.
   Promessa (decisão do Mariano, 21/12): uma IA posta no Instagram da clínica 1 Reels, 1 carrossel e 1 story TODO DIA;
   o dentista não grava, não edita e não posta. Nunca dizer qual IA é. Topo limpo: título, vídeo e frase, sem botão. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowRight, Check, ChevronDown, Layers, ListChecks, Loader2, PenLine, Play, Send, Smartphone, Sparkles, X } from 'lucide-react';
import { VslPlayer } from '@/components/vsl-player';
import { LogoWhatsApp } from '@/components/marcas-ia';
import { cliqueComprar, evento, eventoProprio, linkCheckout } from '@/lib/pixel';
import { siteConfig } from '@/lib/site-config';

const { price, checkoutUrl, vsl, vslPoster, procedimentos } = siteConfig.clube;
const IMG = '/img/clube';
const POR_DIA = (price / 30).toFixed(2).replace('.', ',');

const IA_FAZ = [
  [ListChecks, 'Escolhe o conteúdo do dia', 'Só dos procedimentos que a sua clínica atende.'],
  [Sparkles, 'Separa o Reels, o carrossel e o story', 'Tudo pronto, com o procedimento explicado para o paciente.'],
  [PenLine, 'Escreve a legenda', 'Clara, sem preço e sem promessa de resultado.'],
  [Send, 'Posta no seu Instagram', 'Direto no perfil da clínica, todos os dias.'],
] as const;

const COMPARA = [
  ['Quem faz o post', 'Você ou um social media', 'A IA'],
  ['Quem posta', 'Você', 'A IA'],
  ['Gravar vídeo', 'Você grava', 'Não precisa'],
  ['Quantos posts', 'Quando sobra tempo', '3 por dia, todo dia'],
  ['Seu tempo', 'Horas toda semana', 'Nenhum depois de conectar'],
] as const;

const PARA_QUEM: [boolean, string][] = [
  [true, 'Quer o Instagram da clínica ativo todos os dias'],
  [true, 'Não tem tempo de gravar, editar nem postar'],
  [true, 'Atende prevenção ou implante, os primeiros temas do Clube'],
  [false, 'Quer vídeos gravados na sua clínica, com você aparecendo'],
  [false, 'Quer alguém respondendo o direct dos pacientes'],
];

const zap = (texto: string) => `https://api.whatsapp.com/send?phone=${siteConfig.whatsapp}&text=${encodeURIComponent(texto)}`;
const contato = () => evento('Contact', { content_name: 'Clube Insta Odonto' });

const DUVIDAS: [string, ReactNode][] = [
  ['Quem posta os conteúdos?', 'A IA. Depois que você conecta o Instagram da clínica, ela posta o Reels, o carrossel e o story do dia no seu perfil. Você não precisa fazer nada.'],
  ['Como eu recebo o acesso?', 'Logo depois da assinatura, chega um link pessoal no WhatsApp informado na compra. Ele abre a sua tela do Clube, sem senha, com o passo a passo para conectar o Instagram.'],
  ['Preciso entender de IA?', 'Não. Você segue o passo a passo uma vez e, a partir daí, ela trabalha sozinha.'],
  ['Tem conteúdo da minha especialidade?', <>O Clube abre com {lista(procedimentos).toLowerCase()}, e novos procedimentos vão entrando. Se o seu não está aí, <a className="zap-link" href={zap('Oi! Quero saber se o Clube Insta Odonto já tem conteúdo do procedimento que eu atendo.')} target="_blank" rel="noopener noreferrer" onClick={contato}>pergunte antes de assinar</a>.</>],
  ['Tem fidelidade ou multa?', `Não. São R$ ${price} por mês no cartão, com renovação automática. Para cancelar, chame no WhatsApp. O acesso continua até o fim do mês que você já pagou.`],
  ['Outra clínica pode postar o mesmo conteúdo?', 'Pode, porque o conteúdo é feito para os assinantes do Clube. O seu paciente vê o seu perfil, com o seu nome e a sua clínica.'],
  ['E o CFO?', 'Os conteúdos são educativos: não mostram paciente real, preço nem promessa de resultado. Mantenha o seu nome e o CRO no perfil.'],
  ['Já comprei o curso Insta Odonto. É a mesma coisa?', 'Não. No curso, você aprende a fazer os seus vídeos. No Clube, a IA posta conteúdo pronto no seu Instagram todos os dias. O seu curso continua como está.'],
  ['E se eu não gostar?', 'Você tem 7 dias de garantia. Peça o reembolso pelo WhatsApp nesse prazo e receba todo o valor de volta.'],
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

/** O perfil da clínica com os posts do Clube: imagens reais das peças. */
const FEED = ['reel', 'carrossel-1', 'story', 'carrossel-3', 'carrossel-5', 'carrossel-2'];
const Feed = () => <div className="ckv-cel ckv-feed" role="img" aria-label="Perfil da clínica no Instagram com os posts do Clube">
  <div className="ckv-feed-topo"><span /><p><b>suaclinica</b>3 posts novos hoje</p></div>
  <div className="ckv-feed-grade">{FEED.map((f) => <img key={f} src={`${IMG}/${f}.webp`} alt="" loading="lazy" />)}</div>
</div>;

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
        <div className="ckv-topo">
          <h1><span>O Instagram da sua clínica</span> <mark>no automático</mark></h1>
          <div className="ckv-vsl">
            {vsl
              ? <VslPlayer src={vsl} poster={vslPoster || undefined} chave={`vsl-posicao:${vsl}`} aviso={['Seu vídeo já começou', 'Toque para ouvir']} />
              : <div className="ckv-vsl-vazio" role="img" aria-label="Espaço do vídeo de apresentação do Clube"><span className="ckv-play"><Play aria-hidden="true" /></span><b>Vídeo de apresentação</b><small>Em breve</small></div>}
          </div>
          <p className="ckv-frase">Todo dia, uma IA posta no seu perfil <b>um Reels, um carrossel e um story</b> de odontologia. Você não grava, não edita e não posta nada.</p>
        </div>
      </div>
    </header>

    <main>
      <section className="ckv-secao">
        <div className="ckv-largura">
          <h2>Todo dia, 3 posts novos no seu perfil</h2>
          <p className="ckv-sub">Estes são conteúdos reais do Clube. Eles entram no seu Instagram sem você encostar no celular.</p>
          <div className="ckv-formatos">
            <article><div className="ckv-midia"><ReelsVivo /></div><h3><Play aria-hidden="true" />1 Reels por dia</h3><p>O procedimento explicado em vídeo, do jeito que o paciente entende.</p></article>
            <article><div className="ckv-midia"><CarrosselVivo /></div><h3><Layers aria-hidden="true" />1 carrossel por dia</h3><p>O passo a passo em imagens, para o paciente arrastar e salvar.</p></article>
            <article><div className="ckv-midia"><img src={`${IMG}/story.webp`} alt="Story: você sabia que o implante faz o papel da raiz do dente?" width={540} height={960} loading="lazy" /></div><h3><Smartphone aria-hidden="true" />1 story por dia</h3><p>Uma informação rápida para o seu perfil nunca ficar parado.</p></article>
          </div>
          <dl className="ckv-conta">
            <div><dt>30</dt><dd>Reels</dd></div>
            <div><dt>30</dt><dd>carrosséis</dd></div>
            <div><dt>30</dt><dd>stories</dd></div>
            <div className="total"><dt>90</dt><dd>posts por mês</dd></div>
          </dl>
        </div>
      </section>

      <section className="ckv-secao ckv-azul">
        <div className="ckv-largura">
          <h2 className="ckv-h2-grande">Você não faz nada.<br /><mark>A IA faz tudo.</mark></h2>
          <ol className="ckv-ia">{IA_FAZ.map(([I, t, d], n) => <li key={t}><span className="ckv-ia-num">{n + 1}</span><I aria-hidden="true" /><h3>{t}</h3><p>{d}</p></li>)}</ol>
          <p className="ckv-ia-fim">E amanhã, tudo de novo. Enquanto você atende, o seu Instagram trabalha.</p>
          <Botao local="ia-faz-tudo">Quero o meu Instagram no automático</Botao>
        </div>
      </section>

      <section className="ckv-secao ckv-clara">
        <div className="ckv-largura">
          <h2>O seu Instagram sem o Clube e com o Clube</h2>
          <div className="ckv-tabela" role="table" aria-label="O Instagram da clínica sem o Clube e com o Clube">
            <div role="row" className="ckv-tabela-topo"><span role="columnheader" /><span role="columnheader">Sem o Clube</span><span role="columnheader">Com o Clube</span></div>
            {COMPARA.map(([o, sem, com]) => <div role="row" key={o}><span role="rowheader">{o}</span><span role="cell"><X aria-hidden="true" />{sem}</span><span role="cell"><Check aria-hidden="true" />{com}</span></div>)}
          </div>
        </div>
      </section>

      <section className="ckv-secao ckv-azul">
        <div className="ckv-largura ckv-dor">
          <div>
            <h2>O paciente olha o seu Instagram antes de marcar</h2>
            <p>Perfil parado parece clínica parada. Com o Clube, quem entra no seu perfil vê conteúdo novo todos os dias.</p>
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
          <h2>Comece hoje, em 3 passos</h2>
          <ol className="ckv-passos">
            <li>
              <div className="ckv-cena"><div className="ckv-zap"><p><b>Mariano · Insta Odonto</b>Sua assinatura do Clube está ativa ✅ Este é o seu link pessoal. É por ele que você entra, sem senha:<u>modoeditor.zayloia.com/…</u></p></div></div>
              <h3>1. Assine</h3><p>O seu acesso chega no WhatsApp logo depois da assinatura.</p>
            </li>
            <li>
              <div className="ckv-cena"><Celular src={`${IMG}/tela-dados.webp`} alt="Tela do Clube em que o dentista marca os procedimentos que atende" /></div>
              <h3>2. Marque o que você atende</h3><p>A IA só posta o que combina com a sua clínica.</p>
            </li>
            <li>
              <div className="ckv-cena"><Feed /></div>
              <h3>3. Conecte e pronto</h3><p>Conecte o Instagram da clínica uma vez. A partir daí, a IA posta todos os dias.</p>
            </li>
          </ol>
          <Botao local="passos">Quero o meu Instagram no automático</Botao>
        </div>
      </section>

      <section className="ckv-secao ckv-clara">
        <div className="ckv-largura ckv-quem-e">
          <h2>Para quem é o Clube</h2>
          <div>
            <ul>{PARA_QUEM.filter(([sim]) => sim).map(([, t]) => <li key={t}><Check aria-hidden="true" />{t}</li>)}</ul>
            <p>Não é para você se:</p>
            <ul className="nao">{PARA_QUEM.filter(([sim]) => !sim).map(([, t]) => <li key={t}><X aria-hidden="true" />{t}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="ckv-secao">
        <div className="ckv-largura ckv-quem">
          <img src="/img/mariano.webp" alt="Mariano" width={820} height={1024} loading="lazy" />
          <div>
            <h2>Quem está por trás do Clube</h2>
            <p>Sou o Mariano. Faço vídeos de procedimento para clínicas odontológicas e criei o Insta Odonto para o dentista que não tem tempo de cuidar do Instagram.</p>
            <p>No Clube, eu preparo os conteúdos e a IA cuida de postar no seu perfil, todos os dias.</p>
          </div>
        </div>
      </section>

      <section className="ckv-secao ckv-hero ckv-oferta-secao" id="oferta">
        <div className="ckv-largura">
          <div className="ckv-oferta">
            <div className="ckv-oferta-lista">
              <h2>Clube Insta Odonto</h2>
              <ul>{[
                '1 Reels, 1 carrossel e 1 story por dia',
                'Postados no seu Instagram pela IA',
                'Legenda escrita em todos os posts',
                `Conteúdo de ${lista(procedimentos).toLowerCase()}, e novos procedimentos entrando`,
                'Suporte pelo WhatsApp',
              ].map((t) => <li key={t}><Check aria-hidden="true" />{t}</li>)}</ul>
            </div>
            <div className="ckv-preco">
              <p className="ckv-valor"><small>R$</small>{price}<span>por mês</span></p>
              <p>Dá <b>R$ {POR_DIA} por dia</b> para o seu Instagram postar sozinho.</p>
              <Botao local="oferta" checkout>Assinar agora</Botao>
              <p className="ckv-miudo">Cartão de crédito. Renova todo mês. Cancele quando quiser, sem multa.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="ckv-secao ckv-clara">
        <div className="ckv-largura ckv-garantia">
          <div className="ckv-selo" aria-hidden="true"><b>7</b><span>dias</span><small>Garantia</small></div>
          <h2>Teste por 7 dias. Não gostou, devolvemos tudo.</h2>
          <p>Assine, conecte o seu Instagram e veja a IA postando por você. Se em 7 dias achar que não é para você, é só pedir no WhatsApp: você recebe 100% do valor de volta.</p>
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
          <h2>Amanhã o seu Instagram já pode estar postando sozinho</h2>
          <Botao local="fim">Quero o meu Instagram no automático</Botao>
          <a className="ckv-zap-link zap-link" href={zap('Oi! Tenho uma dúvida sobre o Clube Insta Odonto.')} target="_blank" rel="noopener noreferrer" onClick={contato}><LogoWhatsApp /> Tirar uma dúvida no WhatsApp</a>
        </div>
      </section>
    </main>

    <footer className="ckv-rodape"><div className="ckv-largura"><span>© 2026 Insta Odonto</span><nav aria-label="Links legais"><a href={siteConfig.legal.termsUrl}>Termos de uso</a><a href={siteConfig.legal.privacyUrl}>Privacidade</a></nav></div></footer>
    <Barra />
  </div>;
}
