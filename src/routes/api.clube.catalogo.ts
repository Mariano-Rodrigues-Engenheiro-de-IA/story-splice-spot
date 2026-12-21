import { createFileRoute } from '@tanstack/react-router';
import { catalogo, json } from '@/lib/clube';

/** O painel lê daqui o que existe na biblioteca, para calcular o estoque. */
export const Route = createFileRoute('/api/clube/catalogo')({
  server: { handlers: { GET: async () => json({ pecas: catalogo() }) } },
});
