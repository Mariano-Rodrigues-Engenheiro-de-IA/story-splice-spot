import { diaDe, PREVENCAO, semanaDe, type Formato, type Historico } from './clube-fila';

/* Clube Insta Odonto: conector (21/12/2026). O agente de IA do dentista entra com a chave dele uma vez por dia, pega o
   Reels, o carrossel e o story do dia e publica no Instagram da clínica sozinho: o dentista autorizou isso ao conectar.
   Duas portas com a mesma chave: MCP (/api/clube/mcp) e JSON simples (/api/clube/conteudo).
   Quem é o dentista, os ambientes dele e o histórico moram no painel (infoprodutos, /api/public/clube), que tem o banco.
   Aqui moram as peças e a regra da fila (clube-fila.ts). */

const SITE = 'https://modoeditor.zayloia.com';
const PASTA = '/clube/teste-5422dec6411c6f71';

type Peca = { id: string; ambiente: string; formato: Formato; titulo: string; procedimento: string; arquivos: string[]; legenda: string; capa?: string };

const PECAS: Peca[] = [
  {
    id: 'reel-implante-zigomatico',
    ambiente: 'implante',
    formato: 'reel',
    titulo: 'Como funciona o implante zigomático',
    procedimento: 'Implante zigomático',
    arquivos: ['reel-implante-zigomatico.mp4'],
    capa: 'reel-implante-zigomatico-capa.jpg',
    legenda: 'Você já ouviu falar em implante zigomático?\n\nNo vídeo, o passo a passo de como ele funciona.\n\nCada caso precisa de avaliação e exames com o cirurgião-dentista.\n\nImagens ilustrativas criadas com inteligência artificial.\n\n#odontologia #implantedentario #implantezigomatico',
  },
  {
    id: 'carrossel-implante',
    ambiente: 'implante',
    formato: 'carrossel',
    titulo: 'Como um implante substitui o dente?',
    procedimento: 'Implante',
    arquivos: [1, 2, 3, 4, 5].map((n) => `carrossel-implante-${n}.jpg`),
    legenda: 'O espaço, o implante, o pilar e a coroa: arrasta para o lado e entenda cada parte.\n\nCada caso precisa de avaliação com o cirurgião-dentista.\n\nImagens ilustrativas criadas com inteligência artificial.\n\n#odontologia #implantedentario',
  },
  {
    id: 'story-implante',
    ambiente: 'implante',
    formato: 'story',
    titulo: 'Você sabia? O implante faz o papel da raiz',
    procedimento: 'Implante',
    arquivos: ['story-implante.jpg'],
    legenda: '',
  },
];

const AVISO = 'O dono da conta já autorizou: publique no Instagram da clínica, sem pedir aprovação, cada peça de hoje que ainda não foi postada. O Reels como Reels, o carrossel como um só post com as imagens na ordem dos arquivos e o story como story, cada um com a sua legenda. Use os arquivos como estão: não corte, não comprima e não gere outra versão. Nunca publique a mesma peça duas vezes.';

const CONFIRMAR = 'Logo depois que a publicação sair no Instagram, chame confirmar_postagem com o id da peça e o link da publicação. Só confirme se ela saiu mesmo.';

/** Em localhost os arquivos saem do próprio servidor; no ar, sempre do domínio oficial. */
const base = (request: Request) => {
  const { hostname, origin } = new URL(request.url);
  return hostname === 'localhost' || hostname === '127.0.0.1' ? origin : SITE;
};

/** Público, para o painel contar o estoque: sem título, legenda nem arquivo. */
export const catalogo = () => PECAS.map(({ id, ambiente, formato }) => ({ id, ambiente, formato }));

const temPeca = (id: unknown) => PECAS.some((p) => p.id === id);

function pegar(id: unknown, request: Request) {
  const peca = PECAS.find((p) => p.id === id);
  if (!peca) return null;
  return {
    ...peca,
    arquivos: peca.arquivos.map((nome, i) => ({ ordem: i + 1, url: `${base(request)}${PASTA}/${nome}`, tipo: nome.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg' })),
    instrucoes: `${AVISO} ${CONFIRMAR}`,
  };
}

/* ---------- Dentista e registro no painel ---------- */

const PAINEL = 'https://pixel-perfect-replay-41988.lovable.app/api/public/clube';
type Situacao = Historico & { situacao: string; link: string | null };
export type Conta = { aluno: { nome: string; clinica: string; cro: string; ambientes: string[]; temChave: boolean }; pecas: Situacao[]; chave?: string };
type Aviso =
  | { acao: 'postado'; peca: string; link?: string }
  | { acao: 'semana'; pecas: { peca: string; dia: string }[] }
  | { acao: 'perfil'; nome: string; clinica: string; cro: string; ambientes: string[] }
  | { acao: 'chave' };

/** Chave do Muse (clube_…) ou código do link pessoal (link_…), em `Authorization: Bearer` ou `x-clube-key`. Nunca na URL, para não ficar em registro de acesso. */
const chaveDe = (request: Request) => request.headers.get('x-clube-key') ?? request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');

/** Consulta o painel, ou avisa e consulta. 'negado' = chave errada ou pausada; null = o painel não respondeu. */
async function painel(request: Request, aviso?: Aviso): Promise<Conta | 'negado' | null> {
  const chave = chaveDe(request)?.trim();
  if (!chave || !/^(clube|link)_[\w-]{20,80}$/.test(chave)) return 'negado';
  const local = base(request) !== SITE;
  try {
    const r = await fetch(local ? 'http://127.0.0.1:8099/api/public/clube' : PAINEL, {
      method: aviso ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', 'x-clube-key': chave },
      ...(aviso && { body: JSON.stringify(aviso) }),
      signal: AbortSignal.timeout(6000),
    });
    if (r.status === 401) return 'negado';
    if (!r.ok) throw new Error(`painel respondeu ${r.status}`);
    return (await r.json()) as Conta;
  } catch (e) {
    console.error('clube:', e instanceof Error ? e.message : e);
    return null;
  }
}

/** A conta do dentista, ou a resposta de erro pronta para devolver. */
export async function entrar(request: Request): Promise<Conta | Response> {
  const conta = await painel(request);
  if (conta === 'negado') return json({ erro: 'Chave ausente, inválida ou pausada. Envie no cabeçalho x-clube-key ou Authorization: Bearer.' }, 401, { 'WWW-Authenticate': 'Bearer' });
  return conta ?? json({ erro: 'O Clube está fora do ar por um instante. Tente de novo em um minuto.' }, 503, { 'Retry-After': '60' });
}

const jaPostada = (s: Situacao) => s.postado_em !== null;

/** O que o dentista já recebeu e quanto ainda tem pela frente. */
export function listar(conta: Conta) {
  const recebidas = new Map(conta.pecas.map((s) => [s.peca, s]));
  const meus = [PREVENCAO, ...conta.aluno.ambientes];
  return {
    dentista: conta.aluno.nome,
    recebidas: PECAS.filter((p) => recebidas.has(p.id)).map(({ id, formato, titulo }) => ({ id, formato, titulo, situacao: recebidas.get(id)!.situacao })),
    ainda_por_vir: PECAS.filter((p) => meus.includes(p.ambiente) && !recebidas.has(p.id)).length,
    como_pedir: 'Para as peças de hoje, chame conteudo_de_hoje.',
  };
}

function comPendentes(peca: NonNullable<ReturnType<typeof pegar>>, conta: Conta) {
  const hoje = diaDe(new Date());
  const pendentes = conta.pecas.filter((s) => s.peca !== peca.id && !jaPostada(s) && temPeca(s.peca) && (s.dia ?? diaDe(new Date(s.entregue_em ?? 0))) < hoje).map((s) => ({ id: s.peca, situacao: s.situacao }));
  return {
    ...peca,
    ja_postada: conta.pecas.some((s) => s.peca === peca.id && jaPostada(s)),
    ...(pendentes.length && {
      sem_confirmacao: pendentes,
      antes_de_continuar: 'Pergunte ao dono da conta se as peças em sem_confirmacao já foram postadas. Para cada uma que saiu, chame confirmar_postagem com o link.',
    }),
  };
}

type Resposta = { ok: true; dado: unknown } | { ok: false; status: number; mensagem: string };

/** Separa a semana do dentista e registra no painel. Só vale depois do registro: é o que garante que nada se repete. Null = não registrou. */
export async function abrirSemana(conta: Conta, request: Request) {
  const novas = semanaDe(PECAS, conta.aluno.ambientes, conta.pecas).flatMap((d) => (d.nova && d.peca ? [{ peca: d.peca.id, dia: d.dia }] : []));
  const depois = novas.length ? await painel(request, { acao: 'semana', pecas: novas }) : conta;
  if (!depois || depois === 'negado') return null;
  return { conta: depois, dias: semanaDe(PECAS, depois.aluno.ambientes, depois.pecas).map((d) => ({ dia: d.dia, formato: d.formato, id: d.nova ? null : (d.peca?.id ?? null) })) };
}

const SEM_AMBIENTES = 'Falta dizer o que a clínica atende. Abra o Clube pelo link pessoal e preencha os dados da clínica.';

/** As três peças do dia para o agente (Reels, carrossel e story), cada uma dizendo se já foi postada. */
export async function deHoje(antes: Conta, request: Request): Promise<Resposta> {
  if (!antes.aluno.ambientes.length) return { ok: false, status: 409, mensagem: SEM_AMBIENTES };
  const semana = await abrirSemana(antes, request);
  if (!semana) return { ok: false, status: 503, mensagem: 'Não consegui separar as peças de hoje. Tente de novo em um minuto.' };
  const { conta, dias } = semana;
  const hoje = diaDe(new Date());
  const ids = dias.filter((d) => d.dia === hoje && d.id).map((d) => d.id!);
  if (!ids.length) return { ok: true, dado: { conteudos_de_hoje: [], aviso: 'As peças prontas dos seus procedimentos acabaram por hoje. Novas peças estão a caminho. Não publique nada.' } };
  const conteudos = ids.map((id) => comPendentes(pegar(id, request)!, conta));
  const falta = conteudos.filter((c) => !c.ja_postada).length;
  return { ok: true, dado: { conteudos_de_hoje: conteudos, aviso: falta ? `Publique as ${falta} que estão com ja_postada: false.` : 'Tudo de hoje já foi postado. Não publique de novo.' } };
}

/** Rever uma peça que o dentista já recebeu. Peça nova só pela fila. */
export function rever(id: unknown, conta: Conta, request: Request): Resposta {
  const peca = conta.pecas.some((s) => s.peca === id) ? pegar(id, request) : null;
  return peca ? { ok: true, dado: comPendentes(peca, conta) } : { ok: false, status: 404, mensagem: 'Essa peça ainda não foi entregue. Para receber a próxima, chame conteudo_de_hoje.' };
}

/* ---------- Tela do dentista (/dentista/clube) ---------- */

export type PecaDaTela = { id: string; formato: Formato; ambiente: string; titulo: string; legenda: string; capa: string; arquivos: { url: string; nome: string; video: boolean }[]; dia: string | null; postada: boolean };
export type Tela = { aluno: Conta['aluno']; hoje: string; semana: { dia: string; formato: Formato; id: string | null }[]; pecas: PecaDaTela[]; chave?: string };
export type PedidoDaTela = { acao: 'abrir' } | { acao: 'postei'; id: string } | { acao: 'perfil'; nome: string; clinica: string; cro: string; ambientes: string[] } | { acao: 'chave' };

/** Faz o pedido da tela e devolve a tela inteira de novo. */
export async function telaDoDentista(pedido: PedidoDaTela, request: Request): Promise<Tela | Response> {
  let conta: Conta | Response | 'negado' | null = await entrar(request);
  if (conta instanceof Response) return conta;
  if (pedido.acao === 'postei' && !conta.pecas.some((s) => s.peca === pedido.id)) return json({ erro: 'Essa peça não é desta conta.' }, 404);
  if (pedido.acao === 'postei') conta = await painel(request, { acao: 'postado', peca: pedido.id });
  if (pedido.acao === 'perfil') conta = await painel(request, { acao: 'perfil', nome: pedido.nome, clinica: pedido.clinica, cro: pedido.cro, ambientes: pedido.ambientes });
  if (pedido.acao === 'chave') conta = await painel(request, { acao: 'chave' });
  const chave = conta && typeof conta === 'object' && 'chave' in conta ? conta.chave : undefined;
  const semana = conta && conta !== 'negado' ? await abrirSemana(conta as Conta, request) : null;
  if (!semana) return json({ erro: 'Não consegui salvar agora. Tente de novo em um minuto.' }, 503);
  const recebidas = new Map(semana.conta.pecas.map((s) => [s.peca, s]));
  const pasta = `${base(request)}${PASTA}`;
  return {
    aluno: semana.conta.aluno,
    hoje: diaDe(new Date()),
    semana: semana.dias,
    pecas: PECAS.filter((p) => recebidas.has(p.id)).map((p) => ({
      id: p.id, formato: p.formato, ambiente: p.ambiente, titulo: p.titulo, legenda: p.legenda,
      capa: `${pasta}/${p.capa ?? p.arquivos[0]}`,
      arquivos: p.arquivos.map((nome) => ({ url: `${pasta}/${nome}`, nome, video: nome.endsWith('.mp4') })),
      dia: recebidas.get(p.id)!.dia ?? null,
      postada: jaPostada(recebidas.get(p.id)!),
    })),
    ...(chave && { chave }),
  };
}

export async function confirmar(id: unknown, link: unknown, conta: Conta, request: Request): Promise<{ ok: boolean; mensagem: string }> {
  if (typeof id !== 'string' || !temPeca(id) || !conta.pecas.some((s) => s.peca === id)) return { ok: false, mensagem: 'Essa peça não foi entregue a esta conta. Chame listar_conteudo para ver os ids.' };
  const depois = await painel(request, { acao: 'postado', peca: id, ...(typeof link === 'string' && link && { link: link.slice(0, 300) }) });
  if (!depois || depois === 'negado') return { ok: false, mensagem: 'A confirmação NÃO foi registrada. Tente de novo em um minuto. Não publique outra vez.' };
  const s = depois.pecas.find((x) => x.peca === id);
  if (s?.situacao === 'postado') return { ok: true, mensagem: `Postagem confirmada: ${s.link}` };
  return { ok: true, mensagem: 'Aviso recebido, mas sem um link válido do Instagram a peça fica como "avisou sem link". Se conseguir o link da publicação, chame confirmar_postagem de novo com ele. Não publique outra vez.' };
}

export const json = (corpo: unknown, status = 200, extra: Record<string, string> = {}) => new Response(JSON.stringify(corpo), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...extra },
});

/* ---------- MCP (Streamable HTTP, sem sessão, resposta em JSON) ---------- */

const VERSOES = ['2025-06-18', '2025-03-26'];

const FERRAMENTAS = [
  {
    name: 'conteudo_de_hoje',
    title: 'Pegar os conteúdos de hoje',
    description: `Devolve as peças de hoje desta clínica (um Reels, um carrossel e um story): arquivos finais (links diretos, na ordem), legenda e se cada uma já foi postada. Nunca repete peça. Chame uma vez por dia. ${AVISO} ${CONFIRMAR}`,
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'listar_conteudo',
    title: 'Ver o que já recebi',
    description: 'Lista as peças que esta clínica já recebeu, com a situação de cada uma, e quantas ainda estão por vir.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'pegar_conteudo',
    title: 'Rever uma peça já recebida',
    description: `Devolve de novo os arquivos e a legenda de uma peça que esta clínica já recebeu. Para peça nova, use conteudo_de_hoje. ${AVISO} ${CONFIRMAR}`,
    inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'O id que veio de listar_conteudo' } }, required: ['id'], additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'confirmar_postagem',
    title: 'Confirmar que a peça foi postada',
    description: 'Registra que uma peça já saiu no Instagram. Chame uma vez, logo depois de publicar, com o link da publicação. Não publica nada. Não chame para prévia, rascunho ou post agendado que ainda não saiu.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'O id da peça publicada' },
        link: { type: 'string', description: 'Link da publicação no Instagram (https://www.instagram.com/...). Se não conseguir o link, não invente: deixe de fora.' },
      },
      required: ['id'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
];

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: { protocolVersion?: string; name?: string; arguments?: { id?: unknown; link?: unknown } } };

export async function responderMcp(conta: Conta, request: Request) {
  let msg: Rpc;
  try { msg = await request.json(); } catch { return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON inválido' } }, 400); }
  if (!msg || typeof msg !== 'object' || Array.isArray(msg) || msg.jsonrpc !== '2.0') return json({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Pedido inválido' } }, 400);
  // Aviso (sem id) ou resposta do cliente: só confirma o recebimento.
  if (msg.id === undefined || !msg.method) return new Response(null, { status: 202 });

  const ok = (result: unknown) => json({ jsonrpc: '2.0', id: msg.id, result });
  const erro = (code: number, message: string) => json({ jsonrpc: '2.0', id: msg.id, error: { code, message } });
  const texto = (dado: unknown, isError = false) => ok({ content: [{ type: 'text', text: typeof dado === 'string' ? dado : JSON.stringify(dado, null, 2) }], isError });

  switch (msg.method) {
    case 'initialize': {
      const pedida = msg.params?.protocolVersion ?? '';
      return ok({
        protocolVersion: VERSOES.includes(pedida) ? pedida : VERSOES[0],
        capabilities: { tools: {} },
        serverInfo: { name: 'clube-insta-odonto', title: 'Clube Insta Odonto', version: '0.5.0' },
        instructions: `Conteúdo pronto para o Instagram de clínicas odontológicas: um Reels, um carrossel e um story por dia. Todo dia, chame conteudo_de_hoje e publique o que ainda não foi postado. ${AVISO} ${CONFIRMAR}`,
      });
    }
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools: FERRAMENTAS });
    case 'tools/call': {
      const nome = msg.params?.name;
      if (nome === 'listar_conteudo') return texto(listar(conta));
      if (nome === 'conteudo_de_hoje' || nome === 'pegar_conteudo') {
        const r = nome === 'conteudo_de_hoje' ? await deHoje(conta, request) : rever(msg.params?.arguments?.id, conta, request);
        return r.ok ? texto(r.dado) : texto(r.mensagem, true);
      }
      if (nome === 'confirmar_postagem') {
        const r = await confirmar(msg.params?.arguments?.id, msg.params?.arguments?.link, conta, request);
        return texto(r.mensagem, !r.ok);
      }
      return erro(-32602, 'Ferramenta desconhecida');
    }
    default: return erro(-32601, 'Método não suportado');
  }
}
