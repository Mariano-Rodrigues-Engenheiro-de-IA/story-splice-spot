import { createFileRoute } from '@tanstack/react-router';
import { Clube } from '@/components/clube';

/* /dentista/clube (21/12/2026): a tela do assinante do Clube Insta Odonto. Entra pelo link pessoal (#link_…), sem senha.
   Fora do índice, sem pixel e sem rastreio: é área de cliente, não página de vendas. */
export const Route = createFileRoute('/dentista_/clube')({
  head: () => ({ meta: [
    { name: 'robots', content: 'noindex, nofollow' },
    { title: 'Clube Insta Odonto' },
    { name: 'description', content: 'As peças da sua clínica, prontas para postar.' },
    { property: 'og:title', content: 'Clube Insta Odonto' },
    { property: 'og:description', content: 'As peças da sua clínica, prontas para postar.' },
    { property: 'og:image', content: 'https://modoeditor.zayloia.com/img/marca/insta-odonto-og.jpg' },
  ] }),
  component: Clube,
});
