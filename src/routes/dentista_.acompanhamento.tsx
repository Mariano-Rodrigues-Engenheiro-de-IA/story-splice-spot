import { useEffect, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { TriangleAlert } from 'lucide-react';
import { BotoesWiven, useVeioDaWiven } from '@/components/clone-oferta';
import { VslPlayer } from '@/components/vsl-player';
import { eventoProprio } from '@/lib/pixel';

/* /dentista/acompanhamento (19/12/2026): o upsell de R$ 197 do Insta Odonto (produto "Acompanhamento Insta Odonto" na
   Wiven, id cmxuwd3ms07kt01q28hizawjo, oferta "Upsell 197"). Etapa 2 do funil do Insta Odonto (o Modo Clone saiu).
   19/12 (ele): a página é SÓ o vídeo. Nada de texto, seção ou "compra aprovada": uma faixa de atenção ("falta uma
   etapa", verdade: o upsell é uma etapa do funil), o vídeo sem controles e os botões da Wiven, que só aparecem quando
   ele fala o preço no vídeo (`revelarEm`). Não dizemos que a compra não foi aprovada: quem confirma a aprovação é ele,
   no começo do vídeo. Roteiro: dentista/upsell-acompanhamento/ROTEIRO-VSL.md. */
const OFERTA = {
  /** O vídeo de vendas. Vazio = os botões aparecem direto (para não travar o funil enquanto o vídeo não chega). */
  vsl: '' as string,
  vslPoster: '' as string,
  /** Segundo do vídeo em que ele fala "197 reais": os botões aparecem aí. */
  revelarEm: 120,
  /** Redes de segurança: vídeo que não carrega libera os botões depois deste tempo de página; quem nunca liga o som,
   *  depois de `revelarEm` + 30 s. */
  semVideoDepois: 45,
};

export const Route = createFileRoute('/dentista_/acompanhamento')({
  head: () => ({ meta: [
    { title: 'Falta uma etapa · Insta Odonto' },
    { name: 'robots', content: 'noindex, nofollow' },
  ] }),
  component: Acompanhamento,
});

const CHAVE = 'acomp-revelado';

/** ?previa=1: a experiência de quem acabou de comprar, sem compra. Botões de mentira (não cobram) e, enquanto o vídeo
 *  dele não chega, o vídeo de vendas do Insta Odonto no lugar, com os botões aparecendo aos 20 s. */
function usePrevia() {
  const [previa, setPrevia] = useState(false);
  useEffect(() => { setPrevia(new URLSearchParams(window.location.search).has('previa')); }, []);
  return previa;
}
const PREVIA_VSL = '/videos/dentista/vsl-insta-odonto.mp4';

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
      eventoProprio('Upsell_Revelou', { como, pagina: 'acompanhamento' });
    }, 400);
    return () => window.clearInterval(id);
  }, [vsl, revelarEm, previa]);
  return revelado;
}

function Acompanhamento() {
  const wiven = useVeioDaWiven();
  const previa = usePrevia();
  const vsl = OFERTA.vsl || (previa ? PREVIA_VSL : '');
  const revelado = useRevelar(vsl, OFERTA.vsl || !previa ? OFERTA.revelarEm : 20, previa);
  return <div className="page acomp">
    <div className="acomp-alerta" role="alert"><TriangleAlert aria-hidden="true" /><b>Atenção: falta uma etapa</b></div>
    <main className="acomp-col acomp-topo" id="oferta">
      <h1>Assista ao vídeo abaixo <em>antes de sair desta página.</em></h1>
      {vsl
        ? <div className="acomp-video"><VslPlayer src={vsl} poster={(vsl === OFERTA.vsl && OFERTA.vslPoster) || undefined} chave={previa ? 'vsl-posicao:previa' : `vsl-posicao:${vsl}`} aviso={['Seu vídeo já começou', 'Toque para ouvir']} /></div>
        : <div className="acomp-foto"><img src="/img/mariano.webp" width={820} height={1024} alt="Mariano, criador do Insta Odonto" /></div>}
      {previa
        ? revelado && <div className="acomp-previa"><button type="button">Sim, quero por R$ 197</button><button type="button" className="nao">Não, obrigado. Vou seguir sozinho.</button><small>Prévia: estes botões não cobram nada.</small></div>
        : wiven
        ? <BotoesWiven evento="Upsell_Acompanhamento" esperando={!revelado} titulo="Sim ou não para o Acompanhamento Insta Odonto" />
        : wiven === false && <p className="acomp-fora">Esta etapa aparece logo depois da compra do Insta Odonto.</p>}
    </main>
  </div>;
}
