import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  Scripts,
} from "@tanstack/react-router";

import { MailWidget } from "#/components/MailWidget.tsx";
import type { AppRouterContext } from "#/router.types.ts";

import appCss from "../styles.css?url";

const showDevToolsPanel = true;

export const Route = createRootRouteWithContext<AppRouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "hütly — Dein Tier. Dein Urlaub. Kein Stress." },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "stylesheet", href: "/fonts/google-fonts.css" },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
    ],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
});

type RootDocumentProps = { children: React.ReactNode };

function RootDocument({ children }: RootDocumentProps) {
  return (
    <html lang="de">
      <head>
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        {children}
        <DevToolsPanel />
        <Scripts />
      </body>
    </html>
  );
}

function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="site-header">
        <MailWidget />
        <Nav />
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function Nav() {
  return (
    <nav className="nav-bar">
      <div className="nav-inner">
        <Link to="/" className="nav-logo">
          <span className="nav-logo-icon">🏠</span>
          <span className="nav-logo-text">hütly</span>
        </Link>

        <div className="nav-links">
          <Link
            to="/"
            activeProps={{ className: "nav-link nav-link-active" }}
            inactiveProps={{ className: "nav-link nav-link-inactive" }}
          >
            Start
          </Link>
          <Link
            to="/posts"
            activeProps={{ className: "nav-link nav-link-active" }}
            inactiveProps={{ className: "nav-link nav-link-inactive" }}
          >
            Gesuche
          </Link>
          <Link to="/posts/new" className="nav-cta">
            + Gesuch erstellen
          </Link>
        </div>
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-title">🏠 hütly</div>
      <p className="site-footer-tagline">
        Dein Tier. Dein Urlaub. Kein Stress.
      </p>
    </footer>
  );
}

function DevToolsPanel() {
  if (!showDevToolsPanel) {
    return null;
  }

  return <ReactQueryDevtools initialIsOpen={false} />;
}
