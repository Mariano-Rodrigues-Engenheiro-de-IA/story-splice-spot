import { createFileRoute } from '@tanstack/react-router';
import { Biblioteca } from '@/components/biblioteca';

/* /dentista/biblioteca (19/12/2026): a Biblioteca Insta Odonto. O aluno entra pelo link com a chave (?acesso=…, posto
   na área de membros da Wiven) e baixa; sem a chave é a vitrine que a página de vendas mostra. Fora do índice. */
export const Route = createFileRoute('/dentista_/biblioteca')({
  validateSearch: (s: Record<string, unknown>): { acesso?: string; video?: string } => ({
    ...(typeof s['acesso'] === 'string' ? { acesso: s['acesso'] } : {}),
    // ?video=implante-explicacao já abre aquele vídeo (é o link das aulas)
    ...(typeof s['video'] === 'string' ? { video: s['video'] } : {}),
  }),
  head: () => ({ meta: [
    { name: 'robots', content: 'noindex, nofollow' },
    { title: 'Biblioteca Insta Odonto' },
    { name: 'description', content: 'Vídeos prontos dos procedimentos odontológicos: escolha, baixe e poste.' },
    { property: 'og:title', content: 'Biblioteca Insta Odonto' },
    { property: 'og:description', content: 'Vídeos prontos dos procedimentos: escolha, baixe e poste.' },
    { property: 'og:image', content: 'https://modoeditor.zayloia.com/img/marca/insta-odonto-og.jpg' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:image', content: 'https://modoeditor.zayloia.com/img/marca/insta-odonto-og.jpg' },
  ] }),
  component: Pagina,
});

function Pagina() {
  const { acesso, video } = Route.useSearch();
  return <Biblioteca chave={acesso} abrir={video} />;
}
