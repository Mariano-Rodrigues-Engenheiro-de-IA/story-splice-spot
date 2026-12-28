import { createFileRoute } from '@tanstack/react-router';
import { BibliotecaEstetica } from '@/components/biblioteca-estetica';
import { ehFormatoEstetica, type FormatoEstetica } from '@/lib/biblioteca-estetica';
import { SoIconeInstaEstetica } from '@/components/estetica-secoes';
import { estetica } from '@/lib/estetica-config';
import esteticaCss from '../estetica.css?url';

/* /harmonizacao/biblioteca (28/12/2026): a Biblioteca Insta Estética. O aluno entra pelo link com a chave
   (?acesso=he7q2m, posto na área de membros da Wiven) e baixa; sem a chave é vitrine e o Baixar leva à oferta.
   Fora do índice. Pixel: o do Insta Estética (a rota começa com /harmonizacao). */
export const Route = createFileRoute('/harmonizacao_/biblioteca')({
  validateSearch: (s: Record<string, unknown>): { acesso?: string; video?: string; ver?: FormatoEstetica } => ({
    ...(typeof s['acesso'] === 'string' ? { acesso: s['acesso'] } : {}),
    ...(typeof s['video'] === 'string' ? { video: s['video'] } : {}),
    ...(ehFormatoEstetica(s['ver']) ? { ver: s['ver'] } : {}),
  }),
  head: () => ({ meta: [
    { name: 'robots', content: 'noindex, nofollow' },
    { title: `Biblioteca ${estetica.nome}` },
    { name: 'description', content: 'Vídeos, carrosséis e stories de harmonização facial: escolha, baixe e poste.' },
    { property: 'og:title', content: `Biblioteca ${estetica.nome}` },
    { property: 'og:description', content: 'Peças de harmonização prontas: escolha, baixe e poste.' },
    { property: 'og:image', content: estetica.og },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:image', content: estetica.og },
  ], links: [
    { rel: 'stylesheet', href: esteticaCss },
    { rel: 'icon', href: estetica.icone, type: 'image/webp' },
  ] }),
  component: Pagina,
});

function Pagina() {
  const { acesso, video, ver } = Route.useSearch();
  return <><SoIconeInstaEstetica /><BibliotecaEstetica chave={acesso} abrir={video} ver={ver} /></>;
}
