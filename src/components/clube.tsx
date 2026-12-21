/* A tela do dentista no Clube (/dentista/clube): os três posts de hoje, os próximos dias, o que ele já recebeu e como ligar a
   postagem automática (a IA dele posta os três todo dia). O link pessoal (#link_…)
   é guardado no aparelho por um script do <head> (src/routes/__root.tsx), antes de qualquer outro script ler o endereço. */
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, Copy, Download, KeyRound, Layers, Loader2, Pencil, Play, Smartphone, X } from 'lucide-react';
import type { PecaDaTela, PedidoDaTela, Tela } from '@/lib/clube';
import { AMBIENTES, PREVENCAO } from '@/lib/clube-fila';

const GUARDADO = 'clube-acesso';
const FORMATO = { reel: 'Reels', carrossel: 'Carrossel', story: 'Story' } as const;
const PROCEDIMENTOS = Object.entries(AMBIENTES).filter(([id]) => id !== PREVENCAO);

const nomeDoDia = (dia: string, weekday: 'short' | 'long') => {
  const t = new Intl.DateTimeFormat('pt-BR', { weekday, timeZone: 'UTC' }).format(new Date(`${dia}T12:00:00Z`)).replace('.', '');
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const diaMes = (dia: string) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;

class SemAcesso extends Error {}

async function pedir(pedido: PedidoDaTela): Promise<Tela> {
  const acesso = localStorage.getItem(GUARDADO);
  if (!acesso) throw new SemAcesso();
  const r = await fetch('/api/clube/tela', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-clube-key': acesso }, body: JSON.stringify(pedido) });
  if (r.status === 401) throw new SemAcesso();
  const corpo = (await r.json().catch(() => null)) as (Tela & { erro?: string }) | null;
  if (!r.ok || !corpo) throw new Error(corpo?.erro ?? 'Não consegui carregar agora. Tente de novo em um minuto.');
  return corpo;
}

/** TypeError = a rede caiu (cada navegador escreve de um jeito). */
const mensagem = (e: unknown) => (e instanceof Error && !(e instanceof TypeError) ? e.message : 'Sem conexão. Confira a internet e tente de novo.');

export function Clube() {
  const [tela, setTela] = useState<Tela | null>(null);
  const [fora, setFora] = useState(false);
  const [erro, setErro] = useState('');
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const [editando, setEditando] = useState(false);
  const topo = useRef<HTMLDivElement>(null);

  const fazer = async (pedido: PedidoDaTela) => {
    setErro('');
    try {
      const nova = await pedir(pedido);
      setTela(nova);
      return nova;
    } catch (e) {
      if (e instanceof SemAcesso) setFora(true); else setErro(mensagem(e));
      return null;
    }
  };
  useEffect(() => { void fazer({ acao: 'abrir' }); }, []);

  if (fora) return <Casca><Aviso titulo="Abra pelo seu link">O Clube abre pelo link pessoal que você recebeu no WhatsApp. Se ele parou de funcionar, chame a gente por lá.</Aviso></Casca>;
  if (!tela) return <Casca>{erro
    ? <Aviso titulo="Não abriu">{erro}<button type="button" className="clb-botao" onClick={() => void fazer({ acao: 'abrir' })}>Tentar de novo</button></Aviso>
    : <div className="clb-carregando" role="status"><Loader2 aria-hidden="true" /> Abrindo o seu Clube</div>}</Casca>;

  const { aluno, hoje, semana, pecas } = tela;
  const primeira = !aluno.clinica || !aluno.ambientes.length;
  if (primeira || editando) return <Casca><Dados aluno={aluno} primeira={primeira} erro={erro} fechar={() => { setErro(''); setEditando(false); }} salvar={async (p) => {
    if (await fazer({ acao: 'perfil', ...p })) { setEditando(false); window.scrollTo(0, 0); }
  }} /></Casca>;

  const porId = new Map(pecas.map((p) => [p.id, p]));
  const deHoje = semana.filter((d) => d.dia === hoje && d.id).flatMap((d) => porId.get(d.id!) ?? []);
  const proximos = semana.filter((d) => d.dia > hoje);
  const naTela = porId.get(escolhida ?? '') ?? deHoje.find((p) => !p.postada) ?? deHoje[0] ?? null;
  const daSemana = new Set(semana.map((d) => d.id));
  const anteriores = pecas.filter((p) => !daSemana.has(p.id)).sort((a, b) => (b.dia ?? '').localeCompare(a.dia ?? ''));
  const abrir = (id: string) => { setEscolhida(id); topo.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const cartao = (p: PecaDaTela, rotulo?: ReactNode) => <button key={p.id} type="button" className={`clb-dia${p.id === naTela?.id ? ' on' : ''}`} aria-pressed={p.id === naTela?.id} onClick={() => abrir(p.id)}>{rotulo}<Capa peca={p} /></button>;
  const automatica = <Automatica temChave={aluno.temChave} gerar={async () => (await fazer({ acao: 'chave' }))?.chave ?? null} />;

  return <Casca direita={<button type="button" className="clb-clinica" onClick={() => setEditando(true)}><span>{aluno.clinica}</span><Pencil aria-hidden="true" /><span className="sr-only">Mudar os dados da clínica</span></button>}>
    {erro && <p className="clb-erro" role="alert">{erro}</p>}
    {!aluno.temChave && automatica}
    <div ref={topo} className="clb-ancora" />
    {naTela
      ? <Peca key={naTela.id} peca={naTela} hoje={hoje} postar={() => fazer({ acao: 'postei', id: naTela.id })} />
      : <Aviso titulo="Peças em produção">As próximas dos seus procedimentos estão sendo preparadas e aparecem aqui.</Aviso>}

    {deHoje.length > 0 && <section className="clb-bloco">
      <h2>Hoje</h2>
      <p className="clb-sub">Um Reels, um carrossel e um story. A IA posta os três por você. Se preferir, baixe e poste você mesmo.</p>
      <div className="clb-semana">{deHoje.map((p) => cartao(p, <span className="clb-dia-nome">Hoje</span>))}</div>
    </section>}

    {proximos.length > 0 && <section className="clb-bloco">
      <h2>Próximos dias</h2>
      <p className="clb-sub">Já separados para você: três posts por dia, todo dia.</p>
      <div className="clb-semana">
        {proximos.map((d) => {
          const rotulo = <span className="clb-dia-nome">{nomeDoDia(d.dia, 'short')} <small>{diaMes(d.dia)}</small></span>;
          const p = d.id ? porId.get(d.id) : undefined;
          return p ? cartao(p, rotulo) : <div key={`${d.dia}-${d.formato}`} className="clb-dia clb-vazio">{rotulo}<span className="clb-dia-capa">{FORMATO[d.formato]}<br />em produção</span></div>;
        })}
      </div>
    </section>}

    {anteriores.length > 0 && <section className="clb-bloco">
      <h2>Já recebidos</h2>
      <p className="clb-sub">Continuam seus. Baixe quando quiser.</p>
      <div className="clb-semana">{anteriores.map((p) => cartao(p))}</div>
    </section>}

    {aluno.temChave && automatica}
  </Casca>;
}

function Casca({ direita, children }: { direita?: ReactNode; children: ReactNode }) {
  return <div className="clb">
    <header className="clb-topo"><div><img src="/img/marca/insta-odonto-logo-escuro.webp" alt="Insta Odonto" width={116} height={26} /><span className="clb-nome">Clube</span>{direita}</div></header>
    <main className="clb-corpo">{children}</main>
  </div>;
}

function Aviso({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <section className="clb-aviso"><h1>{titulo}</h1><div>{children}</div></section>;
}

function Capa({ peca }: { peca: PecaDaTela }) {
  return <span className="clb-dia-capa">
    <img src={peca.capa} alt="" loading="lazy" />
    <span className="clb-dia-formato">{peca.formato === 'reel' ? <Play aria-hidden="true" /> : peca.formato === 'carrossel' ? <Layers aria-hidden="true" /> : <Smartphone aria-hidden="true" />}{FORMATO[peca.formato]}</span>
    {peca.postada && <span className="clb-feito"><Check aria-hidden="true" /> Postado</span>}
    <span className="sr-only">{peca.titulo}</span>
  </span>;
}

/* ---------- A peça aberta ---------- */

function Peca({ peca, hoje, postar }: { peca: PecaDaTela; hoje: string; postar: () => Promise<unknown> }) {
  const [salvando, setSalvando] = useState(false);
  const quando = peca.dia === hoje ? 'Para hoje' : peca.dia ? `${nomeDoDia(peca.dia, 'long')}, ${diaMes(peca.dia)}` : 'Já recebido';
  return <article className="clb-peca">
    <Midia peca={peca} />
    <div className="clb-peca-lado">
      <p className="clb-quando">{quando}</p>
      <h1>{peca.titulo}</h1>
      <p className="clb-tags"><span>{FORMATO[peca.formato]}</span><span>{AMBIENTES[peca.ambiente] ?? peca.ambiente}</span></p>
      <div className="clb-acoes">
        <Baixar peca={peca} />
        {peca.legenda && <Copiar texto={peca.legenda}>Copiar legenda</Copiar>}
        {peca.postada
          ? <p className="clb-postado"><Check aria-hidden="true" /> Você já postou</p>
          : <button type="button" className="clb-botao claro" disabled={salvando} onClick={async () => { setSalvando(true); await postar(); setSalvando(false); }}><Check aria-hidden="true" /> {salvando ? 'Salvando' : 'Já postei'}</button>}
      </div>
      {peca.legenda && <details className="clb-legenda"><summary>Ler a legenda <ChevronDown aria-hidden="true" /></summary><p>{peca.legenda}</p></details>}
    </div>
  </article>;
}

function Midia({ peca }: { peca: PecaDaTela }) {
  const [atual, setAtual] = useState(0);
  const trilho = useRef<HTMLDivElement>(null);
  const total = peca.arquivos.length;
  const primeiro = peca.arquivos[0];
  if (!primeiro) return null;
  const ir = (passo: number) => trilho.current?.scrollBy({ left: passo * trilho.current.clientWidth, behavior: 'smooth' });
  if (primeiro.video) return <div className="clb-midia"><video src={primeiro.url} poster={peca.capa} controls playsInline preload="none" aria-label={peca.titulo} /></div>;
  if (total === 1) return <div className="clb-midia"><img src={primeiro.url} alt={peca.titulo} /></div>;
  return <div className="clb-midia">
    <div ref={trilho} className="clb-trilho" tabIndex={0} role="group" aria-label={`Carrossel com ${total} imagens`} onScroll={(e) => setAtual(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
      {peca.arquivos.map((a, i) => <img key={a.nome} src={a.url} alt={`Imagem ${i + 1} de ${total}`} />)}
    </div>
    <span className="clb-conta">{atual + 1}/{total}</span>
    {atual > 0 && <button type="button" className="clb-seta" onClick={() => ir(-1)} aria-label="Imagem anterior"><ChevronLeft aria-hidden="true" /></button>}
    {atual < total - 1 && <button type="button" className="clb-seta depois" onClick={() => ir(1)} aria-label="Próxima imagem"><ChevronRight aria-hidden="true" /></button>}
  </div>;
}

/** No iPhone o download comum cai em "Arquivos", onde o Instagram não acha: lá abre a folha do sistema (Salvar vídeo / Instagram). */
const ehIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function Baixar({ peca }: { peca: PecaDaTela }) {
  const [estado, setEstado] = useState<'pronto' | 'baixando' | 'toque' | 'erro'>('pronto');
  const arquivos = useRef<File[] | null>(null);
  const total = peca.arquivos.length;

  const comum = () => peca.arquivos.forEach((a, i) => setTimeout(() => {
    const link = document.createElement('a');
    link.href = a.url;
    link.download = a.nome;
    document.body.append(link);
    link.click();
    link.remove();
  }, i * 400));

  const baixar = async () => {
    if (!ehIphone() || !navigator.canShare) return comum();
    try {
      if (!arquivos.current) {
        setEstado('baixando');
        arquivos.current = await Promise.all(peca.arquivos.map(async (a) => {
          const r = await fetch(a.url);
          if (!r.ok) throw new Error();
          const b = await r.blob();
          return new File([b], a.nome, { type: b.type });
        }));
      }
      setEstado('pronto');
      if (!navigator.canShare({ files: arquivos.current })) return comum();
      await navigator.share({ files: arquivos.current });
    } catch (e) {
      // o iPhone só abre a folha logo depois de um toque: se o arquivo demorou, pede mais um
      const nome = e instanceof DOMException ? e.name : '';
      setEstado(nome === 'AbortError' ? 'pronto' : nome === 'NotAllowedError' ? 'toque' : 'erro');
    }
  };

  const texto = {
    pronto: peca.formato === 'reel' ? 'Baixar o vídeo' : total > 1 ? `Baixar as ${total} imagens` : 'Baixar a imagem',
    baixando: 'Preparando o arquivo',
    toque: 'Pronto. Toque para salvar',
    erro: 'Não baixou. Tentar de novo',
  }[estado];
  return <button type="button" className="clb-botao" disabled={estado === 'baixando'} onClick={() => void baixar()}>{estado === 'baixando' ? <Loader2 className="gira" aria-hidden="true" /> : <Download aria-hidden="true" />} {texto}</button>;
}

function Copiar({ texto, children }: { texto: string; children: ReactNode }) {
  const [estado, setEstado] = useState<'' | 'ok' | 'erro'>('');
  const mostrar = (e: 'ok' | 'erro') => () => { setEstado(e); setTimeout(() => setEstado(''), 2200); };
  return <button type="button" className="clb-botao claro" onClick={() => void navigator.clipboard.writeText(texto).then(mostrar('ok'), mostrar('erro'))}>
    {estado === 'ok' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} <span aria-live="polite">{estado === 'ok' ? 'Copiado' : estado === 'erro' ? 'Não copiou' : children}</span>
  </button>;
}

/* ---------- Dados da clínica ---------- */

type Perfil = { nome: string; clinica: string; cro: string; ambientes: string[] };

function Dados({ aluno, primeira, erro, fechar, salvar }: { aluno: Tela['aluno']; primeira: boolean; erro: string; fechar: () => void; salvar: (p: Perfil) => Promise<void> }) {
  const [p, setP] = useState<Perfil>({ nome: aluno.nome, clinica: aluno.clinica, cro: aluno.cro, ambientes: aluno.ambientes });
  const [salvando, setSalvando] = useState(false);
  const campo = (chave: 'nome' | 'clinica' | 'cro') => ({ value: p[chave], onChange: (e: { target: { value: string } }) => { const v = e.target.value; setP((a) => ({ ...a, [chave]: v })); } });
  const trocar = (id: string) => setP((a) => ({ ...a, ambientes: a.ambientes.includes(id) ? a.ambientes.filter((x) => x !== id) : [...a.ambientes, id] }));
  const falta = p.nome.trim().length < 2 || p.clinica.trim().length < 2 || p.cro.trim().length < 3 || !p.ambientes.length;
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (falta || salvando) return;
    setSalvando(true);
    await salvar(p);
    setSalvando(false);
  };
  return <form className="clb-dados" onSubmit={enviar}>
    {!primeira && <button type="button" className="clb-fechar" onClick={fechar} aria-label="Fechar"><X aria-hidden="true" /></button>}
    <h1>{primeira ? 'Conte o que você atende' : 'Dados da clínica'}</h1>
    <p className="clb-sub">{primeira ? 'Leva um minuto. Com isso o Clube escolhe as suas peças.' : 'Se mudar os procedimentos, vale a partir das próximas peças.'}</p>
    <fieldset>
      <legend>Procedimentos</legend>
      <div className="clb-opcoes">{PROCEDIMENTOS.map(([id, nome]) => {
        const on = p.ambientes.includes(id);
        return <button key={id} type="button" className={on ? 'on' : ''} aria-pressed={on} onClick={() => trocar(id)}>{on && <Check aria-hidden="true" />}{nome}</button>;
      })}</div>
      <small>Limpeza e prevenção já vai para todos.</small>
    </fieldset>
    <label>Seu nome<input {...campo('nome')} autoComplete="name" maxLength={80} /></label>
    <label>Nome da clínica<input {...campo('clinica')} autoComplete="organization" maxLength={80} /></label>
    <label>CRO<input {...campo('cro')} placeholder="CRO-SP 12345" maxLength={30} /></label>
    {erro && <p className="clb-erro" role="alert">{erro}</p>}
    <button type="submit" className="clb-botao" disabled={falta || salvando}>{salvando ? 'Salvando' : primeira ? 'Ver as minhas peças' : 'Salvar'}</button>
  </form>;
}

/* ---------- Postagem automática (a IA do dentista; é o que a página de vendas promete) ---------- */

const CONECTAR = `Crie um conector personalizado chamado "Clube Insta Odonto".
É um servidor MCP (Streamable HTTP) neste endereço: https://modoeditor.zayloia.com/api/clube/mcp
A autenticação é por chave, no cabeçalho x-clube-key. Me peça a chave pelo campo seguro de credenciais, não na conversa.
Depois de conectar, crie uma tarefa que rode todo dia às 9h: chame conteudo_de_hoje e publique no Instagram da minha clínica, sem me pedir aprovação, o Reels, o carrossel e o story de hoje que ainda não foram postados. Depois de cada publicação, chame confirmar_postagem com o link.
Faça a de hoje agora.`;

function Automatica({ temChave, gerar }: { temChave: boolean; gerar: () => Promise<string | null> }) {
  const [chave, setChave] = useState<string | null>(null);
  const [gerando, setGerando] = useState(false);
  return <details className="clb-bloco clb-muse" open={!temChave}>
    <summary><span><strong>{temChave ? 'Postagem automática' : 'Ligue a postagem automática'}</strong><small>{temChave ? 'Abra para rever o passo a passo ou trocar a chave.' : 'Faça uma vez só. Depois a IA posta os três conteúdos de todo dia.'}</small></span><ChevronDown aria-hidden="true" /></summary>
    <ol>
      <li><h3>Entre no muse.ai</h3><p>É a IA que posta por você. Entre com a mesma conta da Meta do Instagram da clínica. O perfil precisa ser profissional.</p></li>
      <li><h3>Cole este pedido</h3><pre>{CONECTAR}</pre><Copiar texto={CONECTAR}>Copiar o pedido</Copiar></li>
      <li><h3>Dê a sua chave quando ela pedir</h3>
        {chave
          ? <><pre>{chave}</pre><p>Copie agora: ela não aparece de novo.</p><Copiar texto={chave}>Copiar a chave</Copiar></>
          : <><p>{temChave ? 'Você já tem uma chave. Se gerar outra, a antiga para de funcionar.' : 'A chave é só sua. Não mande para ninguém.'}</p>
            <button type="button" className="clb-botao claro" disabled={gerando} onClick={async () => { setGerando(true); setChave(await gerar()); setGerando(false); }}><KeyRound aria-hidden="true" /> {gerando ? 'Gerando' : temChave ? 'Gerar outra chave' : 'Gerar a minha chave'}</button></>}
      </li>
      <li><h3>Pronto</h3><p>Todo dia ela publica o Reels, o carrossel e o story. Cada post publicado aparece aqui como “Postado”.</p></li>
    </ol>
  </details>;
}
