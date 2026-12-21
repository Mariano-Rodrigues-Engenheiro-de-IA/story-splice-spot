import { createFileRoute } from '@tanstack/react-router';
import { destinoDaOferta } from '@/lib/oferta-prazo';

export const Route = createFileRoute('/dentista_/oferta/$codigo')({
  server: {
    handlers: {
      GET: async ({ params }) => new Response(null, {
        status: 302,
        headers: { Location: destinoDaOferta(params.codigo, Date.now()).url, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
      }),
    },
  },
});
