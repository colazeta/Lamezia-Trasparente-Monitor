import { ArrowRight, Search, X } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "wouter";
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
  const matches = useCivicMatches(expanded ? query : "", 3);
  const showResults = expanded && matches.status !== "idle";

  function change(term: string) {
    setQuery(term);
    setExpanded(true);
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
          placeholder="Temi, sedute, persone"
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
          <ArrowRight size={24} strokeWidth={2} aria-hidden="true" />
        </button>
      </form>
      {showResults && (
        <div className="home-matches" id="home-matches">
          <p
            role="status"
            className={
              matches.status === "ready" && matches.results.length
                ? "sr-only"
                : undefined
            }
          >
            {matches.status === "ready"
              ? matches.results.length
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
        <span>Prova con</span>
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
