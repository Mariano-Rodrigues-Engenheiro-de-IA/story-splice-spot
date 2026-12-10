import { useEffect, useRef, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { CheckCircle2 } from 'lucide-react';
import { PaginaPro2 } from '@/components/pagina-pro2';
import { Celular, VideoVivo } from '@/components/pro2';
import { DorDentista, FotosViramVideos, MudaNaClinica, PrimeiroGuiado } from '@/components/dentista-secoes';
import { siteConfig } from '@/lib/site-config';
import type { Nicho } from '@/lib/nichos';

/* /dentista (9/12/2026): o Modo Editor de sempre (mesmo produto, preço, checkout da Wiven e pixel da página geral),
   na página branca da /estetica, com tudo voltado para o dentista. Os vídeos são os de odontologia que já fizemos
   (public/videos/dentista); quando houver mais, é só somar na lista `estilos`. */
const V = '/videos/dentista';

const nicho: Nicho = {
  slug: 'dentista',
  selo: 'Para dentistas e clínicas odontológicas',
  seloIA: true,
  vsl: { src: `${V}/vsl-dentista.mp4`, poster: `${V}/vsl-dentista.webp` },
  semCtaTopo: true,
  feed: [
    { src: `${V}/implantes.mp4`, profissao: 'Implante', emoji: '🦷' },
    { src: `${V}/lente-por-lente.mp4`, profissao: 'Lentes', emoji: '🦷' },
    { src: `${V}/analise-do-sorriso.mp4`, profissao: 'Antes e depois', emoji: '✨' },
    { src: '/videos/cenas/dente.mp4', profissao: 'Explicação', emoji: '🦷' },
    { src: `${V}/antes-depois-lentes.mp4`, profissao: 'Antes e depois', emoji: '✨' },
  ],
  titulo: ['Eleve o nível do conteúdo', 'da sua clínica odontológica.'],
  frase: 'O Modo Editor coloca um editor de vídeo dentro do ChatGPT ou do Claude. Você grava no consultório e pede: ele corta, legenda e mostra na tela o que você explica, como a lente em 3D e o antes e depois, com trilha e efeitos.',
  publico: 'Dentistas',
  galeriaPrimeiro: 'Explicação em 3D',
  nome: 'Dentista',
  ideias: [],
  regra: '',
  duvida: ['Serve para a minha especialidade?', 'Serve: lente, implante, ortodontia, alinhador, clareamento, harmonização e clínica geral. Você grava explicando o seu tratamento ou manda as fotos do antes e depois, e a IA monta o vídeo pronto.'],
  duvidasExtras: [
    ['A minha secretária ou o meu social media pode usar?', 'Pode. Quem estiver com o ChatGPT ou o Claude da clínica edita os vídeos.'],
    ['Serve para o vídeo do anúncio?', 'Serve. Você grava, pede a edição e sobe no anúncio. Quando o vídeo cansar, pede uma versão nova com outro começo.'],
  ],
  estilos: {
    titulo: ['Vídeos de odontologia', 'editados com IA.'],
    itens: [
      { src: `${V}/implantes.mp4`, titulo: 'O sorriso novo com implantes', profissao: 'Implante', emoji: '🦷' },
      { src: `${V}/lente-por-lente.mp4`, titulo: 'Um sorriso, lente por lente', profissao: 'Lentes', emoji: '🦷' },
      { src: `${V}/analise-do-sorriso.mp4`, titulo: 'O sorriso analisado', profissao: 'Antes e depois', emoji: '✨' },
      { src: `${V}/escaner-do-sorriso.mp4`, titulo: 'O escâner do sorriso', profissao: 'Lentes', emoji: '🦷' },
      { src: `${V}/antes-depois-lentes.mp4`, titulo: 'Antes e depois das lentes', profissao: 'Antes e depois', emoji: '✨' },
      { src: '/videos/cenas/dente.mp4', titulo: 'O dente por dentro, em 3D', profissao: 'Explicação', emoji: '🦷' },
    ],
  },
  fim: ['O vídeo novo da sua clínica', 'começa hoje.'],
  checkout: { url: siteConfig.checkoutUrl, parcela: siteConfig.installmentValue },
  faixas: ['Odontologia', 'Editado pela IA', 'Vídeo novo toda semana'],
  semSegure: true,
  semMenu: true,
  depoimentosNeutros: true,
  recebe: {
    niveis: true,
    catalogo: {
      capas: ['/videos/catalogo/antes-e-depois-dentes.webp', `${V}/lente-por-lente.webp`, `${V}/analise-do-sorriso.webp`, `${V}/escaner-do-sorriso.webp`, '/videos/cenas/dente.webp'],
      texto: 'Mais de 10 estilos de edição, cada um com vídeo de exemplo, do antes e depois do sorriso à explicação em 3D. Você escolhe o estilo, toca em Usar e o pedido já sai pronto: é só colar na sua IA e ela edita o seu vídeo naquele estilo.',
    },
  },
  ofertaItens: [
    ['Modo Editor: o editor dentro da sua IA', 'Você coloca no ChatGPT ou no Claude uma vez e ele edita todos os seus vídeos.'],
    ['Videoaulas que te guiam do zero', 'Curtas, tela por tela, até o seu primeiro vídeo pronto.'],
    ['Catálogo de Estilos', 'Mais de 10 estilos com vídeo de exemplo: você escolhe um e a IA edita o seu vídeo naquele estilo.'],
    ['Primeiro vídeo guiado no WhatsApp', 'Você me manda a sua gravação e eu te oriento no que pedir, até ele sair pronto.'],
    ['Acesso na hora', 'Liberado assim que o pagamento é aprovado. Você precisa de computador e do plano da sua IA.'],
  ],
};

export const Route = createFileRoute('/dentista')({
  head: () => ({ meta: [
    { title: 'Modo Editor — Eleve o nível do conteúdo da sua clínica odontológica.' },
    { name: 'description', content: `Você grava no consultório e a IA devolve o vídeo pronto: a lente em 3D, o antes e depois, legenda e trilha. R$ ${siteConfig.price}, pagamento único e 7 dias de garantia.` },
    { property: 'og:title', content: 'Eleve o nível do conteúdo da sua clínica odontológica.' },
    { property: 'og:description', content: `Modo Editor para dentistas: R$ ${siteConfig.price}, pagamento único.` },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: () => <PaginaPro2 nicho={nicho} antesGaleria={<DorDentista />} extra={<><FotosViramVideos /><Anuncio /></>} depoisComo={<><PrimeiroGuiado /><MudaNaClinica /></>} />,
});

/** "E o vídeo do seu anúncio?": o vídeo inteiro dentro do celular, na proporção do Reels (nada cortado). */
function Anuncio() {
  const caixa = useRef<HTMLDivElement>(null);
  const [naTela, setNaTela] = useState(false);
  useEffect(() => {
    const el = caixa.current;
    if (!el || typeof IntersectionObserver === 'undefined') return setNaTela(true);
    const io = new IntersectionObserver(([e]) => setNaTela(!!e?.isIntersecting), { rootMargin: '150px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section className="section container dent-anuncio" id="anuncio">
      <div className="section-heading reveal">
        <h2>E o vídeo do <em>seu anúncio?</em></h2>
        <p>Vídeo novo toda semana, sem depender de agência.</p>
      </div>
      <div className="reveal" ref={caixa}>
        <Celular className="dent-anuncio-cel">
          <VideoVivo src={`${V}/antes-depois-lentes.mp4`} ativo={naTela} perto={naTela} label="Vídeo de antes e depois de lentes, editado pela IA" />
        </Celular>
        <p className="dent-anuncio-texto"><strong>Todo anúncio cansa.</strong> O mesmo vídeo rodando por semanas para de trazer contato. Com o Modo Editor você grava uma vez e pede versões com começos diferentes. Quando uma cansar, a próxima já está pronta.</p>
        <ul className="dent-anuncio-chips">{['Começos diferentes', 'Legenda e título', 'Antes e depois', 'Pronto pra subir'].map(t => <li key={t}><CheckCircle2 size={14} />{t}</li>)}</ul>
      </div>
    </section>
  );
}
