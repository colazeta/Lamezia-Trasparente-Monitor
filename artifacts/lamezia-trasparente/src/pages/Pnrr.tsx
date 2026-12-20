import { PnrrCivicFile } from "./PnrrCivicFile";
import type { ContractIndex } from "@/lib/contractIndex";
import { CivicRecordLink } from "@/components/CivicRecordLink";
import { memo, useMemo, useState } from "react";
import "./pnrr.css";
import { pnrrVerificationFor } from "@/data/lameziaPnrrVerification";
import { normalizePnrrComparableText } from "@/lib/pnrrCivicTwin";
import { usePnrrQuery } from "@/lib/pnrrQuery";
import { topics, describeProject } from "@/lib/pnrrTopics";
import { matchPayments, type PaymentRecord } from "@/lib/pnrrPayments";
import { PaymentList, ProjectPayment } from "./PnrrPayments";
import { ProjectExport } from "./PnrrExport";
import { Link, useRoute } from "wouter";
import {
  SlidersHorizontal,
  ArrowDown,
  ArrowUpRight,
  Landmark,
  FileText,
  Calendar,
  Layers,
  ExternalLink,
  Paperclip,
  AlertTriangle,
  Hash,
  Telescope,
  RefreshCw,
  Search,
  Link2,
  ChevronDown,
  ChevronLeft,
  Copy,
  History,
  Share2,
} from "lucide-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import { AlboLink } from "@/components/AlboLink";
import { MonitoringReportsSection } from "@/components/MonitoringReportsSection";
import { PageMeta } from "@/components/seo/PageMeta";
import { CivicMonitorReturn } from "@/components/CivicMonitorReturn";

import { SourceAvailabilityNotice } from "@/components/SourceAvailabilityNotice";
import {
  buildCantieriometroCards,
  defaultCantieriometroFilters,
  filterCantieriometroCards,
  type CantieriometroAmountFilter,
  type CantieriometroCard,
  type CantieriometroFilters,
  type CantieriometroFreshnessFilter,
  type CantieriometroLocationFilter,
  type CantieriometroPresenceFilter,
} from "@/lib/cantieriometro";
import { asApiList } from "@/lib/apiList";
import { useContractIndex } from "@/lib/useContractIndex";
import {
  linkPnrrSpending,
  summarisePnrr,
  pnrrLiquidations,
  type PnrrSpending,
  type ProjectSpending,
} from "@/lib/pnrrSpending";
import { PnrrOverview, PnrrActExplorer, PnrrContracts } from "./PnrrSpending";
import {
  buildPnrrEvidenceTimeline,
  type PnrrEvidenceEvent,
} from "@/lib/pnrrEvidenceTimeline";
import { getRelatedMunicipalAttachment } from "@/lib/pnrrRelatedMunicipalAttachments";
import { getNurseryExteriorProject } from "@/lib/pnrrNurseryExteriorProjects";
import { withPublicBasePath } from "@/lib/publicBasePath";
import {
  LAMEZIA_PNRR_STATIC_DATA,
  LAMEZIA_PNRR_STATIC_DATA_URL,
  buildStaticPnrrViewData,
  type LameziaPnrrStaticDataset,
  type PnrrViewAttachment,
  type PnrrViewProject,
} from "@/data/lameziaPnrr";

const COMUNE_PNRR_URL =
  "https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr";

type AmountFilter = CantieriometroAmountFilter;
type LocationQuality = PnrrViewProject["locationQuality"];

const amountFilters: { value: AmountFilter; label: string }[] = [
  { value: "all", label: "Tutti gli importi" },
  { value: "under-100k", label: "Meno di 100.000 €" },
  { value: "100k-500k", label: "Da 100.000 a meno di 500.000 €" },
  { value: "500k-1m", label: "Da 500.000 a meno di 1 mln €" },
  { value: "over-1m", label: "Da 1 mln € in su" },
];

function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : format(d, "dd MMM yyyy", { locale: it });
}

function formatImporto(value: number | null | undefined): string | null {
  return value != null && !Number.isNaN(value)
    ? new Intl.NumberFormat("it-IT", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 2,
      }).format(value)
    : null;
}

function normaliseCup(value: string | null | undefined) {
  return value?.replace(/[^a-z0-9]/gi, "").toUpperCase() ?? "";
}

function pnrrProjectPath(cup: string) {
  return `/pnrr/${encodeURIComponent(normaliseCup(cup))}` as const;
}

async function copyText(text: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  if (typeof document === "undefined" || !document.execCommand) {
    throw new Error("Clipboard API unavailable");
  }

  const area = document.createElement("textarea");
  area.value = text;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(area);
  if (!copied) throw new Error("Copy command failed");
}

function projectMatchesAmount(project: PnrrViewProject, filter: AmountFilter) {
  if (filter === "all") return true;
  const amount = project.importoFinanziato;
  if (amount == null || Number.isNaN(amount)) return false;
  if (filter === "under-100k") return amount < 100_000;
  if (filter === "100k-500k") return amount >= 100_000 && amount < 500_000;
  if (filter === "500k-1m") return amount >= 500_000 && amount < 1_000_000;
  return amount >= 1_000_000;
}

const locationQualityLabels: Record<LocationQuality, string> = {
  ufficiale: "localizzazione ufficiale",
  dedotta: "localizzazione dedotta",
  da_verificare: "localizzazione da verificare",
  non_disponibile: "localizzazione non disponibile",
};

function locationQualityLabel(value: LocationQuality | null | undefined) {
  return value
    ? locationQualityLabels[value]
    : "localizzazione non disponibile";
}

function sourceLabelForUrl(url: string | null | undefined, fallback: string) {
  if (!url) return null;
  if (url.includes("comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr")) {
    return "Comune di Lamezia Terme — Attuazione Misure PNRR";
  }
  if (url.includes("opencup.gov.it/")) {
    return "OpenCUP — Sistema CUP";
  }
  return url.includes("openpnrr.it")
    ? "OpenPNRR — progetti/localizzazioni per Comune"
    : fallback;
}

function dataStatus(project: PnrrViewProject) {
  if (project.dataOrigin === "static-municipal")
    return project.openCup
      ? "ufficiale (Comune + OpenCUP)"
      : project.openCupAcquisition?.status === "pending"
        ? "ufficiale (Comune; OpenCUP in acquisizione)"
        : "ufficiale (scheda Comune acquisita)";
  if (project.aggiornamentoVecchio)
    return "da verificare sulla fonte ufficiale";
  if (
    project.documentsCount > 0 ||
    asApiList<PnrrViewProject["attachments"][number]>(project.attachments)
      .length > 0
  )
    return "arricchito con collegamenti rilevati";
  if (project.trasparenzaCompleta) return "ufficiale (Comune rilevato)";
  return "ufficiale (censimento Italia Domani)";
}

import { useCanonicalCivicSnapshot } from "@/hooks/useCanonicalCivicSnapshot";

export function Pnrr() {
  const [isProjectRoute, routeParams] = useRoute("/pnrr/:cup");
  const { snapshot } = useCanonicalCivicSnapshot();
  const dataset = snapshot.pnrr as unknown as LameziaPnrrStaticDataset;
  const view = useMemo(() => buildStaticPnrrViewData(dataset), [dataset]);
  const projects = view.projects;
  const verification = pnrrVerificationFor(dataset);
  const openCupStaleCount = dataset.coverage.projects_with_opencup_stale ?? 0;
  const payments = useMemo(() => matchPayments(projects), [projects]);
  const register = useContractIndex("register");
  const spending = useMemo(
    () =>
      linkPnrrSpending(
        projects,
        register?.observation?.journeys,
        register?.refs,
      ),
    [projects, register],
  );
  const uncensored = view.unmatchedEvidence;
  const requestedCup = isProjectRoute ? normaliseCup(routeParams?.cup) : null;
  const requestedProject = useMemo(
    () =>
      requestedCup
        ? (projects.find(
            (project) => normaliseCup(project.cup) === requestedCup,
          ) ?? null)
        : null,
    [projects, requestedCup],
  );

  const sourceUnavailable = false;
  const sourceLoading = false;
  const censusLastUpdatedAt = dataset.metadata.materialized_at;
  const importSourceLabel = dataset.metadata.source;
  const importSourceUrl = dataset.metadata.source_url;

  const [compareWorks, setCompareWorks] = useState(false);
  const [cantieriometroFilters, setCantieriometroFilters] =
    useState<CantieriometroFilters>(defaultCantieriometroFilters);

  const census = useMemo(() => {
    let cupCount = 0;
    let linkedActsCount = 0;
    let freshnessVerificationCount = 0;

    for (const p of projects) {
      if (p.cup) cupCount += 1;
      if (p.documentsCount > 0) linkedActsCount += 1;
      if (p.freshnessAssessment !== "current") freshnessVerificationCount += 1;
    }

    return {
      cupCount,
      linkedActsCount,
      freshnessVerificationCount,
    };
  }, [projects]);

  const filterOptions = useMemo(() => {
    const missions = new Set<string>();
    const statuses = new Set<string>();

    for (const project of projects) {
      if (project.mission) missions.add(project.mission);
      if (project.component) missions.add(project.component);
      if (project.investment) missions.add(project.investment);
      if (project.status) statuses.add(project.status);
    }

    return {
      years: [...new Set(pnrrLiquidations.map((a) => a.date.slice(0, 4)))]
        .sort()
        .reverse(),
      missions: Array.from(missions).sort((a, b) => a.localeCompare(b)),
      statuses: Array.from(statuses).sort((a, b) => a.localeCompare(b)),
    };
  }, [projects]);

  const {
    search,
    amountFilter,
    missionFilter,
    statusFilter,
    actsFilter,
    cupFilter,
    staleFilter,
    topic,
    financeFilter,
    view: listing,
    year,
    order,
    change,
    reset: resetProjects,
  } = usePnrrQuery(filterOptions);
  function openPayments(authority: string) {
    change({
      vista: "pagamenti",
      anno: "",
      spesa: authority,
      ordine: "paid",
      q: "",
      tema: "",
      mission: "",
      importo: "",
      atti: "",
      status: "",
      cup: "",
      verifica: "",
    });
    document.getElementById("pnrr-filters")?.focus();
  }
  const cantieriometroCards = useMemo(
    () => buildCantieriometroCards(projects),
    [projects],
  );
  const filteredCantieriometroCards = useMemo(
    () => filterCantieriometroCards(cantieriometroCards, cantieriometroFilters),
    [cantieriometroCards, cantieriometroFilters],
  );

  const updateCantieriometroFilter = <K extends keyof CantieriometroFilters>(
    key: K,
    value: CantieriometroFilters[K],
  ) => {
    setCantieriometroFilters((current) => ({ ...current, [key]: value }));
  };

  const filteredProjects = useMemo(() => {
    const normalizedSearch = normalizePnrrComparableText(search);
    // A shared annex may name multiple CUPs. An exact CUP selects its own
    // dossier, even when the other dossiers reference the same document.
    const exactCup = normalizedSearch
      .match(/^(?:cup )?([a-z][0-9]{2}[a-z][0-9]{11})$/)?.[1]
      ?.toUpperCase();

    const selected = projects.filter((project) => {
      const row = spending.get(project.key);
      const short = describeProject(project);
      const payment = payments.get(project.key);
      if (topic !== "all" && short.topic !== topic) return false;
      if (listing === "pagamenti" && !payment) return false;
      if (listing === "liquidazioni" && !row?.acts.length) return false;
      if (
        financeFilter === "comune" &&
        (payment?.implementer !== "Comune di Lamezia Terme" ||
          payment.paidPnrr == null)
      )
        return false;
      if (
        financeFilter === "regione" &&
        (payment?.implementer !== "Regione Calabria" ||
          payment.paidPnrr == null)
      )
        return false;
      if (financeFilter === "missing" && payment?.paidPnrr != null)
        return false;
      if (financeFilter === "contracts" && !row?.contracts.length) return false;
      if (financeFilter === "liquidation" && !row?.hasLiquidation) return false;
      if (exactCup) {
        if (normaliseCup(project.cup) !== exactCup) return false;
      } else if (normalizedSearch) {
        const searchable = [
          short.name,
          short.topic && topics[short.topic],
          payment?.clp,
          ...(row?.acts ?? []).flatMap((a) => [a.scope, a.source, a.title]),
          project.title,
          ...(row?.contracts ?? []).flatMap((contract) => [
            contract.cig,
            contract.cpv,
            contract.title,
            contract.type,
          ]),
          project.cup,
          project.mission,
          project.component,
          project.investment,
          project.intervention,
          project.holder,
          project.attuatore,
          project.openCup?.title,
          project.openCup?.description,
          project.openCup?.infrastructure,
          project.openCup?.reference_address,
          project.openCup?.classification.nature,
          project.openCup?.classification.typology,
          project.openCup?.classification.sector,
          project.openCup?.classification.subsector,
          project.openCup?.classification.category,
          ...project.attachments.map((attachment) => attachment.title),
          ...project.documents.map((document) => document.oggetto),
        ]
          .filter(Boolean)
          .join(" ");
        if (!normalizePnrrComparableText(searchable).includes(normalizedSearch))
          return false;
      }

      if (!projectMatchesAmount(project, amountFilter)) return false;

      if (
        missionFilter !== "all" &&
        (project.mission || "Missione non indicata") !== missionFilter &&
        project.component !== missionFilter &&
        project.investment !== missionFilter
      ) {
        return false;
      }

      if (statusFilter !== "all" && project.status !== statusFilter)
        return false;
      if (cupFilter !== "all" && Boolean(project.cup) !== (cupFilter === "yes"))
        return false;
      if (
        actsFilter !== "all" &&
        Boolean(project.documentsCount > 0) !== (actsFilter === "yes")
      ) {
        return false;
      }
      if (
        staleFilter !== "all" &&
        (project.freshnessAssessment !== "current") !== (staleFilter === "yes")
      ) {
        return false;
      }

      return true;
    });
    if (order === "original") return selected;
    function sortValue(project: PnrrViewProject) {
      if (order === "paid") return payments.get(project.key)?.paidPnrr ?? -1;
      if (order === "amount") return project.importoFinanziato ?? -1;
      const row = spending.get(project.key);
      if (order === "awards") return row?.awards.amount ?? -1;
      return row?.contracts.length ?? 0;
    }
    return selected.sort((a, b) => sortValue(b) - sortValue(a));
  }, [
    spending,
    payments,
    topic,
    listing,
    financeFilter,
    order,
    amountFilter,
    actsFilter,
    cupFilter,
    missionFilter,
    projects,
    search,
    staleFilter,
    statusFilter,
  ]);

  const selectedSpending = useMemo(
    () => summarisePnrr(filteredProjects, spending),
    [filteredProjects, spending],
  );
  const visibleActs =
    year === "all"
      ? selectedSpending.acts
      : selectedSpending.acts.filter((a) => a.date.startsWith(year));
  const visibleCount =
    listing === "liquidazioni"
      ? new Set(visibleActs.map((a) => a.cup)).size
      : filteredProjects.length;
  const selectedFilters = [
    amountFilter,
    missionFilter,
    statusFilter,
    cupFilter,
    actsFilter,
    staleFilter,
  ].filter((value) => value !== "all").length;
  const hasSelection =
    year !== "all" ||
    selectedFilters > 0 ||
    topic !== "all" ||
    financeFilter !== "all" ||
    search.trim().length > 0;

  if (isProjectRoute) {
    return (
      <PnrrProjectPermalinkPage
        register={register}
        project={requestedProject}
        payment={
          requestedProject ? payments.get(requestedProject.key) : undefined
        }
        spending={
          requestedProject ? spending.get(requestedProject.key) : undefined
        }
        requestedCup={requestedCup ?? ""}
        sourceLoading={sourceLoading}
        sourceUnavailable={sourceUnavailable}
      />
    );
  }

  return (
    <>
      <PageMeta
        title="Progetti PNRR a Lamezia Terme"
        description="Consultazione civica dei progetti PNRR collegati a Lamezia Terme, con importi, stati e collegamenti alle fonti ufficiali disponibili."
        path="/pnrr"
      />
      <div className="pnrr-page civic-wrap">
        <section className="pnrr-heading" aria-labelledby="v0-section-title">
          <div>
            <h1 className="civic-title" id="v0-section-title">
              PNRR e progetti finanziati
            </h1>
            <p className="funds-verified">
              {openCupStaleCount > 0 ? (
                <>
                  OpenCUP: {openCupStaleCount}{" "}
                  {openCupStaleCount === 1
                    ? "scheda da un’acquisizione precedente"
                    : "schede da acquisizioni precedenti"}
                  . Il controllo non ha restituito dati più recenti.
                </>
              ) : verification ? (
                <>
                  Comune e OpenCUP · Verifica del{" "}
                  {formatDate(verification.checkedAt)}
                </>
              ) : (
                <>Edizione comunale del {formatDate(censusLastUpdatedAt)}</>
              )}
            </p>
            {openCupStaleCount > 0 && (
              <p className="funds-verified">
                <a
                  className="inline-flex min-h-11 items-center underline underline-offset-2"
                  href="https://cruscotto-italia.dati.gov.it/data/pnrr/079160.json"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Apri l’estratto ReGiS per Lamezia (JSON)
                </a>
                <span className="block">
                  Fonte separata, distribuita da AgID (CC BY 4.0). La data di
                  estrazione è nel file e non aggiorna le schede OpenCUP.
                </span>
              </p>
            )}
          </div>
          {projects.length > 0 && !sourceUnavailable && !sourceLoading && (
            <a className="pnrr-go" href="#pnrr-filters">
              Cerca un progetto <ArrowDown size={18} aria-hidden="true" />
            </a>
          )}
        </section>

        <div id="pnrr-elenco" />
        {sourceUnavailable ? (
          <SourceAvailabilityNotice
            description="Il servizio dati PNRR non risponde con un payload verificabile. Schede, importi e indicatori restano nascosti finché la fonte non viene collegata; questo stato non significa che non esistano progetti."
            sourceHref={COMUNE_PNRR_URL}
            sourceLabel="Consulta la sezione PNRR del Comune"
          />
        ) : sourceLoading ? (
          <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array(4)
              .fill(0)
              .map((_, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-card-border bg-card p-6 shadow-sm"
                >
                  <Skeleton className="mb-4 h-9 w-9 rounded-lg" />
                  <Skeleton className="mb-2 h-9 w-16" />
                  <Skeleton className="h-4 w-24" />
                </div>
              ))}
          </div>
        ) : projects.length > 0 ? (
          <>
            <PnrrOverview
              projects={projects}
              index={spending}
              mission={missionFilter}
              onMission={(value) => change({ mission: value })}
              payments={payments}
              onPayment={openPayments}
              authorityFilter={financeFilter}
              acquired={censusLastUpdatedAt}
              registerDate={register?.observation && register.generatedAt}
            />

            <div className="pnrr-tools">
              <details className="pnrr-info">
                <summary>
                  Fonti e metodo <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <div className="pnrr-notes">
                  <div>
                    <h2>Feed comunale disponibile</h2>
                    <p>
                      {dataset.metadata.coverage_note} {dataset.metadata.caveat}
                    </p>
                    <p>
                      {verification && (
                        <>
                          Controllo del {formatDate(verification.checkedAt)} su{" "}
                          {verification.projects} schede comunali e{" "}
                          {verification.openCup} schede OpenCUP. I PDF e i
                          movimenti finanziari hanno date proprie.{" "}
                        </>
                      )}
                      {censusLastUpdatedAt && (
                        <>
                          Edizione comunale del{" "}
                          {formatDate(censusLastUpdatedAt)}.
                        </>
                      )}
                    </p>
                    {importSourceLabel &&
                      (importSourceUrl ? (
                        <a
                          href={importSourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {importSourceLabel}
                        </a>
                      ) : (
                        <p>{importSourceLabel}</p>
                      ))}
                    <a
                      href={LAMEZIA_PNRR_STATIC_DATA_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Scarica i dati in JSON
                    </a>
                    <a href="/api/public/v1/civic-snapshot">
                      Provenienza e copertura dell’edizione
                    </a>
                    <Link href="/note-legali">Note legali</Link>
                  </div>
                  <div>
                    <h2 id="pnrr-code-guide">Come leggere i codici</h2>
                    <p>
                      Il CUP identifica il progetto. Più CUP possono condividere
                      missione, componente e misura del Piano nazionale di
                      ripresa e resilienza.
                    </p>
                    <p>
                      {census.cupCount} progetti con CUP,{" "}
                      {census.linkedActsCount} con atti dell’Albo nel censimento
                      PNRR. Per {census.freshnessVerificationCount} schede resta
                      da verificare l’aggiornamento dichiarato dal Comune.
                    </p>
                    <p>
                      Il CIG identifica la procedura o il lotto. Per le
                      aggiudicazioni contiamo ogni CIG una volta, con CUP
                      univoco e concordante.{" "}
                      {register?.generatedAt && (
                        <>Registro al {formatDate(register.generatedAt)}.</>
                      )}{" "}
                      Gli importi delle schede, le aggiudicazioni, le
                      liquidazioni e i pagamenti hanno perimetri diversi e non
                      si sommano.
                    </p>
                    <Link href="/contratti">
                      Apri il registro dei contratti
                    </Link>
                    <p>
                      Titoli brevi e temi sono sintesi redazionali. Il dossier
                      contiene il titolo originale e la missione ufficiale. Le
                      liquidazioni includono solo atti con importo verificato.
                      Il filtro «Con liquidazioni» include anche le citazioni
                      nei contratti.
                    </p>
                    <p>{dataset.metadata.opencup_caveat}</p>
                    {dataset.coverage.projects_with_opencup > 0 && (
                      <>
                        <a
                          href={dataset.metadata.opencup_source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {dataset.metadata.opencup_source}
                        </a>
                        <p>
                          {dataset.coverage.projects_with_opencup} CUP con una scheda
                          OpenCUP disponibile. Finanziamento pubblico indicato in{" "}
                          {
                            dataset.coverage
                              .projects_with_opencup_public_funding
                          }{" "}
                          schede.
                        </p>
                      </>
                    )}
                  </div>
                  <CivicMonitorReturn percorso="contratto" context="Gli atti, gli affidamenti e le richieste di accesso collegati al progetto vanno verificati nelle fonti." />
                </div>
              </details>
              <details
                className="pnrr-info"
                onToggle={(event) => setCompareWorks(event.currentTarget.open)}
              >
                <summary>
                  Confronta le opere{" "}
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <CantieriometroSection
                  spending={spending}
                  cards={filteredCantieriometroCards}
                  expanded={compareWorks}
                  totalCards={cantieriometroCards.length}
                  filters={cantieriometroFilters}
                  onFilterChange={updateCantieriometroFilter}
                />
              </details>
            </div>

            <section aria-labelledby="pnrr-filters" className="pnrr-find">
              <div className="funds-tabs">
                <h2
                  id="pnrr-filters"
                  tabIndex={-1}
                  className="funds-find-target"
                >
                  Filtra i progetti
                </h2>
                <div role="group" aria-label="Consulta il PNRR">
                  {[
                    ["progetti", "Progetti"],
                    ["pagamenti", "Pagamenti"],
                    ["liquidazioni", "Liquidazioni"],
                  ].map(([value, label]) => (
                    <button
                      type="button"
                      aria-pressed={listing === value}
                      key={value}
                      onClick={() =>
                        change({
                          vista: value,
                          anno: "",
                          spesa: "",
                          ordine: value === "pagamenti" ? "paid" : "original",
                        })
                      }
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {listing !== "liquidazioni" && filteredProjects.length > 0 && (
                  <ProjectExport
                    projects={filteredProjects}
                    payments={payments}
                    spending={spending}
                    edition={censusLastUpdatedAt}
                    registerDate={register?.generatedAt}
                  />
                )}
              </div>
              <div className="pnrr-controls">
                <label className="pnrr-search">
                  <Search size={19} aria-hidden="true" />
                  <span className="sr-only">
                    Cerca per titolo, CUP, CIG, CPV, missione o soggetto
                  </span>
                  <input
                    value={search}
                    onChange={(event) => change({ q: event.target.value })}
                    maxLength={200}
                    placeholder="Progetto, CUP o CIG"
                    type="search"
                  />
                </label>
                <details className="pnrr-extra">
                  <summary>
                    <SlidersHorizontal size={17} aria-hidden="true" />
                    Filtri{selectedFilters > 0 &&
                      " (" + selectedFilters + ")"}{" "}
                    <ChevronDown size={16} aria-hidden="true" />
                  </summary>
                  <div className="pnrr-selects">
                    <FilterSelect
                      label="Importo"
                      value={amountFilter}
                      onChange={(value) => change({ importo: value })}
                      options={amountFilters}
                    />
                    <FilterSelect
                      label="Missione / componente / misura"
                      value={missionFilter}
                      onChange={(value) => change({ mission: value })}
                      options={[
                        { value: "all", label: "Tutte" },
                        ...filterOptions.missions.map((value) => ({
                          value,
                          label: value,
                        })),
                      ]}
                    />
                    <FilterSelect
                      label="Stato progetto"
                      value={statusFilter}
                      onChange={(value) => change({ status: value })}
                      options={[
                        { value: "all", label: "Tutti gli stati" },
                        ...filterOptions.statuses.map((value) => ({
                          value,
                          label: value,
                        })),
                      ]}
                    />
                    <FilterSelect
                      label="Presenza CUP"
                      value={cupFilter}
                      onChange={(value) => change({ cup: value })}
                      options={presenceOptions("Tutti")}
                    />
                    <FilterSelect
                      label="Atti dell’Albo nel censimento PNRR"
                      value={actsFilter}
                      onChange={(value) => change({ atti: value })}
                      options={presenceOptions("Tutti")}
                    />
                    <FilterSelect
                      label="Verifica aggiornamento"
                      value={staleFilter}
                      onChange={(value) => change({ verifica: value })}
                      options={[
                        { value: "all", label: "Tutti" },
                        { value: "no", label: "Aggiornamento disponibile" },
                        { value: "yes", label: "Da verificare sulla fonte" },
                      ]}
                    />
                  </div>
                </details>
              </div>
              <div className="pnrr-order">
                <select
                  aria-label="Tema del progetto"
                  value={topic}
                  onChange={(event) => change({ tema: event.target.value })}
                >
                  <option value="all">Tutti i temi</option>
                  {Object.entries(topics).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
                {listing !== "liquidazioni" && (
                  <select
                    aria-label="Filtra gli atti di spesa"
                    value={financeFilter}
                    onChange={(event) => change({ spesa: event.target.value })}
                  >
                    <option value="all">Tutti i progetti</option>
                    <option value="contracts" disabled={!register?.observation}>
                      Con CIG
                    </option>
                    <option value="liquidation">Con liquidazioni</option>
                    <option value="comune">Pagamenti · Comune</option>
                    <option value="regione">Pagamenti · Regione</option>
                    <option value="missing">Senza dato sui pagamenti</option>
                  </select>
                )}
                {listing !== "liquidazioni" && (
                  <select
                    aria-label="Ordina i progetti"
                    value={order}
                    onChange={(event) => change({ ordine: event.target.value })}
                  >
                    <option value="original">Ordine delle schede</option>
                    <option value="amount">Importo comunale ↓</option>
                    <option value="paid">Pagamenti PNRR ↓</option>
                    {register?.observation && (
                      <>
                        <option value="awards">Aggiudicazioni ↓</option>
                        <option value="contracts">Numero di CIG ↓</option>
                      </>
                    )}
                  </select>
                )}
                {missionFilter !== "all" && (
                  <button
                    className="funds-reset"
                    type="button"
                    onClick={() => change({ mission: "" })}
                  >
                    {missionFilter.split(" - ")[0]} ×{" "}
                    <span className="sr-only">Rimuovi filtro missione</span>
                  </button>
                )}
              </div>
              <div className="pnrr-feedback">
                <p role="status">
                  {visibleCount === 1
                    ? "1 progetto visualizzato"
                    : visibleCount + " progetti visualizzati"}{" "}
                  su {projects.length}.
                  {listing === "progetti" &&
                    hasSelection &&
                    filteredProjects.length > 0 && (
                      <strong>
                        {" "}
                        Importi in selezione ·{" "}
                        {formatImporto(selectedSpending.amount) ??
                          "Non disponibili"}{" "}
                        ({selectedSpending.known} su {selectedSpending.count})
                        {selectedSpending.cigs > 0 && (
                          <>
                            {" · "}Aggiudicazioni{" "}
                            {formatImporto(selectedSpending.awards.amount) ??
                              "non disponibili"}{" "}
                            ({selectedSpending.awards.known} su{" "}
                            {selectedSpending.cigs} CIG)
                          </>
                        )}
                      </strong>
                    )}
                </p>
                {(hasSelection || order !== "original") && (
                  <button type="button" onClick={resetProjects}>
                    Azzera filtri
                  </button>
                )}
              </div>
            </section>

            {listing === "liquidazioni" ? (
              <PnrrActExplorer
                acts={visibleActs}
                years={filterOptions.years}
                year={year}
                onYear={(y) => change({ anno: y })}
              />
            ) : listing === "pagamenti" ? (
              <PaymentList projects={filteredProjects} index={payments} />
            ) : (
              <section aria-labelledby="pnrr-projects">
                <h2 id="pnrr-projects" className="sr-only">
                  Progetti PNRR — schede civiche
                </h2>
                {filteredProjects.length > 0 ? (
                  <div data-tour="pnrr-list" className="pnrr-list">
                    {filteredProjects.map((project) => (
                      <PnrrCard
                        key={project.key}
                        project={project}
                        spending={spending.get(project.key)}
                        payment={payments.get(project.key)}
                      />
                    ))}
                  </div>
                ) : (
                  <Empty className="mb-12 border border-dashed border-border bg-muted/20">
                    <EmptyHeader>
                      <EmptyMedia
                        variant="icon"
                        className="bg-brand/10 text-brand"
                      >
                        <Search className="h-6 w-6" aria-hidden="true" />
                      </EmptyMedia>
                      <EmptyTitle className="font-display">
                        Nessun progetto per i filtri selezionati
                      </EmptyTitle>
                      <EmptyDescription>
                        Modifica i filtri per consultare altre schede PNRR
                        disponibili.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                )}
              </section>
            )}

            {uncensored.length > 0 && (
              <section
                className="rounded-xl border border-amber-300/60 bg-amber-50/60 p-5 dark:border-amber-500/30 dark:bg-amber-500/10"
                aria-labelledby="pnrr-uncensored"
              >
                <h2
                  id="pnrr-uncensored"
                  className="mb-1 flex items-center gap-2 text-xl font-serif font-bold text-amber-700 dark:text-amber-400"
                >
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  Documenti Albo PNRR non associati al censimento
                </h2>
                <p className="mb-4 text-sm text-muted-foreground">
                  Documenti PNRR rilevati sull'Albo Pretorio il cui CUP non
                  corrisponde a una scheda del censimento disponibile. Il
                  collegamento richiede verifica sulla fonte ufficiale.
                </p>
                <div className="space-y-2">
                  {uncensored.map((doc) => (
                    <div
                      key={doc.id}
                      className="rounded-lg border border-amber-200/60 bg-card p-3 dark:border-amber-500/20"
                    >
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <Badge className="border-transparent bg-amber-100 text-amber-800 shadow-none dark:bg-amber-500/20 dark:text-amber-300">
                          Da verificare
                        </Badge>
                        {asApiList<string>(doc.cups).map((c: string) => (
                          <Badge
                            key={c}
                            variant="outline"
                            className="font-mono text-xs shadow-none"
                          >
                            <Hash className="mr-1 h-3 w-3" aria-hidden="true" />
                            {c}
                          </Badge>
                        ))}
                        {doc.pnrrMission && (
                          <Badge
                            variant="outline"
                            className="text-xs shadow-none"
                          >
                            {doc.pnrrMission}
                          </Badge>
                        )}
                        <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          {formatDate(doc.pubStart)}
                        </span>
                      </div>
                      <p className="text-sm font-medium leading-snug">
                        {doc.oggetto}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-muted-foreground">
                          {doc.tipologia}
                        </span>
                        <AlboLink attachments={doc.attachments} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <Empty className="border border-dashed border-border bg-muted/20">
            <EmptyHeader>
              <EmptyMedia variant="icon" className="bg-brand/10 text-brand">
                <Landmark className="h-6 w-6" aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle className="font-display">
                Nessuna scheda PNRR disponibile
              </EmptyTitle>
              <EmptyDescription>
                La raccolta consultabile è vuota. Verifica gli interventi sulla{" "}
                <a href={COMUNE_PNRR_URL} className="text-primary underline">
                  pagina PNRR del Comune
                </a>
                .
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
    </>
  );
}

function PnrrProjectPermalinkPage({
  register,
  project,
  spending,
  payment,
  requestedCup,
  sourceLoading,
  sourceUnavailable,
}: {
  project: PnrrViewProject | null;
  register?: ContractIndex["register"];
  spending?: ProjectSpending;
  payment?: PaymentRecord;
  requestedCup: string;
  sourceLoading: boolean;
  sourceUnavailable: boolean;
}) {
  const canonicalPath = requestedCup ? pnrrProjectPath(requestedCup) : "/pnrr";

  return (
    <>
      <PageMeta
        title={
          project
            ? `${project.title} — CUP ${project.cup ?? requestedCup}`
            : requestedCup
              ? `Progetto PNRR — CUP ${requestedCup}`
              : "Progetto PNRR"
        }
        description={
          project
            ? `Scheda civica del progetto PNRR con CUP ${project.cup ?? requestedCup}, fonti disponibili e cronologia delle evidenze pubblicate.`
            : "Scheda civica puntuale di un progetto PNRR, da verificare sulle fonti pubbliche disponibili."
        }
        path={canonicalPath}
      />
      <div
        className="pnrr-page pnrr-permalink civic-wrap"
        data-testid="pnrr-permalink-page"
      >
        <Link
          href="/pnrr#pnrr-elenco"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Torna a tutti i progetti PNRR
        </Link>

        {sourceLoading ? (
          <div className="space-y-4" role="status">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </div>
        ) : sourceUnavailable ? (
          <SourceAvailabilityNotice
            description="Il servizio dati PNRR non risponde con un payload verificabile e non è disponibile una scheda materializzata per il CUP richiesto. Questo stato non dimostra l'assenza del progetto."
            sourceHref={COMUNE_PNRR_URL}
            sourceLabel="Consulta la sezione PNRR del Comune"
          />
        ) : project ? (
          <>
            <PnrrCard
              project={project}
              spending={spending}
              payment={payment}
              headingLevel="h1"
              isPermalink
              register={register}
              defaultDossierOpen
            />
          </>
        ) : (
          <Empty className="border border-dashed border-border bg-muted/20">
            <EmptyHeader>
              <EmptyMedia variant="icon" className="bg-brand/10 text-brand">
                <Hash className="h-6 w-6" aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle className="font-display">
                CUP non trovato nel perimetro pubblicato
              </EmptyTitle>
              <EmptyDescription>
                {requestedCup
                  ? `Il CUP ${requestedCup} non corrisponde a una scheda del censimento disponibile.`
                  : "Il collegamento non contiene un CUP valido."}{" "}
                L'assenza dalla pagina non dimostra che il progetto non esista.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
    </>
  );
}

function CantieriometroSection({
  spending,
  expanded,
  cards,
  totalCards,
  filters,
  onFilterChange,
}: {
  expanded: boolean;
  cards: CantieriometroCard[];
  spending: PnrrSpending;
  totalCards: number;
  filters: CantieriometroFilters;
  onFilterChange: <K extends keyof CantieriometroFilters>(
    key: K,
    value: CantieriometroFilters[K],
  ) => void;
}) {
  return (
    <section aria-labelledby="cantieriometro-bridge" className="pnrr-works">
      <div className="mb-4">
        <div className="mb-2 flex items-center gap-2">
          <h2 id="cantieriometro-bridge">Opere e interventi</h2>
        </div>
        <p>
          Qui puoi confrontare località, aggiornamenti e documenti degli stessi
          progetti. I filtri di questa vista sono indipendenti. Le informazioni
          mancanti richiedono una verifica e non dimostrano ritardi o
          responsabilità.
        </p>
      </div>

      <div>
        <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
          <FilterSelect
            label="Importo opera/intervento"
            value={filters.amount}
            onChange={(value) =>
              onFilterChange("amount", value as CantieriometroAmountFilter)
            }
            options={amountFilters}
          />
          <FilterSelect
            label="Presenza CUP"
            value={filters.cup}
            onChange={(value) =>
              onFilterChange("cup", value as CantieriometroPresenceFilter)
            }
            options={presenceOptions("Tutti")}
          />
          <FilterSelect
            label="Atti dell’Albo nel censimento PNRR"
            value={filters.linkedActs}
            onChange={(value) =>
              onFilterChange(
                "linkedActs",
                value as CantieriometroPresenceFilter,
              )
            }
            options={presenceOptions("Tutti")}
          />
          <FilterSelect
            label="Localizzazione"
            value={filters.location}
            onChange={(value) =>
              onFilterChange("location", value as CantieriometroLocationFilter)
            }
            options={[
              { value: "all", label: "Tutte" },
              { value: "available", label: "Disponibile" },
              { value: "missing", label: "Non disponibile" },
            ]}
          />
          <FilterSelect
            label="Aggiornamento dato"
            value={filters.freshness}
            onChange={(value) =>
              onFilterChange(
                "freshness",
                value as CantieriometroFreshnessFilter,
              )
            }
            options={[
              { value: "all", label: "Tutti" },
              { value: "updated", label: "Aggiornato" },
              { value: "verify", label: "Da verificare" },
            ]}
          />
        </div>

        <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
          {cards.length} schede opera/intervento visualizzate su {totalCards}
          derivate dai dati PNRR disponibili.
        </p>

        {expanded &&
          (cards.length > 0 ? (
            <div className="pnrr-works-list">
              {cards.map((card) => (
                <article
                  key={card.projectKey}
                  className="border-b border-border py-5"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    {card.cup ? (
                      <Badge
                        variant="brand"
                        className="font-mono text-xs shadow-none"
                      >
                        CUP · ID progetto {card.cup}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs shadow-none">
                        CUP da verificare
                      </Badge>
                    )}
                    <Badge
                      variant={card.hasLocation ? "outline" : "secondary"}
                      className="text-xs shadow-none"
                    >
                      {locationQualityLabel(card.locationQuality)}
                    </Badge>
                    {card.needsDataVerification && (
                      <Badge
                        variant="outline"
                        className="border-amber-300 text-xs text-amber-700 shadow-none dark:border-amber-500/40 dark:text-amber-300"
                      >
                        Dato da verificare
                      </Badge>
                    )}
                  </div>
                  <h3 className="font-display font-bold leading-snug">
                    {card.title}
                  </h3>
                  <dl className="mt-3 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-2">
                    <MetaRow
                      label="Importo"
                      value={formatImporto(card.amount)}
                      fallback="Importo non disponibile"
                    />
                    <MetaRow
                      label="Localizzazione"
                      value={card.location}
                      fallback="Localizzazione non disponibile"
                    />
                    <MetaRow
                      label="Stato progetto"
                      value={card.projectStatus}
                      fallback="Stato non disponibile"
                    />
                    <MetaRow
                      label="Ultimo aggiornamento"
                      value={formatDate(card.lastUpdatedAt)}
                    />
                    <MetaRow
                      label="Atti dell’Albo nel censimento PNRR"
                      value={`${card.linkedActsCount}`}
                    />
                    <MetaRow
                      label="CIG collegati nel registro"
                      value={
                        spending.get(card.projectKey)?.status === "available"
                          ? String(
                              spending.get(card.projectKey)?.contracts.length,
                            )
                          : "Non disponibile"
                      }
                    />
                  </dl>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {card.locationNote ||
                      "La localizzazione richiede verifica sulla fonte ufficiale."}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <Empty className="border border-dashed border-border bg-muted/20">
              <EmptyHeader>
                <EmptyMedia variant="icon" className="bg-brand/10 text-brand">
                  <Search className="h-6 w-6" aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle className="font-display">
                  Nessuna scheda opera per i filtri selezionati
                </EmptyTitle>
                <EmptyDescription>
                  Modifica i filtri per consultare altre schede derivate dai
                  dati PNRR disponibili.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ))}
      </div>
    </section>
  );
}

function presenceOptions(allLabel: string) {
  return [
    { value: "all", label: allLabel },
    { value: "yes", label: "Presenti" },
    { value: "no", label: "Non presenti" },
  ];
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm font-normal"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function OpenCupProjectDetails({
  project,
  expanded = true,
}: {
  project: PnrrViewProject;
  expanded?: boolean;
}) {
  const openCup = project.openCup;
  const acquisition = project.openCupAcquisition;
  if (!openCup) {
    if (acquisition?.status !== "pending") return null;
    return (
      <div
        className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100"
        data-testid={`pnrr-opencup-pending-${project.id}`}
      >
        <p className="font-semibold">OpenCUP in acquisizione automatica</p>
        <p className="mt-1 text-xs">
          Il CUP è presente nella scheda comunale, ma il corredo OpenCUP non era
          disponibile quando lo stato è stato registrato il{" "}
          {formatDate(acquisition.status_observed_at)}. Il flusso lo ritenterà
          automaticamente al prossimo controllo.
        </p>
      </div>
    );
  }

  const amountsDiffer =
    project.importoFinanziato != null &&
    openCup.public_funding_eur != null &&
    Math.abs(project.importoFinanziato - openCup.public_funding_eur) > 0.01;
  const location = joinOpenCupValues([
    openCup.reference_address,
    openCup.location.municipality,
    openCup.location.province,
    openCup.location.region,
  ]);
  const holderClassification = joinOpenCupValues([
    openCup.holder.area,
    openCup.holder.category,
    openCup.holder.subcategory,
  ]);
  const cipessResolution = joinOpenCupValues([
    openCup.cipess.resolution_number
      ? `n. ${openCup.cipess.resolution_number}`
      : null,
    openCup.cipess.resolution_year != null
      ? String(openCup.cipess.resolution_year)
      : null,
  ]);

  return (
    <details
      className="group overflow-hidden rounded-lg border border-sky-200/80 bg-sky-50/40 dark:border-sky-500/30 dark:bg-sky-500/5"
      data-testid={`pnrr-opencup-${project.id}`}
    >
      <summary className="flex cursor-pointer list-none items-start gap-3 px-4 py-3 marker:content-none hover:bg-sky-100/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset dark:hover:bg-sky-500/10">
        <ExternalLink
          className="mt-0.5 h-4 w-4 shrink-0 text-sky-700 dark:text-sky-300"
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-foreground">
            Anagrafica ufficiale OpenCUP
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            CUP {openCup.cup}
            {openCup.decision_year != null
              ? ` · decisione ${openCup.decision_year}`
              : ""}
            {openCup.cup_status ? ` · stato CUP ${openCup.cup_status}` : ""}
          </span>
        </span>
        <span className="shrink-0 text-xs font-semibold text-primary group-open:hidden">
          Apri
        </span>
        <span className="hidden shrink-0 text-xs font-semibold text-primary group-open:inline">
          Chiudi
        </span>
      </summary>

      {expanded && (
        <div className="border-t border-sky-200/70 px-4 py-4 dark:border-sky-500/20">
          {acquisition?.status === "stale" && (
            <p className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              OpenCUP non era disponibile quando lo stato è stato registrato il{" "}
              {formatDate(acquisition.status_observed_at)}. È mostrato l'ultimo
              corredo valido, acquisito il{" "}
              {acquisition.acquired_at
                ? `${formatDate(acquisition.acquired_at)}.`
                : "data non disponibile."}{" "}
              Il flusso proverà di nuovo automaticamente.
            </p>
          )}
          <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
            {LAMEZIA_PNRR_STATIC_DATA.metadata.opencup_caveat} I valori OpenCUP
            restano distinti da quelli esposti nella scheda comunale.
          </p>

          <dl className="grid gap-x-6 gap-y-3 md:grid-cols-2 lg:grid-cols-3">
            <MetaRow label="Denominazione OpenCUP" value={openCup.title} />
            <MetaRow label="Descrizione OpenCUP" value={openCup.description} />
            <MetaRow
              label="Struttura / infrastruttura"
              value={openCup.infrastructure}
            />
            <MetaRow
              label="Anno della decisione"
              value={
                openCup.decision_year != null
                  ? String(openCup.decision_year)
                  : null
              }
            />
            <MetaRow label="Stato del CUP" value={openCup.cup_status} />
            <MetaRow
              label="Acquisizione del corredo OpenCUP"
              value={
                acquisition?.acquired_at
                  ? formatDate(acquisition.acquired_at)
                  : null
              }
            />
            <MetaRow
              label="Data di generazione CUP"
              value={
                openCup.generated_at ? formatDate(openCup.generated_at) : null
              }
            />
            <MetaRow
              label="Costo totale previsto — OpenCUP"
              value={formatImporto(openCup.total_cost_eur)}
              fallback="Non disponibile nella scheda OpenCUP"
            />
            <MetaRow
              label="Finanziamento pubblico previsto — OpenCUP"
              value={formatImporto(openCup.public_funding_eur)}
              fallback="Non disponibile nella scheda OpenCUP"
            />
            <MetaRow
              label="Copertura finanziaria — OpenCUP"
              value={openCup.financial.coverage}
            />
            <MetaRow label="Titolare OpenCUP" value={openCup.holder.name} />
            <MetaRow
              label="CF / Partita IVA titolare"
              value={openCup.holder.tax_code}
            />
            <MetaRow
              label="Classificazione del titolare"
              value={holderClassification}
            />
            <MetaRow
              label="CF / Partita IVA beneficiario"
              value={openCup.beneficiary_tax_code}
            />
            <MetaRow label="Indirizzo / localizzazione" value={location} />
            <MetaRow
              label="Natura del progetto"
              value={openCup.classification.nature}
            />
            <MetaRow
              label="Tipologia OpenCUP"
              value={openCup.classification.typology}
            />
            <MetaRow
              label="Area d'intervento"
              value={openCup.classification.intervention_area}
            />
            <MetaRow label="Settore" value={openCup.classification.sector} />
            <MetaRow
              label="Sottosettore"
              value={openCup.classification.subsector}
            />
            <MetaRow
              label="Categoria OpenCUP"
              value={openCup.classification.category}
            />
            <MetaRow
              label="Strumento di programmazione"
              value={openCup.programming_instrument}
            />
            <MetaRow
              label="Infrastruttura unica"
              value={formatOpenCupBoolean(openCup.unique_infrastructure)}
            />
            <MetaRow label="CUP master" value={openCup.master_cup} />
            <MetaRow
              label="Numero di CUP collegati"
              value={
                openCup.linked_cups_count != null
                  ? String(openCup.linked_cups_count)
                  : null
              }
            />
            <MetaRow
              label="Atti di concessione o finanza"
              value={formatOpenCupBoolean(
                openCup.financial.concession_or_finance_acts,
              )}
            />
            <MetaRow
              label="Sponsorizzazioni"
              value={openCup.financial.sponsorships}
            />
            <MetaRow label="Delibera CIPESS" value={cipessResolution} />
            <MetaRow
              label="Legge obiettivo"
              value={formatOpenCupBoolean(
                openCup.cipess.strategic_infrastructure_law,
              )}
            />
          </dl>

          {amountsDiffer && (
            <p className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
              L'importo finanziato esposto dal Comune e il finanziamento
              pubblico previsto in OpenCUP non coincidono. Sono riportati
              entrambi con la rispettiva fonte, senza stabilire automaticamente
              quale sia il valore più aggiornato o la ragione della differenza.
            </p>
          )}

          <a
            href={openCup.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Apri la scheda ufficiale OpenCUP
          </a>
        </div>
      )}
    </details>
  );
}

function joinOpenCupValues(values: Array<string | null | undefined>) {
  const uniqueValues = Array.from(new Set(values.filter(Boolean)));
  return uniqueValues.length > 0 ? uniqueValues.join(" · ") : null;
}

function formatOpenCupBoolean(value: boolean | null) {
  return value == null ? null : value ? "Sì" : "No";
}

const municipalAttachmentPhaseOrder =
  LAMEZIA_PNRR_STATIC_DATA.attachment_taxonomy.phases.map((phase) => phase.id);

function MunicipalDocumentArchive({
  project,
  expanded,
}: {
  project: PnrrViewProject;
  expanded: boolean;
}) {
  const attachments = asApiList<PnrrViewAttachment>(project.attachments);
  if (attachments.length === 0) return null;

  const contextualItems = attachments
    .flatMap((attachment) => {
      const relation = getRelatedMunicipalAttachment(
        project.cup,
        attachment.url,
      );
      return relation ? [{ attachment, relation }] : [];
    })
    .sort(
      (left, right) =>
        left.attachment.sourceOrder - right.attachment.sourceOrder,
    );
  const contextualUrls = new Set(
    contextualItems.map(({ attachment }) => attachment.url),
  );
  const groups = municipalAttachmentPhaseOrder.flatMap((phase) => {
    const items = attachments
      .filter(
        (attachment) =>
          attachment.phase === phase && !contextualUrls.has(attachment.url),
      )
      .sort((left, right) => left.sourceOrder - right.sourceOrder);
    return items.length > 0
      ? [
          {
            phase,
            label: items[0].phaseLabel,
            description: items[0].phaseDescription,
            items,
          },
        ]
      : [];
  });
  const years = Array.from(
    new Set(
      attachments.flatMap((attachment) =>
        attachment.documentYear == null ? [] : [attachment.documentYear],
      ),
    ),
  ).sort((left, right) => left - right);
  const yearRange =
    years.length === 0
      ? null
      : years[0] === years.at(-1)
        ? String(years[0])
        : `${years[0]}–${years.at(-1)}`;
  const classifiedPhases = groups.filter(
    (group) => group.phase !== "other",
  ).length;

  return (
    <details
      className="group overflow-hidden rounded-lg border border-border/70 bg-muted/10"
      data-testid={`pnrr-document-archive-${project.id}`}
    >
      <summary className="flex cursor-pointer list-none items-start gap-3 px-4 py-3 marker:content-none hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
        <Paperclip
          className="mt-0.5 h-4 w-4 shrink-0 text-primary"
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-foreground">
            Archivio documentale ufficiale
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            {attachments.length}{" "}
            {attachments.length === 1 ? "allegato" : "allegati"}
            {yearRange ? ` · anni rilevati ${yearRange}` : ""}
            {classifiedPhases > 0
              ? ` · ${classifiedPhases} fasi documentali`
              : ""}
          </span>
        </span>
        <span className="shrink-0 text-xs font-semibold text-primary group-open:hidden">
          Apri
        </span>
        <span className="hidden shrink-0 text-xs font-semibold text-primary group-open:inline">
          Chiudi
        </span>
      </summary>

      {expanded && (
        <div className="border-t border-border/60 px-4 py-4">
          <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
            {LAMEZIA_PNRR_STATIC_DATA.attachment_taxonomy.classification_policy}{" "}
            {LAMEZIA_PNRR_STATIC_DATA.attachment_taxonomy.order_policy} Le date
            con precisione annuale non sono presentate come date dell'atto.
          </p>

          <div className="space-y-5">
            {contextualItems.length > 0 && (
              <section aria-labelledby={`pnrr-archive-${project.id}-related`}>
                <h5
                  id={`pnrr-archive-${project.id}-related`}
                  className="text-sm font-semibold text-foreground"
                >
                  {contextualItems[0].relation.label} · CUP{" "}
                  {contextualItems[0].relation.cup}
                </h5>
                <p className="mb-2 mt-1 text-xs leading-relaxed text-muted-foreground">
                  Il Comune include questi atti nella scheda del nido, ma i PDF
                  indicano un CUP diverso. Non fanno parte della cronologia
                  dell’edificio.
                </p>
                <ol className="space-y-2">
                  {contextualItems.map(({ attachment }) => (
                    <MunicipalDocumentItem
                      key={attachment.url}
                      attachment={attachment}
                    />
                  ))}
                </ol>
              </section>
            )}
            {groups.map((group) => (
              <section
                key={group.phase}
                aria-labelledby={`pnrr-archive-${project.id}-${group.phase}`}
              >
                <div className="mb-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <h5
                    id={`pnrr-archive-${project.id}-${group.phase}`}
                    className="text-sm font-semibold text-foreground"
                  >
                    {group.label}
                  </h5>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums text-muted-foreground">
                    {group.items.length}
                  </span>
                  <p className="basis-full text-xs text-muted-foreground">
                    {group.description}
                  </p>
                </div>
                <ol className="space-y-2">
                  {group.items.map((attachment) => (
                    <MunicipalDocumentItem
                      key={attachment.url}
                      attachment={attachment}
                    />
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </div>
      )}
    </details>
  );
}

function MunicipalDocumentItem({
  attachment,
}: {
  attachment: PnrrViewAttachment;
}) {
  return (
    <li className="rounded-md border border-border/50 bg-card px-3 py-2.5">
      <a
        href={attachment.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-start gap-2 text-sm font-medium leading-snug text-primary hover:underline"
      >
        <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="break-words">{attachment.title}</span>
      </a>
      {(attachment.sequence != null || attachment.documentYear != null) && (
        <div className="mt-1.5 flex flex-wrap gap-1.5 pl-5 text-[11px] text-muted-foreground">
          {attachment.sequence != null && (
            <span className="rounded-full bg-muted px-2 py-0.5">
              n. {attachment.sequence} nel titolo
            </span>
          )}
          {attachment.documentDate ? (
            <span className="rounded-full bg-muted px-2 py-0.5">
              data nel titolo: {formatDate(attachment.documentDate)}
            </span>
          ) : attachment.documentYear != null ? (
            <span className="rounded-full bg-muted px-2 py-0.5">
              anno nel titolo/file: {attachment.documentYear}
            </span>
          ) : null}
        </div>
      )}
    </li>
  );
}

function NurseryExteriorProject({ cup }: { cup: PnrrViewProject["cup"] }) {
  const exterior = getNurseryExteriorProject(cup);
  if (!exterior) return null;

  return (
    <section
      className="space-y-2 border-t border-border/60 bg-muted/10 px-5 py-4 text-sm md:px-6"
      aria-labelledby="nursery-exterior-heading"
    >
      <h2
        id="nursery-exterior-heading"
        className="font-display font-bold text-foreground"
      >
        Accessi e spazi esterni
      </h2>
      <p className="leading-relaxed text-foreground">
        <strong>Progetto esecutivo approvato.</strong> Riguarda accessi
        pedonali, viabilità interna, sosta breve, verde e gestione delle acque
        piovane.
      </p>
      <p className="leading-relaxed text-muted-foreground">
        Il Comune ha approvato un budget di{" "}
        <strong>{formatImporto(exterior.approvedBudget)}</strong> per questo
        intervento (CUP {exterior.cup}), distinto dall’edificio finanziato dal
        PNRR.
      </p>
      <p className="leading-relaxed text-muted-foreground">
        La delibera non indica quando il nido aprirà né quando inizieranno le
        iscrizioni.
      </p>
      <a
        href={exterior.sourceUrl}
        className="inline-flex min-h-11 items-center gap-2 rounded font-semibold text-primary underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
        Delibera n. {exterior.decisionNumber} del 7 dicembre 2026
      </a>
      <p className="text-xs text-muted-foreground">
        Albo pretorio del Comune: pubblicazione fino al 24 dicembre 2026.
      </p>
      <CivicRecordLink
        recordId={`progetto:${exterior.cup}`}
        title={`accessi e spazi esterni · CUP ${exterior.cup}`}
      />
    </section>
  );
}

const PnrrCard = memo(function PnrrCard({
  project,
  spending,
  payment,
  headingLevel = "h3",
  register,
  isPermalink = false,
  defaultDossierOpen = false,
}: {
  project: PnrrViewProject;
  spending?: ProjectSpending;
  payment?: PaymentRecord;
  headingLevel?: "h1" | "h3";
  register?: ContractIndex["register"];
  isPermalink?: boolean;
  defaultDossierOpen?: boolean;
}) {
  const attachmentsCount = asApiList<PnrrViewAttachment>(
    project.attachments,
  ).length;
  const acquisitionStatus = project.openCupAcquisition?.status;
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  // Keep the summary and the permanent link available for every result.
  // Mount the full timeline, archive and data tables only for an open dossier.
  const [dossierOpen, setDossierOpen] = useState(defaultDossierOpen);
  const ProjectHeading = headingLevel;
  const short = describeProject(project);
  const projectPermalink = project.cup ? pnrrProjectPath(project.cup) : null;

  const handleCopy = async (value: string, successMessage: string) => {
    try {
      await copyText(value);
      setCopyFeedback(successMessage);
    } catch {
      setCopyFeedback(
        "Copia non riuscita: usa il collegamento o la barra del browser.",
      );
    }
  };

  const handleCopyLink = () => {
    if (!projectPermalink) return;
    const publicPath = withPublicBasePath(projectPermalink);
    const value =
      typeof window === "undefined"
        ? publicPath
        : new URL(publicPath, window.location.origin).toString();
    void handleCopy(value, "Link stabile copiato negli appunti.");
  };

  return (
    <article
      id={`pnrr-project-${normaliseCup(project.cup) || project.id}`}
      data-tour="pnrr-detail"
      className="pnrr-row"
    >
      <div className="pnrr-project-head">
        <div>
          <div className="pnrr-id">
            {project.mission && (
              <span>
                {project.mission.split(" ")[0]}
                {short.topic && " · " + topics[short.topic]}
              </span>
            )}
            <span>
              {project.cup ? (
                <>
                  <span className="sr-only">CUP · ID progetto</span>
                  <span aria-hidden="true">CUP</span> {project.cup}
                </>
              ) : (
                "CUP non disponibile"
              )}
            </span>
            {project.freshnessAssessment === "stale" && (
              <span>Aggiornamento da verificare</span>
            )}
          </div>
          <ProjectHeading className="pnrr-title">
            {!isPermalink && projectPermalink ? (
              <Link
                href={projectPermalink}
                aria-label={`Apri la scheda stabile del CUP ${project.cup}: ${project.title}`}
              >
                <span>{short.name}</span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            ) : (
              <>
                {short.name !== project.title && (
                  <span aria-hidden="true">{short.name}</span>
                )}
                <span
                  className={
                    short.name !== project.title ? "sr-only" : undefined
                  }
                >
                  {project.title}
                </span>
              </>
            )}
          </ProjectHeading>
        </div>
        <div className="pnrr-money">
          <span>Scheda comunale</span>
          <strong>
            {formatImporto(project.importoFinanziato) ?? "Non disponibile"}
          </strong>
        </div>
        {spending && (
          <div className="pnrr-money pnrr-awards">
            <span>Aggiudicazioni</span>
            {spending.contracts.length ? (
              <>
                <strong>
                  {formatImporto(spending.awards.amount) ?? "Non disponibili"}
                </strong>
                <span>
                  Importi per {spending.awards.known} su{" "}
                  {spending.contracts.length} CIG
                </span>
              </>
            ) : (
              <span>
                {spending.status === "available"
                  ? "Nessun CIG collegato"
                  : "Dati non disponibili"}
              </span>
            )}
            {spending.hasLiquidation && (
              <span className="pnrr-has-act">
                {spending.acts.length
                  ? spending.acts.length +
                    " " +
                    (spending.acts.length === 1
                      ? "liquidazione"
                      : "liquidazioni")
                  : "Liquidazione citata"}
              </span>
            )}
          </div>
        )}
      </div>
      {isPermalink && spending && register?.observation && (
        <PnrrCivicFile
          key={project.key}
          spending={spending}
          journeys={register.observation.journeys}
          registerDate={register.generatedAt}
        />
      )}
      {isPermalink && <NurseryExteriorProject cup={project.cup} />}

      <details
        className="pnrr-dossier"
        open={dossierOpen}
        onToggle={(event) => setDossierOpen(event.currentTarget.open)}
      >
        <summary
          data-testid={`pnrr-dossier-toggle-${project.id}`}
          aria-label={`Dossier completo del progetto: ${project.title}${project.cup ? ` — CUP ${project.cup}` : ""}`}
        >
          <ChevronDown size={16} aria-hidden="true" />
          <span className="sr-only">Dossier completo del progetto</span>
          <span aria-hidden="true">Dossier</span>
          <span>
            {attachmentsCount}{" "}
            {attachmentsCount === 1 ? "allegato" : "allegati"}
          </span>
        </summary>
        <div
          className="pnrr-details"
          data-testid={`pnrr-dossier-${project.id}`}
        >
          {dossierOpen && payment && (
            <ProjectPayment row={payment} amount={project.importoFinanziato} />
          )}
          <div className="pnrr-facts">
            {!isPermalink && <p className="funds-original">{project.title}</p>}
            <dl>
              <div data-testid={`pnrr-declared-status-${project.id}`}>
                <dt>Stato dichiarato del progetto</dt>
                <dd>
                  {project.status || "Non disponibile nelle fonti acquisite."}
                </dd>
              </div>
              <div>
                <dt>
                  {project.freshnessAssessment === "not_assessed"
                    ? "Pubblicazione scheda"
                    : "Ultimo aggiornamento"}
                </dt>
                <dd>
                  {formatDate(
                    project.freshnessAssessment === "not_assessed"
                      ? project.publishedAt
                      : project.lastUpdatedAt,
                  )}
                </dd>
              </div>
              <div>
                <dt>Atti dell’Albo nel censimento PNRR</dt>
                <dd>
                  {project.documentsCount ||
                    "Nessun atto nei dati importati per questo CUP nel censimento PNRR."}
                </dd>
              </div>
              <div>
                <dt>CIG collegati nel registro</dt>
                <dd>
                  {spending?.status === "available"
                    ? spending.contracts.length
                    : "Non disponibile"}
                </dd>
              </div>
            </dl>
            <p>
              Lo stato del CUP non rappresenta lo stato di avanzamento dei
              lavori.
            </p>
            {dossierOpen && project.sourceId && (
              <CivicRecordLink
                recordId={`progetto:pnrr:${project.sourceId}`}
                title={project.title}
              />
            )}
            {project.cup && projectPermalink && (
              <div className="pnrr-copy">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-11"
                  aria-label={`Copia CUP ${project.cup} di ${project.title}`}
                  onClick={() =>
                    void handleCopy(
                      project.cup ?? "",
                      `CUP ${project.cup} copiato negli appunti.`,
                    )
                  }
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copia CUP
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-11"
                  aria-label={`Copia il link della scheda CUP ${project.cup}: ${project.title}`}
                  onClick={handleCopyLink}
                >
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  Copia link
                </Button>
                {copyFeedback && (
                  <span
                    className="text-sm font-medium text-muted-foreground"
                    role="status"
                  >
                    {copyFeedback}
                  </span>
                )}
              </div>
            )}
          </div>
          {dossierOpen && spending && (
            <PnrrContracts spending={spending} project={project} />
          )}
          <ProjectEvidenceTimeline project={project} expanded={dossierOpen} />
          <OpenCupProjectDetails project={project} expanded={dossierOpen} />
          <MunicipalDocumentArchive project={project} expanded={dossierOpen} />

          {dossierOpen && (
            <>
              <details className="funds-extras">
                <summary>
                  Progetto e fonti <ChevronDown size={16} aria-hidden />
                </summary>
                {isPermalink && (
                  <p className="funds-original">{project.title}</p>
                )}
                <section
                  className="rounded-xl border border-border/70 bg-card p-4"
                  aria-labelledby={`pnrr-overview-${project.id}`}
                >
                  <h4
                    id={`pnrr-overview-${project.id}`}
                    className="mb-3 flex items-center gap-2 text-sm font-display font-bold text-foreground"
                  >
                    <Layers className="h-4 w-4 text-brand" aria-hidden="true" />
                    Quadro del progetto
                  </h4>
                  <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <MetaRow
                      label={
                        project.dataOrigin === "static-municipal"
                          ? "Scheda Comune"
                          : "ID interno"
                      }
                      value={String(project.id)}
                    />
                    <MetaRow
                      label="Acquisizione OpenCUP"
                      value={
                        acquisitionStatus === "fresh"
                          ? "OpenCUP acquisito"
                          : acquisitionStatus === "stale"
                            ? "OpenCUP, ultimo dato valido"
                            : acquisitionStatus === "pending"
                              ? "OpenCUP in acquisizione"
                              : dataStatus(project)
                      }
                    />
                    <MetaRow
                      label="Missione"
                      value={project.mission}
                      fallback="Non disponibile"
                    />
                    <MetaRow
                      label="Componente"
                      value={project.component}
                      fallback="Non disponibile"
                    />
                    <MetaRow
                      label="Misura / investimento"
                      value={project.investment}
                      fallback="Non disponibile"
                    />
                    <MetaRow
                      label="Intervento"
                      value={project.intervention}
                      fallback="Non disponibile"
                    />
                    <MetaRow
                      label="Importo finanziato"
                      value={formatImporto(project.importoFinanziato)}
                      fallback="Importo non disponibile"
                    />
                    <MetaRow
                      label="Fonte finanziamento"
                      value={
                        project.dataOrigin === "static-municipal"
                          ? "PNRR — scheda ufficiale del Comune"
                          : "PNRR — censimento e fonti disponibili"
                      }
                    />
                    <MetaRow
                      label="Soggetto titolare"
                      value={project.holder}
                      fallback="Non disponibile"
                    />
                    <MetaRow
                      label="Soggetto attuatore"
                      value={project.attuatore}
                      fallback="Non disponibile"
                    />
                    <MetaRow
                      label="Soggetto sub-attuatore"
                      value={project.subAttuatore}
                    />
                    <MetaRow
                      label="Localizzazione"
                      value={project.location}
                      fallback="Localizzazione non disponibile"
                    />
                    <MetaRow
                      label="Qualità localizzazione"
                      value={locationQualityLabel(project.locationQuality)}
                    />
                    <MetaRow
                      label="Stato procedurale / lavori"
                      value={project.status}
                      fallback="Stato non disponibile"
                    />
                    <MetaRow
                      label="Scadenza / milestone"
                      value={
                        project.endDate ? formatDate(project.endDate) : null
                      }
                      fallback="Scadenza non disponibile"
                    />
                    <MetaRow
                      label="Disponibilità dati"
                      value={dataStatus(project)}
                    />
                  </dl>
                </section>

                <SourceTraceability project={project} />
              </details>

              {project.dataOrigin !== "static-municipal" && (
                <section className="rounded-xl border border-border/70 bg-card p-4">
                  <div className="mb-4 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/monitoraggio/nuovo?pnrrProjectId=${project.id}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-brand/40 bg-brand/10 px-2.5 py-1 text-xs font-semibold text-brand transition-colors hover:bg-brand/20"
                      data-testid={`link-monitora-pnrr-${project.id}`}
                    >
                      <Telescope className="h-3.5 w-3.5" aria-hidden="true" />
                      Monitora questo progetto
                    </Link>
                  </div>

                  <MonitoringReportsSection
                    subjectType="pnrr"
                    pnrrProjectId={project.id}
                  />
                </section>
              )}

              <section
                className="rounded-xl border border-border/70 bg-card p-4"
                aria-labelledby={`pnrr-acts-${project.id}`}
              >
                <h4
                  id={`pnrr-acts-${project.id}`}
                  className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  Atti Albo Pretorio importati per CUP
                  <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-bold tabular-nums text-foreground">
                    {project.documentsCount}
                  </span>
                </h4>
                {asApiList<PnrrViewProject["documents"][number]>(
                  project.documents,
                ).length > 0 ? (
                  <div className="space-y-2">
                    {asApiList<PnrrViewProject["documents"][number]>(
                      project.documents,
                    ).map((doc) => (
                      <div key={doc.id} className="rounded-lg bg-muted/30 p-3">
                        <div className="flex items-start gap-3">
                          <FileText
                            className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium leading-snug">
                              {doc.oggetto}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                              <span>{doc.tipologia}</span>
                              <span className="flex items-center gap-1 font-mono">
                                <Calendar
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                                {formatDate(doc.pubStart)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 pl-7">
                          <AlboLink attachments={doc.attachments} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Consulta anche la cronologia e i contratti.
                  </p>
                )}
              </section>

              {!!project.linkedContracts?.length && (
                <LinkedContractsSection project={project} />
              )}
            </>
          )}
        </div>
      </details>
    </article>
  );
});

function ProjectEvidenceTimeline({
  project,
  expanded,
}: {
  project: PnrrViewProject;
  expanded: boolean;
}) {
  const timeline = useMemo(
    () => (expanded ? buildPnrrEvidenceTimeline(project) : null),
    [project, expanded],
  );
  const visibleEvents = timeline?.events.slice(0, 8) ?? [];
  const remainingEvents = timeline?.events.slice(8) ?? [];

  return (
    <section
      className="rounded-xl border border-border/70 bg-card p-4"
      aria-labelledby={`pnrr-timeline-title-${project.id}`}
      data-testid={`pnrr-evidence-timeline-${project.id}`}
    >
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
          <History className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h4
            id={`pnrr-timeline-title-${project.id}`}
            className="text-sm font-display font-bold text-foreground"
          >
            Cronologia delle evidenze pubblicate
          </h4>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Le date riguardano i documenti. L’avanzamento dei lavori richiede
            una verifica separata.
          </p>
        </div>
      </div>

      {timeline &&
        (visibleEvents.length > 0 ? (
          <div className="mt-4">
            <EvidenceTimelineList events={visibleEvents} />
            {remainingEvents.length > 0 && (
              <details className="group/timeline mt-3 border-t border-border/60 pt-3">
                <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-primary marker:content-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <ChevronDown
                    className="h-4 w-4 transition-transform group-open/timeline:rotate-180"
                    aria-hidden="true"
                  />
                  Mostra altri {remainingEvents.length} eventi datati
                </summary>
                <div className="mt-3">
                  <EvidenceTimelineList events={remainingEvents} />
                </div>
              </details>
            )}
          </div>
        ) : (
          <p className="mt-4 rounded-lg bg-muted/30 px-3 py-2 text-sm text-muted-foreground">
            Nessuna evidenza con una data utilizzabile è disponibile per questa
            scheda.
          </p>
        ))}

      {timeline && timeline.undatedEvidenceCount > 0 && (
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {timeline.undatedEvidenceCount}{" "}
          {timeline.undatedEvidenceCount === 1
            ? "documento privo"
            : "documenti privi"}{" "}
          di una data sufficientemente precisa restano consultabili
          nell'archivio documentale, ma non vengono ordinati nella cronologia.
        </p>
      )}
    </section>
  );
}

function EvidenceTimelineList({ events }: { events: PnrrEvidenceEvent[] }) {
  return (
    <ol className="space-y-0">
      {events.map((event) => {
        const Icon =
          event.kind === "municipal_attachment"
            ? Paperclip
            : event.kind === "albo_publication" ||
                event.kind === "municipal_notice" ||
                event.kind === "contract_handover" ||
                event.kind === "contract_signature" ||
                event.kind === "contract_completion" ||
                event.kind === "contract_draft_approval" ||
                event.kind === "contract_advance_liquidation"
              ? FileText
              : event.kind === "contract_award"
                ? Link2
                : event.kind === "opencup_generation" ||
                    event.kind === "opencup_acquisition"
                  ? ExternalLink
                  : RefreshCw;
        const title = (
          <>
            <Icon
              className="mt-0.5 h-4 w-4 shrink-0 text-brand"
              aria-hidden="true"
            />
            <span>{event.title}</span>
          </>
        );

        return (
          <li
            key={event.id}
            className="grid gap-2 border-l-2 border-brand/20 pb-4 pl-4 last:pb-0 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-4"
            data-event-date={event.date}
            data-event-precision={event.datePrecision}
          >
            <div>
              <time
                dateTime={
                  event.datePrecision === "day" ? event.date : undefined
                }
                className="text-sm font-semibold tabular-nums text-foreground"
              >
                {event.datePrecision === "year"
                  ? event.date
                  : formatDate(event.date)}
              </time>
              {event.datePrecision === "year" && (
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  solo anno
                </span>
              )}
            </div>
            <div className="min-w-0">
              {event.href ? (
                event.href.startsWith("/") ? (
                  <Link
                    href={event.href}
                    className="flex items-start gap-2 text-sm font-semibold leading-snug text-primary hover:underline"
                  >
                    {title}
                  </Link>
                ) : (
                  <a
                    href={event.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-2 text-sm font-semibold leading-snug text-primary hover:underline"
                  >
                    {title}
                  </a>
                )
              ) : (
                <p className="flex items-start gap-2 text-sm font-semibold leading-snug text-foreground">
                  {title}
                </p>
              )}
              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {event.sourceLabel}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {event.description}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function SourceTraceability({ project }: { project: PnrrViewProject }) {
  const projectSourceLabel = sourceLabelForUrl(
    project.projectSourceUrl,
    "Dataset ufficiale Italia Domani — Progetti PNRR",
  );
  const locationSourceLabel = sourceLabelForUrl(
    project.locationSourceUrl,
    "Dataset ufficiale Italia Domani — Localizzazione progetti PNRR",
  );

  return (
    <section
      className="rounded-lg border border-border/60 bg-muted/20 p-3"
      aria-labelledby={`pnrr-sources-${project.id}`}
    >
      <h4
        id={`pnrr-sources-${project.id}`}
        className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
      >
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        Tracciabilità fonti e localizzazione
      </h4>
      <div className="grid gap-2 text-sm md:grid-cols-3">
        <div className="rounded-md bg-card p-2">
          <Badge variant="outline" className="mb-1 text-xs shadow-none">
            Fonte dati importata
          </Badge>
          {projectSourceLabel ? (
            <a
              href={project.projectSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              {projectSourceLabel}
            </a>
          ) : (
            <p className="text-muted-foreground">
              {project.importSourceLabel ||
                "Fonte effettiva dei dati pubblicati non determinabile"}
            </p>
          )}
          <p className="mt-1 text-xs text-muted-foreground">
            {projectSourceLabel
              ? project.dataOrigin === "static-municipal"
                ? "Scheda ufficiale usata per acquisire anagrafica, CUP, importo, missione e allegati esposti dal Comune."
                : "Fonte usata per leggere o verificare anagrafica, importi, missione e stato dei CUP selezionati."
              : "Il metadato dell'ultimo tentativo è separato dai dati già pubblicati: serve verifica tecnica prima di attribuire una fonte puntuale."}
          </p>
        </div>
        <div className="rounded-md bg-card p-2">
          <Badge variant="outline" className="mb-1 text-xs shadow-none">
            Fonte localizzazione territoriale
          </Badge>
          {locationSourceLabel ? (
            <a
              href={project.locationSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              {locationSourceLabel}
            </a>
          ) : (
            <p className="text-muted-foreground">
              Fonte localizzazione effettiva non determinabile dai metadati
              disponibili.
            </p>
          )}
          <p className="mt-1 text-xs text-muted-foreground">
            {locationSourceLabel
              ? project.locationSourceUrl?.includes("opencup.gov.it/")
                ? "Indirizzo o area dichiarati nel corredo OpenCUP; non equivalgono a una geocodifica verificata del cantiere."
                : project.dataOrigin === "static-municipal"
                  ? "L'inclusione nella sezione comunale definisce il perimetro del feed, ma non prova l'ubicazione puntuale del singolo intervento."
                  : "Fonte usata per filtrare o verificare i CUP associati al Comune di Lamezia Terme prima della pubblicazione nel tracker."
              : "Il metadato disponibile non permette di attribuire con certezza la fonte di localizzazione delle righe già pubblicate."}
          </p>
        </div>
        <div className="rounded-md bg-card p-2">
          <Badge
            variant={project.url ? "brand" : "outline"}
            className="mb-1 text-xs shadow-none"
          >
            {project.url
              ? "Fonte comunale puntuale"
              : "Fonte comunale non disponibile"}
          </Badge>
          {project.url ? (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              Scheda Attuazione Misure PNRR del Comune
            </a>
          ) : (
            <p className="text-muted-foreground">
              Link comunale puntuale non rilevato nei dati disponibili.
            </p>
          )}
        </div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {project.locationNote ||
          "La qualità della localizzazione richiede verifica sulla fonte ufficiale."}
      </p>
    </section>
  );
}

function LinkedContractsSection({ project }: { project: PnrrViewProject }) {
  const linkedContracts = asApiList<PnrrViewProject["linkedContracts"][number]>(
    project.linkedContracts,
  );

  return (
    <section
      className="rounded-xl border border-border/70 bg-card p-4"
      aria-labelledby={`pnrr-contracts-${project.id}`}
    >
      <h4
        id={`pnrr-contracts-${project.id}`}
        className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
      >
        <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
        Contratti / affidamenti collegati
        <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs font-bold tabular-nums text-foreground">
          {linkedContracts.length}
        </span>
      </h4>
      {linkedContracts.length > 0 ? (
        <div className="space-y-2">
          {linkedContracts.map((item) => (
            <div
              key={`${item.relationKey}-${item.relationValue}-${item.contract.id}`}
              className="rounded-lg bg-muted/30 p-3"
            >
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <Badge
                  variant="brand"
                  className="font-mono text-xs shadow-none"
                >
                  Collegato per {item.relationKey} {item.relationValue}
                </Badge>
                {item.contract.cig && (
                  <Badge
                    variant="outline"
                    className="font-mono text-xs shadow-none"
                  >
                    CIG {item.contract.cig}
                  </Badge>
                )}
                {item.contract.cup && (
                  <Badge
                    variant="outline"
                    className="font-mono text-xs shadow-none"
                  >
                    CUP {item.contract.cup}
                  </Badge>
                )}
              </div>
              <Link
                href={`/contratti/${item.contract.id}`}
                className="text-sm font-medium leading-snug text-primary hover:underline"
              >
                {item.contract.title}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <span>{item.contract.supplier}</span>
                <span>{formatImporto(item.contract.amount)}</span>
                <span>{item.contract.procedureType}</span>
                <span>{formatDate(item.contract.awardDate)}</span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {item.relationNote}
              </p>
              {item.contract.anacUrl && (
                <a
                  href={item.contract.anacUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Fonte ANAC del contratto
                </a>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Nessun contratto o affidamento collegato tramite CUP nei dati
          disponibili. La sezione resta predisposta per mostrare solo relazioni
          verificabili, senza dedurre collegamenti da CIG, titolo, importo o
          somiglianza descrittiva.
        </p>
      )}
    </section>
  );
}

function MetaRow({
  label,
  value,
  fallback,
}: {
  label: string;
  value: string | null | undefined;
  fallback?: string;
}) {
  const displayValue = value || fallback;
  if (!displayValue) return null;
  return (
    <div className="flex flex-col">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd
        className={
          value ? "text-sm text-foreground" : "text-sm text-muted-foreground"
        }
      >
        {displayValue}
      </dd>
    </div>
  );
}
