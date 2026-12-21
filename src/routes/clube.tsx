import { useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { ClubeVendas } from '@/components/clube-vendas';
import { siteConfig } from '@/lib/site-config';

const OG = 'https://modoeditor.zayloia.com/img/clube/og.jpg';

/** A raiz do site põe o ícone do Modo Editor, e o Chrome prefere o SVG: nesta página fica só o do Insta Odonto. */
function Pagina() {
  useEffect(() => {
    const tirados = [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"][href="/favicon.svg"]')];
    tirados.forEach((l) => l.remove());
    return () => tirados.forEach((l) => document.head.appendChild(l));
  }, []);
  return <ClubeVendas />;
}

/* /clube (21/12/2026): página de vendas da assinatura. Fora do índice até o lançamento (tirar o `robots` no dia). */
export const Route = createFileRoute('/clube')({
  head: () => ({ meta: [
    { name: 'robots', content: 'noindex, nofollow' },
    { title: 'Clube Insta Odonto: o Instagram da sua clínica no automático' },
    { name: 'description', content: `Todo dia, uma IA posta no Instagram da sua clínica um Reels, um carrossel e um story de odontologia. R$ ${siteConfig.clube.price} por mês, cancele quando quiser.` },
    { property: 'og:title', content: 'O Instagram da sua clínica no automático' },
    { property: 'og:description', content: 'Todo dia, uma IA posta no seu perfil um Reels, um carrossel e um story de odontologia.' },
    { property: 'og:type', content: 'website' },
    { property: 'og:image', content: OG },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:image', content: OG },
  ], links: [{ rel: 'icon', href: '/img/marca/insta-odonto-icone.webp', type: 'image/webp' }] }),
  component: Pagina,
});
