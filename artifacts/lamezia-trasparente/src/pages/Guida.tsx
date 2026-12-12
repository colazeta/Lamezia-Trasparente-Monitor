import { lazy, Suspense, useRef, useState, useSyncExternalStore } from "react";
import { Link, useSearch } from "wouter";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  ChevronDown,
  Columns3,
  Info,
  ListOrdered,
  Search,
  X,
} from "lucide-react";
import { DirectorySymbol } from "@/components/layout/DirectorySymbol";
import { useCivicHelper } from "@/components/helper/CivicHelperContext";
import {
  COMMAND_PALETTE_GROUPS,
  publicSectionLabel,
  type NavItem,
} from "@/components/layout/navSections";
import { findPrimaryNavGroupBySourceLabel } from "@/components/layout/primaryNavigation";
import { PageMeta } from "@/components/seo/PageMeta";
import { openCivicSearch } from "@/components/search/searchLauncher";
import mapArt from "@/assets/indice.svg";
import "./siteMap.css";

const Markdown = lazy(() => import("react-markdown"));

const domains = [
  { title: "Spesa e progetti", preview: "Contratti, PNRR, fornitori" },
  { title: "Decisioni", preview: "Sedute, delibere, Albo" },
  { title: "Dati e fonti", preview: "Open Data e metodo" },
  { title: "Comune e risultati", preview: "Persone e programma" },
  {
    title: "Territorio e legalità",
    preview: "Atlanti, elezioni, beni confiscati",
  },
  { title: "Partecipa", preview: "Proposte, richieste, segnalazioni" },
  { title: "Progetto e supporto", preview: "Informazioni sul sito" },
];

const labels: Record<string, string> = {
  "/accesso-civico": "Accesso civico e richieste",
  "/organi": "Consiglio, Giunta e commissioni",
  "/legalita": "Legalità e trasparenza",
};
const aliases: Record<string, string> = {
  "/convocazioni":
    "calendario eventi riunioni orari video rassegna stampa articoli",
  "/albo/": "atti pubblicazioni ordinanze determine concorsi",
  "/contratti":
    "gare appalti cig fornitori pagamenti soglie europee ue istogramma importi affidamento diretto",
  "/incarichimetro":
    "white list whitelist prefettura rating legalità agcm imprese operatori economici",
  "/promessometro":
    "promesse elettorali programma sindaco impegni riscontri risultati",
  "/atlante-territoriale":
    "immobiliare casa immobili affitti prezzi abitare zone omi",
  "/pnrr": "opere finanziate fondi europei cup",
  "/accesso-civico": "richiesta documenti foia chiedere un documento",
  "/atlante-elettorale": "elezioni voti sezioni risultati comunali mappa",
  "/amministratori":
    "sindaco assessori consiglieri giunta preferenze sezioni voti proposte",
  "/segnalazioni": "segnalare un problema disservizio buche",
  "/opendata": "aeroporto clima popolazione famiglie turismo mobilità dataset",
};
const nameOf = (item: NavItem) =>
  labels[item.href] ?? publicSectionLabel(item.href, item.label);
function normalise(text: string) {
  return text
    .toLocaleLowerCase("it")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Use the same domains as the menu. Technical and support pages remain
// discoverable by name, without filling the default index or the A–Z view.
const directory = COMMAND_PALETTE_GROUPS.flatMap(({ label, items }) => {
  const domain = findPrimaryNavGroupBySourceLabel(label)?.label ?? label;
  return items
    .filter((item) => item.href !== "/guida")
    .map((item) => ({
      ...item,
      domain,
      // Oversight opinions belong with official acts even outside the short menu.
      listed: item.visibility !== "search_only" || item.href === "/pareri",
      title: nameOf(item),
      terms: normalise(
        [
          label,
          domain,
          item.label,
          nameOf(item),
          item.description,
          item.keywords,
          aliases[item.href],
        ].join(" "),
      ),
    }));
});

export const SITE_SECTIONS = domains.map((domain) => ({
  ...domain,
  items: directory.filter((item) => item.domain === domain.title),
}));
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
  const [explained, setExplained] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const params = new URLSearchParams(useSearch());
  const query = (params.get("q") ?? "").slice(0, 100);
  const alphabetical = params.get("ordine") === "az";
  const terms = normalise(query).split(" ").filter(Boolean);
  const searching = terms.length > 0;
  const groups = SITE_SECTIONS.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      searching
        ? terms.every((term) => item.terms.includes(term))
        : item.listed,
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
        <h1 className="civic-title">Mappa del sito</h1>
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
            placeholder="Cerca appalti, elezioni, dati…"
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
        <div className="map-display">
          <div
            className="map-order"
            role="group"
            aria-label="Ordina le sezioni"
          >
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
          <button
            type="button"
            className="map-explain"
            aria-pressed={explained}
            onClick={() => setExplained(!explained)}
          >
            <Info size={16} aria-hidden="true" /> Descrizioni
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
              .map((item) => sectionLink(item, explained))}
          </ul>
        ) : (
          <div className="map-topics">
            {groups.map(({ title, items, preview }) => (
              <details
                key={title + String(searching || explained || !compact)}
                open={searching || explained || !compact}
              >
                <summary>
                  <DirectorySymbol label={title} />
                  <span>
                    {title}
                    {!searching && <small>{preview}</small>}
                  </span>
                  <span className="map-size" aria-hidden="true">
                    {items.length}
                  </span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <ul>{items.map((item) => sectionLink(item, explained))}</ul>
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
