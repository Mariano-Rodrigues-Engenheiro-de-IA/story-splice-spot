/* A fila de cada dentista do Clube: seis peças por semana, uma para cada dia de segunda a sábado, sem nunca repetir.
   Regra pura, sem rede. O painel (infoprodutos, src/lib/clube.ts) usa o mesmo ritmo e os mesmos ids de ambiente para
   calcular o estoque: mudou aqui, muda lá. */

export type Formato = 'reel' | 'carrossel' | 'story';
export type NaFila = { id: string; ambiente: string; formato: Formato };
/** `dia` (AAAA-MM-DD) é para quando a peça foi marcada; as de antes da fila semanal não têm. */
export type Historico = { peca: string; dia?: string | null; entregue_em: string | null; postado_em: string | null };

export const PREVENCAO = 'prevencao';
export const AMBIENTES: Record<string, string> = {
  [PREVENCAO]: 'Limpeza e prevenção', implante: 'Implante e protocolo', lentes: 'Lentes e facetas', resina: 'Resina e restauração',
  clareamento: 'Clareamento', aparelho: 'Aparelho e alinhador', canal: 'Canal', siso: 'Siso e extração', gengiva: 'Gengiva',
  odontopediatria: 'Odontopediatria', bruxismo: 'Bruxismo e DTM',
};

/** Segunda a sábado. */
const SEMANA: Formato[] = ['reel', 'story', 'carrossel', 'story', 'reel', 'story'];

export const diaDe = (data: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(data);
const somar = (dia: string, n: number) => new Date(Date.parse(`${dia}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
/** Os seis dias úteis da semana (segunda a sábado); no domingo ainda é a semana que está acabando. */
export function diasDaSemana(agora: Date): string[] {
  const hoje = diaDe(agora);
  const desdeSegunda = (new Date(`${hoje}T12:00:00Z`).getUTCDay() + 6) % 7;
  return SEMANA.map((_, i) => somar(hoje, i - desdeSegunda));
}

/** Metade prevenção, metade procedimento, contado em cada formato; entre os procedimentos, o que recebeu menos.
 *  Acabou o formato do dia: vai outro. A ordem é a do catálogo. */
function escolher<P extends NaFila>(catalogo: P[], ambientes: string[], usadas: Set<string>, doDia: Formato): P | null {
  for (const formato of [doDia, ...(['reel', 'carrossel', 'story'] as const).filter((f) => f !== doDia)]) {
    const recebidas = (a: string) => catalogo.filter((p) => usadas.has(p.id) && p.formato === formato && p.ambiente === a).length;
    const procedimentos = [...ambientes].sort((a, b) => recebidas(a) - recebidas(b));
    const primeiroPrevencao = recebidas(PREVENCAO) < ambientes.reduce((s, a) => s + recebidas(a), 0);
    for (const a of primeiroPrevencao ? [PREVENCAO, ...procedimentos] : [...procedimentos, PREVENCAO]) {
      const peca = catalogo.find((p) => p.formato === formato && p.ambiente === a && !usadas.has(p.id));
      if (peca) return peca;
    }
  }
  return null;
}

export type DiaDaSemana<P> = { dia: string; peca: P | null; nova: boolean };

/** A semana do dentista. `nova` = ainda não registrada no painel. Quem entra no meio da semana também recebe as seis. */
export function semanaDe<P extends NaFila>(catalogo: P[], ambientes: string[], historico: Historico[], agora = new Date()): DiaDaSemana<P>[] {
  const usadas = new Set(historico.map((h) => h.peca));
  return diasDaSemana(agora).map((dia, i) => {
    const marcada = catalogo.find((p) => historico.some((h) => h.dia === dia && h.peca === p.id));
    if (marcada || !ambientes.length) return { dia, peca: marcada ?? null, nova: false };
    const peca = escolher(catalogo, ambientes, usadas, SEMANA[i]!);
    if (peca) usadas.add(peca.id);
    return { dia, peca, nova: peca !== null };
  });
}
