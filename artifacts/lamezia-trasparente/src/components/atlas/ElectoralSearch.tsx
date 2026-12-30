import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import { ChartColumn, Pentagon, Search, Signpost, X } from "lucide-react";
import { candidates, section, zonesOf, type Street } from "@/data/electoralAtlas";

type Props = {
  streets: Street[] | null | undefined;
  select: (n: number) => void;
  choices: { id: string; name: string }[];
  choose: (id: string) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  onSearching: (active: boolean) => void;
};
type Hit = {
  name: string;
  label: string;
  target: string | number;
  road?: boolean;
};

const pageSize = 8;
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

function streetIndex(streets: Props["streets"]) {
  // Collapse only identical rows. The same street can belong to several
  // sections, and each range of house numbers must remain visible.
  const seen = new Set<string>();
  return (streets ?? []).flatMap(([target, name]) => {
    const key = target + "|" + name;
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ name, target, words: fold(name) }];
  });
}

function find(
  query: string,
  roads: ReturnType<typeof streetIndex>,
  choices: Props["choices"],
): Hit[] {
  const q = fold(query);
  if (!q) return [];
  const number = /^(?:sez(?:ione)?\s*)?(\d+)$/.exec(q)?.[1];
  if (number) {
    const target = Number(number);
    return target >= 1 && target <= 78
      ? [
          {
            name: section(target),
            label: target === 78 ? "Solo dati" : "Sezione",
            target,
          },
        ]
      : [];
  }
  if (q.length < 2) return [];
  const tokens = q.split(" ");
  const compact = q.replaceAll(" ", "");
  const matches = (words: string) =>
    words.replaceAll(" ", "").includes(compact) ||
    tokens.every((token) => words.includes(token));

  const hits: Hit[] = [];
  if (matches("ospedale ospedaliera"))
    hits.push({ name: section(78), label: "Solo dati", target: 78 });
  for (const { id, name } of choices) {
    const label = candidates.some((c) => c.id === id)
      ? "Candidato"
      : /^l\d{2}$/.test(id)
        ? "Lista"
        : "Indicatore";
    if (matches(fold(label + " " + name))) {
      hits.push({ name, label, target: id });
    }
  }
  if (q.length >= 3) {
    for (let n = 1; n < 78; n++)
      if (matches(fold(zonesOf(n))))
        hits.push({ name: section(n), label: zonesOf(n), target: n });
    for (const { name, target, words } of roads) {
      if (matches(words))
        hits.push({ name, target, road: true, label: "Sez. " + target });
    }
  }
  return hits;
}

export function ElectoralSearch({
  streets,
  choices,
  choose,
  select,
  inputRef,
  onSearching,
}: Props) {
  const id = useId();
  const results = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const active = !!query.trim();
  const roads = useMemo(() => streetIndex(streets), [streets]);
  const hits = useMemo(
    () => find(query, roads, choices),
    [query, roads, choices],
  );

  useEffect(() => {
    if (!active) return;
    onSearching(true);
    return () => onSearching(false);
  }, [active, onSearching]);

  useEffect(() => {
    if (limit > pageSize)
      results.current?.querySelectorAll("button")[limit - pageSize]?.focus();
  }, [limit]);

  function update(text: string) {
    setQuery(text);
    setLimit(pageSize);
  }
  function pick(hit: Hit) {
    update("");
    if (typeof hit.target === "number") select(hit.target);
    else choose(hit.target);
  }

  return (
    <div
      className="atlas-search"
      role="search"
      aria-label="Ricerca nell’Atlante elettorale"
      onKeyDown={(e) => {
        if (e.nativeEvent.isComposing || !query) return;
        if (!["Escape", "Enter", "ArrowDown", "ArrowUp"].includes(e.key))
          return;
        const field = inputRef.current;
        const buttons = Array.from(
          results.current?.querySelectorAll("button") ?? [],
        );
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          update("");
          field?.focus();
        } else if (e.key === "Enter" && e.target === field) {
          e.preventDefault();
          // A street name alone cannot disambiguate electoral sections.
          if (hits.length === 1 || typeof hits[0]?.target === "string")
            pick(hits[0]);
          else buttons[0]?.focus();
        } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          const index = buttons.indexOf(e.target as HTMLButtonElement);
          if (index < 0 && e.target !== field) return;
          e.preventDefault();
          const next =
            e.key === "ArrowDown"
              ? index + 1
              : index < 0
                ? buttons.length - 1
                : index - 1;
          (buttons[next] ?? field)?.focus();
        }
      }}
    >
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-3 size-5 text-muted-foreground"
          aria-hidden
        />
        <input
          ref={inputRef}
          type="search"
          aria-label="Cerca via, sezione, candidato o indicatore"
          aria-describedby={id + "-help"}
          aria-controls={active ? id : undefined}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          className="block h-11 w-full rounded-xl border border-border bg-slate-100/80 pl-10 pr-9 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/10 sm:text-sm dark:bg-muted [&::-webkit-search-cancel-button]:appearance-none"
          placeholder="Cerca via, sezione o lista"
          value={query}
          onChange={(e) => update(e.target.value)}
        />
        <span className="sr-only" id={id + "-help"}>
          Cerca anche una lista o un indicatore. Usa le frecce per scorrere i
          risultati, Invio per scegliere ed Esc per cancellare.
        </span>
        {query && (
          <button
            type="button"
            aria-label="Cancella ricerca"
            className="absolute right-0 top-0 rounded-xl p-3 text-muted-foreground hover:text-foreground"
            onClick={() => {
              update("");
              inputRef.current?.focus();
            }}
          >
            <X className="size-5" aria-hidden />
          </button>
        )}
      </div>
      {active && (
        <div id={id} className="mt-2 pb-3 text-xs">
          <p role="status" className="mb-1 px-1 text-muted-foreground">
            {hits.length
              ? hits.length === 1
                ? "1 risultato"
                : hits.length + " risultati"
              : "Nessuna corrispondenza. Prova con una sezione da 1 a 78 o almeno tre lettere della via."}
          </p>
          {hits.some((hit) => hit.road) && (
            <p className="mb-1 px-1 leading-relaxed text-muted-foreground">
              Stradario di ottobre 2020. Verifica gli intervalli dei civici. Per
              sapere dove votare consulta il Comune.
            </p>
          )}
          <div
            ref={results}
            key={query}
            className="max-h-[min(44dvh,23rem)] overflow-y-auto overscroll-contain p-1"
          >
            {hits.slice(0, limit).map((hit) => {
              const Icon = hit.road
                ? Signpost
                : typeof hit.target === "number"
                  ? Pentagon
                  : ChartColumn;
              return (
                <button
                  key={hit.target + "|" + hit.name}
                  type="button"
                  className="flex min-h-11 w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-muted focus-visible:bg-primary/5"
                  onClick={(event) => {
                    if (event.detail === 0)
                      inputRef.current?.focus({ preventScroll: true });
                    pick(hit);
                  }}
                >
                  <Icon className="size-4 shrink-0 text-primary" aria-hidden />
                  <span className="min-w-0 flex-1 text-[13px] font-semibold leading-4 [overflow-wrap:anywhere]">
                    {hit.name}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {hit.label}
                  </span>
                </button>
              );
            })}
            {limit < hits.length && (
              <button
                type="button"
                className="min-h-11 w-full rounded-lg font-semibold text-primary hover:bg-muted"
                onClick={() => setLimit(limit + pageSize)}
              >
                Altri risultati · {limit} di {hits.length}
              </button>
            )}
          </div>
        </div>
      )}
      {!streets && (
        <p className="mt-2 px-1 text-xs text-muted-foreground">
          {streets === null
            ? "Ricerca nello stradario non disponibile."
            : "Caricamento dello stradario…"}
        </p>
      )}
    </div>
  );
}
