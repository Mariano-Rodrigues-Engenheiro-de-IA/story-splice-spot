import type { ReactNode } from 'react';
import { ArrowLeft, Play } from 'lucide-react';
import { siteConfig } from '@/lib/site-config';

/* Páginas de texto do rodapé: /termos e /privacidade (1/12/2026). Antes os dois links do rodapé apontavam para "#"
   (voltavam ao topo). Texto simples, na língua de quem compra; o contato é o WhatsApp de suporte que a página já mostra.
   São modelos escritos por nós, sem revisão de advogado: se um dia mudar o que o site coleta (pixel novo, formulário),
   a política muda junto. A plataforma de pagamento não é citada pelo nome de propósito (ela pode mudar). */

export const ATUALIZADO_EM = '1º de dezembro de 2026';

export function LinkSuporte({ children = 'suporte no WhatsApp' }: { children?: ReactNode }) {
  return <a className="zap-link" href={siteConfig.legal.supportUrl} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export function PaginaLegal({ titulo, intro, children }: { titulo: string; intro: ReactNode; children: ReactNode }) {
  return <div className="page geral legal-pagina">
    <header className="legal-topo">
      <a href="/" className="brand" aria-label="Modo Editor, página inicial"><span className="brand-icon"><Play /><span className="brand-dot" /></span>Modo Editor</a>
      <a href="/" className="legal-voltar"><ArrowLeft aria-hidden="true" /> Voltar para a página</a>
    </header>
    <main className="legal">
      <h1>{titulo}</h1>
      <p className="legal-data">Última atualização: {ATUALIZADO_EM}</p>
      <p className="legal-intro">{intro}</p>
      {children}
    </main>
    <footer className="footer"><div className="container">
      <p>ChatGPT é uma marca da OpenAI e Claude, da Anthropic. Este produto é independente e não tem vínculo com nenhuma das duas.</p>
      <nav className="footer-links" aria-label="Links legais"><a href="/termos">Termos de uso</a>·<a href="/privacidade">Política de privacidade</a>·<a className="zap-link" href={siteConfig.legal.supportUrl}>Suporte</a></nav>
      <p className="copyright">© 2026 Modo Editor</p>
    </div></footer>
  </div>;
}

export function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <section className="legal-secao"><h2>{titulo}</h2>{children}</section>;
}
