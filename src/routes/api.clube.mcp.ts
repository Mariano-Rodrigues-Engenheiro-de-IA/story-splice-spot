import { createFileRoute } from '@tanstack/react-router';
import { autorizado, json, responderMcp, semChave } from '@/lib/clube';

export const Route = createFileRoute('/api/clube/mcp')({
  server: {
    handlers: {
      POST: async ({ request }) => ((await autorizado(request)) ? responderMcp(request) : semChave()),
      // Sem canal de eventos: o protocolo pede 405 aqui.
      GET: async () => json({ erro: 'Use POST.' }, 405, { Allow: 'POST' }),
    },
  },
});
