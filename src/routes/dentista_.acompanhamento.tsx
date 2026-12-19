import { useEffect, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { ArrowUp, CalendarDays, Check, CircleCheck, Clapperboard, Images, MessageCircle, ScanSearch, ShieldCheck, TriangleAlert } from 'lucide-react';
import { BotoesWiven, brl, useVeioDaWiven } from '@/components/clone-oferta';
import { VslPlayer } from '@/components/vsl-player';
import { LogoWhatsApp } from '@/components/marcas-ia';

/* /dentista/acompanhamento (19/12/2026): o upsell de R$ 197 do Insta Odonto (produto "Acompanhamento Insta Odonto" na
   Wiven, id cmxuwd3ms07kt01q28hizawjo, oferta "Upsell 197"). Entra no funil do Insta Odonto no lugar do Modo Clone
   (0 vendas em 26 ofertas até 19/12). A pessoa chega aqui logo depois de pagar, com OCB_FUNNEL_ID no endereço: aí
   aparecem os botões da Wiven (o Sim e o Não moram no mesmo quadro; texto e cor se mudam no painel dela).
   O front é "pega pronto e posta"; aqui é "eu faço junto com você": diagnóstico, vídeos com a marca dele,
   calendário pronto e o WhatsApp do Mariano por 30 dias. Sem promessa de resultado (garantia é de ENTREGA). */
const OFERTA = {
  preco: 197,
  /** O vídeo de vendas que o Mariano vai gravar (roteiro em dentista/upsell-acompanhamento/ROTEIRO-VSL.md).
   *  Vazio = a página mostra a foto dele com o resumo, sem play falso. Quando chegar: '/videos/dentista/vsl-acompanhamento.mp4'. */
  vsl: '' as string,
  vslPoster: '' as string,
  /** Prazos que ele assume com o cliente (mudar aqui muda a página toda). */
  diasDiagnostico: '48 horas',
  diasVideos: '7 dias',
};

export const Route = createFileRoute('/dentista_/acompanhamento')({
  head: () => ({ meta: [
    { title: 'Compra aprovada · Insta Odonto' },
    { name: 'robots', content: 'noindex, nofollow' },
    { name: 'description', content: 'Sua compra do Insta Odonto foi aprovada.' },
  ] }),
  component: Acompanhamento,
});

const V = '/videos/dentista';

function Acompanhamento() {
  const wiven = useVeioDaWiven();
  return <div className="page acomp">
    <div className="acomp-alerta" role="alert"><TriangleAlert aria-hidden="true" /><b>Não feche esta página</b></div>
    <div className="acomp-progresso" role="status">
      <p><CircleCheck aria-hidden="true" /><b>Compra aprovada</b><span>Passo 2 de 3</span></p>
      <div className="acomp-barra" aria-hidden="true"><i className="feito" /><i className="agora" /><i /></div>
    </div>

    <header className="acomp-col acomp-topo" id="oferta">
      <img className="acomp-marca" src="/img/marca/insta-odonto-logo-escuro.webp" width={178} height={40} alt="Insta Odonto" />
      <h1>Seu Insta Odonto já está liberado. <em>Quer que eu faça junto com você?</em></h1>
      <p className="acomp-sub">30 dias de acompanhamento comigo para colocar o Instagram da sua clínica no ar. Só aparece nesta página.</p>
      <Recado />
      <Botoes wiven={wiven} />
    </header>

    <main className="acomp-col">
      <section className="acomp-secao" aria-labelledby="acomp-recebe">
        <h2 id="acomp-recebe">O que você recebe <em>nos 30 dias</em></h2>
        <div className="acomp-itens">
          <Item icone={<ScanSearch />} titulo={`Diagnóstico do seu perfil em até ${OFERTA.diasDiagnostico}`} visual={<Diagnostico />}>
            Eu entro no seu Instagram e olho o que o paciente vê antes de marcar: foto, bio, destaques, link e as últimas postagens. Você recebe a lista do que mudar, na ordem certa.
          </Item>
          <Item icone={<Clapperboard />} titulo="10 vídeos da biblioteca com a sua marca" visual={<VideoComMarca />}>
            Você escolhe 10 vídeos da biblioteca e eu devolvo cada um com a sua logo, o seu WhatsApp e o seu CRO, prontos para postar. Entrega em até {OFERTA.diasVideos}.
          </Item>
          <Item icone={<CalendarDays />} titulo="Calendário de 30 dias, tudo pronto" visual={<Calendario />}>
            O que postar em cada dia: Reels, carrossel e stories, com a legenda escrita. Você abre o calendário, pega o do dia e posta.
          </Item>
          <Item icone={<MessageCircle />} titulo="Meu WhatsApp por 30 dias" visual={<Conversa />}>
            Ficou na dúvida sobre um vídeo, uma legenda ou a bio? Manda para mim. Quem responde sou eu, não um atendente.
          </Item>
          <Item icone={<Images />} titulo="Aulas avançadas de conteúdo para clínica">
            Novas aulas entram na sua área de membros: como montar o perfil que passa confiança e como transformar os vídeos em pedido de avaliação.
          </Item>
        </div>
      </section>

      <section className="acomp-secao" aria-labelledby="acomp-diferenca">
        <h2 id="acomp-diferenca">O Insta Odonto te dá os vídeos. <em>Aqui eu faço junto.</em></h2>
        <div className="acomp-comparar">
          <div><span>O que você já comprou</span><strong>Insta Odonto</strong>
            <ul><li><Check />A biblioteca de vídeos prontos</li><li><Check />As aulas para criar os seus</li><li><Check />Você escolhe e posta sozinho</li></ul></div>
          <div className="destaque"><span>Acompanhamento</span><strong>30 dias comigo</strong>
            <ul><li><Check />Eu analiso o seu perfil</li><li><Check />Os vídeos já saem com a sua marca</li><li><Check />O mês inteiro planejado</li><li><Check />Eu respondo no WhatsApp</li></ul></div>
        </div>
      </section>

      <section className="acomp-secao" aria-labelledby="acomp-como">
        <h2 id="acomp-como">Como <em>funciona</em></h2>
        <ol className="acomp-passos">
          <li><b>1</b><div><strong>Você me manda 3 coisas no WhatsApp</strong><p>O @ do Instagram da clínica, a sua logo e o seu número de CRO. O botão para falar comigo chega no seu e-mail.</p></div></li>
          <li><b>2</b><div><strong>Em até {OFERTA.diasDiagnostico}, o diagnóstico</strong><p>Você recebe o que mudar no perfil, do mais importante para o menos.</p></div></li>
          <li><b>3</b><div><strong>Em até {OFERTA.diasVideos}, os vídeos e o calendário</strong><p>Os 10 vídeos com a sua marca e o plano dos 30 dias. Daí é postar, e eu fico no WhatsApp com você.</p></div></li>
        </ol>
      </section>

      <section className="acomp-secao" aria-labelledby="acomp-duvidas">
        <h2 id="acomp-duvidas">Ficou alguma <em>dúvida?</em></h2>
        <dl className="acomp-faq">
          <div><dt>É mensalidade?</dt><dd>Não. É um pagamento único de {brl(OFERTA.preco)} pelos 30 dias. Não renova sozinho.</dd></div>
          <div><dt>Preciso aparecer nos vídeos?</dt><dd>Não. Os vídeos são os da biblioteca, com a sua marca aplicada. Aparecer é opcional.</dd></div>
          <div><dt>E se eu não tiver logo?</dt><dd>Eu uso o nome da sua clínica numa letra limpa, junto com o WhatsApp e o CRO.</dd></div>
          <div><dt>Os 30 dias começam quando?</dt><dd>No dia em que você me chama no WhatsApp, não no dia da compra.</dd></div>
          <div><dt>E se eu me arrepender?</dt><dd>Você tem 7 dias para pedir o reembolso, sem precisar explicar o motivo.</dd></div>
        </dl>
      </section>

      <section className="acomp-secao acomp-fim" aria-labelledby="acomp-fim">
        <div className="acomp-fim-caixa">
          <img src="/img/marca/insta-odonto-icone.webp" width={48} height={48} alt="" />
          <h2 id="acomp-fim">Acompanhamento Insta Odonto</h2>
          <ul>
            <li><Check />Diagnóstico do perfil em até {OFERTA.diasDiagnostico}</li>
            <li><Check />10 vídeos com a sua logo, WhatsApp e CRO</li>
            <li><Check />Calendário de 30 dias com legenda</li>
            <li><Check />Meu WhatsApp por 30 dias</li>
            <li><Check />Aulas avançadas</li>
          </ul>
          <div className="acomp-preco"><strong>{brl(OFERTA.preco)}</strong><span>pagamento único, sem mensalidade</span></div>
          <a href="#oferta" className="acomp-sobe">Quero o acompanhamento <ArrowUp aria-hidden="true" /></a>
          <p className="acomp-garantia"><ShieldCheck aria-hidden="true" /><span><b>Garantia de entrega:</b> se o diagnóstico não chegar em {OFERTA.diasDiagnostico} ou os vídeos em {OFERTA.diasVideos}, você recebe o dinheiro de volta. E tem 7 dias para pedir o reembolso por qualquer motivo.</span></p>
        </div>
      </section>
    </main>
    <footer className="acomp-rodape">Insta Odonto · Acompanhamento</footer>
  </div>;
}

/** O recado: o vídeo de vendas quando chegar; antes disso, a foto do Mariano com o resumo (nada de play que não toca). */
function Recado() {
  if (OFERTA.vsl) return <div className="acomp-video"><VslPlayer src={OFERTA.vsl} poster={OFERTA.vslPoster || undefined} chave={`vsl-posicao:${OFERTA.vsl}`} aviso={['Seu recado já começou', 'Toque para ouvir']} /></div>;
  return <div className="acomp-foto">
    <img src="/img/mariano.webp" width={820} height={1024} alt="Mariano, criador do Insta Odonto" />
    <div className="acomp-foto-texto">
      <span>Mariano · criador do Insta Odonto</span>
      <ul>
        <li><Check />Diagnóstico do seu perfil</li>
        <li><Check />10 vídeos com a sua marca</li>
        <li><Check />30 dias planejados</li>
        <li><Check />Meu WhatsApp</li>
      </ul>
    </div>
  </div>;
}

/** Os botões: os da Wiven para quem acabou de comprar; fora do funil (visita direta), só o aviso. */
function Botoes({ wiven }: { wiven: boolean | null }) {
  const preco = <p className="acomp-preco-topo">Por <b>{brl(OFERTA.preco)}</b>, pagamento único. Cobrado no mesmo cartão, sem digitar nada de novo.</p>;
  if (wiven === null) return <div className="acomp-botoes-espaco" />;
  if (wiven) return <>{preco}<BotoesWiven evento="Upsell_Acompanhamento" titulo="Sim ou não para o Acompanhamento Insta Odonto" /></>;
  return <>{preco}<p className="acomp-fora">Esta oferta aparece logo depois da compra do Insta Odonto.</p></>;
}

function Item({ icone, titulo, visual, children }: { icone: React.ReactNode; titulo: string; visual?: React.ReactNode; children: React.ReactNode }) {
  return <article className="acomp-item">
    {visual && <div className="acomp-item-visual">{visual}</div>}
    <div className="acomp-item-texto">
      <h3><span aria-hidden="true">{icone}</span>{titulo}</h3>
      <p>{children}</p>
    </div>
  </article>;
}

function Diagnostico() {
  const linhas: [string, boolean][] = [['Foto de perfil', true], ['Bio diz o que você faz e onde', false], ['Link leva direto ao WhatsApp', false], ['Destaques: casos, local, avaliação', false], ['Última postagem há menos de 7 dias', true]];
  return <div className="acomp-diag" aria-hidden="true">
    <div className="acomp-diag-topo"><ScanSearch /><b>Diagnóstico do perfil</b></div>
    <ul>{linhas.map(([t, ok]) => <li key={t} className={ok ? 'ok' : 'muda'}><i>{ok ? '✓' : '!'}</i>{t}</li>)}</ul>
  </div>;
}

/** Um vídeo real da biblioteca com a faixa da marca por cima (a logo dele entra no lugar de "Sua clínica"). */
function VideoComMarca() {
  const [perto, setPerto] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setPerto(true), 1200); return () => window.clearTimeout(t); }, []);
  return <div className="acomp-marca-video" aria-hidden="true">
    <video src={perto ? `${V}/dent-lente-completa.mp4` : undefined} poster={`${V}/dent-lente-completa.webp`} muted loop playsInline autoPlay />
    <div className="acomp-marca-faixa">
      <span className="acomp-marca-logo">SUA<br />CLÍNICA</span>
      <span><LogoWhatsApp className="acomp-zap" />(00) 00000-0000</span>
      <small>CRO 00000</small>
    </div>
  </div>;
}

function Calendario() {
  const tipos = ['R', 'C', 'S'] as const;
  const nome = { R: 'Reels', C: 'Carrossel', S: 'Stories' };
  return <div className="acomp-cal" aria-hidden="true">
    <div className="acomp-cal-legenda">{tipos.map(t => <span key={t} className={`t-${t}`}>{nome[t]}</span>)}</div>
    <div className="acomp-cal-grade">
      {Array.from({ length: 30 }, (_, i) => <i key={i} className={`t-${tipos[(i * 7 + (i >> 2)) % 3]}`}>{i + 1}</i>)}
    </div>
  </div>;
}

function Conversa() {
  return <div className="acomp-zap-card" aria-hidden="true">
    <div className="acomp-zap-topo"><img src="/img/mariano.webp" width={36} height={36} alt="" /><div><strong>Mariano · Insta Odonto</strong><span>online</span></div></div>
    <p className="eu">Mariano, posto esse da lente hoje ou o do clareamento?</p>
    <p className="ele">O da lente hoje, com a legenda que está no calendário. O do clareamento fica para quinta, já está no seu calendário.</p>
  </div>;
}
