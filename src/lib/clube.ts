/* Clube Insta Odonto: conector de TESTE (21/12/2026). O agente de IA do dentista entra com uma chave, vê o conteúdo do
   mês e recebe os arquivos já com a logo, para publicar no Instagram do próprio dentista depois que ele aprovar.
   Duas portas com a mesma chave: MCP (/api/clube/mcp) e JSON simples (/api/clube/conteudo).
   Aqui fica só o SHA-256 da chave; a chave está em dentista/clube/teste-muse/CHAVE-DO-TESTE.txt (fora do repositório).
   Cada entrega e cada postagem confirmada vai para o painel (infoprodutos, /api/public/clube), que tem o banco.
   Um cliente só: antes de vender, trocar por uma chave por assinante, no banco. */

const HASH_DA_CHAVE = 'cdca98b54f350878599055c824036ea324f66632f61f03eee8536c2390c2f21f';
const SITE = 'https://modoeditor.zayloia.com';
const PASTA = '/clube/teste-5422dec6411c6f71';

type Peca = { id: string; formato: 'reel' | 'carrossel' | 'story'; titulo: string; procedimento: string; arquivos: string[]; legenda: string };

const PECAS: Peca[] = [
  {
    id: 'reel-implante-zigomatico',
    formato: 'reel',
    titulo: 'Como funciona o implante zigomático',
    procedimento: 'Implante zigomático',
    arquivos: ['reel-implante-zigomatico.mp4'],
    legenda: 'Você já ouviu falar em implante zigomático?\n\nNo vídeo, o passo a passo de como ele funciona.\n\nCada caso precisa de avaliação e exames com o cirurgião-dentista.\n\nImagens ilustrativas criadas com inteligência artificial.\n\n#odontologia #implantedentario #implantezigomatico',
  },
  {
    id: 'carrossel-implante',
    formato: 'carrossel',
    titulo: 'Como um implante substitui o dente?',
    procedimento: 'Implante',
    arquivos: [1, 2, 3, 4, 5].map((n) => `carrossel-implante-${n}.jpg`),
    legenda: 'O espaço, o implante, o pilar e a coroa: arrasta para o lado e entenda cada parte.\n\nCada caso precisa de avaliação com o cirurgião-dentista.\n\nImagens ilustrativas criadas com inteligência artificial.\n\n#odontologia #implantedentario',
  },
  {
    id: 'story-implante',
    formato: 'story',
    titulo: 'Você sabia? O implante faz o papel da raiz',
    procedimento: 'Implante',
    arquivos: ['story-implante.jpg'],
    legenda: '',
  },
];

const AVISO = 'Mostre a prévia e a legenda ao dono da conta e só publique depois que ele aprovar esta peça. Use os arquivos como estão: não corte, não comprima e não gere outra versão.';

const CONFIRMAR = 'Logo depois que a publicação sair no Instagram, chame confirmar_postagem com o id da peça e o link da publicação. Só confirme se ela saiu mesmo.';

/** Em localhost os arquivos saem do próprio servidor; no ar, sempre do domínio oficial. */
const base = (request: Request) => {
  const { hostname, origin } = new URL(request.url);
  return hostname === 'localhost' || hostname === '127.0.0.1' ? origin : SITE;
};

export const listar = () => PECAS.map(({ id, formato, titulo, procedimento, arquivos }) => ({ id, formato, titulo, procedimento, quantidade_de_arquivos: arquivos.length }));

export function pegar(id: unknown, request: Request) {
  const peca = PECAS.find((p) => p.id === id);
  if (!peca) return null;
  return {
    ...peca,
    arquivos: peca.arquivos.map((nome, i) => ({ ordem: i + 1, url: `${base(request)}${PASTA}/${nome}`, tipo: nome.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg' })),
    instrucoes: `${AVISO} ${CONFIRMAR}`,
  };
}

/* ---------- Registro no painel ---------- */

const PAINEL = 'https://pixel-perfect-replay-41988.lovable.app/api/public/clube';
type Situacao = { peca: string; situacao: string; link: string | null };

/** Avisa o painel (ou só consulta, sem `aviso`). Null = o painel não respondeu: quem chama decide o que fazer. */
async function painel(request: Request, aviso?: { acao: 'entregue' | 'postado'; peca: string; link?: string }): Promise<Situacao[] | null> {
  const local = base(request) !== SITE;
  try {
    const r = await fetch(local ? 'http://127.0.0.1:8099/api/public/clube' : PAINEL, {
      method: aviso ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', 'x-clube-key': chaveDe(request) ?? '' },
      ...(aviso && { body: JSON.stringify(aviso) }),
      signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) throw new Error(`painel respondeu ${r.status}`);
    return ((await r.json()) as { pecas: Situacao[] }).pecas;
  } catch (e) {
    console.error('clube:', e instanceof Error ? e.message : e);
    return null;
  }
}

/** A entrega nunca falha por causa do registro: o dentista recebe a peça mesmo com o painel fora do ar. */
export async function entregar(id: unknown, request: Request) {
  const peca = pegar(id, request);
  if (!peca) return null;
  const situacoes = await painel(request, { acao: 'entregue', peca: peca.id });
  const pendentes = (situacoes ?? []).filter((s) => s.peca !== peca.id && s.situacao !== 'postado').map((s) => ({ id: s.peca, situacao: s.situacao }));
  return {
    ...peca,
    ja_postada: situacoes?.some((s) => s.peca === peca.id && s.situacao === 'postado') ?? null,
    entrega_registrada: situacoes !== null,
    ...(pendentes.length && {
      sem_confirmacao: pendentes,
      antes_de_continuar: 'Pergunte ao dono da conta se as peças em sem_confirmacao já foram postadas. Para cada uma que saiu, chame confirmar_postagem com o link.',
    }),
  };
}

export async function confirmar(id: unknown, link: unknown, request: Request): Promise<{ ok: boolean; mensagem: string }> {
  const peca = PECAS.find((p) => p.id === id);
  if (!peca) return { ok: false, mensagem: 'Não existe peça com esse id. Chame listar_conteudo.' };
  const situacoes = await painel(request, { acao: 'postado', peca: peca.id, ...(typeof link === 'string' && link && { link: link.slice(0, 300) }) });
  if (!situacoes) return { ok: false, mensagem: 'A confirmação NÃO foi registrada. Tente de novo em um minuto. Não publique outra vez.' };
  const s = situacoes.find((x) => x.peca === peca.id);
  if (s?.situacao === 'postado') return { ok: true, mensagem: `Postagem confirmada: ${s.link}` };
  return { ok: true, mensagem: 'Aviso recebido, mas sem um link válido do Instagram a peça fica como "avisou sem link". Se conseguir o link da publicação, chame confirmar_postagem de novo com ele. Não publique outra vez.' };
}

const chaveDe = (request: Request) => request.headers.get('x-clube-key') ?? request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');

/** Chave em `Authorization: Bearer` ou `x-clube-key`. Nunca na URL, para não ficar em registro de acesso. */
export async function autorizado(request: Request) {
  const chave = chaveDe(request);
  if (!chave) return false;
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(chave.trim())));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('') === HASH_DA_CHAVE;
}

export const json = (corpo: unknown, status = 200, extra: Record<string, string> = {}) => new Response(JSON.stringify(corpo), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...extra },
});

export const semChave = () => json({ erro: 'Chave ausente ou inválida. Envie no cabeçalho x-clube-key ou Authorization: Bearer.' }, 401, { 'WWW-Authenticate': 'Bearer' });

/* ---------- MCP (Streamable HTTP, sem sessão, resposta em JSON) ---------- */

const VERSOES = ['2025-06-18', '2025-03-26'];

const FERRAMENTAS = [
  {
    name: 'listar_conteudo',
    title: 'Listar o conteúdo do mês',
    description: 'Lista os Reels, carrosséis e stories prontos para a clínica, com o id de cada um.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'pegar_conteudo',
    title: 'Pegar uma peça pronta',
    description: `Devolve os arquivos finais (links diretos, na ordem) e a legenda de uma peça. ${AVISO} ${CONFIRMAR}`,
    inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'O id que veio de listar_conteudo', enum: PECAS.map((p) => p.id) } }, required: ['id'], additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'confirmar_postagem',
    title: 'Confirmar que a peça foi postada',
    description: 'Registra que uma peça já saiu no Instagram. Chame uma vez, logo depois de publicar, com o link da publicação. Não publica nada. Não chame para prévia, rascunho ou post agendado que ainda não saiu.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'O id da peça publicada', enum: PECAS.map((p) => p.id) },
        link: { type: 'string', description: 'Link da publicação no Instagram (https://www.instagram.com/...). Se não conseguir o link, não invente: deixe de fora.' },
      },
      required: ['id'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
];

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: { protocolVersion?: string; name?: string; arguments?: { id?: unknown; link?: unknown } } };

export async function responderMcp(request: Request) {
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
        serverInfo: { name: 'clube-insta-odonto', title: 'Clube Insta Odonto', version: '0.2.0' },
        instructions: `Conteúdo pronto para o Instagram de clínicas odontológicas. ${AVISO} ${CONFIRMAR}`,
      });
    }
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools: FERRAMENTAS });
    case 'tools/call': {
      if (msg.params?.name === 'listar_conteudo') return texto({ pecas: listar() });
      if (msg.params?.name === 'pegar_conteudo') {
        const peca = await entregar(msg.params.arguments?.id, request);
        return peca ? texto(peca) : texto('Não existe peça com esse id. Chame listar_conteudo.', true);
      }
      if (msg.params?.name === 'confirmar_postagem') {
        const r = await confirmar(msg.params.arguments?.id, msg.params.arguments?.link, request);
        return texto(r.mensagem, !r.ok);
      }
      return erro(-32602, 'Ferramenta desconhecida');
    }
    default: return erro(-32601, 'Método não suportado');
  }
}
