/* Biblioteca Insta Odonto (19/12/2026): os vídeos PRONTOS para o dentista baixar e postar. É a promessa principal do
   produto (o "aprenda a criar" virou bônus). Para pôr um vídeo novo: copie o arquivo para public/videos/biblioteca/
   (o vídeo inteiro para baixar), gere a prévia muda e a capa (mesmo nome, .mp4 curto e .webp) e acrescente uma linha
   em `videos`. O contador, as abas e a página de vendas se atualizam sozinhos. Nada de nome de IA aqui: o dentista
   recebe o vídeo, não a ferramenta. */

import { estilos, montarPrompt } from '@/lib/estilos';

export type VideoBiblioteca = {
  id: string;
  titulo: string;
  procedimento: string;
  /** narrado ou só com trilha (o dentista pode pôr a voz dele por cima) */
  narrado: boolean;
  /** prévia muda, leve, em loop no card (a capa é o mesmo nome em .webp) */
  previa: string;
  /** o arquivo inteiro que a pessoa baixa */
  arquivo: string;
  nome: string;
  /** 21/12 (ele): o Catálogo de Estilos saiu do curso ("ou é biblioteca ou é catálogo"). O prompt que ele entregava mora
   *  aqui: id do estilo em src/lib/estilos.ts. Com ele, o vídeo ganha o botão "Fazer um igual". Só o aluno vê. */
  pedido?: string;
};

export type Pedido = { onde: string; link: string; passos: string[]; prompt: string };

/** O passo a passo e o prompt de um vídeo. No Muse, o prompt vai na conversa; nos outros, no Claude ou no ChatGPT. */
export function pedidoDe(id: string | undefined): Pedido | null {
  const e = id ? estilos.find(x => x.id === id) : undefined;
  if (!e) return null;
  if (e.fora) {
    const comReferencia = e.fora.passos.some(p => /anexe o vídeo/.test(p));
    const narrado = /narração/i.test(e.fora.prompt) && !/SEM narração/.test(e.fora.prompt);
    return { onde: e.fora.onde, link: e.fora.link, prompt: e.fora.prompt, passos: [
      ...(comReferencia ? ['Baixe este vídeo e anexe na conversa do Muse. Ele mostra o estilo.'] : []),
      `Toque em Copiar prompt, cole ${comReferencia ? 'junto com o vídeo' : 'na conversa do Muse'} e envie.`,
      `Para outro procedimento, escreva: "${comReferencia && !narrado ? 'faz o mesmo vídeo mostrando o clareamento' : 'muda o roteiro e as imagens para falar de clareamento'}".`,
      narrado ? 'Antes de postar, leia a narração: ela tem que valer para a sua clínica.' : 'Se uma cena sair errada, peça para refazer só aquela cena.',
    ] };
  }
  return { onde: 'Claude ou ChatGPT', link: '', prompt: montarPrompt(e, []).replace(' do Catálogo de Estilos do Modo Editor', ' do Modo Editor'), passos: [
    'Separe duas fotos do caso, a de antes e a de depois, tiradas do mesmo jeito. Tenha a autorização do paciente por escrito.',
    'Toque em Copiar prompt e cole no Claude ou no ChatGPT, na pasta que você criou na instalação.',
    'Mande as duas fotos junto e responda às perguntas. A IA mostra uma prévia antes de fazer o vídeo inteiro.',
  ] };
}

/** Feito com o material da pessoa (não tem vídeo para baixar): aparece numa parte separada, só para o aluno. */
export const comSuasFotos = { id: 'antes-e-depois', titulo: 'Antes e depois do sorriso', procedimento: 'Com as suas fotos', previa: '/videos/catalogo/antes-e-depois-dentes.mp4', pedido: 'dent-antes-depois' };

export const videos: VideoBiblioteca[] = [
  /* 28/12 (pedido dele): os Reels do perfil dele, sem a logo andando e sem o final que fala com o dentista
     (dentista/biblioteca-perfil: cortar.py e entregar.py). Os do Dr. Denyson ficam de fora: são de cliente, na voz dele. */
  { id: 'dente-que-falta', titulo: 'Perdeu um dente? O que acontece no espaço', procedimento: 'Dente perdido', narrado: true,
    previa: '/videos/biblioteca/dente-que-falta.mp4', arquivo: '/videos/biblioteca/dente-que-falta-baixar.mp4', nome: 'perdeu-um-dente.mp4' },
  { id: 'siso-quando-tirar', titulo: 'Siso: quando tirar e quando não', procedimento: 'Extração do siso', narrado: true,
    previa: '/videos/biblioteca/siso-quando-tirar.mp4', arquivo: '/videos/biblioteca/siso-quando-tirar-baixar.mp4', nome: 'siso-quando-tirar.mp4' },
  { id: 'sorriso-gengival', titulo: 'Sorriso gengival: o dente escondido', procedimento: 'Gengivoplastia', narrado: true,
    previa: '/videos/biblioteca/sorriso-gengival.mp4', arquivo: '/videos/biblioteca/sorriso-gengival-baixar.mp4', nome: 'sorriso-gengival.mp4' },
  { id: 'mau-halito', titulo: 'Mau hálito: de onde vem e como tratar', procedimento: 'Mau hálito', narrado: true,
    previa: '/videos/biblioteca/mau-halito.mp4', arquivo: '/videos/biblioteca/mau-halito-baixar.mp4', nome: 'mau-halito.mp4' },
  { id: 'fabrica-de-lentes', titulo: 'A fábrica de lentes (mini operários)', procedimento: 'Lentes', narrado: false,
    previa: '/videos/biblioteca/fabrica-de-lentes.mp4', arquivo: '/videos/biblioteca/fabrica-de-lentes-baixar.mp4', nome: 'fabrica-de-lentes-sem-narracao.mp4' },
  /* 22/12: seis vídeos novos (aprovados por ele), cada um num formato: passo a passo, história, linha do tempo, mito ou verdade. */
  { id: 'coroa', titulo: 'Coroa: o passo a passo', procedimento: 'Coroa', narrado: false,
    previa: '/videos/biblioteca/coroa.mp4', arquivo: '/videos/biblioteca/coroa-baixar.mp4', nome: 'coroa-passo-a-passo-sem-narracao.mp4' },
  /* 21/12: três procedimentos que estavam "em breve", explicados do começo ao fim, com narração e legenda. */
  { id: 'siso', titulo: 'Precisa mesmo tirar o siso?', procedimento: 'Extração do siso', narrado: true,
    previa: '/videos/biblioteca/siso.mp4', arquivo: '/videos/biblioteca/siso-baixar.mp4', nome: 'extracao-do-siso.mp4' },
  { id: 'alinhador', titulo: 'Como o alinhador invisível alinha os dentes', procedimento: 'Alinhador invisível', narrado: true,
    previa: '/videos/biblioteca/alinhador.mp4', arquivo: '/videos/biblioteca/alinhador-baixar.mp4', nome: 'alinhador-invisivel.mp4' },
  { id: 'protocolo', titulo: 'Protocolo: dentes fixos sobre implantes', procedimento: 'Protocolo sobre implantes', narrado: true,
    previa: '/videos/biblioteca/protocolo.mp4', arquivo: '/videos/biblioteca/protocolo-baixar.mp4', nome: 'protocolo-sobre-implantes.mp4' },
  { id: 'bruxismo', titulo: 'Bruxismo: o que acontece à noite', procedimento: 'Bruxismo', narrado: true,
    previa: '/videos/biblioteca/bruxismo.mp4', arquivo: '/videos/biblioteca/bruxismo-baixar.mp4', nome: 'bruxismo.mp4' },
  { id: 'dente-perdido', titulo: 'O que acontece quando falta um dente', procedimento: 'Dente perdido', narrado: true,
    previa: '/videos/biblioteca/dente-perdido.mp4', arquivo: '/videos/biblioteca/dente-perdido-baixar.mp4', nome: 'dente-perdido.mp4' },
  { id: 'gengiva-mito-ou-verdade', titulo: 'Gengiva: mito ou verdade', procedimento: 'Gengiva', narrado: true,
    previa: '/videos/biblioteca/gengiva-mito-ou-verdade.mp4', arquivo: '/videos/biblioteca/gengiva-mito-ou-verdade-baixar.mp4', nome: 'gengiva-mito-ou-verdade.mp4' },
  { id: 'carie-por-dentro', titulo: 'Cárie por dentro do dente', procedimento: 'Cárie', narrado: true,
    previa: '/videos/biblioteca/carie-por-dentro.mp4', arquivo: '/videos/biblioteca/carie-por-dentro-baixar.mp4', nome: 'carie-por-dentro.mp4' },
  { id: 'boca-aos-40', titulo: 'A sua boca aos 20 e aos 40', procedimento: 'Prevenção', narrado: true,
    previa: '/videos/biblioteca/boca-aos-40.mp4', arquivo: '/videos/biblioteca/boca-aos-40-baixar.mp4', nome: 'a-sua-boca-aos-20-e-aos-40.mp4' },
  /* 21/12: varredura no computador e no Instagram dele. Canal e faceta foram remontados sem marca e sem nome de cliente. */
  { id: 'canal', titulo: 'O que acontece no tratamento de canal', procedimento: 'Canal', narrado: true,
    previa: '/videos/biblioteca/canal.mp4', arquivo: '/videos/biblioteca/canal-baixar.mp4', nome: 'tratamento-de-canal.mp4' },
  { id: 'clareamento', titulo: 'Clareamento do começo ao fim', procedimento: 'Clareamento', narrado: false,
    previa: '/videos/biblioteca/clareamento.mp4', arquivo: '/videos/biblioteca/clareamento-baixar.mp4', nome: 'clareamento-sem-narracao.mp4' },
  { id: 'faceta-em-resina', titulo: 'Faceta em resina passo a passo', procedimento: 'Faceta em resina', narrado: true,
    previa: '/videos/biblioteca/faceta-em-resina.mp4', arquivo: '/videos/biblioteca/faceta-em-resina-baixar.mp4', nome: 'faceta-em-resina.mp4' },
  { id: 'porcelana-ou-resina', titulo: 'Lente de porcelana ou de resina?', procedimento: 'Lentes', narrado: true,
    previa: '/videos/biblioteca/porcelana-ou-resina.mp4', arquivo: '/videos/biblioteca/porcelana-ou-resina-baixar.mp4', nome: 'lente-porcelana-ou-resina.mp4' },
  { id: 'lente-de-resina', titulo: 'Lente de resina do começo ao fim', procedimento: 'Lentes', narrado: false,
    previa: '/videos/biblioteca/lente-de-resina.mp4', arquivo: '/videos/biblioteca/lente-de-resina-baixar.mp4', nome: 'lente-de-resina-sem-narracao.mp4' },
  { id: 'implante-rapido', titulo: 'Implante explicado em 28 segundos', procedimento: 'Implante', narrado: true,
    previa: '/videos/biblioteca/implante-rapido.mp4', arquivo: '/videos/biblioteca/implante-rapido-baixar.mp4', nome: 'implante-em-28-segundos.mp4' },
  { id: 'implante-explicacao', titulo: 'Como funciona o implante', procedimento: 'Implante', narrado: true,
    previa: '/videos/catalogo/dent-explicacao.mp4', arquivo: '/videos/catalogo/baixar/explicacao-implante-dentario.mp4', nome: 'implante-como-funciona.mp4', pedido: 'dent-explicacao' },
  { id: 'implante-comeco-ao-fim', titulo: 'O implante do começo ao fim', procedimento: 'Implante', narrado: true,
    previa: '/videos/catalogo/dent-implante-real.mp4', arquivo: '/videos/catalogo/baixar/implante-do-comeco-ao-fim.mp4', nome: 'implante-do-comeco-ao-fim.mp4', pedido: 'dent-implante-real' },
  { id: 'implante-zigomatico', titulo: 'Implante zigomático: quando falta osso', procedimento: 'Implante zigomático', narrado: true, previa: '/videos/catalogo/dent-zigomatico.mp4', arquivo: '/videos/catalogo/baixar/implante-zigomatico.mp4', nome: 'implante-zigomatico.mp4' },
  { id: 'lente-narrado', titulo: 'Lente de contato: como é colocada', procedimento: 'Lentes', narrado: true,
    previa: '/videos/catalogo/dent-lente-narrado.mp4', arquivo: '/videos/catalogo/baixar/lente-de-contato-narrado.mp4', nome: 'lente-de-contato-narrado.mp4', pedido: 'dent-lente-narrado' },
  { id: 'lente-trilha', titulo: 'Lente de contato do começo ao fim', procedimento: 'Lentes', narrado: false,
    previa: '/videos/catalogo/dent-lente-trilha.mp4', arquivo: '/videos/catalogo/baixar/lente-de-contato-trilha.mp4', nome: 'lente-de-contato-sem-narracao.mp4', pedido: 'dent-lente-trilha' },
];

/** Procedimentos que ainda não têm vídeo: aparecem como "em breve" (nunca como se já estivessem lá). Quando o vídeo
 *  entrar em `videos`, o procedimento sai daqui sozinho. */
const proximos = [
  'Canal', 'Clareamento', 'Implante zigomático', 'Protocolo sobre implantes', 'Alinhador invisível', 'Aparelho ortodôntico',
  'Extração do siso', 'Enxerto ósseo', 'Restauração em resina', 'Faceta em resina', 'Limpeza e tártaro', 'Gengivoplastia',
];

export const procedimentos = [...new Set(videos.map(v => v.procedimento))];
export const emBreve = proximos.filter(p => !procedimentos.includes(p));
export const totalVideos = videos.length;

/** As prateleiras da Biblioteca (22/12): cada procedimento mora numa. Procedimento novo que não estiver aqui cai em "Outros". */
const PRATELEIRAS: [string, string[]][] = [
  ['Implantes e próteses', ['Implante', 'Implante zigomático', 'Protocolo sobre implantes', 'Dente perdido', 'Coroa', 'Enxerto ósseo']],
  ['Estética do sorriso', ['Lentes', 'Faceta em resina', 'Clareamento', 'Gengivoplastia', 'Restauração em resina']],
  ['Tratamentos', ['Canal', 'Extração do siso', 'Alinhador invisível', 'Aparelho ortodôntico', 'Bruxismo', 'Cárie', 'Gengiva', 'Limpeza e tártaro']],
  ['Prevenção e cuidados', ['Prevenção', 'Mau hálito']],
];
export type Prateleira<T> = { nome: string; itens: T[]; procedimentos: { nome: string; total: number }[] };

/** Separa as peças por prateleira, a mais cheia primeiro. */
export function porPrateleira<T extends { procedimento: string }>(pecas: T[]): Prateleira<T>[] {
  const conhecidos = new Set(PRATELEIRAS.flatMap(([, p]) => p));
  const outros = [...new Set(pecas.map(p => p.procedimento))].filter(p => !conhecidos.has(p));
  return [...PRATELEIRAS, ['Outros', outros] as [string, string[]]].map(([nome, procs]) => ({
    nome,
    itens: procs.flatMap(p => pecas.filter(x => x.procedimento === p)),
    procedimentos: procs.map(p => ({ nome: p, total: pecas.filter(x => x.procedimento === p).length })).filter(p => p.total > 0),
  })).filter(g => g.itens.length > 0).sort((x, y) => y.itens.length - x.itens.length);
}

/** Chave do link do aluno (vai na área de membros da Wiven): com ela o botão Baixar funciona; sem ela a biblioteca
 *  abre como vitrine (dá para ver tudo, o botão leva para a compra). Não é cofre: só não entrega de graça a quem
 *  chega pela página de vendas. */
export const CHAVE_ALUNO = 'io7k3p';
