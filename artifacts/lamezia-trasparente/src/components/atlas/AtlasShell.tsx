import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import {
  journeyTarget,
  readJourney,
  territoryHref,
  type AtlasJourney,
} from "@/lib/spatial/atlasJourney";
import { withPublicBasePath } from "@/lib/publicBasePath";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Database,
  Download,
  Layers,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  Scan,
  Search,
  Share2,
  Table2,
  X,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import "../../pages/atlasExplorer.css";

import { AtlasGroups } from "./AtlasGroups";
import { useUnitWords } from "./censusUnit";
import { atlases } from "./editions";

type Edition = keyof typeof atlases;
const tabs = [
  ["Esplora", Compass],
  ["Livelli", Layers],
  ["Dati", Database],
] as const;
type AtlasTab = (typeof tabs)[number][0];
const phone = "(max-width: 760px)";
const narrow = "(max-width: 1070px)";
const landscape = "(max-height: 520px) and (max-width: 1100px)";
const matches = (query: string) =>
  typeof window !== "undefined" && !!window.matchMedia?.(query).matches;

export function useAtlasShell({
  edition,
  detail,
  onCloseDetail,
  initialTab = "Esplora",
  departure,
}: {
  edition: Edition;
  detail: boolean;
  onCloseDetail: () => void;
  initialTab?: AtlasTab;
  departure?: () => AtlasJourney;
}) {
  const frame = useRef<HTMLElement>(null);
  const panelBody = useRef<HTMLDivElement>(null);
  const [smallScreen, setSmallScreen] = useState(() => matches(phone));
  const [panel, setPanel] = useState(
    () =>
      !matches(phone) &&
      !matches(landscape) &&
      !(detail && matches(narrow)) &&
      !(edition === "territory" && readJourney()?.panel === false),
  );
  const [tab, setTab] = useState<AtlasTab>(initialTab);
  const [isFullPageMap, setFullPageMap] = useState(false);
  const [shared, setShared] = useState("");
  const focus = (query: string) =>
    requestAnimationFrame(() =>
      frame.current
        ?.querySelector<HTMLElement>(query)
        ?.focus({ preventScroll: true }),
    );
  function closeTools() {
    setPanel(false);
    focus(".atlas-open");
  }
  function closeProfile() {
    onCloseDetail();
    focus(".atlas-reopen");
  }
  function openTools(which: AtlasTab, search = false) {
    setTab(which);
    setPanel(true);
    if (matches(narrow)) onCloseDetail();
    if (panelBody.current) panelBody.current.scrollTop = 0;
    focus(
      search
        ? ".atlas-search input"
        : ".atlas-panel .atlas-tab[aria-pressed=true]",
    );
  }
  function closeSmallPanel() {
    if (matches(phone)) setPanel(false);
  }
  useEffect(() => {
    const query = window.matchMedia?.(phone);
    const resize = () => {
      setSmallScreen(query.matches);
      setPanel(
        !query.matches && !matches(landscape) && !(detail && matches(narrow)),
      );
    };
    query?.addEventListener?.("change", resize);
    return () => query?.removeEventListener?.("change", resize);
  }, [detail]);
  useEffect(() => {
    if (!detail) return;
    const compact = window.matchMedia?.(narrow);
    const resize = () => {
      if (compact.matches) setPanel(false);
    };
    compact?.addEventListener?.("change", resize);
    return () => compact?.removeEventListener?.("change", resize);
  }, [detail]);
  useEffect(() => {
    if (!isFullPageMap) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Keep global navigation and the data sections out of the full-screen tab sequence.
    const muted: HTMLElement[] = [];
    let node: HTMLElement | null = frame.current;
    while (node?.parentElement && node.parentElement !== document.body) {
      for (const element of Array.from(node.parentElement.children)) {
        if (
          element !== node &&
          element instanceof HTMLElement &&
          !element.inert
        ) {
          muted.push(element);
          element.inert = true;
        }
      }
      node = node.parentElement;
    }
    return () => {
      for (const element of muted) element.inert = false;
      document.body.style.overflow = previous;
    };
  }, [isFullPageMap]);
  useEffect(() => {
    if (shared !== "Link copiato") return;
    const t = window.setTimeout(() => setShared(""), 2400);
    return () => window.clearTimeout(t);
  }, [shared]);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (
        e.key !== "Escape" ||
        e.defaultPrevented ||
        e.isComposing ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        !frame.current
      )
        return;
      const map = frame.current;
      if (
        map.getBoundingClientRect().bottom < 100 ||
        document.querySelector('[role="dialog"][aria-modal="true"]')
      )
        return;
      if (shared) setShared("");
      else if (panel && smallScreen) closeTools();
      else if (detail) closeProfile();
      else if (isFullPageMap) setFullPageMap(false);
      else if (panel && map.contains(document.activeElement)) closeTools();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  async function copy(href: string) {
    try {
      await navigator.clipboard.writeText(href);
      setShared("Link copiato");
    } catch {
      setShared(href);
    }
  }
  return {
    edition,
    departure,
    frame,
    panelBody,
    panel,
    setPanel,
    tab,
    setTab,
    smallScreen,
    isFullPageMap,
    setFullPageMap,
    closeSmallPanel,
    closeTools,
    openTools,
    closeProfile,
    shared,
    setShared,
    copy,
  };
}
type Shell = ReturnType<typeof useAtlasShell>;

export function AtlasSwitcher({
  edition,
  compact = false,
  departure,
}: {
  edition: Edition;
  compact?: boolean;
  departure?: () => AtlasJourney;
}) {
  const { title, subtitle, Icon, short } = atlases[edition];
  const [open, setOpen] = useState(false);
  const [carry, setCarry] = useState(true);
  const journey = !open
    ? null
    : departure
      ? { ...departure(), carry }
      : edition === "territory"
        ? null
        : readJourney();
  const anchor = useRef<HTMLButtonElement>(null);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (event.target instanceof Node && !host.current?.contains(event.target))
        setOpen(false);
    };
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      setOpen(false);
      anchor.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <div ref={host} className="atlas-switch">
      <button
        className="atlas-current"
        type="button"
        ref={anchor}
        aria-expanded={open}
        aria-label={"Cambia atlante · " + title}
        title="Cambia atlante"
        onClick={() => setOpen(!open)}
      >
        <span className="atlas-emblem">
          <Icon size={22} strokeWidth={1.85} aria-hidden />
        </span>
        <span className="atlas-id">
          <span className="atlas-name">
            {compact ? short : title}
            <ChevronDown size={16} aria-hidden />
          </span>
          {!compact && <span className="atlas-subtitle">{subtitle}</span>}
        </span>
      </button>
      {open && (
        <nav aria-label="Atlanti di Lamezia Terme" className="atlas-choices">
          {departure && journey && (
            <label className="atlas-setting">
              <input
                type="checkbox"
                checked={carry}
                onChange={(e) => setCarry(e.target.checked)}
              />
              Mantieni la zona dove possibile
            </label>
          )}
          <AtlasGroups>
            {(item) => {
              const active = item === atlases[edition];
              const target = active
                ? { href: item.href, note: undefined }
                : journeyTarget(item.href, journey);
              const label = (
                <>
                  <item.Icon size={19} aria-hidden />
                  <span>
                    <b>{item.title}</b>
                    <small>{target.note ?? item.description}</small>
                  </span>
                  {active && <Check size={17} aria-hidden />}
                </>
              );
              return active ? (
                <button
                  type="button"
                  key={item.href}
                  aria-current="page"
                  onClick={() => {
                    setOpen(false);
                    anchor.current?.focus();
                  }}
                >
                  {label}
                </button>
              ) : (
                <Link
                  key={item.href}
                  href={target.href}
                  state={journey ? { ltAtlas: journey } : undefined}
                  onClick={() => {
                    if (!departure || !journey) return;
                    // Replace only the departing entry so browser Back restores
                    // the same view as selecting Territorio from another map.
                    history.replaceState(
                      { ...history.state, ltAtlas: journey },
                      "",
                      withPublicBasePath(
                        territoryHref(journey) as `/${string}`,
                      ),
                    );
                  }}
                >
                  {label}
                </Link>
              );
            }}
          </AtlasGroups>
        </nav>
      )}
    </div>
  );
}

export function AtlasHeading({ shell }: { shell: Shell }) {
  return (
    <div className="atlas-panel-heading">
      <AtlasSwitcher edition={shell.edition} departure={shell.departure} />
      <button
        type="button"
        className="atlas-collapse"
        aria-label="Nascondi pannello"
        title="Nascondi pannello"
        onClick={shell.closeTools}
      >
        <PanelLeftClose size={19} aria-hidden />
        <X size={20} aria-hidden />
      </button>
    </div>
  );
}

export function AtlasNavigation({
  shell,
  mobile = false,
}: {
  shell: Shell;
  mobile?: boolean;
}) {
  return (
    <div
      className={mobile ? "atlas-dock" : "atlas-tabs"}
      role="group"
      aria-label="Strumenti dell’Atlante"
    >
      {tabs.map(([name, Icon]) => (
        <button
          type="button"
          key={name}
          className="atlas-tab"
          aria-pressed={shell.panel && shell.tab === name}
          onClick={() => shell.openTools(name)}
        >
          <Icon size={17} aria-hidden />
          {name}
        </button>
      ))}
    </div>
  );
}

export function AtlasToolbar({
  shell,
  href,
  downloadLabel,
  download,
  table,
  search = true,
}: {
  shell: Shell;
  href?: () => string;
  downloadLabel?: string;
  download?: () => void;
  table?: () => void;
  search?: boolean;
}) {
  const { isFullPageMap, setFullPageMap, shared, panel, smallScreen } = shell;
  const fullLabel = isFullPageMap
    ? "Esci dalla pagina intera"
    : "Pagina intera";
  return (
    <>
      {!panel && (
        <div className="atlas-launch">
          <AtlasSwitcher
            edition={shell.edition}
            departure={shell.departure}
            compact
          />
          <button
            type="button"
            className="atlas-open"
            aria-label="Cerca e scegli livelli"
            title={search ? "Cerca nell’Atlante" : "Scegli i livelli"}
            onClick={() =>
              shell.openTools(search ? "Esplora" : "Livelli", search)
            }
          >
            {search ? (
              <Search size={18} aria-hidden />
            ) : (
              <Layers size={18} aria-hidden />
            )}
            <span>{search ? "Cerca" : "Livelli"}</span>
          </button>
        </div>
      )}
      <div className="atlas-toolbar" inert={smallScreen && panel}>
        {href && (
          <button
            type="button"
            className="atlas-share-button"
            aria-label="Copia link alla mappa"
            title="Copia link alla mappa"
            onClick={() => void shell.copy(href())}
          >
            <Share2 size={17} aria-hidden />
            <span>Condividi</span>
          </button>
        )}
        {download && (
          <button
            type="button"
            aria-label={downloadLabel}
            title={downloadLabel}
            onClick={download}
          >
            <Download size={18} aria-hidden />
          </button>
        )}
        <button
          type="button"
          aria-label={fullLabel}
          title={fullLabel}
          aria-pressed={isFullPageMap}
          onClick={() => setFullPageMap(!isFullPageMap)}
        >
          {isFullPageMap ? (
            <Minimize2 size={18} aria-hidden />
          ) : (
            <Maximize2 size={18} aria-hidden />
          )}
        </button>
      </div>
      {shared && (
        <div
          role="status"
          className="atlas-share rounded-xl border border-border bg-card p-3 text-xs shadow-lg"
        >
          {shared.startsWith("http") ? (
            <input
              readOnly
              aria-label="Link alla mappa"
              onFocus={(e) => e.currentTarget.select()}
              value={shared}
            />
          ) : (
            shared
          )}
          <button
            className="pl-4 underline"
            type="button"
            onClick={() => shell.setShared("")}
          >
            Chiudi
          </button>
        </div>
      )}
      {table && (
        <button
          className="atlas-skip sr-only focus:not-sr-only"
          type="button"
          onClick={table}
        >
          Salta la mappa e consulta la tabella
        </button>
      )}
    </>
  );
}

export function AtlasTableLink({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  const { many } = useUnitWords();
  return (
    <button
      type="button"
      className="atlas-table-link"
      aria-label="Apri tabella accessibile"
      onClick={onClick}
    >
      <Table2 size={17} aria-hidden /> Tabella delle {many}{" "}
      <span>{children}</span>
      <ChevronRight size={16} aria-hidden />
    </button>
  );
}

export function AtlasReset({ reset }: { reset: () => void }) {
  return (
    <div className="atlas-tools">
      <button
        type="button"
        aria-label="Reimposta vista"
        title="Reimposta vista"
        onClick={reset}
      >
        <Scan size={20} aria-hidden />
      </button>
    </div>
  );
}
