import { lazy, Suspense, type ReactNode, useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { Bell, Search } from "lucide-react";
import { LogoMark, LogoName } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { useCommandPalette } from "@/components/search/searchLauncher";
import { Participation } from "./Participation";
import { currentTab, destinations } from "./navState";
import "./civicNavigation.css";

const CommandPalette = lazy(() =>
  import("@/components/search/CommandPalette").then((module) => ({
    default: module.CommandPalette,
  })),
);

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
              <span>Cerca</span>
              <kbd className="hidden xl:inline" aria-hidden="true">
                Ctrl K
              </kbd>
            </button>
            <Link
              href="/aggiornamenti"
              aria-label="Aggiornamenti e notifiche"
              aria-current={
                /^\/aggiornamenti\/?$/u.test(location) ? "page" : undefined
              }
              className="inline-flex items-center justify-center size-11"
            >
              <Bell size={19} aria-hidden="true" />
            </Link>
            <Participation current={tab === "partecipa"} />
            <ThemeToggle />
            {helper}
          </div>
        </div>
      </header>
    </>
  );
}
