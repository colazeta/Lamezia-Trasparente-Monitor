import { ArrowRight, Search, X } from "lucide-react";
import { useRef, useState, type MouseEvent } from "react";
import { Link } from "wouter";
import { findSections, isSearchSectionAvailable } from "@/components/search/sectionSearch";
import { useSearchDate } from "@/components/search/useSearchDate";
import { openCivicSearch } from "@/components/search/searchLauncher";
import {
  CIVIC_RESULT_KIND_LABELS,
  useCivicMatches,
} from "@/components/search/useCivicMatches";

const examples = ["Scordovillo", "Aeroporto", "Microforesta"];

export function HomeSearch() {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const region = useRef<HTMLDivElement>(null);
  const searchDate = useSearchDate(expanded);
  const shortcut = expanded ? findSections(query, searchDate)?.shortcut : undefined;
  const matches = useCivicMatches(expanded ? query : "", shortcut ? 2 : 3);
  const showResults = expanded && matches.status !== "idle";

  function change(term: string) {
    setQuery(term);
    setExpanded(true);
  }

  function guardExpiredShortcut(event: MouseEvent<HTMLAnchorElement>) {
    if (shortcut && !isSearchSectionAvailable(shortcut.href)) {
      event.preventDefault();
      input.current?.focus({ preventScroll: true });
      setExpanded(false);
    }
  }

  function showAll() {
    input.current?.focus({ preventScroll: true });
    setExpanded(false);
    openCivicSearch(query.trim());
  }

  return (
    <div
      className="home-search"
      ref={region}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setExpanded(false);
      }}
      onKeyDown={(event) => {
        if (!showResults) return;
        if (event.key === "Escape") {
          event.preventDefault();
          input.current?.focus();
          setExpanded(false);
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          const links = Array.from(
            region.current?.querySelectorAll<HTMLElement>(
              ".home-matches a, .home-matches button",
            ) ?? [],
          );
          if (!links.length) return;
          event.preventDefault();
          const index = links.indexOf(event.target as HTMLElement);
          const next =
            event.key === "ArrowDown"
              ? index + 1
              : index < 0
                ? links.length - 1
                : index - 1;
          (links[next] ?? input.current)?.focus();
        }
      }}
    >
      <form
        role="search"
        aria-label="Cerca nella città"
        onSubmit={(event) => {
          event.preventDefault();
          showAll();
        }}
      >
        <Search aria-hidden="true" size={23} strokeWidth={1.9} />
        <input
          ref={input}
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          value={query}
          aria-label="Cerca un tema, una seduta o una persona"
          aria-controls={showResults ? "home-matches" : undefined}
          placeholder="Cerca sedute, temi, persone"
          onChange={(event) => change(event.currentTarget.value)}
          onFocus={() => setExpanded(true)}
          onClick={() => setExpanded(true)}
        />
        {query && (
          <button
            type="button"
            className="home-clear"
            aria-label="Cancella ricerca"
            onClick={() => {
              change("");
              input.current?.focus();
            }}
          >
            <X size={19} aria-hidden="true" />
          </button>
        )}
        <button
          type="submit"
          className="home-go"
          aria-haspopup="dialog"
          aria-label="Cerca un argomento o una persona"
        >
          <span>Cerca</span>
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      </form>
      {showResults && (
        <div className="home-matches" id="home-matches">
          {shortcut && (
            <Link href={shortcut.href} className="home-section-match"
              onClickCapture={guardExpiredShortcut} onAuxClickCapture={guardExpiredShortcut}>
              <shortcut.icon size={21} aria-hidden="true" />
              <span>
                <strong>{shortcut.label}</strong>
                <small>
                  Sezione · {shortcut.group}
                  {shortcut.statusLabel && " · " + shortcut.statusLabel}
                </small>
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          )}
          <p
            role="status"
            className={
              matches.status === "ready" && (matches.results.length || shortcut)
                ? "sr-only"
                : undefined
            }
          >
            {matches.status === "ready"
              ? matches.results.length || shortcut
                ? "Suggerimenti disponibili"
                : "Nessuna corrispondenza tra le schede. Prova nelle sezioni del sito."
              : matches.status === "error"
                ? "Indice temporaneamente non disponibile. Puoi cercare tra le sezioni."
                : "Ricerca in corso…"}
          </p>
          {matches.status === "ready" &&
            matches.results.map((item) => (
              <Link key={item.id} href={item.href}>
                <span>
                  <strong>{item.label}</strong>
                  <small>
                    {CIVIC_RESULT_KIND_LABELS[item.kind]} · {item.statusLabel}
                  </small>
                </span>
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
            ))}
          <button type="button" onClick={showAll} aria-haspopup="dialog">
            Cerca in tutto il sito <ArrowRight aria-hidden="true" size={18} />
          </button>
        </div>
      )}
      <div className="home-examples">
        <span>Prova</span>
        {examples.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => {
              change(term);
              input.current?.focus();
            }}
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
}
