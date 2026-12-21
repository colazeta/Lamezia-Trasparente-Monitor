import {
  lazy,
  Suspense,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, ChevronDown, Map, Menu, Search, X } from "lucide-react";
import { AtlasGroups } from "@/components/atlas/AtlasGroups";
import { atlases } from "@/components/atlas/editions";
import { LogoMark } from "@/components/brand/Logo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCommandPalette } from "@/components/search/searchLauncher";
import { publicSectionLabel } from "./navSections";
import { DirectorySymbol } from "./DirectorySymbol";
import {
  findParticipationNavItemByPath,
  findPrimaryNavGroupByPath,
  findPrimaryNavItemByPath,
  isParticipationPath,
} from "./navState";
import { PARTICIPATION_ACTIONS, PRIMARY_NAV_GROUPS } from "./primaryNavigation";
import "./civicNavigation.css";

const CommandPalette = lazy(() =>
  import("@/components/search/CommandPalette").then((module) => ({
    default: module.CommandPalette,
  })),
);

const destinations = [
  { href: "/convocazioni", label: "Sedute" },
  { href: "/contratti", label: "Contratti" },
  { href: "/organi", label: "Amministratori" },
];
const atlasLinks = Object.values(atlases);
const groups = [
  ...PRIMARY_NAV_GROUPS,
  { label: "Partecipa", items: PARTICIPATION_ACTIONS },
].map(({ label, items }) => ({
  label,
  items: items.filter(
    ({ href }) =>
      !destinations.some((link) => link.href === href) &&
      !atlasLinks.some((atlas) => atlas.href === href),
  ),
}));

export function Navbar({ helper }: { helper?: ReactNode }) {
  const [location] = useLocation();
  const search = useSearch();
  const [mobile, setMobile] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  const { open, setOpen, initialQuery } = useCommandPalette();

  // Stay mounted after the first opening for focus restoration on close.
  const [searchMounted, setSearchMounted] = useState(false);
  useEffect(() => {
    if (open) setSearchMounted(true);
  }, [open]);

  const activeGroup = isParticipationPath(location)
    ? "Partecipa"
    : (findPrimaryNavGroupByPath(location)?.label ?? null);
  const activePath = (
    findPrimaryNavItemByPath(location) ??
    findParticipationNavItemByPath(location)
  )?.href;
  const theme =
    activePath === atlases.territory.href
      ? new URLSearchParams(search).get("tema")
      : null;
  const activeHref =
    theme === "casa"
      ? atlases.housing.href
      : theme === "incidenti"
        ? atlases.roads.href
        : activePath;
  const direct = destinations.some((item) => item.href === activeHref);
  const expandedGroup = atlasLinks.some((atlas) => atlas.href === activeHref)
    ? null
    : activeGroup;

  useEffect(() => {
    setMobile(false);
    setDesktop(false);
  }, [location, search, open]);

  useEffect(() => {
    if (!mobile && !desktop) return;
    const screen = window.matchMedia("(min-width: 64rem)");
    function close() {
      setMobile(false);
      setDesktop(false);
    }
    function dismiss(event: Event) {
      if (!mobile || !(event.target instanceof Element)) return;
      if (
        !header.current?.contains(event.target) ||
        event.target.closest(".civic-help-toggle")
      )
        close();
    }
    function escape(event: KeyboardEvent) {
      if (mobile && event.key === "Escape") {
        close();
        toggle.current?.focus();
      }
    }
    screen.addEventListener("change", close);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      screen.removeEventListener("change", close);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [mobile, desktop]);

  // Keep the opened group in view when the previous panel collapses above it.
  function toggleGroup(label: string, button: HTMLButtonElement) {
    const opening = expanded !== label;
    setExpanded(opening ? label : null);
    if (!opening) return;
    requestAnimationFrame(() => {
      const menu = button.closest<HTMLElement>("#mobile-navigation");
      if (!menu || button.getAttribute("aria-expanded") !== "true") return;
      const bounds = menu.getBoundingClientRect();
      const top = button.getBoundingClientRect().top;
      if (top < bounds.top || top + button.offsetHeight + 92 > bounds.bottom)
        menu.scrollTop += top - bounds.top;
    });
  }

  const shortcuts = destinations.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      aria-current={href === activeHref ? "page" : undefined}
      onClick={() => setMobile(false)}
    >
      {label}
    </Link>
  ));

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
      <header ref={header} className="civic-masthead sticky top-0 z-50">
        <div className="civic-wrap civic-topbar">
          <Link
            href="/"
            aria-label="Lamezia Trasparente — home"
            className="civic-identity"
            onClick={() => setMobile(false)}
          >
            <LogoMark />
            <span>
              Lamezia<span>Trasparente</span>
            </span>
          </Link>

          <nav
            className="civic-main-nav hidden lg:flex"
            aria-label="Navigazione principale"
          >
            {shortcuts}
            <DropdownMenu
              modal={false}
              open={desktop}
              onOpenChange={setDesktop}
            >
              <DropdownMenuTrigger
                aria-label="Esplora altri argomenti"
                data-current={!direct && !!activeGroup}
              >
                Esplora <ChevronDown size={16} aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="center"
                sideOffset={8}
                collisionPadding={16}
                className="civic-index"
              >
                <div className="civic-index-heading">
                  <span>Esplora</span>
                  <DropdownMenuItem asChild>
                    <Link
                      className="civic-map-jump"
                      href="/guida"
                      aria-current={
                        location.replace(/\/$/, "") === "/guida"
                          ? "page"
                          : undefined
                      }
                    >
                      <Map aria-hidden="true" /> Mappa del sito
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </DropdownMenuItem>
                </div>
                <div className="civic-atlas-links">
                  <AtlasGroups>
                    {({ href, title, Icon }) => (
                      <DropdownMenuItem key={href} asChild>
                        <Link
                          href={href}
                          aria-current={
                            activeHref === href ? "page" : undefined
                          }
                        >
                          <Icon size={20} aria-hidden="true" /> {title}
                        </Link>
                      </DropdownMenuItem>
                    )}
                  </AtlasGroups>
                </div>
                {groups.map((group) => {
                  return (
                    <DropdownMenuGroup
                      key={group.label}
                      aria-label={group.label}
                    >
                      <DropdownMenuLabel
                        data-current={expandedGroup === group.label}
                      >
                        <DirectorySymbol label={group.label} />
                        {group.label}
                      </DropdownMenuLabel>
                      {group.items.map(({ href, label }) => (
                        <DropdownMenuItem key={href} asChild>
                          <Link
                            href={href}
                            aria-current={
                              activeHref === href ? "page" : undefined
                            }
                          >
                            {publicSectionLabel(href, label)}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuGroup>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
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
            <ThemeToggle className="hidden sm:inline-flex" />
            {helper}
            <button
              type="button"
              ref={toggle}
              className="lg:hidden"
              onClick={() => {
                setExpanded(expandedGroup);
                setMobile(!mobile);
              }}
              aria-label={mobile ? "Chiudi menu" : "Apri menu"}
              aria-expanded={mobile}
              aria-controls="mobile-navigation"
            >
              {mobile ? (
                <X size={22} aria-hidden="true" />
              ) : (
                <Menu size={22} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobile && (
          <nav
            id="mobile-navigation"
            aria-label="Navigazione mobile"
            className="lg:hidden"
          >
            <div className="civic-wrap">
              <div className="civic-shortcuts">{shortcuts}</div>
              <div className="mobile-index-heading">
                <strong>Esplora</strong>
                <Link
                  href="/guida"
                  className="civic-map-jump"
                  onClick={() => setMobile(false)}
                >
                  <Map size={19} aria-hidden="true" /> Mappa del sito{" "}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <ThemeToggle className="sm:hidden" />
              </div>
              <div className="civic-atlas-links">
                <AtlasGroups>
                  {({ href, title, short, Icon }) => (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobile(false)}
                      aria-current={activeHref === href ? "page" : undefined}
                    >
                      <Icon size={18} aria-hidden="true" />
                      <span className="sm:hidden">
                        {short}<span className="sr-only"> — </span>
                      </span>
                      <span className="max-sm:sr-only">{title}</span>
                    </Link>
                  )}
                </AtlasGroups>
              </div>
              {groups.map(({ label, items }, index) => {
                const shown = expanded === label;
                const buttonId = "mobile-nav-trigger-" + index;
                const panelId = "mobile-nav-panel-" + index;
                return (
                  <div className="civic-nav-group" key={label}>
                    <button
                      id={buttonId}
                      type="button"
                      onClick={(event) => toggleGroup(label, event.currentTarget)}
                      aria-expanded={shown}
                      aria-controls={panelId}
                      data-current={expandedGroup === label}
                    >
                      <DirectorySymbol label={label} />
                      {label}
                      <ChevronDown size={18} aria-hidden="true" />
                    </button>
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      hidden={!shown}
                    >
                      {items.map(({ href, label, icon: Icon }) => (
                        <Link
                          key={href}
                          href={href}
                          onClick={() => setMobile(false)}
                          aria-current={
                            activeHref === href ? "page" : undefined
                          }
                        >
                          <Icon size={18} aria-hidden="true" />
                          {publicSectionLabel(href, label)}
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
