import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ChartColumn,
  MapPin,
  Pentagon,
  Search,
  Signpost,
  X,
} from "lucide-react";
import {
  getSectionId,
  getSectionPublicLabel,
  type AtlanteFeature,
  type AtlanteIndicatorDefinition,
} from "@/data/atlanteTerritoriale";
import streets from "@/data/atlas-streets.json";
import places from "@/data/atlas-places.json";

export function locality(feature: AtlanteFeature) {
  const id = feature.properties?.istat_location_2021?.loc21_id;
  return id ? (places.places as Record<string, string>)[id] : undefined;
}

type Street = (typeof streets.streets)[number];
type Target =
  | { type: "Indicatore" | "Località" | "Sezione"; value: string }
  | { type: "Via · circa"; value: Street };

const icons = {
  Indicatore: ChartColumn,
  Località: MapPin,
  Sezione: Pentagon,
  "Via · circa": Signpost,
};
const pageSize = 8;

function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function entry(label: string, target: Target, category = "") {
  const words = fold(label);
  return {
    label,
    target,
    words,
    compact: words.replaceAll(" ", ""),
    category: fold(category),
  };
}

const roads = streets.streets.map((value) =>
  entry(value.name, { type: "Via · circa", value }),
);
const shortcuts = ["Nicastro-Sambiase", "Santa Eufemia Lamezia", "Fronti"];
type Entry = ReturnType<typeof entry>;

function search(index: Entry[], query: string) {
  if (!query.trim()) {
    return shortcuts.flatMap((name) =>
      index.filter(
        ({ label, target }) => target.type === "Località" && label === name,
      ),
    );
  }
  const words = fold(query);
  if (!words) return [];
  const q = words.replaceAll(" ", "");
  const tokens = words.split(" ");
  const number = /^(?:sezione|areacensuaria)?(\d+)$/.exec(q)?.[1];
  function rank({ words, compact, target, category }: Entry) {
    if (number && target.type === "Sezione") {
      const id = target.value;
      if (id === number || Number(id.slice(-7)) === Number(number)) return 0;
      return id.endsWith(number) ? 4 : Infinity;
    }
    if (compact === q) return 0;
    if (compact.startsWith(q)) return 1;
    if (words.includes(" " + q)) return 2;
    if (compact.includes(q)) return 3;
    // “Corso Nicotera” also finds “Corso Giovanni Nicotera”.
    if (tokens.length > 1 && tokens.every((token) => words.includes(token)))
      return 4;
    return category.startsWith(q) ? 5 : Infinity;
  }
  return index
    .map((item) => ({ item, score: rank(item) }))
    .filter(({ score }) => Number.isFinite(score))
    .sort((a, b) => a.score - b.score)
    .map(({ item }) => item);
}

export function AtlasSearch({
  features,
  indicators,
  onSelect,
  onIndicator,
  onStreet,
  onLocality,
}: {
  features: AtlanteFeature[];
  indicators: AtlanteIndicatorDefinition[];
  onSelect: (id: string) => void;
  onIndicator: (id: string) => void;
  onStreet: (street: Street) => void;
  onLocality: (code: string) => void;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(() => typeof window === "undefined" ? "" :
    (new URLSearchParams(window.location.search).get("cercaLuogo") ?? "").trim().slice(0, 100));
  const [open, setOpen] = useState(Boolean(query));
  const [limit, setLimit] = useState(pageSize);
  const index = useMemo(() => {
    const linked = new Set(
      features.map((f) => f.properties?.istat_location_2021?.loc21_id),
    );
    return [
      ...Object.entries(places.places)
        .filter(([code]) => linked.has(code))
        .map(([value, name]) => entry(name, { type: "Località", value })),
      ...indicators.map((x) =>
        entry(x.label, { type: "Indicatore", value: x.id }, x.categoryLabel),
      ),
      ...roads,
      ...features.map((f) =>
        entry(getSectionPublicLabel(f), {
          type: "Sezione",
          value: getSectionId(f),
        }),
      ),
    ];
  }, [features, indicators]);
  const matches = useMemo(() => search(index, query), [index, query]);
  const expanded = open && (!!query.trim() || matches.length > 0);

  useEffect(() => {
    if (!expanded) return;
    function dismiss(e: Event) {
      // Do not move the pressed control under the pointer before its click.
      if (
        e.type === "focusin" &&
        !(e.target as Element).matches(":focus-visible")
      )
        return;
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("click", dismiss, true);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("click", dismiss, true);
      document.removeEventListener("focusin", dismiss);
    };
  }, [expanded]);

  useEffect(() => {
    if (limit > pageSize)
      results.current?.querySelectorAll("button")[limit - pageSize]?.focus();
  }, [limit]);

  function reset(value: string, visible: boolean) {
    setQuery(value);
    setLimit(pageSize);
    setOpen(visible);
  }

  function choose({ target }: Entry) {
    reset("", false);
    switch (target.type) {
      case "Sezione":
        return onSelect(target.value);
      case "Indicatore":
        return onIndicator(target.value);
      case "Località":
        return onLocality(target.value);
      case "Via · circa":
        return onStreet(target.value);
    }
  }

  return (
    <div
      className="atlas-search"
      ref={root}
      role="search"
      aria-label="Ricerca nell’Atlante"
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing) return;
        const field = input.current;
        if (e.key === "Escape" && (expanded || query)) {
          e.preventDefault();
          e.stopPropagation();
          field?.focus();
          reset("", false);
        } else if (e.key === "Enter" && e.target === field) {
          e.preventDefault();
          if (query.trim() && matches.length) choose(matches[0]);
          else setOpen(true);
        } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          if (
            e.target !== field &&
            !results.current?.contains(e.target as Node)
          )
            return;
          e.preventDefault();
          setOpen(true);
          const rows = Array.from(
            results.current?.querySelectorAll("button") ?? [],
          );
          const current = rows.indexOf(e.target as HTMLButtonElement);
          const next =
            e.key === "ArrowDown"
              ? current + 1
              : current === -1
                ? rows.length - 1
                : current - 1;
          (rows[next] ?? field)?.focus();
        }
      }}
    >
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-3 size-5 text-muted-foreground"
          aria-hidden
        />
        <input
          ref={input}
          aria-label="Cerca via, località, sezione o indicatore"
          aria-controls={expanded ? id : undefined}
          aria-describedby={id + "-help"}
          className="block h-11 w-full rounded-xl border border-border bg-slate-100/80 pl-10 pr-9 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/10 sm:text-sm dark:bg-muted"
          placeholder="Cerca via, località o sezione"
          type="text"
          autoComplete="off"
          enterKeyHint="search"
          spellCheck={false}
          value={query}
          onClick={() => setOpen(true)}
          onFocus={() => setOpen(true)}
          onChange={(e) => reset(e.target.value, true)}
        />
        <span className="sr-only" id={id + "-help"}>
          Puoi cercare anche un indicatore. Usa le frecce per scorrere i
          risultati, Invio per scegliere ed Esc per chiudere.
        </span>
        {query && (
          <button
            className="absolute right-0 top-0 rounded-xl p-3 text-muted-foreground hover:text-foreground"
            type="button"
            aria-label="Cancella ricerca"
            onClick={() => {
              input.current?.focus();
              reset("", true);
            }}
          >
            <X className="size-5" aria-hidden />
          </button>
        )}
      </div>
      {expanded && (
        <div className="mt-2 text-xs" id={id}>
          <p role="status" className="mb-1 px-1 text-muted-foreground">
            {!query.trim()
              ? "Località ISTAT 2021"
              : matches.length
                ? matches.length === 1
                  ? "1 risultato"
                  : matches.length + " risultati"
                : "Nessuna corrispondenza nell’indice parziale. Prova con parte del nome o il codice della sezione."}
          </p>
          <div
            key={query}
            ref={results}
            className="max-h-[min(34dvh,15rem)] overflow-y-auto overscroll-contain p-1"
          >
            {matches.slice(0, limit).map((hit) => {
              const { type } = hit.target;
              const Icon = icons[type];
              return (
                <button
                  type="button"
                  key={
                    type +
                    (type === "Via · circa" ? hit.label : hit.target.value)
                  }
                  onClick={(event) => {
                    if (event.detail === 0)
                      input.current?.focus({ preventScroll: true });
                    choose(hit);
                  }}
                  className="flex min-h-11 w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-muted focus-visible:bg-primary/5"
                >
                  <Icon className="size-4 shrink-0 text-primary" aria-hidden />
                  <span className="min-w-0 flex-1 text-[13px] font-semibold leading-4 [overflow-wrap:anywhere]">
                    {hit.label}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {type}
                  </span>
                </button>
              );
            })}
            {limit < matches.length && (
              <button
                type="button"
                className="min-h-11 w-full rounded-lg font-semibold text-primary hover:bg-muted"
                onClick={() => setLimit(limit + pageSize)}
              >
                Altri risultati · {limit} di {matches.length}
              </button>
            )}
          </div>
          {query.trim() && (
            <p className="mt-1 px-1 leading-relaxed text-muted-foreground">
              Località ISTAT 2021. Inquadrature indicative per{" "}
              {streets.streets.length} di{" "}
              {streets.total.toLocaleString("it-IT", { useGrouping: "always" })} voci, senza attribuzione
              alle sezioni.{" "}
              <a className="underline" href={streets.url}>
                ANNCSU · 02/06/2026 · CC BY 4.0
              </a>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
