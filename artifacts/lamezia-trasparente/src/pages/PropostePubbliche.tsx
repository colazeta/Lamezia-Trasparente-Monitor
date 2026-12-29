import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "wouter";
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Layers3,
  Lightbulb,
  MapPinned,
  Search,
  X,
} from "lucide-react";
import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { SCORDOVILLO_DISCUSSION_IDS } from "@/data/proposalScoutingUpdates20261120Scordovillo";
import "./proposals.css";

import { CivicPracticeCard } from "@/components/civic-practices/CivicPracticeCard";
import { ProposalArchiveTimeline } from "@/components/ProposalArchiveTimeline";
import { ProposalDossierCard } from "@/components/ProposalDossierCard";
import { ScordovilloProgrammeContext } from "@/components/ScordovilloProgrammeContext";
import { MapSkeleton } from "@/components/layout/LoadingSkeleton";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PageMeta } from "@/components/seo/PageMeta";
import { proposalDossierHref } from "@/data/proposalSessionRelations";
import { CIVIC_PRACTICES } from "@/data/civicPractices";
import {
  proposalMatchesTimelineRange,
  type ProposalTimelineMode,
  type ProposalTimelineRange,
} from "@/data/proposalArchiveTimeline";
import {
  PROPOSAL_GEO_AREA_LABELS,
  getProposalLocalGeoAreas,
  isProposalGeoreferenced,
  proposalMatchesGeoArea,
  type ProposalGeoArea,
} from "@/data/proposalGeography";
import {
  getAvailablePrimaryPaSubjects,
  proposalMatchesPrimaryPaSubject,
  type ProposalPaSubjectCode,
} from "@/data/proposalPaSemanticProfile";
import {
  PUBLIC_PROPOSALS,
  PROPOSAL_CHANNEL_LABELS,
  PROPOSAL_CHANNELS,
  PROPOSAL_PUBLIC_STATE_LABELS,
  filterPublicProposals,
  getCanonicalProposalPresentation,
  getAvailablePublicInstitutionalStates,
  getProposalPromoters,
  getProposalYears,
  groupProposalsByPromoter,
  groupProposalsByThread,
  proposalMatchesPublicInstitutionalState,
  type ProposalChannel,
  type ProposalPublicState,
  type PublicProposal,
} from "@/data/propostePubbliche";
import { SectionCover } from "@/components/layout/SectionCover";

const ProposalMap = lazy(() =>
  import("@/components/ProposalMap").then(({ ProposalMap }) => ({
    default: ProposalMap,
  })),
);

const ALL = "all";
const PAGE_SIZE = 8;

type SelectFilter<T extends string> = typeof ALL | T;
type ArchiveView = "proposte" | "promotori" | "filoni";
type GeoMode = "all" | "georeferenced" | "citywide";

function normalise(text: string) {
  return text
    .toLocaleLowerCase("it-IT")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const indexedText = new Map(
  PUBLIC_PROPOSALS.map((proposal: PublicProposal) => {
    const canonical = getCanonicalProposalPresentation(proposal);
    return [
      proposal.id,
      normalise(
        [
          canonical.title,
          canonical.request,
          proposal.title,
          proposal.promoter,
          ...(proposal.coPromoters ?? []),
          proposal.threadLabel,
          proposal.theme,
        ].join(" "),
      ),
    ];
  }),
);

function ProposalPager({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <div
      className="proposal-pager"
      role="group"
      aria-label="Pagine delle proposte"
    >
      <button
        type="button"
        aria-label="Pagina precedente"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <select
        value={page}
        aria-label="Pagina delle proposte"
        onChange={(event) => onChange(Number(event.currentTarget.value))}
      >
        {Array.from({ length: pages }, (_, i) => (
          <option key={i} value={i + 1}>
            {i + 1} di {pages}
          </option>
        ))}
      </select>
      <button
        type="button"
        aria-label="Pagina successiva"
        disabled={page === pages}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

function ProposalDetail({
  proposalId,
  returnPage,
}: {
  proposalId: string;
  returnPage: number;
}) {
  const proposal = PUBLIC_PROPOSALS.find((item) => item.id === proposalId);
  return (
    <div className="civic-wrap proposal-detail">
      <PageMeta
        title={proposal ? getCanonicalProposalPresentation(proposal).title : "Proposta non trovata"}
        description="Dossier civico e fonti documentate."
        path={proposal ? proposalDossierHref(proposal.id) : "/proposte-civiche"}
      />
      <SectionCover
        section="partecipa"
        titleId="proposal-detail-heading"
        back={
          <Link
            href={
              returnPage > 1
                ? "/proposte-civiche?pagina=" + returnPage
                : "/proposte-civiche"
            }
          >
            <ArrowLeft size={17} aria-hidden="true" />
            Torna all’archivio delle proposte
          </Link>
        }
        kicker={proposal && "Dossier della proposta"}
        title={proposal ? getCanonicalProposalPresentation(proposal).title : "Dossier della proposta"}
      />
      {proposal ? (
        <ProposalDossierCard
          key={proposal.id}
          proposal={proposal}
          headingId="proposal-detail-heading"
          focused
        />
      ) : (
        <p
          role="status"
          className="border-t border-border py-4 text-sm"
        >
          Proposta non trovata nell’archivio disponibile. Consulta l’archivio
          completo.
        </p>
      )}
    </div>
  );
}

// The archive and its dossier share a route. Keeping controls at route level
// restores them on Back and on the archive link without exposing the search
// in the share URL, storing it on disk or mounting an invisible archive.
export function PropostePubbliche() {
  const [params, setParams] = useSearchParams();
  const proposalId = params.get("proposta");
  // Only the archive page number belongs in history. Keep free text and
  // filters in memory and leave shared dossier links canonical.
  const requested = Number(params.get("pagina"));
  const page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
  const returnPage = useRef(1);
  function setPage(next: number) {
    if (next === page && !params.has("pagina")) return;
    const updated = new URLSearchParams(params);
    if (next === 1) updated.delete("pagina");
    else updated.set("pagina", String(next));
    setParams(updated, { replace: true });
  }
  const previousId = useRef(proposalId);
  const [calendarYear, setCalendarYear] = useState<string>();
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [paSubject, setPaSubject] =
    useState<SelectFilter<ProposalPaSubjectCode>>(ALL);
  const [promoter, setPromoter] = useState(ALL);
  const [year, setYear] = useState(ALL);
  const [status, setStatus] = useState<SelectFilter<ProposalPublicState>>(ALL);
  const [channel, setChannel] = useState<SelectFilter<ProposalChannel>>(ALL);
  const [geoArea, setGeoArea] = useState<SelectFilter<ProposalGeoArea>>(ALL);
  const [geoMode, setGeoMode] = useState<GeoMode>("all");
  const [view, setView] = useState<ArchiveView>("proposte");
  const [timelineMode, setTimelineMode] =
    useState<ProposalTimelineMode>("events");
  const [timelineRange, setTimelineRange] =
    useState<ProposalTimelineRange | null>(null);

  const paSubjects = useMemo(
    () => getAvailablePrimaryPaSubjects(PUBLIC_PROPOSALS),
    [],
  );
  const publicStates = useMemo(
    () => getAvailablePublicInstitutionalStates(PUBLIC_PROPOSALS),
    [],
  );
  const promoters = useMemo(() => getProposalPromoters(), []);
  const years = useMemo(() => getProposalYears(), []);
  const geoAreas = useMemo(() => getProposalLocalGeoAreas(), []);

  const baseFilteredProposals = useMemo(() => {
    let filtered = filterPublicProposals(PUBLIC_PROPOSALS, {
      promoter: promoter === ALL ? undefined : promoter,
      year: year === ALL ? undefined : year,
      channel: channel === ALL ? undefined : channel,
    });

    const terms = normalise(query).split(" ").filter(Boolean);
    if (terms.length) {
      filtered = filtered.filter((p) =>
        terms.every((term) => indexedText.get(p.id)?.includes(term)),
      );
    }
    if (paSubject !== ALL) {
      filtered = filtered.filter((proposal) =>
        proposalMatchesPrimaryPaSubject(proposal, paSubject),
      );
    }
    if (status !== ALL) {
      filtered = filtered.filter((proposal) =>
        proposalMatchesPublicInstitutionalState(proposal, status),
      );
    }
    if (geoMode === "georeferenced") {
      filtered = filtered.filter((proposal) =>
        isProposalGeoreferenced(proposal.id),
      );
    }
    if (geoMode === "citywide") {
      filtered = filtered.filter(
        (proposal) => !isProposalGeoreferenced(proposal.id),
      );
    }
    if (geoArea !== ALL) {
      filtered = filtered.filter(
        (proposal) =>
          isProposalGeoreferenced(proposal.id) &&
          proposalMatchesGeoArea(proposal.id, geoArea),
      );
    }

    return filtered;
  }, [channel, geoArea, geoMode, paSubject, promoter, query, status, year]);

  const filteredProposals = useMemo(
    () =>
      baseFilteredProposals.filter((proposal) =>
        proposalMatchesTimelineRange(proposal, timelineRange, timelineMode),
      ),
    [baseFilteredProposals, timelineMode, timelineRange],
  );

  const promoterGroups = useMemo(
    () => groupProposalsByPromoter(filteredProposals),
    [filteredProposals],
  );
  const threadGroups = useMemo(
    () => groupProposalsByThread(filteredProposals),
    [filteredProposals],
  );

  const pages = Math.ceil(filteredProposals.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(pages, 1));
  useEffect(() => {
    if (proposalId === null) returnPage.current = currentPage;
  }, [proposalId, currentPage]);

  useEffect(() => {
    const previous = previousId.current;
    previousId.current = proposalId;
    if (previous === proposalId || window.location.hash) return;
    if (proposalId !== null) {
      const heading = document.getElementById("proposal-detail-heading");
      heading?.focus({ preventScroll: true });
      document
        .querySelector(".proposal-detail")
        ?.scrollIntoView?.({ block: "start" });
    } else {
      const link =
        previous && document.getElementById(previous)?.querySelector("h3 a");
      if (link instanceof HTMLElement) {
        link.focus({ preventScroll: true });
        link.scrollIntoView?.({ block: "nearest" });
      }
    }
  }, [proposalId]);

  if (proposalId !== null)
    return (
      <ProposalDetail proposalId={proposalId} returnPage={returnPage.current} />
    );

  const externalProposals = PUBLIC_PROPOSALS.filter(
    (proposal) => proposal.evidenceLevel !== "fonte_interna_documentale",
  );
  const promoterCount = new Set(
    PUBLIC_PROPOSALS.map((proposal) => proposal.promoterId),
  ).size;
  const georeferencedCount = PUBLIC_PROPOSALS.filter((proposal) =>
    isProposalGeoreferenced(proposal.id),
  ).length;
  const citywideCount = PUBLIC_PROPOSALS.length - georeferencedCount;
  const filteredGeoreferenced = filteredProposals.filter((proposal) =>
    isProposalGeoreferenced(proposal.id),
  );

  const activeFilters =
    [geoMode, geoArea, paSubject, promoter, year, status, channel].filter(
      (item) => item !== ALL,
    ).length + Number(!!timelineRange);
  const hasContext = filteredProposals.some((proposal) =>
    SCORDOVILLO_DISCUSSION_IDS.some((id) => id === proposal.id),
  );
  const resetFilters = () => {
    setPage(1);
    setQuery("");
    setCalendarYear(undefined);
    setPaSubject(ALL);
    setPromoter(ALL);
    setYear(ALL);
    setStatus(ALL);
    setChannel(ALL);
    setGeoArea(ALL);
    setGeoMode("all");
    setTimelineRange(null);
  };

  function selectedDate(proposal: PublicProposal) {
    if (timelineMode === "origins") return proposal.firstSeen;
    const dates = proposal.events
      .map(({ date }) => date)
      .filter(
        (day) =>
          !timelineRange ||
          (day >= timelineRange.start && day <= timelineRange.end),
      );
    return dates.sort().at(-1) ?? proposal.lastUpdated;
  }

  // Keep the entire selection for the map, the calendar, the programme
  // context and group totals. Only mount the current page of dated entries.
  const groups =
    view === "promotori"
      ? promoterGroups.map((group) => ({
          id: group.promoterId,
          label: group.promoter,
          items: group.proposals,
        }))
      : view === "filoni"
        ? threadGroups.map((group) => ({
            id: group.threadId,
            label: group.threadLabel,
            items: group.proposals,
          }))
        : [{ id: "all", label: "", items: filteredProposals }];
  const start = (currentPage - 1) * PAGE_SIZE;
  const end = Math.min(start + PAGE_SIZE, filteredProposals.length);
  let offset = 0;
  const visibleGroups = groups.flatMap(({ id, label, items }) => {
    const from = Math.max(0, start - offset);
    const to = Math.min(end - offset, items.length);
    offset += items.length;
    if (to <= from) return [];
    const rows = items
      .map((proposal) => ({ proposal, date: selectedDate(proposal) }))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(from, to);
    return [{ id, label, rows, total: items.length, from, to }];
  });
  function goToPage(next: number) {
    setPage(next);
    const head = document.getElementById("archivio-proposte");
    head?.focus({ preventScroll: true });
    head?.scrollIntoView?.({ block: "start" });
  }
  const pager = (
    <ProposalPager page={currentPage} pages={pages} onChange={goToPage} />
  );

  return (
    <>
      <PageMeta
        title="Proposte civiche"
        description="Archivio verificabile delle proposte civiche rivolte a Lamezia Terme, organizzate per materia, promotore, percorso documentale, tempo e, quando pertinente, riferimento geografico."
        path="/proposte-civiche"
      />
      <CivicDirectory
        section="Partecipazione"
        title="Proposte civiche"
        description="Scopri chi ha avanzato una proposta, cosa ha chiesto e quali passaggi sono documentati."
        related={{ href: "/convocazioni", label: "Consulta le sedute" }}
      >
        <div className="proposal-archive">
          <div className="proposal-tools">
            <label className="proposal-search civic-search">
              <Search size={19} aria-hidden="true" />
              <input
                type="search"
                aria-label="Cerca tra le proposte"
                placeholder="Argomento o promotore"
                value={query}
                onChange={(event) => {
                  setPage(1);
                  setQuery(event.target.value);
                }}
              />
            </label>
            <div
              role="group"
              aria-label="Modalità di visualizzazione"
              className="proposal-switch civic-switch"
            >
              {(["proposte", "promotori", "filoni"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={view === value}
                  onClick={() => {
                    if (view !== value) {
                      setPage(1);
                      setView(value);
                    }
                  }}
                >
                  {value === "proposte"
                    ? "Proposte"
                    : value === "promotori"
                      ? "Promotori"
                      : "Filoni"}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="proposal-tool proposal-toggle"
              aria-expanded={showFilters}
              aria-controls="proposal-filter-panel"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter size={16} aria-hidden="true" />
              Date e filtri{activeFilters > 0 && ` (${activeFilters})`}
            </button>
            <button
              type="button"
              className="proposal-tool"
              aria-expanded={showMap}
              aria-controls="proposal-map"
              onClick={() => setShowMap(!showMap)}
            >
              <MapPinned size={17} aria-hidden="true" />
              Mappa
              <ChevronDown size={16} aria-hidden="true" />
            </button>
          </div>
          <div id="proposal-map" hidden={!showMap}>
            {showMap &&
              (filteredGeoreferenced.length > 0 ? (
                <>
                  <p className="my-3 text-sm text-muted-foreground">
                    La mappa mostra solo le proposte georeferenziate tra i
                    risultati.
                  </p>
                  <Suspense
                    fallback={<MapSkeleton className="h-[430px] rounded-2xl" />}
                  >
                    <ProposalMap proposals={filteredGeoreferenced} />
                  </Suspense>
                </>
              ) : (
                <p className="my-3 text-sm text-muted-foreground">
                  Nessuna proposta georeferenziata tra i risultati.
                </p>
              ))}
          </div>
          <div className="proposal-columns">
            <div
              id="proposal-filter-panel"
              className="proposal-panel"
              data-open={showFilters}
            >
              <ProposalArchiveTimeline
                proposals={baseFilteredProposals}
                mode={timelineMode}
                activeRange={timelineRange}
                chosenYear={calendarYear}
                setYear={setCalendarYear}
                onModeChange={setTimelineMode}
                onRangeChange={(next) => {
                  setPage(1);
                  setTimelineRange(next);
                }}
              />
              <section aria-labelledby="filtri-proposte">
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <h2 id="filtri-proposte">Filtri</h2>
                  <button
                    type="button"
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary"
                    onClick={resetFilters}
                  >
                    <X size={15} aria-hidden="true" /> Reimposta
                  </button>
                </div>
                <div
                  className="proposal-filters"
                  onChangeCapture={() => setPage(1)}
                >
                  <label>
                    Localizzazione
                    <select
                      value={geoMode}
                      onChange={(event) => {
                        const value = event.target.value as GeoMode;
                        setGeoMode(value);
                        if (value !== "georeferenced") setGeoArea(ALL);
                      }}
                    >
                      <option value="all">Tutte</option>
                      <option value="georeferenced">Georeferenziate</option>
                      <option value="citywide">
                        Intera città / non georeferenziate
                      </option>
                    </select>
                  </label>
                  <label>
                    Area locale
                    <select
                      value={geoArea}
                      onChange={(event) => {
                        const value = event.target
                          .value as SelectFilter<ProposalGeoArea>;
                        setGeoArea(value);
                        if (value !== ALL) setGeoMode("georeferenced");
                      }}
                    >
                      <option value={ALL}>Tutte le aree</option>
                      {geoAreas.map((item) => (
                        <option key={item} value={item}>
                          {PROPOSAL_GEO_AREA_LABELS[item]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Materia
                    <select
                      value={paSubject}
                      onChange={(event) =>
                        setPaSubject(
                          event.target
                            .value as SelectFilter<ProposalPaSubjectCode>,
                        )
                      }
                    >
                      <option value={ALL}>Tutte le materie</option>
                      {paSubjects.map((subject) => (
                        <option key={subject.code} value={subject.code}>
                          {subject.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Promotore
                    <select
                      value={promoter}
                      onChange={(event) => setPromoter(event.target.value)}
                    >
                      <option value={ALL}>Tutti i promotori</option>
                      {promoters.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Anno
                    <select
                      value={year}
                      onChange={(event) => setYear(event.target.value)}
                    >
                      <option value={ALL}>Tutti gli anni</option>
                      {years.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Stato
                    <select
                      value={status}
                      onChange={(event) =>
                        setStatus(
                          event.target
                            .value as SelectFilter<ProposalPublicState>,
                        )
                      }
                    >
                      <option value={ALL}>Tutti gli stati</option>
                      {publicStates.map((item) => (
                        <option key={item} value={item}>
                          {PROPOSAL_PUBLIC_STATE_LABELS[item]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Canale
                    <select
                      value={channel}
                      onChange={(event) =>
                        setChannel(
                          event.target.value as SelectFilter<ProposalChannel>,
                        )
                      }
                    >
                      <option value={ALL}>Tutti i canali</option>
                      {PROPOSAL_CHANNELS.map((item) => (
                        <option key={item} value={item}>
                          {PROPOSAL_CHANNEL_LABELS[item]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </section>
              <button
                type="button"
                className="proposal-toggle proposal-tool mt-4 w-full"
                onClick={() => {
                  setShowFilters(false);
                  document.getElementById("archivio-proposte")?.focus();
                }}
              >
                Mostra risultati ({filteredProposals.length})
              </button>
              <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm leading-6 text-muted-foreground">
                <p>
                  {PUBLIC_PROPOSALS.length} proposte di {promoterCount}{" "}
                  promotori: {externalProposals.length} con fonti esterne,{" "}
                  {georeferencedCount} sulla mappa, {citywideCount} per l’intera
                  città.
                </p>
              </div>
            </div>
            <section aria-labelledby="archivio-proposte" className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-x-3">
                <h2 id="archivio-proposte" tabIndex={-1}>
                  Dossier
                </h2>
                {pager}
                {(activeFilters > 0 || query) && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="min-h-11 text-sm font-semibold text-primary"
                  >
                    Azzera filtri
                  </button>
                )}
              </div>
              <p
                className="mt-1 text-sm leading-6 text-muted-foreground"
                aria-live="polite"
              >
                {filteredProposals.length === 0 ? (
                  <span>
                    0 proposte visualizzate su {PUBLIC_PROPOSALS.length}.
                  </span>
                ) : (
                  <span>
                    {start + 1}–{end} di {filteredProposals.length}{" "}
                    {filteredProposals.length === 1 ? "proposta" : "proposte"}
                    {filteredProposals.length !== PUBLIC_PROPOSALS.length &&
                      " su " + PUBLIC_PROPOSALS.length}
                    .
                  </span>
                )}{" "}
                <span>
                  {filteredGeoreferenced.length}{" "}
                  {filteredGeoreferenced.length === 1
                    ? "georeferenziata"
                    : "georeferenziate"}{" "}
                  nei filtri correnti.
                </span>
              </p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                <strong className="font-semibold text-foreground">
                  Stato documentale, non politico.
                </strong>{" "}
                Le schede riportano solo quanto risulta dalle fonti.
              </p>
              {timelineRange && (
                <p className="mt-1 text-sm font-semibold text-primary">
                  {timelineMode === "origins" ? "Prima traccia" : "Eventi"} ·{" "}
                  {timelineRange.label}
                </p>
              )}
              {hasContext && (
                <a
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline"
                  href="#scordovillo-avanzamento"
                >
                  Scordovillo · Vai agli aggiornamenti sul programma
                </a>
              )}
              {filteredProposals.length === 0 ? (
                <Card className="mt-3 p-5 text-center">
                  <p className="font-semibold text-foreground">
                    Nessun risultato
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Modifica i filtri o azzera il periodo selezionato.
                  </p>
                </Card>
              ) : null}

              {visibleGroups.map(({ id, label, rows, total, from, to }) => (
                <div key={id} className="mt-3">
                  {view !== "proposte" && (
                    <div className="flex flex-wrap items-center gap-2 pb-2">
                      {view === "filoni" && (
                        <Layers3
                          className="h-4 w-4 text-primary"
                          aria-hidden="true"
                        />
                      )}
                      <h3 className="text-lg font-semibold">{label}</h3>
                      <Badge variant="secondary">
                        {rows.length === total
                          ? total
                          : from + 1 + "–" + to + " di " + total}
                      </Badge>
                    </div>
                  )}
                  {rows.map(({ proposal, date }) => (
                    <ProposalDossierCard
                      key={proposal.id}
                      proposal={proposal}
                      archiveDate={date}
                      archiveMode={timelineMode}
                    />
                  ))}
                </div>
              ))}
              {pages > 1 && <div className="proposal-pager-end">{pager}</div>}
              <ScordovilloProgrammeContext proposals={filteredProposals} />
            </section>
          </div>
          <details className="mt-7 border-t border-border pt-4">
            <summary className="cursor-pointer list-none">
              <div className="flex items-center gap-2">
                <Lightbulb
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                <span className="text-sm font-bold">Ispirazioni esterne</span>
                <span className="text-xs text-muted-foreground">
                  separate dalle proposte formulate a Lamezia
                </span>
              </div>
            </summary>
            <div className="mt-4 grid gap-3">
              {CIVIC_PRACTICES.map((practice) => (
                <CivicPracticeCard key={practice.id} practice={practice} />
              ))}
            </div>
          </details>
        </div>
      </CivicDirectory>
    </>
  );
}
