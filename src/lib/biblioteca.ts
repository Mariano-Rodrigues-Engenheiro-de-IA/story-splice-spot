/* Biblioteca Insta Odonto (19/12/2026): os vídeos PRONTOS para o dentista baixar e postar. É a promessa principal do
   produto (o "aprenda a criar" virou bônus). Para pôr um vídeo novo: copie o arquivo para public/videos/biblioteca/
   (o vídeo inteiro para baixar), gere a prévia muda e a capa (mesmo nome, .mp4 curto e .webp) e acrescente uma linha
   em `videos`. O contador, as abas e a página de vendas se atualizam sozinhos. Nada de nome de IA aqui: o dentista
   recebe o vídeo, não a ferramenta. */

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
};

export const videos: VideoBiblioteca[] = [
  { id: 'implante-explicacao', titulo: 'Como funciona o implante', procedimento: 'Implante', narrado: true,
    previa: '/videos/catalogo/dent-explicacao.mp4', arquivo: '/videos/catalogo/baixar/explicacao-implante-dentario.mp4', nome: 'implante-como-funciona.mp4' },
  { id: 'implante-comeco-ao-fim', titulo: 'O implante do começo ao fim', procedimento: 'Implante', narrado: true,
    previa: '/videos/catalogo/dent-implante-real.mp4', arquivo: '/videos/catalogo/baixar/implante-do-comeco-ao-fim.mp4', nome: 'implante-do-comeco-ao-fim.mp4' },
  { id: 'implante-zigomatico', titulo: 'Implante zigomático: quando falta osso', procedimento: 'Implante zigomático', narrado: true, previa: '/videos/catalogo/dent-zigomatico.mp4', arquivo: '/videos/catalogo/baixar/implante-zigomatico.mp4', nome: 'implante-zigomatico.mp4' },
  { id: 'lente-narrado', titulo: 'Lente de contato: como é colocada', procedimento: 'Lentes', narrado: true,
    previa: '/videos/catalogo/dent-lente-narrado.mp4', arquivo: '/videos/catalogo/baixar/lente-de-contato-narrado.mp4', nome: 'lente-de-contato-narrado.mp4' },
  { id: 'lente-trilha', titulo: 'Lente de contato do começo ao fim', procedimento: 'Lentes', narrado: false,
    previa: '/videos/catalogo/dent-lente-trilha.mp4', arquivo: '/videos/catalogo/baixar/lente-de-contato-trilha.mp4', nome: 'lente-de-contato-sem-narracao.mp4' },
];

/** Procedimentos que ainda não têm vídeo: aparecem como "em breve" (nunca como se já estivessem lá). Quando o vídeo
 *  entrar em `videos`, o procedimento sai daqui sozinho. */
const proximos = [
  'Canal', 'Clareamento', 'Implante zigomático', 'Protocolo sobre implantes', 'Alinhador invisível', 'Aparelho ortodôntico',
  'Extração do siso', 'Enxerto ósseo', 'Restauração em resina', 'Faceta em resina', 'Limpeza e tártaro', 'Gengivoplastia',
  'Placa de bruxismo', 'Coroa em porcelana',
];

export const procedimentos = [...new Set(videos.map(v => v.procedimento))];
export const emBreve = proximos.filter(p => !procedimentos.includes(p));
export const totalVideos = videos.length;

/** Chave do link do aluno (vai na área de membros da Wiven): com ela o botão Baixar funciona; sem ela a biblioteca
 *  abre como vitrine (dá para ver tudo, o botão leva para a compra). Não é cofre: só não entrega de graça a quem
 *  chega pela página de vendas. */
export const CHAVE_ALUNO = 'io7k3p';
