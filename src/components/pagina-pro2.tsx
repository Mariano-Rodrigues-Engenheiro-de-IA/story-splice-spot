/* A página branca dos profissionais (9/11/2026), separada da rota em 14/11 para cada nicho testado ter a sua
   página (/estetica, depois /dentista…) com o mesmo checkout de R$ 97, o mesmo pixel e o mesmo vídeo de vendas. */
import { createContext, useContext, useEffect, useState } from 'react';
import { ArrowRight, Loader2, Play, MessageCircle, CalendarPlus, Clapperboard, MonitorPlay, MousePointerClick, Clock, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { VslPlayer } from '@/components/vsl-player';
import { Creator, useReveal } from '@/components/landing-pro';
import { ComeceGratis, ComoFunciona, CustoHoje, Faixas, LinhaDoPreco, Mudou, ProvaSocial, QualIA2, RegraConselho, Saidas, Segure, SubAlemDoBasico, tituloAlemDoBasico } from '@/components/pro2';
import { WhatYouGet } from '@/components/landing-extras';
import { siteConfig } from '@/lib/site-config';
import type { Nicho } from '@/lib/nichos';
import { LogoChatGPT, LogoClaude } from '@/components/marcas-ia';
import { Odometro } from '@/components/odometro';
import { IconeMarca, Marca } from '@/components/marca';
import { cliqueComprar, evento, eventoProprio, linkCheckout } from '@/lib/pixel';

const brlCents = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

/** Checkout e parcela da página. A /pro2 e a /estetica vendem pela Kiwify (siteConfig.pro); a /dentista (9/12) usa o
 *  mesmo checkout da Wiven da página geral, passado pela ficha do nicho (`checkout`). */
const Venda = createContext<{ url: string; parcela: number }>({ url: siteConfig.pro.checkoutUrl, parcela: siteConfig.pro.installmentValue });


function Brand() {
  const m = useContext(Marca);
  if (m.logo) return <a href="#" className="brand brand-logo" aria-label={`${m.nome}, início`}><img src={m.logo} alt={m.nome} /></a>;
  return <a href="#" className="brand" aria-label="Modo Editor, início"><span className="brand-icon"><Play /><span className="brand-dot" /></span>Modo Editor</a>;
}

/** De onde veio o clique de compra (para o pixel): barra fixa, ou a seção onde o botão está. */
function localDoBotao(el: HTMLElement) {
  if (el.closest('.sticky-bar')) return 'barra-fixa';
  const sec = el.closest('section');
  return sec?.id || sec?.className.split(' ').find(c => c && c !== 'section' && c !== 'container') || 'topo';
}

/** Botão de compra. Acima da oferta ele desce até a oferta (a pessoa vê o pacote e a garantia antes de pagar);
 *  só o da oferta e o do fim da página abrem o checkout. */
function PurchaseButton({ label: rotulo, className, destino = 'oferta' }: { label?: string; className?: string; destino?: 'oferta' | 'checkout' }) {
  const venda = useContext(Venda);
  const marca = useContext(Marca);
  const label = rotulo ?? `Quero o ${marca.nome}`;
  const purchaseHref = venda.url || '#oferta';
  // o toque precisa de resposta: o botão afunda e mostra que o pagamento está abrindo
  const [abrindo, setAbrindo] = useState(false);
  useEffect(() => {
    const volta = () => setAbrindo(false); // voltou do checkout pelo botão de voltar
    window.addEventListener('pageshow', volta);
    return () => window.removeEventListener('pageshow', volta);
  }, []);
  if (destino === 'oferta' || !venda.url)
    return <Button asChild variant="purchase" className={`botao-compra ${className ?? ''}`}><a href="#oferta" onClick={e => eventoProprio('IrParaOferta', { local: localDoBotao(e.currentTarget) }, false)}>{label} <ArrowRight /></a></Button>;
  return <Button asChild variant="purchase" className={`botao-compra ${abrindo ? 'is-abrindo' : ''} ${className ?? ''}`}><a href={purchaseHref} onClick={e => { e.currentTarget.href = linkCheckout(e.currentTarget.href); cliqueComprar(localDoBotao(e.currentTarget)); setAbrindo(true); window.setTimeout(() => setAbrindo(false), 8000); }} aria-busy={abrindo}>{abrindo ? <><Loader2 className="botao-girando" /> Abrindo o pagamento…</> : <>{label} <ArrowRight /></>}</a></Button>;
}

/** Botão de compra no meio da página (um a cada duas seções, pra quem já decidiu não ter que rolar até a oferta). */
function CtaMeio() {
  return <div className="cta-meio reveal"><PurchaseButton /></div>;
}

/** Link do WhatsApp para a edição por vídeo (serviço). Conta como Contact no pixel. */
function linkServico() {
  return `https://api.whatsapp.com/send?phone=${siteConfig.whatsapp}&text=${encodeURIComponent(siteConfig.servico.mensagem)}`;
}

function SpinningSeal() {
  const text = '7 DIAS DE GARANTIA • REEMBOLSO TOTAL • ';
  return <div className="spin-seal" aria-label="7 dias de garantia"><svg viewBox="0 0 100 100" className="spin-ring" aria-hidden="true"><defs><path id="seal-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs><circle cx="50" cy="50" r="31" /><text><textPath href="#seal-circle" textLength="238" lengthAdjust="spacing">{text}</textPath></text></svg><span>7</span></div>;
}

/** Logo do WhatsApp numa cor só (Simple Icons, CC0), para o item de suporte da oferta. */
const IconeWhats = () => <svg viewBox="0 0 24 24" aria-hidden="true" className="p2-icone-whats"><path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" /></svg>;
/** Um ícone por item, na ordem da lista abaixo: editor, aulas, gerador, suporte, acesso. */
const offerIcons = [<Clapperboard key="e" />, <MonitorPlay key="a" />, <MousePointerClick key="g" />, <IconeWhats key="w" />, <Clock key="r" />];

/** O ícone segue o assunto do item (cada página tem a sua lista, em outra ordem). */
function iconeDoItem(titulo: string, i: number) {
  if (/whatsapp|suporte/i.test(titulo)) return offerIcons[3];
  if (/toda semana/i.test(titulo)) return <CalendarPlus />;
  if (/^acesso/i.test(titulo)) return offerIcons[4];
  return offerIcons[i];
}

const offerItems = [
  ['Modo Editor: o editor dentro da sua IA', 'Você coloca no ChatGPT ou no Claude uma vez e ele edita todos os seus vídeos.'],
  ['Videoaulas que te guiam do zero', 'Curtas, tela por tela, até o seu primeiro vídeo pronto.'],
  ['Gerador de Pedido', 'Não sabe o que pedir? Clica nas opções e ele escreve o pedido pra você.'],
  ['Suporte no WhatsApp', 'Travou na instalação ou no primeiro vídeo? Você fala com a gente e resolve.'],
  ['Acesso na hora', 'Liberado assim que o pagamento é aprovado. Você precisa de computador e do plano da sua IA.'],
];

function Offer({ itens = offerItems, faixas, iaGratis = false, textos, semDelegar = false }: { itens?: string[][] | undefined; faixas?: string[] | undefined; iaGratis?: boolean; textos?: { topo: string; sub: string; titulo?: [string, string]; ancora?: string; semLancamento?: boolean } | undefined; semDelegar?: boolean }) {
  const venda = useContext(Venda);
  const marca = useContext(Marca);
  const lancamento = !textos?.semLancamento && !!siteConfig.priceAfterLaunch;
  return <section className="section container" id="oferta"><div className="section-heading reveal"><h2>{textos?.titulo ? <>{textos.titulo[0]} <em>{textos.titulo[1]}</em></> : <>Comece <em>hoje.</em></>}</h2><p>{textos?.topo ?? (iaGratis ? 'Pagamento único. Começa com IA grátis. 7 dias de garantia.' : 'Pagamento único. Vídeos sem limite. 7 dias de garantia.')}</p></div>
    <div className="offer border-beam beam-teal"><div className="offer-main"><div className="offer-details"><h3 className="offer-marca"><IconeMarca />{marca.nome}</h3><p>{textos?.sub ?? (iaGratis ? 'Os vídeos da sua clínica feitos com IA, com as aulas pra começar hoje' : 'O editor de vídeo dentro do seu ChatGPT ou Claude, com as aulas pra começar hoje')}</p><ul className="offer-list">{itens.map(([title, copy], i) => <li key={title}>{iconeDoItem(title ?? '', i)}<div><strong>{title}</strong><p>{copy}</p></div></li>)}</ul></div>
      <div className="offer-price">{textos?.ancora && <p className="p2-ancora">{textos.ancora}</p>}<p className="preco-rotulo">{lancamento ? 'Preço de lançamento' : 'Pagamento único'}</p><div className="price"><sup>R$</sup>{textos?.semLancamento ? <span className="p2-preco-fixo">{siteConfig.pro.price}</span> : <Odometro valor={siteConfig.pro.price} de={lancamento ? siteConfig.priceAfterLaunch : siteConfig.pro.price} />}<span className="p2-avista">à vista</span></div><LinhaDoPreco>{venda.parcela > 0 ? <>ou <strong>12x de {brlCents(venda.parcela)}</strong> no cartão</> : 'ou parcelado no cartão'}</LinhaDoPreco><p className="p2-unico">Pagamento único</p><PurchaseButton className="offer-button" destino="checkout" /><span className="fine-print p2-seguro">PIX, cartão ou boleto · <Lock aria-hidden="true" /> Compra segura</span></div></div>
      <div className="guarantee"><SpinningSeal /><div><strong>Garantia de 7 dias</strong><p>Testou e não era pra você? Peça o reembolso dentro de 7 dias e receba tudo de volta.</p></div></div></div>
    <Faixas sempre palavras={faixas} />
    {siteConfig.servico.ativo && siteConfig.whatsapp && !semDelegar && <aside className="delegar reveal"><div><strong>Prefere delegar?</strong><p>A nossa equipe edita pra você. Manda a gravação e recebe pronto.</p></div><a className="delegar-link zap-link" href={linkServico()} target="_blank" rel="noopener noreferrer" onClick={() => { evento('Contact', { content_name: 'Edição por vídeo' }); eventoProprio('Servico_WhatsApp'); }}><MessageCircle size={15} /> Quero delegar</a></aside>}</section>;
}

/** Dúvidas da página que não pede IA paga: nada de plano do ChatGPT/Claude. */
const faqGratis = [
  ['Preciso pagar alguma IA?', 'Não. Você começa com opções gratuitas. Dentro do curso eu também te mostro as opções mais avançadas, pra quando quiser ir além.'],
  ['O que exatamente eu estou comprando?', 'O passo a passo pra criar os vídeos da sua clínica com IA: as videoaulas, o Catálogo de Estilos e o seu primeiro vídeo guiado comigo no WhatsApp.'],
  ['Preciso saber editar vídeo?', 'Não. Você diz o que quer mostrar, em português, e a IA faz. Quem nunca abriu um editor consegue usar.'],
];
const faqItems = [
  ['O que exatamente eu estou comprando?', 'Um treinamento pronto pro seu ChatGPT ou Claude, mais as videoaulas pra colocar ele lá e editar o primeiro vídeo. Depois disso, a sua IA edita os seus vídeos: você grava, manda e pede em português.'],
  ['Preciso saber editar vídeo?', 'Não. Você pede em português e a IA faz a edição. Quem nunca abriu um editor consegue usar.'],
  ['Preciso de computador?', 'Para editar, sim: Mac ou Windows. O celular serve para gravar. Se você só tem celular, a nossa equipe edita pra você.'],
  ['Funciona no ChatGPT e no Claude?', 'Sim, nos dois, no plano pago. Pode ser o plano mais básico.'],
  ['Quanto custa o plano da IA?', 'A partir de US$ 20 por mês, pago direto pra OpenAI ou pra Anthropic. Não tem nenhuma outra mensalidade.'],
  ['Não quero editar. Vocês editam pra mim?', 'Editamos. Você manda a gravação pelo WhatsApp e recebe pronta. O valor é por vídeo e a gente passa na conversa.'],
  ['Como recebo o acesso?', 'O login chega no seu e-mail assim que o pagamento é aprovado. No PIX e no cartão é na hora.'],
  ['E se eu não gostar?', 'Você tem 7 dias de garantia. Pede o reembolso e recebe 100% do valor de volta.'],
];

/** A barra de compra e o WhatsApp só entram depois da esteira de estilos: antes disso cobririam as etiquetas e os títulos. */
function depoisDosEstilos() {
  const e = document.getElementById('exemplos');
  return e ? e.offsetTop + e.offsetHeight - window.innerHeight * 0.6 : 700;
}
function StickyBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let offerVisible = false, fimVisivel = false;
    const offer = document.getElementById('oferta');
    const fim = document.querySelector('.lamp');
    const update = () => setShow(window.scrollY > depoisDosEstilos() && !offerVisible && !fimVisivel);
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.target === offer) { offerVisible = entry.isIntersecting; if (offerVisible) eventoProprio('ViuOferta'); }
      else fimVisivel = entry.isIntersecting;
      update();
    }));
    if (offer) observer.observe(offer);
    if (fim) observer.observe(fim);
    window.addEventListener('scroll', update, { passive: true }); update();
    return () => { observer.disconnect(); window.removeEventListener('scroll', update); };
  }, []);
  const marca = useContext(Marca);
  return <div className={`sticky-bar ${show ? 'on' : ''}`} aria-hidden={!show}><div className="p2-barra-marca"><div><strong>{marca.nome}</strong><p>7 dias de garantia</p></div></div><PurchaseButton label="Quero" className="sticky-button" /></div>;
}

/** WhatsApp de quem veio da página (botão flutuante e "Suporte" do rodapé). O texto é diferente do que chega pelo checkout:
 *  o painel reconhece a frase "Vim pela página do ..." e responde sozinho (modelo "Resposta automática: Vim pela página do ..."). */
const zapDaPagina = (nome: string) => `https://api.whatsapp.com/send?phone=${siteConfig.whatsapp}&text=${encodeURIComponent(`Oi! Vim pela página do ${nome} e tenho uma dúvida.`)}`;

/** Botão flutuante do WhatsApp: logo redondo no canto, para quem ficou com dúvida. */
function WhatsAppButton() {
  // no topo ele ficaria em cima do botão de compra e da linha de garantia: só aparece depois que a pessoa rola um pouco
  const [on, setOn] = useState(false);
  useEffect(() => {
    const ver = () => setOn(window.scrollY > depoisDosEstilos());
    ver(); window.addEventListener('scroll', ver, { passive: true });
    return () => window.removeEventListener('scroll', ver);
  }, []);
  // o balão "Dúvidas?" só aparece na hora da dúvida: quando o topo da oferta e o das dúvidas frequentes passam do meio
  // da tela, uma vez cada, por 4 s (procura as seções a cada rolagem: a página pode redesenhá-las depois de carregar)
  const [balao, setBalao] = useState(false);
  useEffect(() => {
    const vistos = new Set<string>();
    let some = 0;
    const checar = () => {
      for (const id of ['oferta', 'duvidas']) {
        if (vistos.has(id)) continue;
        const r = document.getElementById(id)?.getBoundingClientRect();
        if (r && r.top < window.innerHeight * 0.55 && r.bottom > 0) {
          vistos.add(id);
          window.clearTimeout(some);
          setBalao(true);
          some = window.setTimeout(() => setBalao(false), 4200);
        }
      }
    };
    window.addEventListener('scroll', checar, { passive: true });
    return () => { window.removeEventListener('scroll', checar); window.clearTimeout(some); };
  }, []);
  const marca = useContext(Marca);
  if (!siteConfig.whatsapp) return null;
  const href = zapDaPagina(marca.nome);
  return <a className={`whats zap-link ${on ? 'on' : ''}`} aria-hidden={!on} tabIndex={on ? 0 : -1} href={href} target="_blank" rel="noopener noreferrer" aria-label="Tirar dúvidas no WhatsApp" onClick={() => evento('Contact', { content_name: marca.nome })}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="whats-verde" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#20b038" /><stop offset="1" stopColor="#60d66a" /></linearGradient></defs>
      <path fill="url(#whats-verde)" d="M12.051 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884Z" />
      <path fill="#fff" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
    <span className={`whats-rotulo ${balao && on ? 'on' : ''}`}>Dúvidas?</span>
  </a>;
}

/** Seções fora da tela ficam com as animações de CSS pausadas: o celular não gasta recalculando o que ninguém vê. */
function usePausaForaDaTela() {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(entradas => entradas.forEach(e => e.target.classList.toggle('fora-da-tela', !e.isIntersecting)), { rootMargin: '150px 0px' });
    document.querySelectorAll('main > section, main > div > section, .lamp, footer').forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/** A página sempre abre no topo (no vídeo de vendas), inclusive ao recarregar; os links internos (#oferta, #bonus…)
 *  descem até a seção sem gravar o "#" no endereço, senão recarregar levaria a pessoa direto para lá. */
function useSempreNoTopo() {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (location.hash) { history.replaceState(null, '', location.pathname + location.search); window.scrollTo(0, 0); }
    const aoClicar = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.('a[href^="#"]');
      const href = link?.getAttribute('href');
      if (!href) return;
      e.preventDefault();
      if (href === '#') return window.scrollTo({ top: 0, behavior: 'smooth' });
      document.getElementById(href.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    document.addEventListener('click', aoClicar);
    return () => document.removeEventListener('click', aoClicar);
  }, []);
}

/** A página branca. Na /pro2 o nicho vem do ?p=; cada nicho testado ganha a própria rota (/estetica…) com a ficha dele
 *  em lib/nichos.ts: título, "o conteúdo mudou", estilos, quanto custa hoje, regras e dúvidas do nicho. */
export function PaginaPro2({ nicho, extra, antesGaleria, depoisComo, como, gratis, recebe, exemplos, antesDaProva, ctaDepoisDoGratis, semProva }: { nicho: Nicho; /** 28/12: sem a seção "Quem já faz vídeo com IA comigo" (depoimentos em vídeo e prints); no /dentista ficam só as clínicas */ semProva?: boolean; /** 28/12: seção logo acima dos depoimentos (as clínicas que já usam, no /dentista) */ antesDaProva?: React.ReactNode; /** 28/12: o botão de compra do meio vem DEPOIS da seção do `gratis` (no /dentista: frase, notebook e então o botão) */ ctaDepoisDoGratis?: boolean; /** 28/12: no lugar da esteira de exemplos (a seção precisa ter id="exemplos": a barra de compra usa) */ exemplos?: React.ReactNode; /** seção só desse nicho, logo depois dos estilos */ extra?: React.ReactNode; /** seção do nicho antes da galeria */ antesGaleria?: React.ReactNode; /** seção do nicho depois do "Como funciona" */ depoisComo?: React.ReactNode; /** 19/12: no lugar do "Como funciona" (null = sem ele) */ como?: React.ReactNode; /** 19/12: no lugar do "Qual IA" / "IAs gratuitas" */ gratis?: React.ReactNode; /** 19/12: no lugar do "O que você vai receber" */ recebe?: React.ReactNode }) {
  useReveal();
  usePausaForaDaTela();
  useSempreNoTopo();
  const duvidas = nicho.duvidasTodas ?? [...(nicho.duvida ? [nicho.duvida] : []), ...(nicho.duvidasExtras ?? []), ...(nicho.iaGratis ? [...faqGratis, ...faqItems.filter(([q]) => /delegar|editam|acesso|gostar/i.test(q ?? ""))] : faqItems)];
  const [progress, setProgress] = useState(0);
  // a última palavra do título troca sozinha, como no "Vá treinar / almoçar…" da página geral
  const verbos = nicho.verbos;
  const [verbo, setVerbo] = useState(0);
  useEffect(() => {
    setVerbo(0);
    if (!verbos?.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setVerbo(n => (n + 1) % verbos.length), 2200);
    return () => window.clearInterval(id);
  }, [verbos]);
  useEffect(() => {
    const scroll = () => { const height = document.documentElement.scrollHeight - window.innerHeight; setProgress(height > 0 ? window.scrollY / height : 0); };
    window.addEventListener('scroll', scroll, { passive: true }); scroll();
    return () => window.removeEventListener('scroll', scroll);
  }, []);
  const venda = nicho.checkout ?? { url: siteConfig.pro.checkoutUrl, parcela: siteConfig.pro.installmentValue };
  const marca = nicho.marca ?? { nome: 'Modo Editor' };
  return <Marca.Provider value={marca}><Venda.Provider value={venda}><div className={`page pro pro2 ${nicho.slug ? `nicho-${nicho.slug}` : ''}`}>
    <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} />
    <div className="hero-wrap">
      <header className="site-header container"><Brand />{!nicho.semMenu && <nav className="nav" aria-label="Seções da página"><a href="#exemplos">Exemplos</a><a href="#como-funciona">Como funciona</a><a href="#oferta">Comprar</a></nav>}</header>
      <main>
        <section className="hero" aria-labelledby="hero-title">
          {!nicho.semSelo && <div className="badge"><span className="record-dot" />{nicho.mudou && !nicho.seloIA ? nicho.selo : <>Funciona no ChatGPT <LogoChatGPT /> e no Claude <LogoClaude /></>}</div>}
          <h1 id="hero-title" className="hero-titulo"><span>{nicho.destaque && nicho.titulo[0].includes(nicho.destaque) ? <>{nicho.titulo[0].split(nicho.destaque)[0]}<mark className="hero-destaque">{nicho.destaque}</mark>{nicho.titulo[0].split(nicho.destaque).slice(1).join(nicho.destaque)}</> : nicho.titulo[0]}</span>{verbos?.length ? <span className="hero-linha2">enquanto você <em className="hero-verbo"><span key={verbo}>{verbos[verbo]}</span></em></span> : <em>{nicho.titulo[1]}</em>}</h1>
          <div className="hero-video">{nicho.vsl ? <VslPlayer src={nicho.vsl.src} poster={nicho.vsl.poster} chave={`vsl-posicao:${nicho.vsl.src}`} /> : <VslPlayer src={siteConfig.videos.vsl} poster={siteConfig.videos.vslPoster || undefined} />}</div>
          {!nicho.semCtaTopo && <><div className="hero-cta"><PurchaseButton /></div>
          <p className="purchase-note">Pagamento único · 7 dias de garantia</p></>}
          <p className="hero-copy">{nicho.frase}</p>
        </section>
        <Faixas palavras={nicho.faixas} />
        {nicho.mudou && <Mudou {...nicho.mudou} />}
        {antesGaleria}
        {exemplos ?? (nicho.estilos
          ? <Saidas titulo={<>{nicho.estilos.titulo[0]} <em>{nicho.estilos.titulo[1]}</em></>} itens={nicho.estilos.itens} />
          : <Saidas titulo={tituloAlemDoBasico} sub={<SubAlemDoBasico />} />)}
        {extra}
        {antesDaProva}
        {!semProva && <ProvaSocial prints={[...(nicho.printsAntes ?? []), ...siteConfig.pro.prints.filter(Boolean)]} neutro={!!nicho.depoimentosNeutros} texto={nicho.provaTexto} />}
        {como === undefined ? <ComoFunciona feed={nicho.feed} semIAs={!!nicho.iaGratis} /> : como}
        {depoisComo}
        {!nicho.semSegure && <Segure />}
        {!ctaDepoisDoGratis && <div className="container"><CtaMeio /></div>}
        {nicho.regraTitulo && nicho.regra && <RegraConselho titulo={nicho.regraTitulo} texto={nicho.regra} />}
        {gratis ?? (nicho.iaGratis ? <ComeceGratis /> : <QualIA2 />)}
        {ctaDepoisDoGratis && <div className="container"><CtaMeio /></div>}
        <Creator name={siteConfig.creator.name} photo={siteConfig.creator.photo} cargo={nicho.criador?.cargo} textos={nicho.criador?.textos} />
        {recebe ?? <WhatYouGet suporte niveis={!!nicho.recebe?.niveis} catalogo={nicho.recebe?.catalogo} principal={nicho.recebe?.principal} />}
        {nicho.custo && <CustoHoje {...nicho.custo} preco={siteConfig.pro.price} />}
        <Offer itens={nicho.ofertaItens} faixas={nicho.faixas} iaGratis={!!nicho.iaGratis} textos={nicho.oferta} semDelegar={!!nicho.semDelegar} />
        <section className="section container faq" id="duvidas"><div className="faq-intro reveal"><h2>Dúvidas <em>frequentes.</em></h2></div><Accordion type="single" collapsible className="faq-list">{duvidas.map(([question, answer], i) => <AccordionItem key={question} value={`question-${i}`}><AccordionTrigger>{question}</AccordionTrigger><AccordionContent className="faq-answer">{answer}</AccordionContent></AccordionItem>)}</Accordion></section>
        <section className="lamp"><div className="lamp-light" aria-hidden="true"><span className="lamp-cone left" /><span className="lamp-cone right" /><span className="lamp-glow" /><span className="lamp-line" /></div><div className="lamp-content"><h2 className="p2-fim-titulo"><span>{nicho.fim?.[0] ?? 'Seu próximo vídeo pode sair hoje.'}</span><em>{nicho.fim?.[1] ?? 'A decisão é sua.'}</em></h2><PurchaseButton destino="checkout" /><p className="purchase-note">Pagamento único · 7 dias de garantia</p></div></section>
      </main>
    </div>
    <footer className="footer"><div className="container"><Brand />{!nicho.iaGratis && <p>ChatGPT é uma marca da OpenAI e Claude, da Anthropic. Este produto é independente e não tem vínculo com nenhuma das duas.</p>}<nav className="footer-links" aria-label="Links legais"><a href={siteConfig.legal.termsUrl}>Termos de uso</a>·<a href={siteConfig.legal.privacyUrl}>Política de privacidade</a>·<a className="zap-link" href={zapDaPagina(marca.nome)}>Suporte</a></nav><p className="copyright">© 2026 {marca.nome}</p></div></footer>
    <StickyBar />
    <WhatsAppButton />
  </div></Venda.Provider></Marca.Provider>;
}
