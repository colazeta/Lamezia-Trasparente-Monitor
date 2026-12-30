import { SectionCover } from "@/components/layout/SectionCover";
import { ExternalLink, Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState, useRef } from "react";
import { useLocation, useSearch } from "wouter";

import { DeliberaRow } from "@/components/acts/DeliberaRow";
import { PageMeta } from "@/components/seo/PageMeta";
import { ALBO_DELIBERE_URL } from "@/data/delibereRecenti";
import { useDelibere } from "@/hooks/useDelibere";
import {
  ALL_DELIBERE_THEMES,
  DEFAULT_DELIBERA_FILTERS,
  deliberaDay,
  deliberaThemeOptions,
  deliberaYearOptions,
  filterDelibere,
  parseDeliberaReaderState,
  updateDeliberaReaderSearch,
  type DeliberaFilterState,
  type DeliberaListItem,
  type DeliberaOrganFilter,
} from "@/lib/delibereView";
import { romeDay } from "@/lib/scadenze";
import "@/components/acts/acts.css";
import "@/components/layout/civicDirectory.css";

import "./delibereRegistro.css";
const STEP = 30;

const ORGANS: { value: DeliberaOrganFilter; label: string }[] = [
  { value: "all", label: "Tutte" },
  { value: "giunta", label: "Giunta" },
  { value: "consiglio", label: "Consiglio" },
];
const SOURCES = {
  albo: "Dall’Albo",
  trasparenza: "Da Amministrazione trasparente",
  citazioni: "Citate in altri atti",
};
const DATES = {
  atto: "Con la data dell’atto",
  pubblicazione: "Solo con la data di pubblicazione",
};

const inItalian = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat("it-IT", {
    timeZone: "UTC",
    ...options,
  });
  return (day: string) => format.format(new Date(day));
};
const longDate = inItalian({ dateStyle: "long" });
const weekday = inItalian({ weekday: "long", day: "numeric", month: "long" });
const monthName = inItalian({ month: "long", year: "numeric" });

function dayLabel(day: string) {
  const year = day.slice(0, 4);
  return romeDay().startsWith(year) ? weekday(day) : `${weekday(day)} ${year}`;
}

function monthRange(month: string) {
  const last = new Date(`${month}-01T00:00:00Z`);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  return { dateFrom: `${month}-01`, dateTo: last.toISOString().slice(0, 10) };
}

const sourceOf = (item: DeliberaListItem) =>
  item.origin === "citation"
    ? "citazioni"
    : item.origin === "trasparenza"
      ? "trasparenza"
      : "albo";

function byDay(items: readonly DeliberaListItem[]) {
  const days = new Map<string, DeliberaListItem[]>();
  for (const item of items) {
    const day = deliberaDay(item) ?? "";
    days.set(day, [...(days.get(day) ?? []), item]);
  }
  return [...days];
}

export function Delibere() {
  const search = useSearch();
  const [, navigate] = useLocation();
  const { items, summary } = useDelibere();

  const state = useMemo(() => parseDeliberaReaderState(search), [search]);
  const params = new URLSearchParams(search);
  const extra = {
    fonte: params.get("fonte") ?? "",
    data: params.get("data") ?? "",
    pdf: params.get("pdf") === "1" ? "1" : "",
  };
  const steps = Math.max(1, Math.min(100, Number(params.get("mostra")) || 1));
  const themes = useMemo(() => deliberaThemeOptions(items), [items]);
  const theme = themes.some(({ id }) => id === state.theme)
    ? state.theme
    : ALL_DELIBERE_THEMES;

  const filtered = Boolean(
    state.query ||
    state.organ !== "all" ||
    theme !== ALL_DELIBERE_THEMES ||
    state.year ||
    state.dateFrom ||
    state.dateTo ||
    extra.fonte ||
    extra.data ||
    extra.pdf,
  );
  const [searchOpen, setSearchOpen] = useState(Boolean(state.query));
  const field = useRef<HTMLInputElement>(null);
  const filters = useRef<HTMLDetailsElement>(null);
  const [expanded, setExpanded] = useState(false);

  const found = filterDelibere(items, { ...state, theme }).filter(
    (item) =>
      (!extra.fonte || sourceOf(item) === extra.fonte) &&
      (!extra.pdf || item.archivedDocumentPath) &&
      (!extra.data || (extra.data === "atto") === Boolean(item.actDate)),
  );
  const list = found;
  const counts = new Map<string, number>();
  for (const row of list) {
    const day = deliberaDay(row) ?? "";
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }

  function update(
    patch: Partial<DeliberaFilterState> & Partial<typeof extra>,
    { more = 1, replace = false } = {},
  ) {
    const { fonte, data, pdf, ...filters } = { ...extra, ...patch };
    const next = new URLSearchParams(
      updateDeliberaReaderSearch(search, filters),
    );
    // Lo spazio dopo una parola resta, altrimenti non si scrive la seconda.
    if (patch.query?.trim()) next.set("q", patch.query);
    for (const [key, value] of Object.entries({ fonte, data, pdf }))
      if (value) next.set(key, value);
    if (more > 1) next.set("mostra", String(more));
    navigate(`/delibere${next.size ? `?${next}` : ""}`, { replace });
  }

  const months = [
    ...new Set(items.flatMap((item) => deliberaDay(item)?.slice(0, 7) ?? [])),
  ];
  const period =
    state.year ||
    months.find((month) => {
      const { dateFrom, dateTo } = monthRange(month);
      return state.dateFrom === dateFrom && state.dateTo === dateTo;
    }) ||
    "";
  const chosen = [
    state.query && !searchOpen && state.query,
    themes.find(({ id }) => id === theme)?.label,
    period.length === 7
      ? monthName(`${period}-01`)
      : period ||
        [
          state.dateFrom && `dal ${longDate(state.dateFrom)}`,
          state.dateTo && `al ${longDate(state.dateTo)}`,
        ]
          .filter(Boolean)
          .join(" "),
    SOURCES[extra.fonte as keyof typeof SOURCES],
    DATES[extra.data as keyof typeof DATES],
    extra.pdf && "con il PDF",
  ].filter(Boolean);
  const days = items.flatMap((item) => deliberaDay(item) ?? []).sort();
  const total = (source: string) =>
    items.filter((item) => sourceOf(item) === source).length;

  return (
    <div className="civic-wrap civic-directory acts-page decisions-register">
      <PageMeta
        title="Delibere di Giunta e Consiglio"
        description="Le delibere di Giunta e Consiglio di Lamezia Terme, dalla più recente. Cerca per parola, numero, tema o periodo."
        path="/delibere"
      />
      <SectionCover section="delibere" title="Delibere">
        <p>Giunta e Consiglio · Archivio parziale</p>
      </SectionCover>

      <div className="decisions-layout">
        <section
          aria-label="Cerca una delibera"
          className="decisions-controls"
          data-search={searchOpen}
        >
          <div className="decisions-bar">
            {" "}
            <div role="group" aria-label="Organo" className="acts-kinds">
              {ORGANS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={state.organ === value}
                  onClick={() => update({ organ: value })}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              className="decisions-toggle"
              aria-label="Cerca"
              aria-expanded={searchOpen}
              aria-controls="decision-search"
              onClick={() => {
                setSearchOpen(!searchOpen);
                if (!searchOpen)
                  requestAnimationFrame(() => field.current?.focus());
              }}
            >
              <Search aria-hidden="true" />
            </button>
            <button
              className="decisions-toggle"
              aria-label="Filtri"
              aria-expanded={expanded}
              aria-controls="decision-filters"
              onClick={() => {
                if (filters.current)
                  filters.current.open = !filters.current.open;
              }}
            >
              <SlidersHorizontal aria-hidden="true" />
            </button>
          </div>
          <form
            id="decision-search"
            role="search"
            aria-label="Cerca tra le delibere"
            className="acts-search"
            onSubmit={(event) => event.preventDefault()}
          >
            <label className="civic-search">
              <Search aria-hidden="true" />
              <input
                type="search"
                ref={field}
                aria-label="Cerca tra le delibere"
                value={state.query}
                placeholder="Una parola o un numero"
                onChange={(event) =>
                  update({ query: event.target.value }, { replace: true })
                }
              />
            </label>
          </form>
          <details
            className="acts-filters"
            id="decision-filters"
            ref={filters}
            onToggle={(e) => setExpanded(e.currentTarget.open)}
          >
            <summary>
              <SlidersHorizontal aria-hidden="true" /> Altri filtri
            </summary>
            <div>
              <label>
                Tema
                <select
                  value={theme}
                  onChange={(event) => update({ theme: event.target.value })}
                >
                  <option value={ALL_DELIBERE_THEMES}>Tutti</option>
                  {themes.map(({ id, label }) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Periodo
                <select
                  value={period}
                  onChange={(event) => {
                    const value = event.target.value;
                    update(
                      value.length === 7
                        ? { ...monthRange(value), year: "" }
                        : { year: value, dateFrom: "", dateTo: "" },
                    );
                  }}
                >
                  <option value="">
                    {state.dateFrom || state.dateTo ? "Date scelte" : "Tutto"}
                  </option>
                  {deliberaYearOptions(items).map((year) => (
                    <option key={year} value={year}>
                      Anno {year}
                    </option>
                  ))}
                  {months.map((month) => (
                    <option key={month} value={month}>
                      {monthName(`${month}-01`)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Dal
                <input
                  type="date"
                  value={state.dateFrom}
                  max={state.dateTo || undefined}
                  onChange={(event) =>
                    update({ dateFrom: event.target.value, year: "" })
                  }
                />
              </label>
              <label>
                Al
                <input
                  type="date"
                  value={state.dateTo}
                  min={state.dateFrom || undefined}
                  onChange={(event) =>
                    update({ dateTo: event.target.value, year: "" })
                  }
                />
              </label>
              <label>
                Fonte
                <select
                  value={extra.fonte}
                  onChange={(event) => update({ fonte: event.target.value })}
                >
                  <option value="">Tutte</option>
                  {Object.entries(SOURCES).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Data
                <select
                  value={extra.data}
                  onChange={(event) => update({ data: event.target.value })}
                >
                  <option value="">Tutte</option>
                  {Object.entries(DATES).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="acts-check">
                <input
                  type="checkbox"
                  checked={Boolean(extra.pdf)}
                  onChange={(event) =>
                    update({ pdf: event.target.checked ? "1" : "" })
                  }
                />
                Solo con il PDF
              </label>
            </div>
          </details>
        </section>
        <div className="decisions-results">
          <div className={filtered ? "acts-count" : "sr-only"}>
            <p role="status">
              {filtered
                ? found.length === 1
                  ? "1 delibera"
                  : `${found.length} delibere`
                : `${items.length} delibere`}
              {chosen.length > 0 ? `: ${chosen.join(", ")}` : null}
            </p>
            {filtered ? (
              <button
                type="button"
                onClick={() =>
                  update({
                    ...DEFAULT_DELIBERA_FILTERS,
                    fonte: "",
                    data: "",
                    pdf: "",
                  })
                }
              >
                <X aria-hidden="true" /> Azzera
              </button>
            ) : null}
          </div>
          {byDay(list.slice(0, steps * STEP)).map(([day, group], i) => (
            <section
              className={i === 0 ? "acts-latest" : undefined}
              key={day}
              aria-labelledby={`giorno-${day}`}
            >
              <h2 id={`giorno-${day}`} className="acts-day">
                {day ? (
                  <time dateTime={day}>{dayLabel(day)}</time>
                ) : (
                  "Senza data"
                )}
                <span>
                  {group.length !== counts.get(day)
                    ? group.length + " di "
                    : ""}
                  {counts.get(day)}{" "}
                  {counts.get(day) === 1 ? "delibera" : "delibere"}
                </span>
              </h2>
              <ul>
                {group.map((item) => (
                  <DeliberaRow
                    key={item.publicId}
                    item={item}
                    register
                    returnSearch={search}
                  />
                ))}
              </ul>
            </section>
          ))}

          {list.length === 0 ? (
            <p className="acts-empty">
              Nessuna delibera con questi filtri. Prova con una parola sola.
            </p>
          ) : null}
          {list.length > steps * STEP ? (
            <button
              type="button"
              className="acts-more"
              onClick={() => update({}, { more: steps + 1, replace: true })}
            >
              Mostra altre delibere
            </button>
          ) : null}
        </div>
      </div>
      <details className="acts-method">
        <summary>Che cosa c’è e che cosa manca</summary>
        <p>
          Abbiamo {items.length} delibere, dal {longDate(days[0])} al{" "}
          {longDate(days.at(-1)!)}. Tra fine agosto e novembre 2026 ne mancano
          alcune.
        </p>
        <p>
          {total("albo")} vengono dall’Albo, {total("trasparenza")} da
          Amministrazione trasparente. {total("citazioni")} sono citate in altri
          atti.
        </p>
        <p>
          Una citazione dice che l’atto esiste. Non dice quando è stato
          pubblicato.
        </p>
        <p>
          La data è quella dell’atto. Quando manca, vale l’inizio della
          pubblicazione.
        </p>
        <p>
          I titoli brevi sono nostri. Senza una sintesi controllata resta solo
          l’argomento, che può sbagliare.
        </p>
        <p>
          Conserviamo {summary.counts.archived_documents} PDF, solo tra i
          documenti che si possono pubblicare.
        </p>
        <div>
          <a href={ALBO_DELIBERE_URL}>
            Albo ufficiale <ExternalLink aria-hidden="true" />
          </a>
          <a href="https://www.comune.lamezia-terme.cz.it/it/page/amministrazione-trasparente">
            Le delibere più vecchie, sul sito del Comune{" "}
            <ExternalLink aria-hidden="true" />
          </a>
        </div>
        <details>
          <summary>Note tecniche sull’archivio</summary>
          <ul>
            {summary.known_limits.map((limit) => (
              <li key={limit}>{limit}</li>
            ))}
          </ul>
        </details>
      </details>
    </div>
  );
}
