/* 22/12/2026: 16 carrosséis e 16 stories novos, aprovados por ele, para a Biblioteca passar de 100 peças. Gerado por
   dentista/clube/pecas/publicar_novas.py. Ficam FORA da fila do Clube (clube-pecas.ts), que publica sozinha no Instagram
   dos assinantes: para entrarem lá, falta o ok dele. */
import type { Peca } from '@/lib/clube-pecas';

const FIM = 'Cada caso precisa de avaliação com o cirurgião-dentista.\n\nImagens ilustrativas criadas com inteligência artificial.';
const FIM_PREV = 'Conteúdo informativo. Para o seu caso, converse com o seu dentista.\n\nImagens ilustrativas criadas com inteligência artificial.';

/** `laminas` já conta a última, a da chamada. */
const NOVAS: { id: string; procedimento: string; titulo: string; laminas: number; story: string; tags: string; legenda: string }[] = [
  { id: "carie-por-dentro", procedimento: "Cárie", titulo: "Como uma cárie cresce dentro do dente?", laminas: 7, story: "Cárie no começo quase nunca dói", tags: "#odontologia #carie",
    legenda: "Ela começa como uma manchinha no esmalte e, nessa fase, quase nunca dói. Sem cuidado, vai descendo até chegar perto do nervo.\n\nArrasta para o lado." },
  { id: "gengiva-mito-ou-verdade", procedimento: "Gengiva", titulo: "Gengiva sangrando é normal?", laminas: 7, story: "Sangrou ao escovar? Não pare de escovar", tags: "#odontologia #gengiva",
    legenda: "Mito ou verdade? Sangrar ao escovar pode ser sinal de gengiva inflamada, e parar de escovar só piora.\n\nArrasta para o lado." },
  { id: "dente-perdido", procedimento: "Dente perdido", titulo: "Perdeu um dente e deixou o espaço vazio?", laminas: 7, story: "Um dente a menos mexe com os outros", tags: "#odontologia #dentista",
    legenda: "Com o tempo, os dentes do lado podem entortar, a comida para ali e o osso vai diminuindo.\n\nExistem formas de repor esse dente. A avaliação mostra qual serve para você." },
  { id: "bruxismo", procedimento: "Bruxismo", titulo: "Você acorda com a mandíbula cansada?", laminas: 7, story: "Range os dentes dormindo?", tags: "#odontologia #bruxismo",
    legenda: "Pode ser bruxismo: apertar ou ranger os dentes, muitas vezes dormindo.\n\nO dentista avalia e pode indicar uma placa feita sob medida." },
  { id: "coroa", procedimento: "Coroa", titulo: "Quando um dente precisa de coroa?", laminas: 7, story: "Dente quebrado ou muito restaurado?", tags: "#odontologia #coroadentaria",
    legenda: "Quando ele perdeu uma parte grande, só a restauração pode não ser suficiente. A coroa cobre o dente como uma capa e ajuda a proteger.\n\nArrasta para o lado." },
  { id: "boca-aos-40", procedimento: "Prevenção", titulo: "A sua boca dos 40 começa hoje", laminas: 7, story: "Como você quer a sua boca aos 40?", tags: "#saudebucal #prevencao #odontologia",
    legenda: "Escovar, passar o fio dental e ir ao dentista mesmo sem dor: é o cuidado de hoje que decide a boca de amanhã.\n\nSalve para não esquecer." },
  { id: "dente-quebrou", procedimento: "Prevenção", titulo: "Quebrou um pedaço do dente?", laminas: 6, story: "Quebrou o dente? Guarde o pedaço", tags: "#saudebucal #dentequebrado #odontologia",
    legenda: "Guarde o pedacinho em leite ou soro fisiológico, não tente colar em casa e procure o dentista o quanto antes.\n\nSalve: um dia pode ajudar alguém." },
  { id: "dente-caiu", procedimento: "Prevenção", titulo: "O dente caiu inteiro. E agora?", laminas: 6, story: "Dente caiu inteiro? Leite, nunca água", tags: "#saudebucal #dentista #odontologia",
    legenda: "Segure pela coroa, não esfregue a raiz e, se não der para encaixar de volta, leve o dente no leite. Corra para o dentista.\n\nVale só para dente permanente. Salve este post." },
  { id: "gestante", procedimento: "Prevenção", titulo: "Grávida pode ir ao dentista?", laminas: 6, story: "Grávida pode ir ao dentista?", tags: "#saudebucal #gestante #prenatal",
    legenda: "Pode, e faz parte do pré-natal. Avise que está grávida logo na chegada.\n\nMarque uma grávida que precisa ver isto." },
  { id: "primeira-consulta", procedimento: "Prevenção", titulo: "Quando levar a criança ao dentista pela primeira vez?", laminas: 6, story: "Nasceu o primeiro dente?", tags: "#saudebucal #odontopediatria #maternidade",
    legenda: "Quando nasce o primeiro dente, ou até ela completar 1 ano.\n\nSalve e mande para quem tem bebê em casa." },
  { id: "aparelho", procedimento: "Prevenção", titulo: "Usa aparelho? A comida para bem aqui", laminas: 6, story: "Usa aparelho? A escova comum não chega em tudo", tags: "#saudebucal #aparelhodentario #ortodontia",
    legenda: "Escova acima e abaixo do fio, escova interdental e passa-fio: é assim que se limpa em volta do bráquete.\n\nSalve para lembrar hoje à noite." },
  { id: "ferida-na-boca", procedimento: "Prevenção", titulo: "Ferida na boca que não passa?", laminas: 6, story: "Ferida na boca há mais de 15 dias?", tags: "#saudebucal #odontologia",
    legenda: "Ferida que não cicatriza em 15 dias precisa ser avaliada. Não passe remédio por conta própria." },
  { id: "boca-seca", procedimento: "Prevenção", titulo: "Sua boca vive seca?", laminas: 6, story: "Boca seca o tempo todo?", tags: "#saudebucal #bocaseca #odontologia",
    legenda: "A saliva protege os dentes. Com pouca saliva, o risco de cárie aumenta.\n\nRemédios são uma causa muito comum, mas não pare nenhum por conta própria: converse com o seu médico." },
  { id: "manchas", procedimento: "Prevenção", titulo: "Café, vinho e cigarro mancham os dentes?", laminas: 6, story: "Cafezinho todo dia?", tags: "#saudebucal #odontologia",
    legenda: "Mancham, sim. Enxaguar a boca com água depois já ajuda, e a limpeza no consultório remove muita mancha de superfície." },
  { id: "diabetes", procedimento: "Prevenção", titulo: "Diabetes e gengiva: uma mexe com a outra", laminas: 6, story: "Tem diabetes? Conte ao seu dentista", tags: "#saudebucal #diabetes #odontologia",
    legenda: "O açúcar alto favorece a inflamação da gengiva, e a gengiva inflamada pode dificultar o controle da glicose.\n\nTem diabetes? Conte ao seu dentista." },
  { id: "dentadura", procedimento: "Prevenção", titulo: "Você limpa a dentadura do jeito certo?", laminas: 6, story: "Dentadura também descansa", tags: "#saudebucal #dentadura #odontologia",
    legenda: "Escova e sabão neutro depois de comer, gengiva e língua limpas e, para dormir, um copo com água.\n\nMande para quem usa." },
];

export const novas: Peca[] = NOVAS.flatMap(v => {
  const pasta = `/clube/pecas/${v.id}`;
  const base = { ambiente: 'biblioteca', procedimento: v.procedimento };
  return [
    { ...base, id: `carrossel-${v.id}`, formato: 'carrossel' as const, titulo: v.titulo, arquivos: Array.from({ length: v.laminas }, (_, i) => `${pasta}/carrossel-${v.id}-${i + 1}.jpg`),
      legenda: `${v.legenda}\n\n${v.procedimento === 'Prevenção' ? FIM_PREV : FIM}\n\n${v.tags}` },
    { ...base, id: `story-${v.id}`, formato: 'story' as const, titulo: v.story, arquivos: [`${pasta}/story-${v.id}.jpg`], legenda: '' },
  ];
});
