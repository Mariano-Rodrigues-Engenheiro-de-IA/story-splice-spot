/* Bônus da Biblioteca (22/12/2026): carrosséis e stories prontos para o aluno do Insta Odonto. São as mesmas peças de
   src/lib/clube-pecas.ts, mais as de biblioteca-novas.ts, que só existem aqui: peça nova que entrar lá aparece aqui sozinha (falta só a miniatura, `-mini.webp`). Fica fora
   de biblioteca.ts para não pesar na página de vendas, que não mostra estes bônus. */
import { PECAS, type Peca } from '@/lib/clube-pecas';
import { novas } from '@/lib/biblioteca-novas';

export type Formato = 'videos' | 'carrosseis' | 'stories';
export const FORMATOS: { id: Formato; nome: string }[] = [
  { id: 'videos', nome: 'Vídeos' }, { id: 'carrosseis', nome: 'Carrosséis' }, { id: 'stories', nome: 'Stories' },
];
export const ehFormato = (v: unknown): v is Formato => FORMATOS.some(f => f.id === v);

/** Caminho que não começa com "/" é da pasta de teste do Clube: não aparece aqui. */
const publicas = [...novas, ...PECAS].filter(p => p.arquivos.every(a => a.startsWith('/')));
/** Prevenção na frente: serve para qualquer consultório. */
const ordenar = (l: Peca[]) => [...l.filter(p => p.procedimento === 'Prevenção'), ...l.filter(p => p.procedimento !== 'Prevenção')];

export const carrosseis = ordenar(publicas.filter(p => p.formato === 'carrossel'));
export const stories = ordenar(publicas.filter(p => p.formato === 'story'));
/** Versões leves para a tela (dentista/clube/pecas/leves.py); o .jpg só é buscado para baixar. */
export const mini = (arquivo: string) => arquivo.replace(/\.jpg$/, '-mini.webp');
export const ver = (arquivo: string) => arquivo.replace(/\.jpg$/, '-ver.webp');
export type { Peca };
