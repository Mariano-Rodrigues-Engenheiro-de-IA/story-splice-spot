import { createFileRoute } from '@tanstack/react-router';
import { json, telaDoDentista, type PedidoDaTela } from '@/lib/clube';

const texto = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function ler(corpo: Record<string, unknown> | null): PedidoDaTela | null {
  switch (corpo?.['acao']) {
    case 'abrir': return { acao: 'abrir' };
    case 'chave': return { acao: 'chave' };
    case 'postei': return { acao: 'postei', id: texto(corpo['id'], 80) };
    case 'perfil': {
      const ambientes = Array.isArray(corpo['ambientes']) ? corpo['ambientes'].filter((a): a is string => typeof a === 'string') : [];
      return { acao: 'perfil', nome: texto(corpo['nome'], 80), clinica: texto(corpo['clinica'], 80), cro: texto(corpo['cro'], 30), ambientes };
    }
    default: return null;
  }
}

/** A tela do dentista (/dentista/clube). O código do link pessoal vem no cabeçalho x-clube-key, nunca no endereço. */
export const Route = createFileRoute('/api/clube/tela')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const pedido = ler((await request.json().catch(() => null)) as Record<string, unknown> | null);
        if (!pedido) return json({ erro: 'Pedido inválido.' }, 400);
        const r = await telaDoDentista(pedido, request);
        return r instanceof Response ? r : json(r);
      },
    },
  },
});
