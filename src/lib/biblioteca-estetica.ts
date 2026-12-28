/* Biblioteca Insta Estética (28/12/2026): as peças PRONTAS para o profissional de harmonização facial baixar e postar,
   separadas pelas 8 técnicas. É a promessa principal do produto (aprender a criar é bônus), no molde da Biblioteca
   Insta Odonto (src/lib/biblioteca.ts).

   Peça nova: rode insta-estetica/biblioteca/adicionar.py (gera prévia, capa e versões leves e acrescenta a linha aqui).
   À mão: o vídeo inteiro vai em public/videos/estetica/biblioteca/<id>-baixar.mp4, a prévia muda e curta em <id>.mp4,
   a capa em <id>.webp e a versão para assistir (720p, com som) em ver/<id>.mp4. Carrossel e story: as lâminas .jpg em
   public/img/estetica/biblioteca/<id>/ com as versões -mini.webp e -ver.webp ao lado.
   O contador, as abas e a página de vendas (/harmonizacao) se atualizam sozinhos.

   Regras de conteúdo (conselhos e Meta): só o mecanismo animado, sem agulha, sem técnica de aplicação e sem marca
   comercial ("toxina botulínica", nunca o nome de marca). Resultado feito com IA só como SIMULAÇÃO, com o aviso escrito. */

export type TipoVideo = 'mecanismo' | 'simulacao' | 'educativo';

export type Tecnica = { nome: string; curto: string; linha: string };

/** As 8 técnicas, na ordem das prateleiras (as mais procuradas primeiro). */
export const TECNICAS: Tecnica[] = [
  { nome: 'Toxina botulínica', curto: 'Toxina', linha: 'Testa, glabela, pés de galinha, masseter, sorriso gengival e mais' },
  { nome: 'Ácido hialurônico', curto: 'Preenchimento', linha: 'Lábios, olheira, mandíbula, queixo, nariz, malar e mais' },
  { nome: 'Bioestimulador de colágeno', curto: 'Bioestimulador', linha: 'Colágeno novo e flacidez' },
  { nome: 'Fios de sustentação', curto: 'Fios', linha: 'Fios lisos, espiculados e espiralados' },
  { nome: 'Qualidade da pele', curto: 'Pele', linha: 'Skinbooster, microagulhamento e intradermoterapia' },
  { nome: 'Gordura localizada', curto: 'Gordura', linha: 'Papada e gordura do rosto' },
  { nome: 'Cirúrgicos', curto: 'Cirúrgicos', linha: 'Bichectomia, lip lift e mentoplastia' },
  { nome: 'Aparelhos e tecnologias', curto: 'Aparelhos', linha: 'Ultrassom microfocado, radiofrequência, laser e peeling' },
];

export type VideoEstetica = {
  id: string;
  titulo: string;
  /** uma das TECNICAS (nome) */
  tecnica: string;
  /** a região ou variação: "Testa", "Lábios"… */
  procedimento: string;
  tipo: TipoVideo;
  /** narrado ou só com trilha (o profissional pode pôr a voz dele por cima) */
  narrado: boolean;
  /** prévia muda, leve, em loop no card (a capa é o mesmo nome em .webp) */
  previa: string;
  /** o arquivo inteiro que a pessoa baixa */
  arquivo: string;
  /** nome do arquivo baixado */
  nome: string;
  /** dia em que entrou (AAAA-MM-DD): os dos últimos 7 dias ganham "Novo" */
  adicionado: string;
};

export type FormatoPeca = 'carrossel' | 'story';
/** Mesmo formato das peças do Insta Odonto (src/lib/clube-pecas.ts), para reaproveitar o visor e o download. */
export type PecaEstetica = { id: string; ambiente: 'estetica'; formato: FormatoPeca; titulo: string; tecnica: string; procedimento: string; arquivos: string[]; legenda: string; adicionado: string };

export type FormatoEstetica = 'videos' | 'carrosseis' | 'stories';
export const FORMATOS_ESTETICA: { id: FormatoEstetica; nome: string }[] = [{ id: 'videos', nome: 'Vídeos' }, { id: 'carrosseis', nome: 'Carrosséis' }, { id: 'stories', nome: 'Stories' }];
export const ehFormatoEstetica = (v: unknown): v is FormatoEstetica => FORMATOS_ESTETICA.some(f => f.id === v);

const B = '/videos/estetica/biblioteca';

export const videos: VideoEstetica[] = [
  { id: 'toxina-testa', titulo: 'Como a toxina age na testa', tecnica: 'Toxina botulínica', procedimento: 'Testa', tipo: 'mecanismo', narrado: false,
    previa: `${B}/toxina-testa.mp4`, arquivo: `${B}/toxina-testa-baixar.mp4`, nome: 'como-a-toxina-age-na-testa.mp4', adicionado: '2026-12-28' },
  { id: 'sim-glabela', titulo: 'Ruga de expressão: simulação', tecnica: 'Toxina botulínica', procedimento: 'Glabela', tipo: 'simulacao', narrado: false,
    previa: `${B}/sim-glabela.mp4`, arquivo: `${B}/sim-glabela-baixar.mp4`, nome: 'ruga-de-expressao-simulacao.mp4', adicionado: '2026-12-28' },
  { id: 'sim-testa', titulo: 'Linhas da testa: simulação', tecnica: 'Toxina botulínica', procedimento: 'Testa', tipo: 'simulacao', narrado: false,
    previa: `${B}/sim-testa.mp4`, arquivo: `${B}/sim-testa-baixar.mp4`, nome: 'linhas-da-testa-simulacao.mp4', adicionado: '2026-12-28' },
  { id: 'sim-olheira', titulo: 'Olheira funda: simulação', tecnica: 'Ácido hialurônico', procedimento: 'Olheira', tipo: 'simulacao', narrado: false,
    previa: `${B}/sim-olheira.mp4`, arquivo: `${B}/sim-olheira-baixar.mp4`, nome: 'olheira-funda-simulacao.mp4', adicionado: '2026-12-28' },
  { id: 'sim-labios', titulo: 'Lábios com volume: simulação', tecnica: 'Ácido hialurônico', procedimento: 'Lábios', tipo: 'simulacao', narrado: false,
    previa: `${B}/sim-labios.mp4`, arquivo: `${B}/sim-labios-baixar.mp4`, nome: 'labios-com-volume-simulacao.mp4', adicionado: '2026-12-28' },
  { id: 'sim-bigode-chines', titulo: 'Bigode chinês: simulação', tecnica: 'Ácido hialurônico', procedimento: 'Bigode chinês', tipo: 'simulacao', narrado: false,
    previa: `${B}/sim-bigode-chines.mp4`, arquivo: `${B}/sim-bigode-chines-baixar.mp4`, nome: 'bigode-chines-simulacao.mp4', adicionado: '2026-12-28' },
  { id: 'sim-mandibula', titulo: 'Mandíbula marcada: simulação', tecnica: 'Ácido hialurônico', procedimento: 'Mandíbula', tipo: 'simulacao', narrado: false,
    previa: `${B}/sim-mandibula.mp4`, arquivo: `${B}/sim-mandibula-baixar.mp4`, nome: 'mandibula-marcada-simulacao.mp4', adicionado: '2026-12-28' },
  { id: 'sim-queixo', titulo: 'Queixo projetado: simulação', tecnica: 'Ácido hialurônico', procedimento: 'Queixo', tipo: 'simulacao', narrado: false,
    previa: `${B}/sim-queixo.mp4`, arquivo: `${B}/sim-queixo-baixar.mp4`, nome: 'queixo-projetado-simulacao.mp4', adicionado: '2026-12-28' },
  { id: 'sim-nariz', titulo: 'Perfil do nariz: simulação', tecnica: 'Ácido hialurônico', procedimento: 'Nariz', tipo: 'simulacao', narrado: false,
    previa: `${B}/sim-nariz.mp4`, arquivo: `${B}/sim-nariz-baixar.mp4`, nome: 'perfil-do-nariz-simulacao.mp4', adicionado: '2026-12-28' },
  { id: 'sim-pele', titulo: 'Pele sem viço: simulação', tecnica: 'Qualidade da pele', procedimento: 'Skinbooster', tipo: 'simulacao', narrado: false,
    previa: `${B}/sim-pele.mp4`, arquivo: `${B}/sim-pele-baixar.mp4`, nome: 'pele-sem-vico-simulacao.mp4', adicionado: '2026-12-28' },
  { id: 'sim-pes-de-galinha', titulo: 'Pés de galinha: simulação', tecnica: 'Toxina botulínica', procedimento: 'Pés de galinha', tipo: 'simulacao', narrado: false,
    previa: `${B}/sim-pes-de-galinha.mp4`, arquivo: `${B}/sim-pes-de-galinha-baixar.mp4`, nome: 'pes-de-galinha-simulacao.mp4', adicionado: '2026-12-28' },
  { id: 'sim-flacidez', titulo: 'Flacidez do rosto: simulação', tecnica: 'Bioestimulador de colágeno', procedimento: 'Flacidez', tipo: 'simulacao', narrado: false,
    previa: `${B}/sim-flacidez.mp4`, arquivo: `${B}/sim-flacidez-baixar.mp4`, nome: 'flacidez-do-rosto-simulacao.mp4', adicionado: '2026-12-28' },
  { id: 'sim-papada', titulo: 'Papada: simulação', tecnica: 'Gordura localizada', procedimento: 'Papada', tipo: 'simulacao', narrado: false,
    previa: `${B}/sim-papada.mp4`, arquivo: `${B}/sim-papada-baixar.mp4`, nome: 'papada-simulacao.mp4', adicionado: '2026-12-28' },
  { id: 'nar-glabela', titulo: 'Ruga de expressão: simulação narrada', tecnica: 'Toxina botulínica', procedimento: 'Glabela', tipo: 'simulacao', narrado: true,
    previa: `${B}/nar-glabela.mp4`, arquivo: `${B}/nar-glabela-baixar.mp4`, nome: 'ruga-de-expressao-simulacao-narrada.mp4', adicionado: '2026-12-28' },
  { id: 'nar-testa', titulo: 'Linhas da testa: simulação narrada', tecnica: 'Toxina botulínica', procedimento: 'Testa', tipo: 'simulacao', narrado: true,
    previa: `${B}/nar-testa.mp4`, arquivo: `${B}/nar-testa-baixar.mp4`, nome: 'linhas-da-testa-simulacao-narrada.mp4', adicionado: '2026-12-28' },
  { id: 'nar-olheira', titulo: 'Olheira funda: simulação narrada', tecnica: 'Ácido hialurônico', procedimento: 'Olheira', tipo: 'simulacao', narrado: true,
    previa: `${B}/nar-olheira.mp4`, arquivo: `${B}/nar-olheira-baixar.mp4`, nome: 'olheira-funda-simulacao-narrada.mp4', adicionado: '2026-12-28' },
  { id: 'nar-pele', titulo: 'Pele sem viço: simulação narrada', tecnica: 'Qualidade da pele', procedimento: 'Skinbooster', tipo: 'simulacao', narrado: true,
    previa: `${B}/nar-pele.mp4`, arquivo: `${B}/nar-pele-baixar.mp4`, nome: 'pele-sem-vico-simulacao-narrada.mp4', adicionado: '2026-12-28' },
  { id: 'nar-mandibula', titulo: 'Mandíbula marcada: simulação narrada', tecnica: 'Ácido hialurônico', procedimento: 'Mandíbula', tipo: 'simulacao', narrado: true,
    previa: `${B}/nar-mandibula.mp4`, arquivo: `${B}/nar-mandibula-baixar.mp4`, nome: 'mandibula-marcada-simulacao-narrada.mp4', adicionado: '2026-12-28' },
  { id: 'nar-nariz', titulo: 'Perfil do nariz: simulação narrada', tecnica: 'Ácido hialurônico', procedimento: 'Nariz', tipo: 'simulacao', narrado: true,
    previa: `${B}/nar-nariz.mp4`, arquivo: `${B}/nar-nariz-baixar.mp4`, nome: 'perfil-do-nariz-simulacao-narrada.mp4', adicionado: '2026-12-28' },
  { id: 'nar-queixo', titulo: 'Queixo projetado: simulação narrada', tecnica: 'Ácido hialurônico', procedimento: 'Queixo', tipo: 'simulacao', narrado: true,
    previa: `${B}/nar-queixo.mp4`, arquivo: `${B}/nar-queixo-baixar.mp4`, nome: 'queixo-projetado-simulacao-narrada.mp4', adicionado: '2026-12-28' },
  { id: 'nar-labios', titulo: 'Lábios com volume: simulação narrada', tecnica: 'Ácido hialurônico', procedimento: 'Lábios', tipo: 'simulacao', narrado: true,
    previa: `${B}/nar-labios.mp4`, arquivo: `${B}/nar-labios-baixar.mp4`, nome: 'labios-com-volume-simulacao-narrada.mp4', adicionado: '2026-12-28' },
  { id: 'nar-bigode-chines', titulo: 'Bigode chinês: simulação narrada', tecnica: 'Ácido hialurônico', procedimento: 'Bigode chinês', tipo: 'simulacao', narrado: true,
    previa: `${B}/nar-bigode-chines.mp4`, arquivo: `${B}/nar-bigode-chines-baixar.mp4`, nome: 'bigode-chines-simulacao-narrada.mp4', adicionado: '2026-12-28' },
  { id: 'nar-papada', titulo: 'Papada: simulação narrada', tecnica: 'Gordura localizada', procedimento: 'Papada', tipo: 'simulacao', narrado: true,
    previa: `${B}/nar-papada.mp4`, arquivo: `${B}/nar-papada-baixar.mp4`, nome: 'papada-simulacao-narrada.mp4', adicionado: '2026-12-28' },
  { id: 'nar-flacidez', titulo: 'Flacidez do rosto: simulação narrada', tecnica: 'Bioestimulador de colágeno', procedimento: 'Flacidez', tipo: 'simulacao', narrado: true,
    previa: `${B}/nar-flacidez.mp4`, arquivo: `${B}/nar-flacidez-baixar.mp4`, nome: 'flacidez-do-rosto-simulacao-narrada.mp4', adicionado: '2026-12-28' },
  { id: 'nar-pes-de-galinha', titulo: 'Pés de galinha: simulação narrada', tecnica: 'Toxina botulínica', procedimento: 'Pés de galinha', tipo: 'simulacao', narrado: true,
    previa: `${B}/nar-pes-de-galinha.mp4`, arquivo: `${B}/nar-pes-de-galinha-baixar.mp4`, nome: 'pes-de-galinha-simulacao-narrada.mp4', adicionado: '2026-12-28' },
  // ↑ VIDEOS: o adicionar.py insere os novos acima desta linha
];

export const pecas: PecaEstetica[] = [
  // ↑ PECAS: o adicionar.py insere as novas acima desta linha
];

/* ───────── derivados (não mexer) ───────── */

export const carrosseis = pecas.filter(p => p.formato === 'carrossel');
export const stories = pecas.filter(p => p.formato === 'story');
export const totalVideos = videos.length;
export const totalPecas = videos.length + pecas.length;
/** Técnicas que já têm alguma peça, na ordem das prateleiras. */
export const tecnicasComConteudo = TECNICAS.filter(t => videos.some(v => v.tecnica === t.nome) || pecas.some(p => p.tecnica === t.nome));
/** Técnicas sem nenhuma peça ainda: aparecem como "chegando" (nunca como se já estivessem lá). */
export const emBreve = TECNICAS.filter(t => !tecnicasComConteudo.includes(t));
export const contarTecnica = (nome: string) => videos.filter(v => v.tecnica === nome).length + pecas.filter(p => p.tecnica === nome).length;

const DIA = 86_400_000;
/** Entrou nos últimos 7 dias. */
export const ehNovo = (x: { adicionado: string }, hoje = Date.now()) => hoje - new Date(`${x.adicionado}T12:00:00-03:00`).getTime() < 7 * DIA;

export const capa = (src: string) => src.replace(/\.mp4$/, '.webp');
/** Lâmina leve do card (480 px) e do visor (1080 px), geradas pelo adicionar.py ao lado do .jpg. */
export const mini = (arquivo: string) => arquivo.replace(/\.jpg$/, '-mini.webp');
export const ver = (arquivo: string) => arquivo.replace(/\.jpg$/, '-ver.webp');
/** Versão leve só para assistir (720p, com som); o arquivo de baixar é o pesado. */
export const paraVer = (id: string) => `${B}/ver/${id}.mp4`;

export type Prateleira<T> = { nome: string; itens: T[]; procedimentos: { nome: string; total: number }[] };
/** Separa as peças por técnica, na ordem de TECNICAS (as que estão vazias somem). */
export function porTecnica<T extends { tecnica: string; procedimento: string }>(itens: T[]): Prateleira<T>[] {
  return TECNICAS.map(t => {
    const daqui = itens.filter(x => x.tecnica === t.nome);
    const procs = [...new Set(daqui.map(x => x.procedimento))];
    return { nome: t.nome, itens: daqui, procedimentos: procs.map(p => ({ nome: p, total: daqui.filter(x => x.procedimento === p).length })) };
  }).filter(g => g.itens.length > 0);
}
