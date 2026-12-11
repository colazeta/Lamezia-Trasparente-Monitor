import { Content as DialogPanel } from "@radix-ui/react-dialog";
import { defaultFilter } from "cmdk";
import {
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { useLocation } from "wouter";
import {
  BookOpen,
  Calendar,
  Clock,
  Database,
  Home,
  Landmark,
  LoaderCircle,
  Search,
  UserRound,
  X,
} from "lucide-react";
import {
  COMMAND_PALETTE_GROUPS,
  getNavItemStateLabel,
  type NavItem,
} from "@/components/layout/navSections";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CivicSearchResult } from "@/lib/civicSearchIndex";
import "./civicSearch.css";

interface PaletteItem {
  href: string;
  label: string;
  icon: React.ElementType;
  group: string;
  keywords?: string;
  statusLabel?: string;
}

const SUPPORT_ITEMS: PaletteItem[] = [
  { href: "/", label: "Home", icon: Home, group: "Navigazione" },
  {
    href: "/guida",
    label: "Centro guida",
    icon: BookOpen,
    group: "Navigazione",
    keywords: "guida aiuto metodo uso sito",
  },
];

function toPaletteItem(item: NavItem, group: string): PaletteItem {
  return {
    href: item.href,
    label: item.label,
    icon: item.icon,
    group,
    keywords: item.keywords,
    statusLabel:
      item.state === "available" ? undefined : getNavItemStateLabel(item),
  };
}

const SECTION_ITEMS: PaletteItem[] = COMMAND_PALETTE_GROUPS.flatMap((group) =>
  group.items.map((item) => toPaletteItem(item, group.label)),
);

const ALL_ITEMS: PaletteItem[] = [...SUPPORT_ITEMS, ...SECTION_ITEMS];
const QUICK_ITEMS = ["/convocazioni", "/contratti", "/organi"]
  .map((href) => SECTION_ITEMS.find((item) => item.href === href))
  .filter((item): item is PaletteItem => item !== undefined);
const GROUPS = Array.from(new Set(ALL_ITEMS.map((item) => item.group)));

const RECENTS_STORAGE_KEY = "lt-command-palette-recents";
const RECENTS_MAX = 5;
const RECENTS_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
const MIN_CIVIC_QUERY_LENGTH = 2;
const CIVIC_SEARCH_LIMIT = 12;

// The civic index has already ranked these results. Keep that order when
// cmdk also sorts the surrounding, independently matched navigation items.
const filterPalette: typeof defaultFilter = (value, search, keywords) => {
  const match = /^civic-result:(\d{2}) /.exec(value);
  return match
    ? 1 - Number(match[1]) / 100
    : defaultFilter(value, search, keywords);
};

const CIVIC_RESULT_ICONS: Record<CivicSearchResult["kind"], React.ElementType> =
  {
    seduta: Calendar,
    proposta: BookOpen,
    dataset: Database,
    organo: Landmark,
    persona: UserRound,
  };

const CIVIC_RESULT_KIND_LABELS: Record<CivicSearchResult["kind"], string> = {
  seduta: "Seduta",
  proposta: "Proposta civica",
  dataset: "Dataset",
  organo: "Organo istituzionale",
  persona: "Profilo pubblico",
};

interface RecentEntry {
  href: string;
  visitedAt: number;
}

function readRecents(): RecentEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    const valid = parsed
      .filter(
        (e): e is RecentEntry =>
          e != null &&
          typeof e.href === "string" &&
          typeof e.visitedAt === "number" &&
          now - e.visitedAt <= RECENTS_MAX_AGE_MS,
      )
      .sort((a, b) => b.visitedAt - a.visitedAt)
      .slice(0, RECENTS_MAX);
    if (valid.length !== parsed.length) {
      try {
        window.localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify(valid));
      } catch {
        // ignore storage errors (private mode, quota, etc.)
      }
    }
    return valid;
  } catch {
    return [];
  }
}

function recordRecent(href: string) {
  if (typeof window === "undefined") return;
  try {
    const existing = readRecents().filter((e) => e.href !== href);
    const updated = [{ href, visitedAt: Date.now() }, ...existing].slice(
      0,
      RECENTS_MAX,
    );
    window.localStorage.setItem(RECENTS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage errors (private mode, quota, etc.)
  }
}

type CivicSearchState =
  | { status: "idle" }
  | { status: "loading"; query: string }
  | { status: "ready"; query: string; results: CivicSearchResult[] }
  | { status: "error"; query: string };

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function SearchDialog({
  open,
  onOpenChange,
  children,
}: SearchDialogProps & { children: ReactNode }) {
  // There can be several launchers on the same page, including keyboard shortcuts.
  const launcher = useRef<HTMLElement | null>(null);
  const openedAt = useRef("");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="z-[150] bg-slate-950/50 backdrop-blur-sm" />
        <DialogPanel
          className="civic-search-panel"
          onOpenAutoFocus={() => {
            openedAt.current = window.location.href;
            const active = document.activeElement;
            launcher.current = active instanceof HTMLElement ? active : null;
          }}
          onCloseAutoFocus={(event) => {
            if (openedAt.current !== window.location.href) {
              // Radix restores focus after the router has already entered the page.
              event.preventDefault();
              if (
                document.activeElement === document.body ||
                document.activeElement === launcher.current
              ) {
                document
                  .getElementById("contenuto-principale")
                  ?.focus({ preventScroll: true });
              }
              return;
            }
            if (launcher.current?.isConnected) {
              event.preventDefault();
              launcher.current.focus({ preventScroll: true });
            }
          }}
        >
          <DialogTitle className="sr-only">Ricerca globale</DialogTitle>
          <Command filter={filterPalette} label="Cerca nel sito">
            {children}
          </Command>
          <DialogClose
            aria-label="Chiudi ricerca"
            className="absolute right-2 top-2 grid size-11 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
          >
            <X className="size-5" aria-hidden="true" />
          </DialogClose>
          <DialogDescription className="border-t border-border bg-muted/40 px-5 py-3 leading-5">
            Cerca tra sedute, titoli di proposte civiche, profili pubblici,
            organi, dati e sezioni del sito. La ricerca non copre tutti i
            documenti ufficiali.
          </DialogDescription>
        </DialogPanel>
      </DialogPortal>
    </Dialog>
  );
}

export function CommandPalette({
  open,
  onOpenChange,
  initialQuery = "",
}: SearchDialogProps & { initialQuery?: string }) {
  const [, navigate] = useLocation();
  const [recents, setRecents] = useState<RecentEntry[]>([]);
  const [query, setQuery] = useState(initialQuery);
  const [civicSearch, setCivicSearch] = useState<CivicSearchState>({
    status: "idle",
  });
  const normalizedQuery = query.trim();
  // An effect starts the search, but render already rejects the previous query's results.
  const currentSearch: CivicSearchState =
    !open || normalizedQuery.length < MIN_CIVIC_QUERY_LENGTH
      ? { status: "idle" }
      : civicSearch.status !== "idle" && civicSearch.query === normalizedQuery
        ? civicSearch
        : { status: "loading", query: normalizedQuery };
  const civicSearchStatus = currentSearch.status;
  const civicResults =
    currentSearch.status === "ready" ? currentSearch.results : [];

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      setRecents(readRecents());
      return;
    }

    setQuery("");
    setCivicSearch({ status: "idle" });
  }, [open, initialQuery]);

  useEffect(() => {
    const normalizedQuery = query.trim();
    if (!open || normalizedQuery.length < MIN_CIVIC_QUERY_LENGTH) {
      setCivicSearch({ status: "idle" });
      return;
    }

    let active = true;
    setCivicSearch({ status: "loading", query: normalizedQuery });

    const timeout = window.setTimeout(() => {
      import("@/lib/civicSearchIndex")
        .then(({ searchCivicIndex }) => {
          if (!active) return;
          setCivicSearch({
            status: "ready",
            query: normalizedQuery,
            results: searchCivicIndex(normalizedQuery, CIVIC_SEARCH_LIMIT),
          });
        })
        .catch(() => {
          if (!active) return;
          setCivicSearch({ status: "error", query: normalizedQuery });
        });
    }, 120);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [open, query]);

  const runCommand = useCallback(
    (href: string) => {
      recordRecent(href);
      onOpenChange(false);
      navigate(href);
    },
    [navigate, onOpenChange],
  );

  const recentItems = recents
    .map((entry) => ALL_ITEMS.find((item) => item.href === entry.href))
    .filter((item): item is PaletteItem => item != null);
  const hasCivicQuery = query.trim().length >= MIN_CIVIC_QUERY_LENGTH;
  const civicLiveMessage =
    civicSearchStatus === "loading"
      ? "Ricerca nei dati pubblici in corso"
      : civicSearchStatus === "ready"
        ? `${civicResults.length} risultati nei dati pubblici`
        : civicSearchStatus === "error"
          ? "Ricerca nei dati pubblici non disponibile"
          : "";

  return (
    <SearchDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        onValueChange={setQuery}
        placeholder="Cerca un tema, una seduta, una persona..."
        enterKeyHint="search"
        value={query}
      />
      <p aria-live="polite" className="sr-only">
        {civicLiveMessage}
      </p>
      <CommandList
        label="Risultati della ricerca"
        className="max-h-[55dvh] overscroll-contain"
      >
        {!hasCivicQuery ? (
          <CommandEmpty>
            {query.trim().length === 1
              ? "Scrivi almeno due caratteri per cercare nei dati pubblici."
              : "Nessun risultato trovato."}
          </CommandEmpty>
        ) : null}
        {hasCivicQuery ? (
          <CommandGroup
            className="border-b border-border pb-2"
            forceMount
            heading="Sedute, proposte, dati e profili pubblici"
          >
            {civicSearchStatus === "loading" ? (
              <CommandItem disabled forceMount value="ricerca dati in corso">
                <LoaderCircle className="h-4 w-4 animate-spin text-primary" />
                <span className="text-muted-foreground">
                  Ricerca nell'indice civico...
                </span>
              </CommandItem>
            ) : null}
            {civicSearchStatus === "error" ? (
              <CommandItem
                disabled
                forceMount
                value="ricerca dati non disponibile"
              >
                <Search className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  Indice dati non disponibile. La ricerca nelle sezioni resta
                  attiva.
                </span>
              </CommandItem>
            ) : null}
            {civicSearchStatus === "ready" && civicResults.length === 0 ? (
              <CommandItem
                disabled
                forceMount
                value="nessun dato pubblico trovato"
              >
                <Search className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  Nessuna corrispondenza nell’indice: prova meno parole o
                  consulta gli archivi.
                </span>
              </CommandItem>
            ) : null}
            {civicResults.map((result, rank) => {
              const Icon = CIVIC_RESULT_ICONS[result.kind];
              // Let cmdk register new results for keyboard selection, even
              // though the group stays mounted for loading and empty states.
              return (
                <CommandItem
                  forceMount={false}
                  key={result.id}
                  className="min-h-11"
                  onSelect={() => runCommand(result.href)}
                  value={`civic-result:${String(rank).padStart(2, "0")} ${result.id}`}
                >
                  <Icon
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-primary"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block break-words whitespace-normal font-semibold">
                      {result.label}
                    </span>
                    <span className="mt-1 block break-words whitespace-normal text-sm text-muted-foreground">
                      {result.detail}
                    </span>
                    <span className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs text-muted-foreground">
                      <span className="font-semibold text-primary">
                        {CIVIC_RESULT_KIND_LABELS[result.kind]}
                      </span>
                      <span className="break-words whitespace-normal">
                        {result.statusLabel}
                      </span>
                    </span>
                  </span>
                </CommandItem>
              );
            })}
          </CommandGroup>
        ) : null}
        {hasCivicQuery &&
        ((civicSearchStatus === "ready" && civicResults.length === 0) ||
          civicSearchStatus === "error") ? (
          <CommandGroup heading="Continua la ricerca" forceMount>
            <CommandItem
              forceMount
              value="consulta archivio sedute"
              onSelect={() => runCommand("/convocazioni")}
            >
              <Calendar className="h-4 w-4" />
              Consulta tutte le sedute e gli ordini del giorno
            </CommandItem>
            <CommandItem
              forceMount
              value="consulta albo civico"
              onSelect={() => runCommand("/albo")}
            >
              <Search className="h-4 w-4" />
              Cerca un atto nell’Albo civico
            </CommandItem>
            <CommandItem
              forceMount
              className="min-h-11"
              value="consulta archivio proposte civiche"
              onSelect={() => runCommand("/proposte-civiche")}
            >
              <BookOpen className="h-4 w-4" />
              Consulta l’archivio delle proposte civiche
            </CommandItem>
          </CommandGroup>
        ) : null}
        {!normalizedQuery && recentItems.length > 0 && (
          <CommandGroup heading="Recenti">
            {recentItems.map((item) => (
              <CommandItem
                key={`recent-${item.href}`}
                value={`recenti ${item.label} ${item.keywords ?? ""}`}
                onSelect={() => runCommand(item.href)}
              >
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                  <span>{item.label}</span>
                  {item.statusLabel ? (
                    <span className="text-xs font-medium text-muted-foreground">
                      {item.statusLabel}
                    </span>
                  ) : null}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {!query.trim() ? (
          <CommandGroup heading="Da dove vuoi partire?">
            {QUICK_ITEMS.map((item) => (
              <CommandItem
                key={item.href}
                value={item.label}
                onSelect={() => runCommand(item.href)}
              >
                <item.icon className="h-4 w-4 text-primary" />
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
        ) : null}
        {query.trim()
          ? GROUPS.map((group, i) => {
              const items = ALL_ITEMS.filter((item) => item.group === group);
              if (items.length === 0) return null;
              return (
                <div key={group}>
                  {(i > 0 || recentItems.length > 0) && <CommandSeparator />}
                  <CommandGroup heading={group}>
                    {items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <CommandItem
                          key={item.href}
                          value={`${item.label} ${item.keywords ?? ""} ${group}`}
                          onSelect={() => runCommand(item.href)}
                        >
                          <Icon className="h-4 w-4 text-muted-foreground" />
                          <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                            <span>{item.label}</span>
                            {item.statusLabel ? (
                              <span className="text-xs font-medium text-muted-foreground">
                                {item.statusLabel}
                              </span>
                            ) : null}
                          </span>
                        </CommandItem>
                      );
                    })}
                  </CommandGroup>
                </div>
              );
            })
          : null}
      </CommandList>
    </SearchDialog>
  );
}

const OPEN_CIVIC_SEARCH = "lamezia:open-civic-search";

export function openCivicSearch(query: string) {
  document.dispatchEvent(new CustomEvent(OPEN_CIVIC_SEARCH, { detail: query }));
}

export function useCommandPalette() {
  // Null means closed. A plain open must never restore a previous suggestion.
  const [initialQuery, setInitialQuery] = useState<string | null>(null);
  const setOpen = useCallback((open: boolean) => {
    setInitialQuery((current) => (open ? (current ?? "") : null));
  }, []);

  useEffect(() => {
    const showSuggestion = (event: Event) => {
      if (event instanceof CustomEvent && typeof event.detail === "string") {
        setInitialQuery(event.detail);
      }
    };
    const down = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.repeat || e.isComposing) return;
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || e.key === "/") {
        if (
          e.target instanceof HTMLElement &&
          (e.target.isContentEditable ||
            e.target.closest("input,textarea,select,[role=textbox]"))
        )
          return;
        e.preventDefault();
        setInitialQuery((current) => (current === null ? "" : null));
      }
    };
    document.addEventListener(OPEN_CIVIC_SEARCH, showSuggestion);
    document.addEventListener("keydown", down);
    return () => {
      document.removeEventListener(OPEN_CIVIC_SEARCH, showSuggestion);
      document.removeEventListener("keydown", down);
    };
  }, []);

  return {
    open: initialQuery !== null,
    setOpen,
    initialQuery: initialQuery ?? "",
  };
}
