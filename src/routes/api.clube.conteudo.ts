import { createFileRoute } from '@tanstack/react-router';
import { autorizado, confirmar, entregar, json, listar, semChave } from '@/lib/clube';

/** O mesmo conteúdo do conector, em JSON simples: sem `id` lista, com `?id=` devolve a peça. POST { id, link } confirma a postagem. */
export const Route = createFileRoute('/api/clube/conteudo')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        if (!(await autorizado(request))) return semChave();
        const id = new URL(request.url).searchParams.get('id');
        if (!id) return json({ pecas: listar() });
        const peca = await entregar(id, request);
        return peca ? json(peca) : json({ erro: 'Não existe peça com esse id.' }, 404);
      },
      POST: async ({ request }) => {
        if (!(await autorizado(request))) return semChave();
        const corpo = (await request.json().catch(() => null)) as { id?: unknown; link?: unknown } | null;
        const r = await confirmar(corpo?.id, corpo?.link, request);
        return json(r, r.ok ? 200 : 422);
      },
    },
  },
});
