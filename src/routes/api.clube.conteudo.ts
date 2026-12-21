import { createFileRoute } from '@tanstack/react-router';
import { confirmar, deHoje, entrar, json, listar, rever } from '@/lib/clube';

/** O mesmo do conector, em JSON simples: sem parâmetro lista, `?hoje=1` dá a peça do dia, `?id=` revê uma peça já recebida. POST { id, link } confirma a postagem. */
export const Route = createFileRoute('/api/clube/conteudo')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const conta = await entrar(request);
        if (conta instanceof Response) return conta;
        const busca = new URL(request.url).searchParams;
        const id = busca.get('id');
        if (!id && !busca.has('hoje')) return json(listar(conta));
        const r = id ? rever(id, conta, request) : await deHoje(conta, request);
        return r.ok ? json(r.dado) : json({ erro: r.mensagem }, r.status);
      },
      POST: async ({ request }) => {
        const conta = await entrar(request);
        if (conta instanceof Response) return conta;
        const corpo = (await request.json().catch(() => null)) as { id?: unknown; link?: unknown } | null;
        const r = await confirmar(corpo?.id, corpo?.link, conta, request);
        return json(r, r.ok ? 200 : 422);
      },
    },
  },
});
