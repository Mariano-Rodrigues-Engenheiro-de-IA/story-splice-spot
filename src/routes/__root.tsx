import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";

const FONTES =
  "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Geist+Mono:wght@400;500;600&family=Instrument+Serif:ital@1&family=Bricolage+Grotesque:opsz,wght@12..96,800&display=swap";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { iniciarPixel } from "../lib/pixel";
import { estetica } from "../lib/estetica-config";
import { iniciarRastreio } from "../lib/rastreio";
import { siteConfig } from "../lib/site-config";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

/** Código-base do pixel da Meta (o oficial), com o id da página: a /muse e a /harmonizacao têm pixel próprio. */
function codigoPixelMeta() {
  const me = siteConfig.pixel.id, muse = siteConfig.muse.pixelId || me;
  // 28/12: o Insta Estética (/harmonizacao…) tem pixel e conta de anúncio próprios
  const est = estetica.pixelId || me;
  if (!me) return "";
  // a tela do assinante do Clube é área de cliente: sem pixel
  return `location.pathname.indexOf('/dentista/clube')===0||function(){!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',location.pathname.indexOf(${JSON.stringify(estetica.prefixo)})===0?${JSON.stringify(est)}:location.pathname.indexOf('/muse')===0?${JSON.stringify(muse)}:${JSON.stringify(me)});fbq('track','PageView');window.__pixelMeta=1;}();`;
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Modo Editor — Deixe a IA editando" },
      { name: "description", content: "Modo Editor: seu próximo vídeo pronto enquanto você vive." },
      { property: "og:title", content: "Modo Editor — Deixe a IA editando" },
      { property: "og:description", content: "Seu próximo vídeo pronto enquanto você vive." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      // fontes: baixam em paralelo e entram sem segurar a primeira pintura da página (ver scripts abaixo)
      { rel: "preload", as: "style", href: FONTES },
      // a capa do vídeo de vendas é pré-carregada por cada página (cada uma tem a sua; antes todas baixavam a da geral)
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
    // Meta Pixel (10/12/2026): o código-base oficial vai NO HTML, antes de tudo. Antes ele esperava a página terminar de
    // carregar (vídeo de vendas incluído) e quem saía antes de ~5 s nunca contava como visualização da página.
    // O ViewContent e os eventos da página continuam em src/lib/pixel.ts.
    scripts: [
      // Clube: guarda o link pessoal no aparelho e limpa o endereço, antes de qualquer script de fora poder ler
      { children: `(function(){try{if(location.pathname.indexOf('/dentista/clube')===0&&/^#link_[a-z0-9_]{20,80}$/.test(location.hash)){localStorage.setItem('clube-acesso',location.hash.slice(1));history.replaceState(null,'',location.pathname)}}catch(e){}})()` },
      { children: codigoPixelMeta() },
      { children: `(function(){var l=document.createElement("link");l.rel="stylesheet";l.href=${JSON.stringify(FONTES)};document.head.appendChild(l)})()` },
      // UTMify: guarda as UTMs de quem chegou pelo anúncio e passa para o link da Kiwify (é o script do painel deles, sem o embaralhamento).
      // Links do WhatsApp levam a classe "zap-link" e ficam de fora: a UTMify enfiava caracteres invisíveis depois do "O" de "Oi"
      // para rastrear o anúncio, e no iPhone a mensagem chegava estragada ("O่่i! ...") (14/12/2026).
      { src: "https://cdn.utmify.com.br/scripts/utms/latest.js", async: true, defer: true, "data-utmify-prevent-xcod-sck": "", "data-utmify-prevent-subids": "", "data-utmify-ignore-classes": "zap-link" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useEffect(() => iniciarPixel(), []);
  // rastreio próprio (painel Infoprodutos, aba Página): uma visita por página aberta
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => iniciarRastreio(pathname), [pathname]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
    </QueryClientProvider>
  );
}
