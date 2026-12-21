/* A fila de cada dentista do Clube: qual é a peça de hoje, sem nunca repetir. Regra pura, sem rede.
   O painel (infoprodutos, src/lib/clube.ts) usa o mesmo ritmo e os mesmos ids de ambiente para calcular o estoque:
   mudou aqui, muda lá. */

export type Formato = 'reel' | 'carrossel' | 'story';
export type NaFila = { id: string; ambiente: string; formato: Formato };
export type Historico = { peca: string; entregue_em: string | null; postado_em: string | null };

export const PREVENCAO = 'prevencao';

/** Domingo a sábado. Domingo não entra peça nova. Por semana: 2 Reels, 1 carrossel e 3 stories. */
const SEMANA: (Formato | null)[] = [null, 'reel', 'story', 'carrossel', 'story', 'reel', 'story'];

const dia = (data: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(data);
const diaDaSemana = (data: Date) => new Date(`${dia(data)}T12:00:00Z`).getUTCDay();

export type Hoje<P> = { tipo: 'nova' | 'mesma'; peca: P } | { tipo: 'descanso' } | { tipo: 'acabou' };

/** A peça de hoje. Pedir de novo no mesmo dia devolve a mesma. A ordem é a do catálogo, por ambiente e formato. */
export function pecaDeHoje<P extends NaFila>(catalogo: P[], ambientes: string[], historico: Historico[], agora = new Date()): Hoje<P> {
  const hoje = dia(agora);
  const deHoje = historico
    .filter((h) => h.entregue_em && dia(new Date(h.entregue_em)) === hoje)
    .sort((a, b) => Date.parse(b.entregue_em!) - Date.parse(a.entregue_em!))
    .map((h) => catalogo.find((p) => p.id === h.peca))
    .find(Boolean);
  if (deHoje) return { tipo: 'mesma', peca: deHoje };

  const doDia = SEMANA[diaDaSemana(agora)];
  if (!doDia) return { tipo: 'descanso' };

  const usadas = new Set(historico.map((h) => h.peca));
  const livres = catalogo.filter((p) => !usadas.has(p.id));
  // Metade prevenção, metade procedimento, contado em cada formato; entre os procedimentos, o que recebeu menos.
  for (const formato of [doDia, ...(['reel', 'carrossel', 'story'] as const).filter((f) => f !== doDia)]) {
    const recebidas = (a: string) => catalogo.filter((p) => usadas.has(p.id) && p.formato === formato && p.ambiente === a).length;
    const procedimentos = [...ambientes].sort((a, b) => recebidas(a) - recebidas(b));
    const primeiroPrevencao = recebidas(PREVENCAO) < ambientes.reduce((s, a) => s + recebidas(a), 0);
    for (const a of primeiroPrevencao ? [PREVENCAO, ...procedimentos] : [...procedimentos, PREVENCAO]) {
      const peca = livres.find((p) => p.formato === formato && p.ambiente === a);
      if (peca) return { tipo: 'nova', peca };
    }
  }
  return { tipo: 'acabou' };
}
