import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '@/lib/site-config';
import { cliqueComprar, eventoProprio, linkCheckout } from '@/lib/pixel';
import museCss from '../muse.css?url';

/* /muse: página de vendas do Modo Muse (7/12/2026), o guia do Muse, a IA da Meta. Celular primeiro. As telas das provas são
   prints de verdade da conta dele (@marianorodrigues.ia), tiradas no dia: o carrossel postado, a tarefa programada que postou
   o story sozinha à 01:10 e o vídeo. Entrega: guia em PDF (área de membros da Wiven) + aulas em vídeo que ele grava depois.
   Sem depoimento, sem contador, sem "de/por" (ainda não há aluno). Guia independente, sem vínculo com a Meta. */
const IMG = 'https://modoeditor.zayloia.com/img/muse/compartilhar.jpg';
export const Route = createFileRoute('/muse')({
  head: () => ({
    meta: [
      { title: 'Modo Muse — Seu Instagram no automático' },
      { name: 'description', content: 'O Muse, a nova IA da Meta, cria o post, escreve a legenda e posta no horário que você marcar. Guia passo a passo, tela por tela, com prints de verdade. R$ 47.' },
      { property: 'og:title', content: 'Seu Instagram no automático' },
      { property: 'og:description', content: 'O Muse cria e posta por você. Eu te mostro como ligar tudo, tela por tela.' },
      { property: 'og:type', content: 'website' },
      { property: 'og:image', content: IMG },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:image', content: IMG },
    ],
    links: [
      { rel: 'stylesheet', href: museCss },
      { rel: 'preload', as: 'image', href: '/img/muse/hero.webp', fetchPriority: 'high' },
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
  const base = siteConfig.muse.checkoutUrl;
  return (
    <a
      className={`mu-botao ${className}`}
      href={base}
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

/** Mostra cada bloco com um leve subir-e-aparecer quando entra na tela (CSS puro; o JS só liga a classe). */
function useAparecer() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('.mu-surge'));
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('mu-vis')); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('mu-vis'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
}

function Muse() {
  const { price } = siteConfig.muse;
  const [barra, setBarra] = useState(false);
  const oferta = useRef<HTMLElement>(null);
  useAparecer();

  useEffect(() => {
    const rolar = () => setBarra(window.scrollY > window.innerHeight * 0.9);
    window.addEventListener('scroll', rolar, { passive: true });
    rolar();
    return () => window.removeEventListener('scroll', rolar);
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
      <header className="mu-dobra">
        <span className="mu-brilho" aria-hidden="true" />
        <p className="mu-marca">MODO <span>MUSE</span></p>
        <h1 className="mu-titulo">Seu Instagram <em>no automático.</em></h1>
        <p className="mu-sub">
          O <b>Muse</b>, a nova IA da Meta, cria o post, escreve a legenda e posta no horário que você marcar.
          Eu te mostro como ligar tudo, tela por tela.
        </p>
        <div className="mu-hero">
          <img src="/img/muse/hero.webp" width={900} height={900} alt="Mariano Rodrigues ao lado do bonequinho do Muse" fetchPriority="high" />
        </div>
        <button type="button" className="mu-botao mu-botao-topo" onClick={() => irParaOferta('topo')}>
          Quero meu Instagram no automático
        </button>
        <p className="mu-nota">Guia em PDF com prints de verdade + aulas em vídeo · acesso na hora</p>
      </header>

      <main className="mu-col">
        <section className="mu-sec" aria-labelledby="mu-prova">
          <p className="mu-rotulo">Na minha conta, de verdade</p>
          <h2 id="mu-prova" className="mu-h2">Tudo isso o Muse fez <em>por mim</em></h2>
          <p className="mu-texto">São telas reais do meu perfil, <b>@marianorodrigues.ia</b>. Eu só pedi.</p>

          <article className="mu-prova mu-surge">
            <div className="mu-print"><img src="/img/muse/carrossel.webp" width={622} height={513} loading="lazy" alt="O Muse mostra as imagens do carrossel e pergunta se pode postar" /></div>
            <h3>Pedi um carrossel</h3>
            <p>Ele criou as imagens, escreveu a legenda e me perguntou: <b>“posto?”</b> Um toque e estava no meu perfil.</p>
          </article>

          <article className="mu-prova mu-surge">
            <div className="mu-print"><img src="/img/muse/agendada.webp" width={622} height={342} loading="lazy" alt="O Muse confirma a tarefa programada para a 01:10" /></div>
            <div className="mu-print"><img src="/img/muse/story.webp" width={622} height={370} loading="lazy" alt="O Muse avisa que postou o story sozinho à 01:10" /></div>
            <h3>Marquei um horário e fui dormir</h3>
            <p>À <b>01:10</b>, sozinho, ele pesquisou o assunto, criou a arte e <b>postou o story</b>. Eu vi de manhã.</p>
          </article>

          <article className="mu-prova mu-surge">
            <div className="mu-print"><img src="/img/muse/video.webp" width={622} height={364} loading="lazy" alt="Vídeo vertical feito pelo Muse com o bonequinho" /></div>
            <h3>Pedi um vídeo</h3>
            <p>Vídeo vertical, com o personagem falando, pronto para os Reels.</p>
          </article>

          <p className="mu-ponte mu-surge">E não para aí: ele também <b>analisa os seus números</b>, sugere o que postar e <b>ajuda a responder os comentários</b>.</p>
        </section>

        <section className="mu-sec" aria-labelledby="mu-como">
          <p className="mu-rotulo">Como funciona</p>
          <h2 id="mu-como" className="mu-h2">Três passos, <em>sem saber nada</em> de tecnologia</h2>
          <ol className="mu-passos">
            <li className="mu-surge"><span>1</span><div><h3>Crie a sua conta grátis do Muse</h3><p>No celular, no computador ou até no WhatsApp.</p></div></li>
            <li className="mu-surge"><span>2</span><div><h3>Ligue o seu Instagram</h3><p>E escolha o que ele faz sozinho e o que pede a sua aprovação antes.</p></div></li>
            <li className="mu-surge"><span>3</span><div><h3>Peça o post ou marque o horário</h3><p>Ele cria e posta. Você só confere, se quiser.</p></div></li>
          </ol>
          <p className="mu-ponte mu-surge">Parece simples, e é. Mas tem tela que confunde e configuração que trava tudo. <b>Por isso eu fiz o guia:</b> você segue o caminho que eu já testei.</p>
        </section>

        <section className="mu-sec" aria-labelledby="mu-recebe">
          <p className="mu-rotulo">O que você recebe</p>
          <h2 id="mu-recebe" className="mu-h2">O passo a passo <em>completo</em></h2>
          <div className="mu-leque mu-surge" aria-hidden="true">
            <img src="/img/muse/pdf-04.webp" width={560} height={792} loading="lazy" alt="" />
            <img src="/img/muse/pdf-12.webp" width={560} height={792} loading="lazy" alt="" />
            <img src="/img/muse/pdf-01.webp" width={560} height={792} loading="lazy" alt="" />
          </div>
          <ul className="mu-lista">
            <li className="mu-surge"><h3>Guia passo a passo em PDF</h3><p>20 páginas com os prints da minha conta. Você abre o Muse ao lado e só segue.</p></li>
            <li className="mu-surge"><h3>12 passos em 4 níveis</h3><p>Começando do zero · Ligando o seu Instagram · Criando e postando · No automático.</p></li>
            <li className="mu-surge"><h3>25 frases prontas</h3><p>É só copiar, trocar pelo seu tema e mandar para o Muse.</p></li>
            <li className="mu-surge"><h3>Checklist de 15 minutos</h3><p>Do zero até a primeira postagem programada.</p></li>
            <li className="mu-surge"><h3>Aulas em vídeo</h3><p>Gravadas por mim, tela por tela. Elas vão entrando na sua área de membros.</p></li>
          </ul>
        </section>

        <section className="mu-sec" aria-labelledby="mu-quem">
          <p className="mu-rotulo">Para quem é</p>
          <h2 id="mu-quem" className="mu-h2">Para quem sabe que precisa postar, <em>mas não tem tempo</em></h2>
          <ul className="mu-para">
            <li className="mu-surge">Profissional que atende o dia inteiro: saúde, estética, educação, comércio.</li>
            <li className="mu-surge">Quem vende pelo Instagram e quer aparecer todo dia sem contratar ninguém.</li>
            <li className="mu-surge">Quem já tentou postar com constância e parou na primeira semana.</li>
          </ul>
        </section>

        <section className="mu-sec mu-eu mu-surge" aria-labelledby="mu-eu">
          <img src={siteConfig.creator.photo} width={820} height={1024} loading="lazy" alt="Mariano Rodrigues" />
          <div>
            <p className="mu-rotulo">Quem te mostra</p>
            <h2 id="mu-eu" className="mu-h2">Eu sou o <em>Mariano Rodrigues</em></h2>
            <p className="mu-texto">
              Uso IA no meu conteúdo todos os dias e criei o Modo Editor, o curso que ensina a editar vídeo com IA.
              Assim que o Muse chegou ao Brasil, testei tudo na minha conta e coloquei o caminho certo neste guia,
              com os erros que eu cometi para você não cometer.
            </p>
          </div>
        </section>

        <section className="mu-oferta mu-surge" id="oferta" ref={oferta} aria-labelledby="mu-oferta">
          <img className="mu-oferta-capa" src="/img/muse/capa.webp" width={640} height={640} loading="lazy" alt="Capa do Modo Muse" />
          <h2 id="mu-oferta" className="mu-h2">Modo Muse</h2>
          <ul className="mu-checks">
            <li>Guia passo a passo em PDF, com prints de verdade</li>
            <li>12 passos em 4 níveis, do zero ao automático</li>
            <li>25 frases prontas para copiar</li>
            <li>Checklist de 15 minutos</li>
            <li>Aulas em vídeo na área de membros</li>
          </ul>
          <p className="mu-preco"><small>R$</small>{preco(price)}</p>
          <p className="mu-preco-nota">pagamento único · acesso na hora</p>
          <BotaoComprar texto="Quero o Modo Muse" local="oferta" className="mu-botao-grande" />
          <p className="mu-garantia"><b>Garantia de 7 dias.</b> Se não gostar, você pede o reembolso e recebe tudo de volta.</p>
        </section>

        <section className="mu-sec" aria-labelledby="mu-duvidas">
          <h2 id="mu-duvidas" className="mu-h2">Dúvidas</h2>
          <div className="mu-faq">
            <details><summary>Preciso pagar o Muse?</summary><p>Não. O Muse tem um plano grátis, com um limite de uso por semana. No guia eu mostro o que dá para fazer no grátis e quando vale a pena um plano pago.</p></details>
            <details><summary>Ele posta sem eu ver?</summary><p>Só se você quiser. Você escolhe: ele pode pedir a sua aprovação antes de cada post ou postar sozinho no horário marcado.</p></details>
            <details><summary>Funciona no celular?</summary><p>Sim. O Muse funciona no app, no computador e até no WhatsApp.</p></details>
            <details><summary>Eu não entendo nada de tecnologia. Consigo?</summary><p>Consegue. O guia tem o print de cada tela, na ordem, e as frases prontas para você só copiar.</p></details>
            <details><summary>Como eu recebo?</summary><p>Na hora, no seu e-mail: o acesso à área de membros, com o guia em PDF. As aulas em vídeo vão entrando lá.</p></details>
            <details><summary>É da Meta?</summary><p>Não. É um guia independente, feito por mim, sem vínculo com a Meta.</p></details>
            <details><summary>E se eu não gostar?</summary><p>Você tem 7 dias de garantia. Pede o reembolso e recebe tudo de volta.</p></details>
          </div>
        </section>

        <section className="mu-fim mu-surge">
          <h2 className="mu-h2">Enquanto você atende, <em>o Muse posta.</em></h2>
          <BotaoComprar texto={`Quero o Modo Muse por R$ ${preco(price)}`} local="fim" className="mu-botao-grande" />
        </section>
      </main>

      <footer className="mu-rodape">
        <p className="mu-marca">MODO <span>MUSE</span></p>
        <p>Guia independente, sem vínculo com a Meta. Muse, Instagram, Facebook e WhatsApp são marcas da Meta. Os resultados dependem do uso de cada pessoa.</p>
        <nav aria-label="Links legais">
          <a href={siteConfig.legal.termsUrl}>Termos de uso</a>·<a href={siteConfig.legal.privacyUrl}>Política de privacidade</a>·<a href={siteConfig.legal.supportUrl.replace('Modo%20Editor', 'Modo%20Muse')}>Suporte</a>
        </nav>
        <small>© 2026 Modo Muse</small>
      </footer>

      <div className={`mu-barra${barra ? ' mu-barra-on' : ''}`} aria-hidden={!barra}>
        <p><b>Modo Muse</b><span>R$ {preco(price)} · pagamento único</span></p>
        <BotaoComprar texto="Quero" local="barra" />
      </div>
    </div>
  );
}
