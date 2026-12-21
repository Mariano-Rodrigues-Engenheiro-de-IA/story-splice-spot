import { createFileRoute } from '@tanstack/react-router';
import { autorizado, json, listar, pegar, semChave } from '@/lib/clube';

/** O mesmo conteúdo do conector, em JSON simples: sem `id` lista, com `?id=` devolve a peça. */
export const Route = createFileRoute('/api/clube/conteudo')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!(await autorizado(request))) return semChave();
        const id = new URL(request.url).searchParams.get('id');
        if (!id) return json({ pecas: listar() });
        const peca = pegar(id, request);
        return peca ? json(peca) : json({ erro: 'Não existe peça com esse id.' }, 404);
      },
    },
  },
});
