import { createFileRoute } from '@tanstack/react-router';
import { BookOpen, CalendarClock, ListChecks, MessageSquareText, PlayCircle, ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { VslPlayer } from '@/components/vsl-player';
import { siteConfig } from '@/lib/site-config';
import { cliqueComprar, eventoProprio, linkCheckout } from '@/lib/pixel';
import museCss from '../muse.css?url';

/* /muse: página de vendas do "Conteúdo Automático com Muse" (7/12/2026), o guia do Muse, o agente de IA da Meta.
   Celular primeiro: selo → título (promessa) → vídeo de vendas (gravado por mim, com a Ana feita no Muse) → botão.
   Toda arte é de verdade, da conta dele (@marianorodrigues.ia): o story com o selo "Feito no Muse" do Instagram, o carrossel
   postado, a conversa da tarefa programada da 01:10 e a tela de permissões. Nada de depoimento, contador ou "de/por".
   A Meta não diz em texto oficial que o Muse posta no Instagram: a página só afirma o que foi visto na conta dele.
   Guia independente, sem vínculo com a Meta. Animações só em CSS (o JS só liga a classe quando o bloco aparece). */
const IMG = 'https://modoeditor.zayloia.com/img/muse/compartilhar.jpg';
const VSL = '/videos/muse/vsl-mariano.mp4';
const VSL_CAPA = '/videos/muse/vsl-mariano.webp';
const NOME = 'Conteúdo Automático com Muse';

export const Route = createFileRoute('/muse')({
  head: () => ({
    meta: [
      { title: `${NOME}: automatize o seu Instagram` },
      { name: 'description', content: 'O Muse, a nova IA grátis da Meta, cria story, carrossel e vídeo e posta no seu Instagram no dia e na hora que você marcar. Guia passo a passo, tela por tela.' },
      { property: 'og:title', content: 'Automatize o seu Instagram com o Muse' },
      { property: 'og:description', content: 'O Muse cria e posta por você. Eu te mostro como ligar tudo, tela por tela.' },
      { property: 'og:type', content: 'website' },
      { property: 'og:image', content: IMG },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:image', content: IMG },
    ],
    links: [
      { rel: 'stylesheet', href: museCss },
      { rel: 'preload', as: 'image', href: VSL_CAPA, fetchPriority: 'high' },
    ],
  }),
  component: Muse,
});

const preco = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 0 });

function irParaOferta(local: string) {
  eventoProprio('IrParaOferta', { local }, false);
  document.getElementById('oferta')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function BotaoComprar({ texto, local, className = '' }: { texto: string; local: string; className?: string }) {
  return (
    <a
      className={`mu-botao ${className}`}
      href={siteConfig.muse.checkoutUrl}
      onClick={(e) => {
        cliqueComprar(local);
        const destino = linkCheckout((e.currentTarget as HTMLAnchorElement).href);
        e.preventDefault();
        window.location.href = destino;
      }}
    >
      {texto}
    </a>
  );
}

/** Logo oficial do Muse (arquivo do site da Meta), num quadrado branco como o ícone do app. */
function LogoMuse({ tamanho = 22 }: { tamanho?: number }) {
  return (
    <span className="mu-logo" style={{ width: tamanho, height: tamanho }} aria-hidden="true">
      <img src="/img/muse/muse-logo.svg" width={tamanho} height={tamanho} alt="" />
    </span>
  );
}

/** Liga a classe .mu-vis quando o bloco entra na tela: o CSS faz o resto (aparecer, começar animação). */
function useAparecer() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.mu-surge'));
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('mu-vis')); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('mu-vis'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -10% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

/** Moldura de celular: altura = 2 x a largura, borda fina. */
function Celular({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`mu-cel ${className}`}>
      <div className="mu-cel-tela">
        <span className="mu-cel-ilha" aria-hidden="true" />
        {children}
      </div>
    </div>
  );
}

/** A conversa real da tarefa programada da 01:10, reencenada em CSS (as falas do Muse são as da conta dele). */
function TarefaDaMadrugada() {
  return (
    <Celular className="mu-cel-chat mu-surge">
      <div className="mu-chat" aria-label="Conversa com o Muse: tarefa programada para a 01:10 que pesquisou, criou e postou um story">
        <div className="mu-chat-topo"><LogoMuse tamanho={20} /><b>Muse</b></div>
        <div className="mu-chat-corpo">
          <p className="mu-bal mu-bal-1">
            Consigo, e já deixei agendado. Hoje às <b>01:10</b> eu vou pesquisar as 2 melhores IAs de vídeo do momento, criar a
            imagem do story e postar no @marianorodrigues.ia.
          </p>
          <div className="mu-tarefa mu-bal-2">
            <span className="mu-tarefa-icone" aria-hidden="true"><CalendarClock /></span>
            <span><b>Teste: story Top 2 IAs de vídeo</b><small>Tarefa programada</small></span>
          </div>
          <div className="mu-etapas mu-bal-3" aria-hidden="true">
            <span className="mu-relogio">01:10</span>
            <span className="mu-etapa mu-etapa-1">Pesquisando o assunto…</span>
            <span className="mu-etapa mu-etapa-2">Criando a arte do story…</span>
            <span className="mu-etapa mu-etapa-3">Postando no Instagram…</span>
            <span className="mu-etapa mu-etapa-4">Postado ✓</span>
          </div>
          <div className="mu-bal mu-bal-4 mu-bal-final">
            <p>Teste concluído: às 01:10 eu pesquisei, criei a arte e postei o story no @marianorodrigues.ia.</p>
            <img src="/img/muse/story-top2.webp" width={124} height={220} loading="lazy" alt="O story que o Muse criou e postou" />
          </div>
        </div>
      </div>
    </Celular>
  );
}

function Muse() {
  const { price } = siteConfig.muse;
  const [barra, setBarra] = useState(false);
  const topo = useRef<HTMLButtonElement>(null);
  const oferta = useRef<HTMLElement>(null);
  useAparecer();

  // Barra de compra: aparece quando o botão do topo sai da tela e some enquanto a oferta está aparecendo.
  useEffect(() => {
    const b = topo.current;
    const o = oferta.current;
    if (!b || !o || !('IntersectionObserver' in window)) return;
    let passouTopo = false;
    let naOferta = false;
    const atualiza = () => setBarra(passouTopo && !naOferta);
    const ioTopo = new IntersectionObserver(([e]) => { if (!e) return; passouTopo = !e.isIntersecting && e.boundingClientRect.top < 0; atualiza(); });
    const ioOferta = new IntersectionObserver(([e]) => { if (!e) return; naOferta = e.isIntersecting; atualiza(); }, { threshold: 0.15 });
    ioTopo.observe(b);
    ioOferta.observe(o);
    return () => { ioTopo.disconnect(); ioOferta.disconnect(); };
  }, []);

  useEffect(() => {
    const el = oferta.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((ents) => {
      if (ents.some((e) => e.isIntersecting)) { eventoProprio('ViuOferta', { pagina: 'muse' }); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="mu">
      {/* ---------- primeira dobra: selo → título → vídeo → botão ---------- */}
      <header className="mu-dobra">
        <span className="mu-brilho" aria-hidden="true" />
        <p className="mu-selo"><LogoMuse tamanho={22} />Com o Muse, a nova IA grátis da Meta</p>
        <h1 className="mu-titulo">Automatize o seu Instagram <em>com&nbsp;o&nbsp;Muse</em></h1>
        <div className="mu-vsl"><VslPlayer src={VSL} poster={VSL_CAPA} chave={`vsl-posicao:${VSL}`} aviso={['Seu vídeo já começou', 'Toque para ouvir']} /></div>
        <button ref={topo} type="button" className="mu-botao mu-botao-topo" onClick={() => irParaOferta('topo')}>
          Quero automatizar meu Instagram
        </button>
        <p className="mu-sub">
          O Muse cria <b>story, carrossel e vídeo</b> e posta no seu Instagram no dia e na hora que você marcar.
          Eu te mostro como ligar tudo, tela por tela.
        </p>
      </header>

      <main className="mu-col">
        {/* ---------- 1. o que ele faz ---------- */}
        <section className="mu-sec" aria-labelledby="mu-faz">
          <h2 id="mu-faz" className="mu-h2">O que o Muse faz no seu Instagram?</h2>
          <p className="mu-resposta">O trabalho todo: pensa no conteúdo, cria e posta. Olha o que ele já fez no meu perfil.</p>

          <div className="mu-grade">
            <article className="mu-card mu-surge">
              <div className="mu-card-arte mu-arte-story">
                <img src="/img/muse/ig-story-feito-no-muse.webp" width={674} height={1197} loading="lazy" alt="Story no Instagram com o selo Feito no Muse" />
              </div>
              <h3>Story</h3>
              <p>Ele cria a arte e posta no seu story. Repara no <b>“Feito no Muse”</b> lá em cima: é o Instagram mostrando de onde veio.</p>
            </article>

            <article className="mu-card mu-surge">
              <div className="mu-card-arte mu-arte-carrossel" aria-label="As 4 páginas do carrossel que o Muse criou e postou">
                <div className="mu-trilho">
                  {[1, 2, 3, 4].map((n) => <img key={n} src={`/img/muse/carrossel-${n}.webp`} width={498} height={623} loading="lazy" alt="" />)}
                </div>
                <span className="mu-pontos" aria-hidden="true"><i /><i /><i /><i /></span>
              </div>
              <h3>Carrossel</h3>
              <p>As imagens, o texto de cada página e a legenda. Este foi <b>postado no meu perfil</b>.</p>
            </article>

            <article className="mu-card mu-surge">
              <div className="mu-card-arte mu-arte-video">
                <video src="/videos/muse/ana-muse.mp4" poster="/videos/muse/ana-muse.webp" muted loop playsInline autoPlay preload="none" aria-label="A Ana, vídeo vertical feito no Muse" />
              </div>
              <h3>Vídeo</h3>
              <p>Vídeo vertical para os Reels, com personagem falando. A Ana, que aparece no vídeo lá de cima, foi <b>feita inteira no Muse</b>.</p>
            </article>

            <article className="mu-card mu-surge">
              <div className="mu-card-arte mu-arte-agenda" aria-label="Exemplo de semana com posts programados">
                <p className="mu-agenda-titulo">Exemplo de semana</p>
                <ul>
                  <li><img src="/img/muse/story-bomdia.webp" width={540} height={960} loading="lazy" alt="" /><span><b>Seg · 8h</b>Story de bom dia</span></li>
                  <li><img src="/img/muse/carrossel-2.webp" width={498} height={623} loading="lazy" alt="" /><span><b>Qua · 12h</b>Carrossel com dica</span></li>
                  <li><img src="/img/muse/carrossel-1.webp" width={498} height={623} loading="lazy" alt="" /><span><b>Sex · 18h</b>Post de novidade</span></li>
                </ul>
              </div>
              <h3>Post programado</h3>
              <p>Você marca o dia e a hora <b>uma vez</b>. Ele cria e posta sozinho, toda semana.</p>
            </article>
          </div>

          <ul className="mu-mais mu-surge">
            <li><b>Pesquisa antes de criar</b>: procura o que está em alta no seu assunto.</li>
            <li><b>Lê os números do perfil</b> e mostra quais posts deram certo.</li>
            <li><b>Ajuda a responder os comentários</b> do seu jeito.</li>
            <li><b>Sugere uma biografia</b> mais clara para quem chega no perfil.</li>
          </ul>
        </section>

        {/* ---------- 2. posta sozinho ---------- */}
        <section className="mu-sec mu-sec-dupla" aria-labelledby="mu-sozinho">
          <div>
            <h2 id="mu-sozinho" className="mu-h2">Ele posta sozinho, na hora marcada?</h2>
            <p className="mu-resposta">Posta. Você marca uma vez, e na hora certa ele pesquisa, cria e publica.</p>
            <p className="mu-texto">
              Foi assim no meu perfil: deixei uma tarefa marcada para a <b>01:10 da madrugada</b>. Na hora, o Muse pesquisou as
              melhores IAs de vídeo do momento, criou a arte e postou o story.
            </p>
            <p className="mu-texto mu-escolha">
              E <b>quem manda é você</b>: para cada coisa, você escolhe se ele faz direto ou se te pergunta antes.
            </p>
          </div>
          <TarefaDaMadrugada />
        </section>

        {/* ---------- 3. quanto custa ---------- */}
        <section className="mu-sec" aria-labelledby="mu-custa">
          <h2 id="mu-custa" className="mu-h2">Quanto custa usar o Muse?</h2>
          <p className="mu-resposta">Nada. O Muse tem plano grátis, e tudo o que eu mostro funciona nele.</p>
          <div className="mu-recibo mu-surge" role="table" aria-label="Quanto você gasta">
            <div role="row"><span role="cell"><LogoMuse tamanho={20} />Muse, plano grátis</span><b role="cell">R$ 0 por mês</b></div>
            <div role="row"><span role="cell">{NOME}</span><b role="cell">R$ {preco(price)} uma vez</b></div>
            <div role="row" className="mu-recibo-total"><span role="cell">Mensalidade</span><b role="cell">nenhuma</b></div>
          </div>
          <p className="mu-texto mu-letra">
            O plano grátis tem um limite de uso por semana, que dá para usar bastante; quando acaba, ele volta na semana
            seguinte. Existe plano pago, mas você não precisa dele para nada deste guia.
          </p>
        </section>

        {/* ---------- 4. por que o guia ---------- */}
        <section className="mu-sec" aria-labelledby="mu-porque">
          <h2 id="mu-porque" className="mu-h2">Se o Muse é grátis, por que você precisa do guia?</h2>
          <p className="mu-resposta">Porque ele só trabalha sozinho se for ligado do jeito certo.</p>
          <figure className="mu-janela mu-surge">
            <div className="mu-janela-barra" aria-hidden="true"><i /><i /><i /><span>Muse · Conectores · Instagram</span></div>
            <img src="/img/muse/permissoes.webp" width={527} height={410} loading="lazy" alt="Tela de permissões do Instagram dentro do Muse, com Permitir e Perguntar" />
            <figcaption>A tela de permissões, de verdade. Cada linha muda o que ele faz sozinho.</figcaption>
          </figure>
          <ol className="mu-passos">
            <li className="mu-surge"><span>1</span><div><h3>Ligar o Instagram certo</h3><p>Conectar o Instagram e o Facebook na conta certa, sem travar no meio do caminho.</p></div></li>
            <li className="mu-surge"><span>2</span><div><h3>Liberar as permissões</h3><p>Escolher o que ele faz direto e o que te pergunta antes. Errou aqui, ele só conversa.</p></div></li>
            <li className="mu-surge"><span>3</span><div><h3>Criar as tarefas programadas</h3><p>É isso que faz ele postar no horário, todo dia, sem você abrir nada.</p></div></li>
          </ol>
          <p className="mu-ponte mu-surge">Eu passei por cada tela, errei, testei e anotei o caminho que funciona. <b>No guia, você só segue.</b></p>
        </section>

        {/* ---------- 5. o que recebe ---------- */}
        <section className="mu-sec" aria-labelledby="mu-recebe">
          <h2 id="mu-recebe" className="mu-h2">O que você vai receber?</h2>
          <p className="mu-resposta">O passo a passo completo, do zero até o seu Instagram postando sozinho.</p>
          <div className="mu-leque mu-surge" aria-hidden="true">
            <img src="/img/muse/pdf-04.webp" width={560} height={792} loading="lazy" alt="" />
            <img src="/img/muse/pdf-12.webp" width={560} height={792} loading="lazy" alt="" />
            <img src="/img/muse/pdf-01.webp" width={560} height={792} loading="lazy" alt="" />
          </div>
          <ul className="mu-itens">
            <li className="mu-surge"><BookOpen aria-hidden="true" /><div><h3>Guia passo a passo em PDF</h3><p>20 páginas com os prints da minha conta, tela por tela. Você abre o Muse ao lado e só segue.</p></div></li>
            <li className="mu-surge"><MessageSquareText aria-hidden="true" /><div><h3>25 frases prontas</h3><p>Para criar, programar e analisar. É só copiar, trocar pelo seu assunto e mandar para o Muse.</p></div></li>
            <li className="mu-surge"><ListChecks aria-hidden="true" /><div><h3>Checklist de 15 minutos</h3><p>Do zero até a primeira postagem programada.</p></div></li>
            <li className="mu-surge"><PlayCircle aria-hidden="true" /><div><h3>Aulas em vídeo</h3><p>Eu mostrando cada tela: criar a conta, ligar o Instagram, criar e programar os posts.</p></div></li>
          </ul>
        </section>

        {/* ---------- 6. depois da compra ---------- */}
        <section className="mu-sec" aria-labelledby="mu-depois">
          <h2 id="mu-depois" className="mu-h2">Como funciona depois que você compra?</h2>
          <p className="mu-resposta">Em 15 minutos, o seu primeiro post já fica programado.</p>
          <ol className="mu-linha">
            <li className="mu-surge"><span>1</span><div><h3>O acesso chega no seu <span className="mu-nq">e-mail</span></h3><p>Na hora, com o link da área de membros e o guia para baixar.</p></div></li>
            <li className="mu-surge"><span>2</span><div><h3>Você abre o guia e o Muse lado a lado</h3><p>No celular ou no computador, seguindo os prints na ordem.</p></div></li>
            <li className="mu-surge"><span>3</span><div><h3>Marca a primeira tarefa</h3><p>E a partir daí o Muse cria e posta no horário que você escolheu.</p></div></li>
          </ol>
        </section>

        {/* ---------- 7. para quem ---------- */}
        <section className="mu-sec" aria-labelledby="mu-quem">
          <h2 id="mu-quem" className="mu-h2">Para quem é o {NOME}?</h2>
          <p className="mu-resposta">Para quem precisa aparecer no Instagram e não tem tempo de criar todo dia.</p>
          <ul className="mu-perfis">
            <li className="mu-surge"><b>Quem atende o dia inteiro</b><span>Saúde, estética, beleza: um story toda manhã com uma dica para os seus clientes.</span></li>
            <li className="mu-surge"><b>Quem vende pelo Instagram</b><span>Loja e comércio: um carrossel com as novidades da semana, todo sábado.</span></li>
            <li className="mu-surge"><b>Quem presta serviço</b><span>Um post com as dúvidas que os clientes mais perguntam, sem você parar para criar.</span></li>
            <li className="mu-surge"><b>Quem já tentou postar e parou</b><span>Agora quem lembra, cria e posta é o Muse.</span></li>
          </ul>
        </section>

        {/* ---------- 8. quem te mostra ---------- */}
        <section className="mu-sec mu-eu mu-surge" aria-labelledby="mu-eu">
          <h2 id="mu-eu" className="mu-h2">Quem vai te mostrar?</h2>
          <p className="mu-resposta">Eu, Mariano Rodrigues.</p>
          <div className="mu-eu-corpo">
            <img src={siteConfig.creator.photo} width={820} height={1024} loading="lazy" alt="Mariano Rodrigues" />
            <p className="mu-texto">
              Uso IA no meu conteúdo todos os dias e ensino isso no Modo Editor. Quando o Muse chegou ao Brasil, liguei ele no
              meu perfil, o <b>@marianorodrigues.ia</b>, e testei tudo: carrossel, story, vídeo e post programado. Os erros que eu
              cometi viraram o guia, para você não perder tempo com eles.
            </p>
          </div>
        </section>

        {/* ---------- 9. oferta ---------- */}
        <section className="mu-oferta mu-surge" id="oferta" ref={oferta} aria-labelledby="mu-oferta">
          <img className="mu-oferta-capa" src="/img/muse/oferta-aparelhos.webp" width={1600} height={900} loading="lazy" alt={`O ${NOME} no notebook, nos tablets e no celular: o guia aberto e um story feito pelo Muse`} />
          <h2 id="mu-oferta" className="mu-h2">{NOME}</h2>
          <ul className="mu-oferta-itens">
            <li><PlayCircle aria-hidden="true" />Aulas em vídeo na área de membros</li>
            <li><BookOpen aria-hidden="true" />Guia passo a passo em PDF</li>
            <li><MessageSquareText aria-hidden="true" />25 frases prontas para copiar</li>
            <li><ListChecks aria-hidden="true" />Checklist de 15 minutos</li>
          </ul>
          <p className="mu-preco"><small>R$</small>{preco(price)}</p>
          <p className="mu-preco-nota"><b>Pagamento único</b> · acesso na hora no seu <span className="mu-nq">e-mail</span></p>
          <BotaoComprar texto="Quero automatizar meu Instagram" local="oferta" className="mu-botao-grande" />
          <div className="mu-garantia">
            <span className="mu-selo-garantia" aria-hidden="true"><ShieldCheck /><b>7</b><small>dias</small></span>
            <p><b>Garantia de 7 dias.</b> Se não gostar, você pede o reembolso e recebe tudo de volta.</p>
          </div>
        </section>

        {/* ---------- 10. dúvidas ---------- */}
        <section className="mu-sec" aria-labelledby="mu-duvidas">
          <h2 id="mu-duvidas" className="mu-h2">Ficou alguma dúvida?</h2>
          <div className="mu-faq">
            <details><summary>Preciso pagar alguma coisa para usar o Muse?</summary><p>Não. O Muse tem um plano grátis, com um limite de uso por semana, e tudo o que eu mostro no guia funciona nele.</p></details>
            <details><summary>O Muse posta sem eu ver?</summary><p>Só se você quiser. Para cada tipo de ação, você escolhe: ele faz direto ou te pergunta antes. No guia eu mostro a combinação que eu uso.</p></details>
            <details><summary>Funciona no celular?</summary><p>Sim. O Muse tem app para iPhone e Android, funciona no navegador do computador e até pelo WhatsApp.</p></details>
            <details><summary>Preciso de conta profissional no Instagram?</summary><p>Para o Muse ler os números do perfil, a conta precisa ser profissional (de criador ou de empresa). Mudar é grátis e leva um minuto nas configurações do Instagram.</p></details>
            <details><summary>Eu não entendo nada de tecnologia. Consigo?</summary><p>Consegue. O guia mostra cada tela na ordem, com o print, e as frases prontas para você só copiar e colar.</p></details>
            <details><summary>Como eu recebo?</summary><p>Na hora, no seu <span className="mu-nq">e-mail</span>: o acesso à área de membros, com o guia em PDF para baixar. As aulas em vídeo vão sendo liberadas lá.</p></details>
            <details><summary>É da Meta?</summary><p>Não. É um guia independente, feito por mim, sem vínculo com a Meta.</p></details>
            <details><summary>E se eu não gostar?</summary><p>Você tem 7 dias de garantia. Pede o reembolso e recebe tudo de volta.</p></details>
          </div>
        </section>

        {/* ---------- 11. fim ---------- */}
        <section className="mu-fim mu-surge">
          <h2 className="mu-h2">Enquanto você cuida da sua vida, <em>o Muse cuida do seu Instagram.</em></h2>
          <BotaoComprar texto="Quero automatizar meu Instagram" local="fim" className="mu-botao-grande" />
          <p className="mu-preco-nota">R$ {preco(price)} · <b>pagamento único</b> · acesso na hora</p>
        </section>
      </main>

      <footer className="mu-rodape">
        <p className="mu-rodape-nome">{NOME}</p>
        <p>Guia independente, sem vínculo com a Meta. Muse, Instagram, Facebook e WhatsApp são marcas da Meta. Os resultados dependem do uso de cada pessoa.</p>
        <nav aria-label="Links legais">
          <a href={siteConfig.legal.termsUrl}>Termos de uso</a>·<a href={siteConfig.legal.privacyUrl}>Política de privacidade</a>·<a className="zap-link" href={siteConfig.legal.supportUrl.replace('Modo%20Editor', 'Conte%C3%BAdo%20Autom%C3%A1tico%20com%20Muse')}>Suporte</a>
        </nav>
        <small>© 2026 {NOME}</small>
      </footer>

      <div className={`mu-barra${barra ? ' mu-barra-on' : ''}`} aria-hidden={!barra}>
        <p><b>R$ {preco(price)}</b><span>pagamento único</span></p>
        <BotaoComprar texto="Quero automatizar" local="barra" />
      </div>
    </div>
  );
}
