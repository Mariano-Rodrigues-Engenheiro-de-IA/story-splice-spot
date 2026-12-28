import { useEffect, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { TriangleAlert } from 'lucide-react';
import { BotoesWiven, useVeioDaWiven } from '@/components/clone-oferta';
import { VslPlayer } from '@/components/vsl-player';
import { eventoProprio } from '@/lib/pixel';

/* /dentista/automatico (27/12/2026): o upsell do Insta Odonto, "Insta Odonto no Automático" (R$ 67 no lançamento; o preço
   sobe conforme vender). Entrou no lugar do Acompanhamento, no MESMO produto da Wiven (cmxuwd3ms07kt01q28hizawjo, etapa 2
   do funil). A página continua sendo SÓ o vídeo (decisão dele, 19/12): faixa de atenção, vídeo e botões da Wiven.
   O vídeo não fala o número do preço nem o nome da ferramenta (diz "a nova IA da Meta"), mas
   diz que o preço de lançamento só vale nesta página: na área de membros é R$ 97 (o WhatsApp logo após a compra também é R$ 67, decisão dele). /dentista/acompanhamento redireciona para cá.
   Fonte do vídeo: D:/aulas-novas/automatico (vsl2.html, textos_v2.py). */
const OFERTA = {
  /** O vídeo de vendas. Vazio = os botões aparecem direto (para não travar o funil enquanto o vídeo não chega). */
  vsl: '/videos/dentista/vsl-automatico-2.mp4' as string,
  vslPoster: '/videos/dentista/vsl-automatico.webp' as string,
  /** Segundo do vídeo em que ele começa a contar o que vem no produto ("O nome é Insta Odonto no Automático"): os botões aparecem aí. */
  revelarEm: 122,
  /** Redes de segurança: vídeo que não carrega libera os botões depois deste tempo de página; quem nunca liga o som,
   *  depois de `revelarEm` + 30 s. */
  semVideoDepois: 45,
};

export const Route = createFileRoute('/dentista_/automatico')({
  head: () => ({ meta: [
    { title: 'Falta uma etapa · Insta Odonto' },
    { name: 'robots', content: 'noindex, nofollow' },
    { property: 'og:title', content: 'Insta Odonto no Automático' },
    { property: 'og:description', content: 'Posts, comentários e direct com a ajuda da IA.' },
    { property: 'og:image', content: 'https://modoeditor.zayloia.com/img/marca/insta-odonto-og.jpg' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:image', content: 'https://modoeditor.zayloia.com/img/marca/insta-odonto-og.jpg' },
  ] }),
  component: Automatico,
});

const CHAVE = 'automatico-revelado';

/** ?previa=1: a experiência de quem acabou de comprar, sem compra: botões de mentira (não cobram), que aparecem aos 10 s
 *  em vez de no preço. */
function usePrevia() {
  const [previa, setPrevia] = useState(false);
  useEffect(() => { setPrevia(new URLSearchParams(window.location.search).has('previa')); }, []);
  return previa;
}

/** Os botões aparecem quando o vídeo chega no preço (o ponto mais longe que a pessoa viu conta, inclusive depois de
 *  voltar à página); se o vídeo não tocar nada, aparecem depois de `semVideoDepois`. */
function useRevelar(vsl: string, revelarEm: number, previa: boolean) {
  const [revelado, setRevelado] = useState(!vsl);
  useEffect(() => {
    setRevelado(!vsl);
    if (!vsl) return;
    if (!previa) try { if (sessionStorage.getItem(CHAVE) === '1') { setRevelado(true); return; } } catch { /* sem armazenamento */ }
    const inicio = performance.now();
    let ponto = 0, carregou = false;
    const id = window.setInterval(() => {
      const v = document.querySelector<HTMLVideoElement>('.acomp-video video');
      if (v && v.currentTime > 0.5) carregou = true;
      // só conta o vídeo COM SOM: a prévia muda do começo não libera o botão (quem liga o som volta ao começo)
      if (v && !v.muted && v.readyState >= 1) ponto = Math.max(ponto, v.currentTime);
      const pagina = (performance.now() - inicio) / 1000;
      const como = ponto >= revelarEm ? 'preco'
        : !carregou && pagina >= OFERTA.semVideoDepois ? 'sem-video'
        : ponto < 1 && pagina >= revelarEm + 30 ? 'nunca-ligou-o-som' : '';
      if (!como) return;
      window.clearInterval(id);
      setRevelado(true);
      if (previa) return;
      try { sessionStorage.setItem(CHAVE, '1'); } catch { /* ok */ }
      eventoProprio('Upsell_Revelou', { como, pagina: 'automatico' });
    }, 400);
    return () => window.clearInterval(id);
  }, [vsl, revelarEm, previa]);
  return revelado;
}

function Automatico() {
  const wiven = useVeioDaWiven();
  const previa = usePrevia();
  const vsl = OFERTA.vsl;
  const revelado = useRevelar(vsl, previa ? 10 : OFERTA.revelarEm, previa);
  return <div className="page acomp">
    <div className="acomp-alerta" role="alert"><TriangleAlert aria-hidden="true" /><b>Atenção: falta uma etapa</b></div>
    <main className="acomp-col acomp-topo" id="oferta">
      <h1>Assista ao vídeo abaixo <em>antes de sair desta página.</em></h1>
      {vsl
        ? <div className="acomp-video"><VslPlayer src={vsl} poster={OFERTA.vslPoster || undefined} chave={previa ? 'vsl-posicao:previa' : `vsl-posicao:${vsl}`} aviso={['Seu vídeo já começou', 'Toque para ouvir']} /></div>
        : <div className="acomp-foto"><img src="/img/mariano.webp" width={820} height={1024} alt="Mariano, criador do Insta Odonto" /></div>}
      {previa
        ? revelado && <div className="acomp-previa"><button type="button">Sim, quero no automático</button><button type="button" className="nao">Não, obrigado.</button><small>Prévia: estes botões não cobram nada.</small></div>
        : wiven
        ? <BotoesWiven evento="Upsell_Automatico" esperando={!revelado} titulo="Sim ou não para o Insta Odonto no Automático" />
        : wiven === false && <p className="acomp-fora">Esta etapa aparece logo depois da compra do Insta Odonto.</p>}
    </main>
  </div>;
}
