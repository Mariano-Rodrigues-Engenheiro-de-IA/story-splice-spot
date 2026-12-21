/* Clube Insta Odonto: conector de TESTE (21/12/2026). O agente de IA do dentista entra com uma chave, vê o conteúdo do
   mês e recebe os arquivos já com a logo, para publicar no Instagram do próprio dentista depois que ele aprovar.
   Duas portas com a mesma chave: MCP (/api/clube/mcp) e JSON simples (/api/clube/conteudo).
   Aqui fica só o SHA-256 da chave; a chave está em dentista/clube/teste-muse/CHAVE-DO-TESTE.txt (fora do repositório).
   Um cliente só e somente leitura: antes de vender, trocar por uma chave por assinante, no banco. */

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
    instrucoes: AVISO,
  };
}

/** Chave em `Authorization: Bearer` ou `x-clube-key`. Nunca na URL, para não ficar em registro de acesso. */
export async function autorizado(request: Request) {
  const chave = request.headers.get('x-clube-key') ?? request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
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
    description: `Devolve os arquivos finais (links diretos, na ordem) e a legenda de uma peça. ${AVISO}`,
    inputSchema: { type: 'object', properties: { id: { type: 'string', description: 'O id que veio de listar_conteudo', enum: PECAS.map((p) => p.id) } }, required: ['id'], additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
];

type Rpc = { jsonrpc?: string; id?: string | number | null; method?: string; params?: { protocolVersion?: string; name?: string; arguments?: { id?: unknown } } };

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
        serverInfo: { name: 'clube-insta-odonto', title: 'Clube Insta Odonto', version: '0.1.0' },
        instructions: `Conteúdo pronto para o Instagram de clínicas odontológicas. ${AVISO}`,
      });
    }
    case 'ping': return ok({});
    case 'tools/list': return ok({ tools: FERRAMENTAS });
    case 'tools/call': {
      if (msg.params?.name === 'listar_conteudo') return texto({ pecas: listar() });
      if (msg.params?.name === 'pegar_conteudo') {
        const peca = pegar(msg.params.arguments?.id, request);
        return peca ? texto(peca) : texto('Não existe peça com esse id. Chame listar_conteudo.', true);
      }
      return erro(-32602, 'Ferramenta desconhecida');
    }
    default: return erro(-32601, 'Método não suportado');
  }
}
