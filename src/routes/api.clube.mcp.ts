import { createFileRoute } from '@tanstack/react-router';
import { entrar, json, responderMcp } from '@/lib/clube';

export const Route = createFileRoute('/api/clube/mcp')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const conta = await entrar(request);
        return conta instanceof Response ? conta : responderMcp(conta, request);
      },
      // Sem canal de eventos: o protocolo pede 405 aqui.
      GET: async () => json({ erro: 'Use POST.' }, 405, { Allow: 'POST' }),
    },
  },
});
