import { CivicRecordLink } from "@/components/CivicRecordLink";
import { useEffect, useMemo, useRef } from "react";
import { useCanonicalCivicSnapshot } from "@/hooks/useCanonicalCivicSnapshot";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Gavel,
  RotateCcw,
  Search,
} from "lucide-react";
import { CivicDateStamp, civilDayKey } from "@/components/civic/CivicDateStamp";
import { CivicDirectory } from "@/components/layout/CivicDirectory";
import "./delibere.css";
import { Link, useLocation, useSearch } from "wouter";

import { AlboLink } from "@/components/AlboLink";
import { PageMeta } from "@/components/seo/PageMeta";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { canonicalDelibereArchiveData } from "@/data/delibereArchive";
import { ALBO_DELIBERE_URL, delibereRecenti } from "@/data/delibereRecenti";
import { elencoArticoli, normeCambiateDa } from "@/data/norme";
import { ALBO_VERIFICATION_LABELS } from "@/data/alboStatus";
import {
  ALL_DELIBERE_THEMES,
  DEFAULT_DELIBERA_FILTERS,
  deliberaOrganCounts,
  deliberaThemeOptions,
  deliberaYearOptions,
  filterDelibere,
  mergeDelibere,
  paginateDelibere,
  parseDeliberaReaderState,
  updateDeliberaReaderSearch,
  type DeliberaFilterState,
  type DeliberaListItem,
  type DeliberaOrgan,
  type DeliberaOrganFilter,
  type DeliberaReaderStatePatch,
} from "@/lib/delibereView";
import { cn } from "@/lib/utils";

const TABS: Array<{ value: DeliberaOrganFilter; label: string }> = [
  { value: "all", label: "Tutte" },
  { value: "giunta", label: "Giunta" },
  { value: "consiglio", label: "Consiglio" },
];
const PAGE_SIZE = 20;
const LONG_TITLE_LENGTH = 150;
const SELECT_CLASS =
  "h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring";

const displayDate = new Intl.DateTimeFormat("it-IT", {
  timeZone: "UTC",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const displayMonth = new Intl.DateTimeFormat("it-IT", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});

function formatDate(value: string | null | undefined) {
  const key = civilDayKey(value);
  return key ? displayDate.format(new Date(key)) : "Data non disponibile";
}

type SourceKind = "tutte" | "albo" | "trasparenza" | "citazioni";
function readSource(search: string): SourceKind {
  const value = new URLSearchParams(search).get("fonte");
  return value === "albo" || value === "trasparenza" || value === "citazioni"
    ? value
    : "tutte";
}

type DateKind = "tutte" | "atto" | "pubblicazione";
function readDateKind(search: string): DateKind {
  const kind = new URLSearchParams(search).get("data");
  return kind === "atto" || kind === "pubblicazione" ? kind : "tutte";
}

function monthRange(month: string) {
  if (!month) return { dateFrom: "", dateTo: "" };
  const last = new Date(month + "-01T00:00:00Z");
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  return { dateFrom: month + "-01", dateTo: last.toISOString().slice(0, 10) };
}

function registerDay(item: DeliberaListItem) {
  return civilDayKey(item.actDate) ?? civilDayKey(item.publicationStart);
}

function DeliberaRegister({ items }: { items: DeliberaListItem[] }) {
  // Keep the original result order and page boundaries. The same day can
  // contain acts and publication notices, so each row labels the date it uses.
  const groups = new Map<string | null, DeliberaListItem[]>();
  for (const item of items) {
    const day = registerDay(item);
    const group = groups.get(day);
    if (group) group.push(item);
    else groups.set(day, [item]);
  }
  return (
    <div className="decision-register">
      {Array.from(groups, ([day, group]) => (
        <section
          key={day ?? "unknown"}
          className="decision-day"
          aria-label={formatDate(day)}
        >
          <div className="decision-stamp">
            {day ? <CivicDateStamp value={day} /> : "Data assente"}
          </div>
          <div className="min-w-0">
            {group.map((item) => (
              <DeliberaCard key={item.publicId} item={item} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function organLabel(organ: DeliberaOrgan) {
  if (organ === "giunta") return "Giunta comunale";
  if (organ === "consiglio") return "Consiglio comunale";
  return "Altro organo";
}

function activeFilterCount(filters: DeliberaFilterState): number {
  return (
    Number(Boolean(filters.query.trim())) +
    Number(filters.organ !== "all") +
    Number(filters.theme !== ALL_DELIBERE_THEMES) +
    Number(Boolean(filters.year)) +
    Number(Boolean(filters.dateFrom || filters.dateTo))
  );
}

function DeliberaCard({ item }: { item: DeliberaListItem }) {
  const longTitle = item.subject.length > LONG_TITLE_LENGTH;
  const titleId = `delibera-${item.publicId.replace(/[^a-z0-9-]/giu, "-")}`;

  const actDay = civilDayKey(item.actDate);
  const published = civilDayKey(item.publicationStart);
  const provision = item.origin === "trasparenza";
  const citation = item.origin === "citation";
  const expired =
    item.publicationEnd &&
    item.publicationEnd < (civilDayKey(new Date().toISOString()) ?? "");

  return (
    <article
      data-testid="delibera-card"
      aria-labelledby={titleId}
      className="decision-entry"
    >
      <div className="decision-copy">
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
          <strong className="text-primary">{organLabel(item.organ)}</strong>
          {item.actNumber && (
            <span className="font-semibold">Delibera n. {item.actNumber}</span>
          )}
          {item.themeLabel && (
            <span className="text-muted-foreground">{item.themeLabel}</span>
          )}
          {provision && (
            <span className="font-semibold text-primary">
              Amministrazione trasparente
            </span>
          )}
          {item.isNew && (
            <span className="font-semibold text-brand">Nuovo</span>
          )}
        </p>
        <h3
          id={titleId}
          className={cn("decision-subject", longTitle && "line-clamp-2")}
        >
          {item.subject}
        </h3>
        {longTitle && (
          <details>
            <summary>Leggi il titolo completo</summary>
            <p className="mb-3 text-base leading-7">{item.subject}</p>
          </details>
        )}
        {normeCambiateDa(item).map(({ norma, titolo, versione, articoli }) => (
          <Link
            key={norma}
            href={`/regolamenti/${norma}${versione ? `?a=${versione}` : ""}`}
            className="decision-norm"
          >
            Cambia il {titolo}
            {articoli.length > 0 && `: ${elencoArticoli(articoli)}`}
          </Link>
        ))}
        <div className="decision-dates">
          {!actDay && (
            <span className="font-medium">Data dell’atto non disponibile</span>
          )}
          {published && (published !== actDay || provision) && (
            <span>
              {provision ? "Nel registro dal" : "Inizio pubblicazione"}{" "}
              <time dateTime={published}>{formatDate(published)}</time>
            </span>
          )}
          {item.publicationNumber && (
            <span>Pubbl. {item.publicationNumber}</span>
          )}
        </div>
      </div>
      <div className="decision-links">
        {citation ? (
          <span className="font-semibold text-primary">
            Citata in un altro atto
          </span>
        ) : (
          item.publicVisibility !== "publishable" && (
            <span className="font-semibold text-foreground">
              {item.publicVisibility === "metadata_only"
                ? "Solo metadati"
                : "Dati minimizzati"}
            </span>
          )
        )}
        {item.internalHref && (
          <Link href={item.internalHref}>
            Scheda pubblica{" "}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
        <CivicRecordLink
          recordId={`delibera:${item.publicId}`}
          title={item.subject}
        />
        {item.archivedDocumentPath ? (
          <a href={item.archivedDocumentPath} target="_blank" rel="noreferrer">
            <Download className="h-4 w-4" aria-hidden="true" /> PDF archiviato
          </a>
        ) : null}
        {expired && <span>Pubblicazione conclusa</span>}
        {item.sourceUrl && !expired && (
          <a href={item.sourceUrl} target="_blank" rel="noreferrer">
            {provision
              ? "Registro ufficiale"
              : citation
                ? item.sourceUrl.endsWith(".pdf")
                  ? "Documento che la cita (PDF)"
                  : "Registro dei provvedimenti"
                : "Fonte ufficiale"}{" "}
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
        {item.attachments.length > 0 && (
          <AlboLink attachments={item.attachments} />
        )}
      </div>
      {(item.verificationStatus || item.lastObservedAt) && (
        <details className="decision-source">
          <summary>Origine dei dati</summary>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <span>ID · {item.publicId}</span>
            {actDay && (
              <span>
                Data dell’atto{" "}
                <time dateTime={actDay}>{formatDate(actDay)}</time>
              </span>
            )}
            {published && !provision && published === actDay && (
              <span>
                Inizio pubblicazione{" "}
                <time dateTime={published}>{formatDate(published)}</time>
              </span>
            )}
            {item.publicationEnd && (
              <span>Fine pubblicazione {formatDate(item.publicationEnd)}</span>
            )}
            {!item.archivedDocumentPath && !item.attachments.length && (
              <span>Nessuna copia in archivio</span>
            )}
            {item.verificationStatus && (
              <span>
                Verifica · {ALBO_VERIFICATION_LABELS[item.verificationStatus]}
              </span>
            )}
            {item.lastObservedAt && (
              <span>
                {citation
                  ? "Citazione verificata il"
                  : provision
                    ? "Rilevata nel registro il"
                    : item.origin === "jcitygov"
                      ? "Rilevata all’Albo il"
                      : "Osservato fino al"}{" "}
                {formatDate(item.lastObservedAt)}
              </span>
            )}
          </div>
        </details>
      )}
    </article>
  );
}

export function Delibere() {
  const search = useSearch();
  const [location, navigate] = useLocation();
  const readerState = useMemo(() => parseDeliberaReaderState(search), [search]);
  const resultsHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const previousPageRef = useRef(readerState.page);
  const focusResultsAfterPageChangeRef = useRef(false);

  const { snapshot, unavailable: isError } = useCanonicalCivicSnapshot();
  const archive = useMemo(
    () => canonicalDelibereArchiveData(snapshot.alboArchive),
    [snapshot.alboArchive],
  );
  const sourceKind = readSource(search);
  const dateKind = readDateKind(search);
  const pdfOnly = new URLSearchParams(search).get("pdf") === "1";
  const allItems = useMemo(
    () => mergeDelibere(archive.items, [], delibereRecenti),
    [archive.items],
  );
  const totals = useMemo(() => {
    const dates = allItems
      .map(registerDay)
      .filter((d): d is string => !!d)
      .sort();
    const provisions = allItems.filter(
      (item) => item.origin === "trasparenza",
    ).length;
    const cited = allItems.filter((item) => item.origin === "citation").length;
    return {
      first: dates[0],
      last: dates.at(-1),
      cited,
      provisions,
      direct: allItems.length - cited - provisions,
      giunta: allItems.filter((item) => item.organ === "giunta").length,
      consiglio: allItems.filter((item) => item.organ === "consiglio").length,
    };
  }, [allItems]);
  const delibere = useMemo(() => {
    const records = allItems.filter(
      (item) =>
        (!pdfOnly || item.archivedDocumentPath) &&
        (sourceKind === "tutte" ||
          sourceKind ===
            (item.origin === "citation"
              ? "citazioni"
              : item.origin === "trasparenza"
                ? "trasparenza"
                : "albo")),
    );
    if (dateKind === "tutte") return records;
    return records.filter((item) =>
      dateKind === "atto"
        ? Boolean(civilDayKey(item.actDate))
        : !civilDayKey(item.actDate) &&
          Boolean(civilDayKey(item.publicationStart)),
    );
  }, [allItems, dateKind, pdfOnly, sourceKind]);
  const months = useMemo(
    () =>
      Array.from(
        new Set(
          allItems.flatMap((item) => {
            const day = registerDay(item);
            return day ? [day.slice(0, 7)] : [];
          }),
        ),
      )
        .sort()
        .reverse(),
    [allItems],
  );
  const themeOptions = useMemo(
    () => deliberaThemeOptions(allItems),
    [allItems],
  );
  const yearOptions = useMemo(() => deliberaYearOptions(allItems), [allItems]);
  const selectedThemeIsValid =
    readerState.theme === ALL_DELIBERE_THEMES ||
    themeOptions.some((option) => option.id === readerState.theme);
  const filters: DeliberaFilterState = {
    query: readerState.query,
    organ: readerState.organ,
    theme: selectedThemeIsValid ? readerState.theme : ALL_DELIBERE_THEMES,
    year: readerState.year,
    dateFrom: readerState.dateFrom,
    dateTo: readerState.dateTo,
  };
  const filteredDelibere = useMemo(
    () => filterDelibere(delibere, filters),
    [
      delibere,
      filters.dateFrom,
      filters.dateTo,
      filters.organ,
      filters.query,
      filters.theme,
      filters.year,
    ],
  );
  const organCounts = useMemo(
    () => deliberaOrganCounts(delibere, filters),
    [
      delibere,
      filters.dateFrom,
      filters.dateTo,
      filters.query,
      filters.theme,
      filters.year,
    ],
  );
  const organTabs =
    organCounts.altro > 0 || filters.organ === "altro"
      ? [...TABS, { value: "altro" as const, label: "Altro" }]
      : TABS;
  const pagination = paginateDelibere(
    filteredDelibere,
    readerState.page,
    PAGE_SIZE,
  );
  const selectedTheme = themeOptions.find(
    (option) => option.id === filters.theme,
  );
  const filterCount =
    activeFilterCount(filters) +
    Number(sourceKind !== "tutte") +
    Number(dateKind !== "tutte") +
    Number(pdfOnly);
  const selectedMonth = months.find((month) => {
    const { dateFrom, dateTo } = monthRange(month);
    return filters.dateFrom === dateFrom && filters.dateTo === dateTo;
  });

  function updateReaderState(
    patch: DeliberaReaderStatePatch,
    options: {
      replace?: boolean;
      kind?: DateKind;
      pdf?: boolean;
      source?: SourceKind;
    } = {},
  ) {
    const params = new URLSearchParams(
      updateDeliberaReaderSearch(search, patch),
    );
    const source = options.source ?? sourceKind;
    if (source !== "tutte") params.set("fonte", source);
    const kind = options.kind ?? dateKind;
    if (kind !== "tutte") params.set("data", kind);
    if (options.pdf ?? pdfOnly) params.set("pdf", "1");
    // Keep an in-progress second word possible in the controlled search field.
    if (patch.query?.trim()) params.set("q", patch.query);
    const nextSearch = params.toString();
    navigate(`${location}${nextSearch ? `?${nextSearch}` : ""}`, {
      replace: options.replace,
    });
  }

  function resetFilters() {
    updateReaderState(
      { ...DEFAULT_DELIBERA_FILTERS, page: 1 },
      { kind: "tutte", pdf: false, source: "tutte" },
    );
    searchInputRef.current?.focus();
  }

  function changePage(page: number) {
    focusResultsAfterPageChangeRef.current = true;
    updateReaderState({ page });
  }

  useEffect(() => {
    if (!selectedThemeIsValid) {
      updateReaderState(
        { theme: ALL_DELIBERE_THEMES, page: 1 },
        { replace: true },
      );
    }
  }, [selectedThemeIsValid]);

  useEffect(() => {
    if (readerState.page !== pagination.currentPage) {
      updateReaderState({ page: pagination.currentPage }, { replace: true });
    }
  }, [pagination.currentPage, readerState.page]);

  useEffect(() => {
    if (previousPageRef.current !== pagination.currentPage) {
      if (focusResultsAfterPageChangeRef.current) {
        resultsHeadingRef.current?.focus();
      }
      focusResultsAfterPageChangeRef.current = false;
      previousPageRef.current = pagination.currentPage;
    }
  }, [pagination.currentPage]);

  return (
    <>
      <PageMeta
        title="Archivio delle delibere"
        description="Delibere di Giunta e Consiglio di Lamezia Terme dall’Albo, da Amministrazione trasparente e da citazioni in altri atti comunali. Cerca per data, numero, fonte o tema."
        path="/delibere"
      />
      <CivicDirectory
        section="Decisioni del Comune"
        title="Archivio delle delibere"
        description="Giunta e Consiglio · Archivio parziale"
        related={{ href: "/convocazioni", label: "Consulta le sedute" }}
      >
        <section
          aria-label="Copertura dell'archivio"
          className="decision-coverage"
        >
          <div className="decision-period">
            <strong>{allItems.length} delibere</strong>
            {totals.first && totals.last && (
              <span>
                {formatDate(totals.first)} – {formatDate(totals.last)}
              </span>
            )}
          </div>
          <a href={ALBO_DELIBERE_URL} target="_blank" rel="noreferrer">
            Albo ufficiale <ExternalLink size={15} aria-hidden />
          </a>
          <details>
            <summary>Metodo e limiti</summary>
            <div className="decision-limit-copy">
              <p>
                {totals.direct} dall’Albo · {totals.provisions} da
                Amministrazione trasparente · {totals.cited} citate in altri
                atti
              </p>

              <p>
                Le date seguono il giorno dell’atto o, quando manca, l’inizio
                della pubblicazione. L’archivio mostra i soli documenti
                autorizzati.
              </p>
              <p>
                {totals.giunta} delibere di Giunta · {totals.consiglio} di
                Consiglio · {archive.summary.counts.archived_documents} PDF
                archiviati
              </p>
              <p>
                Dal cambio di Albo del 12 ottobre 2026, le schede del nuovo
                registro riportano gli estremi e, dove verificata, una sintesi
                redazionale. I collegamenti alle singole pubblicazioni scadono.
                Per Amministrazione trasparente indichiamo la data di
                inserimento nel registro dei provvedimenti, distinta dalla
                pubblicazione all’Albo. Una citazione in un altro documento
                comunale consente di risalire agli estremi della delibera. La
                data di pubblicazione resta sconosciuta.
              </p>
              <ul className="list-disc space-y-1 pl-5">
                {archive.summary.known_limits.map((limit) => (
                  <li key={limit}>{limit}</li>
                ))}
              </ul>
            </div>
          </details>
          <p className="w-full pb-2 text-sm">
            Tra fine agosto e novembre 2026 possono mancare delibere di entrambi
            gli organi. Per gli atti mancanti il Comune rimanda alla piattaforma
            precedente.{" "}
            <a href="https://www.comune.lamezia-terme.cz.it/it/page/amministrazione-trasparente">
              Dove cercare sui portali del Comune
            </a>
          </p>
        </section>

        {isError && (
          <div
            role="status"
            className="my-3 border-l-2 border-warning pl-3 text-sm text-foreground"
          >
            Aggiornamento online non disponibile. Puoi cercare negli atti
            salvati.
          </div>
        )}

        <section
          className="decision-controls"
          aria-labelledby="delibere-filter-heading"
        >
          <h2 id="delibere-filter-heading" className="sr-only">
            Cerca e filtra
          </h2>
          <div className="decision-fields">
            <label className="min-w-0 text-sm font-semibold text-foreground">
              <span className="sr-only">Ricerca</span>
              <span className="relative block">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  ref={searchInputRef}
                  value={filters.query}
                  onChange={(event) =>
                    updateReaderState(
                      { query: event.target.value, page: 1 },
                      { replace: true },
                    )
                  }
                  placeholder="Titolo, numero o parola chiave…"
                  className="bg-background pl-9"
                />
              </span>
            </label>

            <label className="min-w-0 text-sm font-semibold text-foreground">
              <span className="sr-only">Area tematica</span>
              <select
                aria-label="Filtra per area tematica"
                className={SELECT_CLASS}
                value={filters.theme}
                onChange={(event) =>
                  updateReaderState({ theme: event.target.value, page: 1 })
                }
              >
                <option value={ALL_DELIBERE_THEMES}>Tutte le aree</option>
                {themeOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="min-w-0 text-sm font-semibold">
              <span className="sr-only">Tipo di data</span>
              <select
                className={SELECT_CLASS}
                aria-label="Tipo di data"
                value={dateKind}
                onChange={(event) =>
                  updateReaderState(
                    { page: 1 },
                    { kind: event.target.value as DateKind },
                  )
                }
              >
                <option value="tutte">Tutti gli atti</option>
                <option value="atto">Con data dell’atto</option>
                <option value="pubblicazione">
                  Solo data di pubblicazione
                </option>
              </select>
            </label>
            <label className="min-w-0 text-sm font-semibold">
              <span className="sr-only">Mese</span>
              <select
                className={SELECT_CLASS}
                aria-label="Mese"
                value={selectedMonth ?? ""}
                onChange={(event) =>
                  updateReaderState({
                    ...monthRange(event.target.value),
                    year: "",
                    page: 1,
                  })
                }
              >
                <option value="">
                  {!selectedMonth &&
                  (filters.dateFrom || filters.dateTo || filters.year)
                    ? "Altro periodo"
                    : "Tutti i mesi"}
                </option>
                {months.map((month) => (
                  <option key={month} value={month}>
                    {displayMonth.format(new Date(month + "-01"))}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="decision-tools">
            <select
              aria-label="Filtra per fonte"
              className="max-w-full cursor-pointer rounded-md bg-background px-2 text-sm text-primary"
              value={sourceKind}
              onChange={(event) =>
                updateReaderState(
                  { page: 1 },
                  { source: event.target.value as SourceKind },
                )
              }
            >
              <option value="tutte">Tutte le fonti</option>
              <option value="albo">Solo dall’Albo</option>
              <option value="trasparenza">Amministrazione trasparente</option>
              <option value="citazioni">Citate in altri atti</option>
            </select>
            <button
              type="button"
              className="decision-pdf"
              aria-pressed={pdfOnly}
              onClick={() => updateReaderState({ page: 1 }, { pdf: !pdfOnly })}
            >
              <Download size={16} aria-hidden /> Solo con PDF
            </button>
            <details
              open={
                !selectedMonth &&
                (filters.year || filters.dateFrom || filters.dateTo)
                  ? true
                  : undefined
              }
            >
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-primary">
                Intervallo personalizzato
              </summary>
              <div className="grid gap-3 pb-4 sm:grid-cols-3">
                <label className="min-w-0 text-sm font-semibold text-foreground">
                  Anno
                  <select
                    aria-label="Filtra per anno"
                    className={SELECT_CLASS}
                    value={filters.year}
                    onChange={(event) =>
                      updateReaderState({
                        year: event.target.value,
                        dateFrom: "",
                        dateTo: "",
                        page: 1,
                      })
                    }
                  >
                    <option value="">Tutti gli anni</option>
                    {yearOptions.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="min-w-0 text-sm font-semibold text-foreground">
                  Dal
                  <Input
                    type="date"
                    value={filters.dateFrom}
                    max={filters.dateTo || undefined}
                    onChange={(event) =>
                      updateReaderState({
                        dateFrom: event.target.value,
                        year: "",
                        page: 1,
                      })
                    }
                    className="mt-1"
                  />
                </label>
                <label className="min-w-0 text-sm font-semibold text-foreground">
                  Al
                  <Input
                    type="date"
                    value={filters.dateTo}
                    min={filters.dateFrom || undefined}
                    onChange={(event) =>
                      updateReaderState({
                        dateTo: event.target.value,
                        year: "",
                        page: 1,
                      })
                    }
                    className="mt-1"
                  />
                </label>
              </div>
            </details>
          </div>

          <div
            className="decision-tabs"
            role="group"
            aria-label="Filtra per organo"
          >
            {organTabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                aria-pressed={filters.organ === tab.value}
                onClick={() => updateReaderState({ organ: tab.value, page: 1 })}
                className={cn(
                  "min-h-11 rounded-md text-sm font-semibold transition-colors",
                  filters.organ === tab.value
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label} <span>({organCounts[tab.value]})</span>
                <span aria-hidden className="decision-ratio">
                  <span
                    style={{
                      width:
                        (organCounts.all
                          ? (100 * organCounts[tab.value]) / organCounts.all
                          : 0) + "%",
                    }}
                  />
                </span>
              </button>
            ))}
          </div>

          {filterCount > 0 && (
            <div
              className="mt-3 flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filtri attivi"
            >
              <Button
                type="button"
                variant="ghost"
                className="min-h-11"
                size="sm"
                onClick={resetFilters}
              >
                <RotateCcw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Azzera filtri
              </Button>
              {sourceKind !== "tutte" && (
                <Badge variant="outline">
                  {sourceKind === "albo"
                    ? "Solo dall’Albo"
                    : sourceKind === "trasparenza"
                      ? "Amministrazione trasparente"
                      : "Citate in altri atti"}
                </Badge>
              )}
              {pdfOnly && <Badge variant="outline">Con PDF</Badge>}
              {dateKind !== "tutte" && (
                <Badge variant="outline">
                  {dateKind === "atto"
                    ? "Con data dell’atto"
                    : "Solo data di pubblicazione"}
                </Badge>
              )}
              {filters.query.trim() && (
                <Badge variant="outline" className="max-w-full truncate">
                  Ricerca: {filters.query.trim()}
                </Badge>
              )}
              {filters.organ !== "all" && (
                <Badge variant="outline">
                  Organo: {organLabel(filters.organ)}
                </Badge>
              )}
              {selectedTheme && (
                <Badge variant="outline">Area: {selectedTheme.label}</Badge>
              )}
              {filters.year && (
                <Badge variant="outline">Anno: {filters.year}</Badge>
              )}
              {(filters.dateFrom || filters.dateTo) && (
                <Badge variant="outline">
                  {selectedMonth
                    ? displayMonth.format(new Date(selectedMonth + "-01"))
                    : [
                        filters.dateFrom &&
                          "Dal " + formatDate(filters.dateFrom),
                        filters.dateTo && "al " + formatDate(filters.dateTo),
                      ]
                        .filter(Boolean)
                        .join(" ")}
                </Badge>
              )}
            </div>
          )}
        </section>

        <section className="mt-6" aria-labelledby="delibere-results-heading">
          <div className="decision-results-header">
            <div>
              <h2
                id="delibere-results-heading"
                ref={resultsHeadingRef}
                tabIndex={-1}
                className="font-display text-xl font-bold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Risultati
              </h2>
              <p
                className="mt-1 text-sm text-muted-foreground"
                aria-live="polite"
                aria-atomic="true"
              >
                {filteredDelibere.length} di {allItems.length}{" "}
                {allItems.length === 1 ? "atto" : "atti"}.
              </p>
            </div>
            {filteredDelibere.length > 0 && (
              <span className="text-xs text-muted-foreground">
                Per data dell’atto o pubblicazione
              </span>
            )}
          </div>

          <div className="space-y-3">
            {allItems.length === 0 ? (
              <Empty className="border bg-muted/20" role="alert">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Gavel />
                  </EmptyMedia>
                  <EmptyTitle>
                    Archivio temporaneamente non disponibile
                  </EmptyTitle>
                  <EmptyDescription>
                    Non risultano record consultabili. Verifica la fonte
                    ufficiale e riprova più tardi.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : pagination.items.length > 0 ? (
              <DeliberaRegister items={pagination.items} />
            ) : (
              <Empty className="border bg-muted/20">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Search />
                  </EmptyMedia>
                  <EmptyTitle>Nessun risultato con questi filtri</EmptyTitle>
                  <EmptyDescription>
                    Prova una ricerca più breve oppure azzera i filtri.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            )}
          </div>

          {pagination.totalPages > 1 && (
            <nav
              className="mt-6 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between"
              aria-label="Paginazione archivio delibere"
            >
              <p className="text-sm text-muted-foreground">
                Risultati {pagination.firstVisible}–{pagination.lastVisible} ·
                Pagina {pagination.currentPage} di {pagination.totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11"
                  size="sm"
                  disabled={pagination.currentPage === 1}
                  onClick={() => changePage(pagination.currentPage - 1)}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" />
                  Precedente
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11"
                  size="sm"
                  disabled={pagination.currentPage === pagination.totalPages}
                  onClick={() => changePage(pagination.currentPage + 1)}
                >
                  Successiva
                  <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </nav>
          )}
        </section>
      </CivicDirectory>
    </>
  );
}
