/* A fila de cada dentista do Clube: todo dia, de segunda a domingo, um Reels, um carrossel e um story, sem nunca repetir
   (decisão de 21/12/2026: a IA posta os três do dia).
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

/** O que sai em cada dia, nesta ordem. */
export const FORMATOS_DO_DIA: Formato[] = ['reel', 'carrossel', 'story'];

export const diaDe = (data: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(data);
const somar = (dia: string, n: number) => new Date(Date.parse(`${dia}T12:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
/** Os sete dias da semana, de segunda a domingo. */
export function diasDaSemana(agora: Date): string[] {
  const hoje = diaDe(agora);
  const desdeSegunda = (new Date(`${hoje}T12:00:00Z`).getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => somar(hoje, i - desdeSegunda));
}

/** Metade prevenção, metade procedimento, contado em cada formato; entre os procedimentos, o que recebeu menos.
 *  Acabou o formato: o lugar fica vazio (nada de dois Reels no mesmo dia). A ordem é a do catálogo. */
function escolher<P extends NaFila>(catalogo: P[], ambientes: string[], usadas: Set<string>, formato: Formato): P | null {
  const recebidas = (a: string) => catalogo.filter((p) => usadas.has(p.id) && p.formato === formato && p.ambiente === a).length;
  const procedimentos = [...ambientes].sort((a, b) => recebidas(a) - recebidas(b));
  const prev = recebidas(PREVENCAO), proc = ambientes.reduce((s, a) => s + recebidas(a), 0);
  // O carrossel fica do lado oposto do Reels e do story: todo dia sai prevenção e procedimento juntos.
  const primeiroPrevencao = formato === 'carrossel' ? prev <= proc : prev < proc;
  for (const a of primeiroPrevencao ? [PREVENCAO, ...procedimentos] : [...procedimentos, PREVENCAO]) {
    const peca = catalogo.find((p) => p.formato === formato && p.ambiente === a && !usadas.has(p.id));
    if (peca) return peca;
  }
  return null;
}

export type DiaDaSemana<P> = { dia: string; formato: Formato; peca: P | null; nova: boolean };

/** A semana do dentista: três lugares por dia. `nova` = ainda não registrada no painel. Dia que já passou sem peça marcada
 *  (quem assinou no meio da semana) fica vazio, para não gastar estoque com post que ninguém vai fazer. */
export function semanaDe<P extends NaFila>(catalogo: P[], ambientes: string[], historico: Historico[], agora = new Date()): DiaDaSemana<P>[] {
  const hoje = diaDe(agora);
  const usadas = new Set(historico.map((h) => h.peca));
  return diasDaSemana(agora).flatMap((dia) => FORMATOS_DO_DIA.map((formato) => {
    const marcada = catalogo.find((p) => p.formato === formato && historico.some((h) => h.dia === dia && h.peca === p.id));
    if (marcada || !ambientes.length || dia < hoje) return { dia, formato, peca: marcada ?? null, nova: false };
    const peca = escolher(catalogo, ambientes, usadas, formato);
    if (peca) usadas.add(peca.id);
    return { dia, formato, peca, nova: peca !== null };
  }));
}
