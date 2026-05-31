import { createFileRoute } from "@tanstack/react-router";

import HeroSection from "#/components/HeroSection.tsx";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  // Zeigen 1:
  // - Fertiges HTML LandingPage im Browser
  // - Logging HeroSection in Server UND Browser
  // - Hydration lief
  return (
    <div>
      <HeroSection />
    </div>
  );
}
