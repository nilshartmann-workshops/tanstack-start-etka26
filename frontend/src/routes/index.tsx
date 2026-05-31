import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { renderServerComponent } from "@tanstack/react-start/rsc";

import HeroSection from "#/components/HeroSection.tsx";

// Zeigen:
// 🔎 Server-Funktion liefert serialisierte
//    KOMPONENTE zurück
const getLandingPage = createServerFn().handler(() => {
  return renderServerComponent(
    <div>
      <HeroSection />
    </div>,
  );
});

export const Route = createFileRoute("/")({
  // Zeigen:
  // loader liest hier keine "DATEN"
  // sondern gerenderte RSC
  loader() {
    return getLandingPage();
  },
  component: LandingPage,
});

function LandingPage() {
  // Zeigen 1:
  // - Fertiges HTML LandingPage im Browser
  // - Logging HeroSection in Server UND Browser
  // - Hydration lief
  // 🔎 NEU: LandingPage-Log (HeroSection) jetzt
  // nur noch im Server
  return Route.useLoaderData();
}
