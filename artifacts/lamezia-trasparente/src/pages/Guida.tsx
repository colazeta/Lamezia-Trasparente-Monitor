import { lazy, Suspense, useRef, useSyncExternalStore } from "react";
import { Link, useSearch } from "wouter";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  ChevronDown,
  Columns3,
  Compass,
  Database,
  FileText,
  HeartHandshake,
  Info,
  Landmark,
  ListOrdered,
  Map as MapIcon,
  Scale,
  Search,
  Wallet,
  X,
} from "lucide-react";
import { useCivicHelper } from "@/components/helper/CivicHelperContext";
import {
  COMMAND_PALETTE_GROUPS,
  type NavItem,
} from "@/components/layout/navSections";
import { PageMeta } from "@/components/seo/PageMeta";
import { openCivicSearch } from "@/components/search/searchLauncher";
import mapArt from "@/assets/indice.svg";
import "./siteMap.css";

const Markdown = lazy(() => import("react-markdown"));

// The palette inventory includes the secondary routes and excludes placeholders,
// private pages and redirects. A separate list would go stale on the static site.
const domains = new Map([
  [
    "Atti",
    {
      icon: FileText,
      title: "Atti e decisioni",
      preview: "Sedute, delibere e Albo pretorio",
    },
  ],
  [
    "Spesa",
    {
      icon: Wallet,
      title: "Spesa e progetti",
      preview: "Contratti, PNRR e incarichi",
    },
  ],
  [
    "Comune",
    {
      icon: Landmark,
      title: "Comune e risultati",
      preview: "Amministratori, organi e obiettivi",
    },
  ],
  [
    "Territorio",
    {
      icon: MapIcon,
      title: "Territorio",
      preview: "Mappe, elezioni e problemi segnalati",
    },
  ],
  [
    "Legalità",
    {
      icon: Scale,
      title: "Legalità e memoria",
      preview: "Beni confiscati e Trame Festival",
    },
  ],
  [
    "Partecipa",
    {
      icon: HeartHandshake,
      title: "Partecipa",
      preview: "Proposte, segnalazioni e accesso civico",
    },
  ],
  [
    "Dati",
    {
      icon: Database,
      title: "Dati e fonti",
      preview: "Open Data, statistiche e metodologia",
    },
  ],
  [
    "Progetto e supporto",
    {
      icon: Compass,
      title: "Il progetto",
      preview: "Chi siamo, contatti e note legali",
    },
  ],
]);

const labels: Record<string, string> = {
  "/promessometro": "Impegni programmatici",
  "/interventi-locali": "Interventi locali valutati",
  "/macchina-comunale": "Personale e assunzioni",
  "/performance": "Risultati del Comune",
  "/accesso-civico": "Accesso civico e richieste",
  "/stato-monitoraggio": "Stato delle fonti",
  "/legalita/trame-festival": "Trame Festival",
  "/incarichimetro": "Incarichi e consulenze",
  "/organi": "Consiglio, Giunta e commissioni",
  "/roadmap": "Sviluppi del progetto",
};
const aliases: Record<string, string> = {
  "/convocazioni": "calendario eventi riunioni orari",
  "/albo/": "atti pubblicazioni ordinanze determine concorsi",
  "/contratti": "gare appalti cig fornitori pagamenti",
  "/pnrr": "opere finanziate fondi europei cup",
  "/accesso-civico": "richiesta documenti foia chiedere un documento",
  "/atlante-elettorale": "elezioni voti sezioni risultati comunali mappa",
  "/amministratori": "sindaco assessori consiglieri giunta",
  "/segnalazioni": "segnalare un problema disservizio buche",
  "/opendata": "aeroporto clima popolazione famiglie turismo mobilità dataset",
};
const nameOf = (item: NavItem) => labels[item.href] ?? item.label;
function normalise(text: string) {
  return text
    .toLocaleLowerCase("it")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export const SITE_SECTIONS = COMMAND_PALETTE_GROUPS.map(({ label, items }) => ({
  label,
  ...(domains.get(label) ?? { title: label, icon: Compass, preview: "" }),
  items: items
    .filter((item) => item.href !== "/guida")
    .map((item) => ({
      ...item,
      title: nameOf(item),
      terms: normalise(
        [
          item.label,
          nameOf(item),
          item.description,
          item.keywords,
          aliases[item.href],
          label,
          domains.get(label)?.title,
        ].join(" "),
      ),
    })),
}))
  .filter((section) => section.items.length)
  .sort(
    (a, b) =>
      [...domains.keys()].indexOf(a.label) -
      [...domains.keys()].indexOf(b.label),
  );
type Entry = (typeof SITE_SECTIONS)[number]["items"][number];

function sectionLink(item: Entry, explained: boolean) {
  return (
    <li key={item.href}>
      <Link href={item.href}>
        <span>
          {item.title}
          {explained && <small>{item.description}</small>}
        </span>
        <ArrowUpRight size={17} aria-hidden="true" />
      </Link>
    </li>
  );
}

const compactQuery = "(max-width: 43.99rem)";
function onWidthChange(update: () => void) {
  const screen = window.matchMedia(compactQuery);
  screen.addEventListener("change", update);
  return () => screen.removeEventListener("change", update);
}
export function Guida() {
  const compact = useSyncExternalStore(
    onWidthChange,
    () => window.matchMedia(compactQuery).matches,
    () => false,
  );
  const { guideContents, openIntro, openAssistant } = useCivicHelper();
  const input = useRef<HTMLInputElement>(null);
  const params = new URLSearchParams(useSearch());
  const query = (params.get("q") ?? "").slice(0, 100);
  const alphabetical = params.get("ordine") === "az";
  const terms = normalise(query).split(" ").filter(Boolean);
  const searching = terms.length > 0;
  const groups = SITE_SECTIONS.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      terms.every((t) => item.terms.includes(t)),
    ),
  })).filter((group) => group.items.length);
  const entries = groups.flatMap((group) => group.items);
  const chapters = (
    Array.isArray(guideContents?.storyChapters)
      ? guideContents.storyChapters
      : []
  )
    .slice()
    .sort((a, b) => a.order - b.order);
  function change(key: "q" | "ordine", value: string) {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    window.history.replaceState(window.history.state, "", url);
  }
  function clear() {
    change("q", "");
    input.current?.focus();
  }
  return (
    <div className="civic-wrap site-directory">
      <PageMeta
        title="Mappa del sito e guida"
        description="Cerca le pagine di Lamezia Trasparente per argomento o in ordine alfabetico. Consulta atti, spesa, amministratori, dati e proposte."
        path="/guida"
      />
      <header className="map-intro">
        <div>
          <h1 className="civic-title">Mappa del sito</h1>
          <p className="civic-intro-text">
            Trova la pagina che ti serve, anche se non ne ricordi il nome.
          </p>
        </div>
        <img alt="" src={mapArt} width="330" height="154" />
      </header>
      <div className="map-controls">
        <div className="map-search" role="search" aria-label="Mappa del sito">
          <Search aria-hidden="true" size={20} />
          <input
            ref={input}
            type="search"
            aria-label="Cerca una sezione"
            maxLength={100}
            value={query}
            placeholder="Es. appalti o elezioni"
            onChange={(event) => change("q", event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                clear();
              }
            }}
          />
          {query && (
            <button type="button" aria-label="Cancella ricerca" onClick={clear}>
              <X aria-hidden="true" size={18} />
            </button>
          )}
        </div>
        <div className="map-order" role="group" aria-label="Ordina le sezioni">
          <button
            type="button"
            aria-pressed={!alphabetical}
            onClick={() => change("ordine", "")}
          >
            <Columns3 aria-hidden="true" size={17} />
            Argomenti
          </button>
          <button
            type="button"
            aria-pressed={alphabetical}
            onClick={() => change("ordine", "az")}
          >
            <ListOrdered aria-hidden="true" size={18} />
            A–Z
          </button>
        </div>
      </div>
      <p role="status" className={searching ? "map-count" : "sr-only"}>
        {entries.length === 0
          ? "Nessuna sezione trovata"
          : entries.length === 1
            ? "1 sezione"
            : entries.length + " sezioni"}
      </p>
      <nav aria-label="Pagine del sito">
        {alphabetical ? (
          <ul className="map-alpha">
            {entries
              .sort((a, b) => a.title.localeCompare(b.title, "it"))
              .map((item) => sectionLink(item, searching))}
          </ul>
        ) : (
          <div className="map-topics">
            {groups.map(({ title, icon: Icon, items, preview }) => (
              <details
                key={title + String(searching) + String(compact)}
                open={searching || !compact}
              >
                <summary>
                  <Icon aria-hidden="true" size={22} />
                  <span>
                    {title}
                    {!searching && <small>{preview}</small>}
                  </span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <ul>{items.map((item) => sectionLink(item, searching))}</ul>
              </details>
            ))}
          </div>
        )}
      </nav>
      {searching && (
        <div className="map-more">
          <button type="button" onClick={() => openCivicSearch(query.trim())}>
            Cerca “{query.trim()}” nelle schede{" "}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
          <button type="button" onClick={clear}>
            Tutte le sezioni
          </button>
        </div>
      )}
      <div className="map-help">
        <button type="button" onClick={openIntro}>
          <Info size={18} aria-hidden="true" />
          Introduzione al sito
        </button>
        <button type="button" onClick={openAssistant}>
          <Bot size={18} aria-hidden="true" />
          Assistente civico
        </button>
        <Link href="/">
          Torna alla home <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
      {chapters.length > 0 && (
        <details className="map-story">
          <summary>La storia del progetto</summary>
          <Suspense fallback={<p role="status">Caricamento…</p>}>
            {chapters.map((chapter) => (
              <article key={chapter.id} className="prose dark:prose-invert">
                <h2>{chapter.title}</h2>
                <Markdown>{chapter.body}</Markdown>
              </article>
            ))}
          </Suspense>
        </details>
      )}
    </div>
  );
}
