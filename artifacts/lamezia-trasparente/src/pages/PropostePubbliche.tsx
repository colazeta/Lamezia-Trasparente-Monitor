import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearch } from "wouter";
import {
  ArrowLeft,
  ChevronDown,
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
import { ProposalMap } from "@/components/ProposalMap";
import { ScordovilloProgrammeContext } from "@/components/ScordovilloProgrammeContext";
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

const ALL = "all";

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

function ProposalDetail({ proposalId }: { proposalId: string }) {
  const proposal = PUBLIC_PROPOSALS.find((item) => item.id === proposalId);
  return (
    <div className="civic-wrap proposal-detail">
      <PageMeta
        title={proposal?.title ?? "Proposta non trovata"}
        description="Dossier civico e fonti documentate."
        path={proposal ? proposalDossierHref(proposal.id) : "/proposte-civiche"}
      />
      <Link
        href="/proposte-civiche"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Torna all’archivio delle proposte
      </Link>
      <h1
        id="proposal-detail-heading"
        tabIndex={-1}
        className="civic-directory-section mt-5 border-b border-border pb-4"
      >
        Dossier della proposta
      </h1>
      {proposal ? (
        <ProposalDossierCard key={proposal.id} proposal={proposal} focused />
      ) : (
        <p
          role="status"
          className="rounded-lg border border-border p-4 text-sm"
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
  const proposalId = new URLSearchParams(useSearch()).get("proposta");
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

  if (proposalId !== null) return <ProposalDetail proposalId={proposalId} />;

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

  function dossiers(items: readonly PublicProposal[]) {
    return items
      .map((proposal) => ({ proposal, date: selectedDate(proposal) }))
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(({ proposal, date }) => (
        <ProposalDossierCard
          key={proposal.id}
          proposal={proposal}
          archiveDate={date}
          archiveMode={timelineMode}
        />
      ));
  }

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
            <label className="proposal-search">
              <Search size={19} aria-hidden="true" />
              <input
                type="search"
                aria-label="Cerca tra le proposte"
                placeholder="Argomento o promotore"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <div
              role="group"
              aria-label="Modalità di visualizzazione"
              className="proposal-switch"
            >
              {(["proposte", "promotori", "filoni"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={view === value}
                  onClick={() => setView(value)}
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
                  <ProposalMap proposals={filteredGeoreferenced} />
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
                onRangeChange={setTimelineRange}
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
                <div className="proposal-filters">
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
                  Su {PUBLIC_PROPOSALS.length} proposte di {promoterCount}{" "}
                  promotori, {externalProposals.length} hanno fonti esterne. Per{" "}
                  {georeferencedCount} è disponibile una localizzazione, le
                  altre {citywideCount} riguardano l’intera città.
                </p>
              </div>
            </div>
            <section aria-labelledby="archivio-proposte" className="min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="archivio-proposte" tabIndex={-1}>
                  Dossier
                </h2>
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
                <span>
                  {filteredProposals.length}{" "}
                  {filteredProposals.length === 1
                    ? "proposta visualizzata"
                    : "proposte visualizzate"}{" "}
                  su {PUBLIC_PROPOSALS.length}.
                </span>{" "}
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

              {view === "proposte" ? (
                <div className="mt-3 grid gap-2.5">
                  {dossiers(filteredProposals)}
                </div>
              ) : null}

              {view === "promotori" ? (
                <div className="mt-4 space-y-5">
                  {promoterGroups.map((group) => (
                    <section key={group.promoterId} className="space-y-2">
                      <div className="flex flex-wrap items-baseline gap-2 border-b border-border pb-1.5">
                        <h3 className="font-display text-lg font-bold">
                          {group.promoter}
                        </h3>
                        <Badge variant="secondary">
                          {group.proposals.length}
                        </Badge>
                      </div>
                      <div className="grid gap-2.5">
                        {dossiers(group.proposals)}
                      </div>
                    </section>
                  ))}
                </div>
              ) : null}

              {view === "filoni" ? (
                <div className="mt-4 space-y-5">
                  {threadGroups.map((group) => (
                    <section key={group.threadId} className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-1.5">
                        <Layers3
                          className="h-4 w-4 text-primary"
                          aria-hidden="true"
                        />
                        <h3 className="font-display text-lg font-bold">
                          {group.threadLabel}
                        </h3>
                        <Badge variant="secondary">
                          {group.proposals.length}
                        </Badge>
                      </div>
                      <div className="grid gap-2.5">
                        {dossiers(group.proposals)}
                      </div>
                    </section>
                  ))}
                </div>
              ) : null}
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
