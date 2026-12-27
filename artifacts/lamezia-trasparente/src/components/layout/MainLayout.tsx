import { lazy, Suspense, useEffect, useRef, type ReactNode } from "react";
import { useLocation } from "wouter";
import "./civicService.css";
import { listenForNavigation } from "./navigationIntent";
import { BottomBar } from "./BottomBar";
import { BranchStrip } from "./BranchStrip";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { MigrationStatusBanner } from "@/components/admin/MigrationStatusBanner";
import { CivicHelperFAB } from "@/components/helper/CivicHelperFAB";
import { CivicHelperOverlays } from "@/components/helper/CivicHelperOverlays";
import { snowsOn, useSnow } from "@/lib/snow";

// Fuori stagione, o da fermo, il file non si scarica.
const Snow = lazy(() => import("@/components/season/Snow"));

export function MainLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const isAtlas = /^\/(?:atlante-(territoriale|elettorale|notturno|mobilita)|lamezia-ciclabile)\/?$/.test(location);
  const main = useRef<HTMLElement>(null);
  const snowing = useSnow() && snowsOn(location);

  useEffect(listenForNavigation, []);

  // Wouter emits pushState for new journeys. Leave history restoration,
  // same-page filter changes and links to specific anchors to their owners.
  useEffect(() => {
    const path = window.location.pathname;
    function enterPage() {
      if (path === window.location.pathname || window.location.hash) return;
      window.scrollTo({ top: 0, behavior: "instant" });
      main.current?.focus({ preventScroll: true });
    }
    window.addEventListener("pushState", enterPage);
    return () => window.removeEventListener("pushState", enterPage);
  }, [location]);

  return (
    <div
      className="civic-service-shell min-h-[100dvh] flex flex-col"
      data-atlas={isAtlas}
    >
      <a className="civic-skip" href="#contenuto-principale">
        Vai al contenuto
      </a>
      <Navbar helper={!isAtlas && <CivicHelperFAB />} />
      <MigrationStatusBanner />
      <main
        className="flex-1 bg-background outline-none"
        ref={main}
        id="contenuto-principale"
        tabIndex={-1}
      >
        {!isAtlas && <BranchStrip />}
        {children}
      </main>
      <Footer />
      <BottomBar />
      {snowing && (
        <Suspense fallback={null}>
          <Snow />
        </Suspense>
      )}
      {!isAtlas && <CivicHelperOverlays />}
    </div>
  );
}
