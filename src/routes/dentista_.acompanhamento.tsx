import { createFileRoute } from '@tanstack/react-router';

/* 27/12/2026: o Acompanhamento saiu; o endereço antigo leva para o upsell novo com os dados da compra (OCB_FUNNEL_ID etc.). */
export const Route = createFileRoute('/dentista_/acompanhamento')({
  server: {
    handlers: {
      GET: async ({ request }) => new Response(null, {
        status: 302,
        headers: { Location: `/dentista/automatico${new URL(request.url).search}`, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
      }),
    },
  },
});
