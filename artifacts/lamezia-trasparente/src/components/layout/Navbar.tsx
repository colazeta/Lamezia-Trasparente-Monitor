import { lazy, Suspense, type ReactNode, useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { Search } from "lucide-react";
import { LogoMark, LogoName } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useCommandPalette } from "@/components/search/searchLauncher";
import { SnowToggle } from "@/components/season/SnowToggle";
import { snowsOn } from "@/lib/snow";
import { Participation } from "./Participation";
import { currentTab, destinations } from "./navState";
import "./civicNavigation.css";

const CommandPalette = lazy(() =>
  import("@/components/search/CommandPalette").then((module) => ({
    default: module.CommandPalette,
  })),
);

const data = destinations[4];

export function Navbar({ helper }: { helper?: ReactNode }) {
  const [location] = useLocation();
  const tab = currentTab(location, useSearch());
  const { open, setOpen, initialQuery } = useCommandPalette();

  // Stay mounted after the first opening for focus restoration on close.
  const [searchMounted, setSearchMounted] = useState(false);
  useEffect(() => {
    if (open) setSearchMounted(true);
  }, [open]);

  return (
    <>
      {(open || searchMounted) && (
        <Suspense
          fallback={
            <span className="sr-only" role="status">
              Apro la ricerca
            </span>
          }
        >
          <CommandPalette
            open={open}
            onOpenChange={setOpen}
            initialQuery={initialQuery}
          />
        </Suspense>
      )}
      <header className="civic-masthead sticky top-0 z-50">
        <div className="civic-wrap civic-topbar">
          <Link
            href="/"
            aria-label="a Lumera, pagina iniziale"
            className="civic-identity"
          >
            <LogoMark />
            <LogoName />
          </Link>

          <nav
            className="civic-main-nav hidden lg:flex"
            aria-label="Menu principale"
          >
            {destinations.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.tab === tab ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="civic-nav-tools">
            <button
              type="button"
              aria-label="Cerca nel sito"
              aria-haspopup="dialog"
              aria-keyshortcuts="Control+K Meta+K /"
              onClick={() => setOpen(true)}
            >
              <Search size={19} aria-hidden="true" />
              <span className="hidden min-[375px]:inline">Cerca</span>
              <kbd className="hidden xl:inline" aria-hidden="true">
                Ctrl K
              </kbd>
            </button>
            <Link
              className="civic-mobile-data"
              href={data.href}
              aria-current={tab === data.tab ? "page" : undefined}
            >
              <data.Icon size={18} aria-hidden="true" />
              {data.label}
            </Link>
            <Participation current={tab === "partecipa"} />
            {snowsOn(location) && <SnowToggle />}
            <ThemeToggle />
            {helper}
          </div>
        </div>
      </header>
    </>
  );
}
