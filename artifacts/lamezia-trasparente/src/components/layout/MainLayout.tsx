import { ReactNode } from "react";
import { useLocation } from "wouter";
import "./civicService.css";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { MigrationStatusBanner } from "@/components/admin/MigrationStatusBanner";
import { CivicHelperFAB } from "@/components/helper/CivicHelperFAB";
import { CivicHelperOverlays } from "@/components/helper/CivicHelperOverlays";

interface MainLayoutProps {
  children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const [location] = useLocation();
  const isAtlanteExplorer = /^\/atlante-(territoriale|elettorale)\/?$/.test(location);
  const showCivicHelper = !isAtlanteExplorer;

  return (
    <div
      className={`min-h-[100dvh] flex flex-col ${location === "/" ? "civic-service-shell" : ""}`}
    >
      <Navbar />
      <MigrationStatusBanner />
      <main className="flex-1 bg-background">{children}</main>
      <Footer />
      {showCivicHelper ? (
        <>
          <CivicHelperFAB />
          <CivicHelperOverlays />
        </>
      ) : null}
    </div>
  );
}
