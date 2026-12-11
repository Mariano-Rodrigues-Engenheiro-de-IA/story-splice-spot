import { createFileRoute } from '@tanstack/react-router';
import { Catalogo } from '@/components/catalogo';

/* /dentista/estilos (11/12/2026): o catálogo do produto atualizado (Wiven), só de dentista. Fora do /catalogo de
   propósito (ele): apagar o fim do endereço leva à página de vendas do dentista, não ao catálogo antigo. Mesma página do
   /catalogo (17/11/2026): o Catálogo de Estilos do Modo Editor, com cara de biblioteca (não de página de vendas).
   Aberto para todos e usado pelo aluno. Estilos e regras em src/lib/estilos.ts; só aparecem os testados (com ?previa
   aparecem todos). Link direto para um estilo: /dentista/estilos?estilo=ANT-04 abre o exemplo dele. */
export const Route = createFileRoute('/dentista_/estilos')({
  validateSearch: (s: Record<string, unknown>): { previa?: number; estilo?: string } => ({
    ...('previa' in s ? { previa: 1 } : {}),
    ...(typeof s.estilo === 'string' ? { estilo: s.estilo } : {}),
  }),
  head: () => ({ meta: [
    { name: 'robots', content: 'noindex, nofollow' },
    { title: 'Catálogo de Estilos · Odontologia · Modo Editor' },
    { name: 'description', content: 'Estilos de vídeo para dentista: escolha o estilo, copie o prompt e a IA faz o seu vídeo.' },
    { property: 'og:title', content: 'Catálogo de Estilos · Odontologia · Modo Editor' },
    { property: 'og:description', content: 'Escolha o estilo, copie o prompt e a IA edita o seu vídeo.' },
    { property: 'og:type', content: 'website' },
    // a imagem que aparece quando o link é compartilhado (WhatsApp, Instagram): logo + 5 estilos
    { property: 'og:image', content: 'https://modoeditor.zayloia.com/img/marca/catalogo-og.jpg' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: PaginaCatalogo,
});

function PaginaCatalogo() {
  const { estilo } = Route.useSearch();
  return <Catalogo abrir={estilo} area="odonto" />;
}
