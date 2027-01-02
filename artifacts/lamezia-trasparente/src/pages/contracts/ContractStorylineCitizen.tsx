import { CivicRecordLink } from "@/components/CivicRecordLink";
import { PageMeta } from "@/components/seo/PageMeta";
import { RecordUnavailable } from "@/components/RecordUnavailable";
import { useMemo, useState, type ComponentType } from "react";
import { Link, useRoute } from "wouter";
import "./contractRegister.css";
import {
  getGetContractStorylineQueryKey,
  useGetContractStoryline,
  useGetContractsFeedStatus,
  type Contract,
  type StorylineEvent,
  type StorylineIndicators,
  type StorylineStatus,
} from "@workspace/api-client-react";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Euro,
  ExternalLink,
  FileSearch,
  Gavel,
  History,
  Landmark,
  Layers,
  MapPin,
  ShoppingCart,
  Telescope,
} from "lucide-react";
import { getJourney } from "@/lib/contractJourney";
import { contractProcess } from "@/lib/contractProcess";
import { bdncpUrlForCig } from "@/lib/bdncp";
import { ContractTrail } from "./ContractTrail";
import { ContractIdentifiers } from "./ContractIdentifiers";
import { ContractSpendingSummary, MunicipalRecord } from "./MunicipalRecord";
import { SourceCredit } from "./ContractObserver";
import { contractFlags } from "./contractFlags";
import { ContractSignals, SignalLines } from "./ContractSignals";
import { supplierKey } from "./contractCitizenSignals";
import { useContractIndex } from "@/lib/useContractIndex";
import { formatDate, formatEuro } from "./contractValues";

import { MonitoringReportsSection } from "@/components/MonitoringReportsSection";
import {
  ContractEvidencePanel,
  ContractIdentifiersCard,
  ContractLifecycleRail,
  ContractPublicLimitsBox,
  ContractWorkAxisCard,
} from "@/components/contracts";
import { Skeleton } from "@/components/ui/skeleton";
import { buildContractDossier } from "@/lib/contractDossier";
import { zonaInPunto } from "@/lib/zonaInPunto";
import { useZoneDelleSchede } from "@/lib/zoneDelleSchede";
import { nomiIndicati } from "@/lib/zoneDiLuogo";
import { MACROTEMA_LABELS } from "@/lib/macrotema";
import { ContractTimeline, ProgressSection } from "./ContractTimelineCitizen";
import { SectionCover } from "@/components/layout/SectionCover";

const STATUS_META: Record<StorylineStatus, { label: string; className: string }> = {
  liquidato: {
    label: "Liquidato",
    className:
      "border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300",
  },
  in_corso: {
    label: "In documentazione",
    className:
      "border-transparent bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300",
  },
  nessuna_liquidazione: {
    label: "Liquidazione non documentata",
    className:
      "border-transparent bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300",
  },
};

type DetailSignal = {
  key: "direct-award" | "outside-mepa" | "cost-change";
  label: string;
  detail: string;
};

function detailSignals(
  contract: Contract,
  indicators: StorylineIndicators,
): DetailSignal[] {
  const signals: DetailSignal[] = [];
  if (contract.withoutTender) {
    signals.push({
      key: "direct-award",
      label: "Affidamento diretto dichiarato",
      detail: "La modalità è riportata negli atti associati al fascicolo.",
    });
  }
  if (contract.withoutMepa) {
    signals.push({
      key: "outside-mepa",
      label: "Fuori MePA dichiarato",
      detail: "L’informazione è riportata negli atti disponibili.",
    });
  }
  if (indicators.extraAmount != null && indicators.extraAmount > 0) {
    signals.push({
      key: "cost-change",
      label: `Aumento di costo ${formatEuro(indicators.extraAmount)}`,
      detail: indicators.extraAmountIsEstimate
        ? "Valore stimato automaticamente dal testo degli atti: richiede verifica documentale."
        : "Variazione ricostruita dagli atti collegati.",
    });
  }
  return signals;
}

function ContractReturnLink() {
  // Native in-page anchors do not preserve history.state. Scope the stored
  // return URL to this detail route, without adding it to a shared link.
  const [backToList] = useState(() => {
    const search = typeof window !== "undefined" && window.history.state?.contractsSearch;
    return typeof search === "string" && search.startsWith("?")
      ? `/contratti${search}`
      : "/contratti";
  });
  return (
    <Link
      href={backToList}
      className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Torna ai contratti
    </Link>
  );
}

// A successful HTTP response can still be an HTML app shell or an incomplete
// dossier. Validate the response boundary before a data-dependent view renders.
// This also rejects a valid-looking record returned for a different URL.
function usableStoryline(value: unknown, id: number): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const { contract, timeline, indicators } = value as {
    contract?: Partial<Contract>;
    timeline?: unknown;
    indicators?: Partial<StorylineIndicators>;
  };
  return !!contract && typeof contract === "object" && !Array.isArray(contract) &&
    Number.isSafeInteger(id) && contract.id === id &&
    typeof contract.title === "string" && typeof contract.supplier === "string" &&
    typeof contract.procedureType === "string" && typeof contract.amount === "number" && Number.isFinite(contract.amount) &&
    Array.isArray(timeline) && !!indicators && typeof indicators === "object" &&
    typeof indicators.status === "string" && Object.hasOwn(STATUS_META, indicators.status);
}

export function ContractStoryline() {
  const [, params] = useRoute("/contratti/:id");
  const id = params?.id ? Number(params.id) : NaN;
  const { data, isLoading, isError, error, refetch } = useGetContractStoryline(id, {
    query: {
      enabled: !Number.isNaN(id),
      queryKey: getGetContractStorylineQueryKey(id),
    },
  });

  const usable = usableStoryline(data, id);
  // An invalid payload is a failure, never evidence that a contract is absent.
  const failure = isError ? error : data !== undefined && !usable ? new Error("Invalid contract dossier response") : undefined;
  return (
    <div className="civic-wrap contract-detail">
      {isLoading && <ContractReturnLink key={params?.id} />}
      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-56 w-full" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-28" />
            ))}
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      ) : isError || !data || !usable ? (
        <RecordUnavailable
          error={failure}
          back={<ContractReturnLink key={params?.id} />}
          missing="Contratto non trovato"
          onRetry={() => void refetch()}
        />
      ) : (
        <StorylineContent key={params?.id} contract={data.contract} timeline={data.timeline} indicators={data.indicators} />
      )}
    </div>
  );
}

function StorylineContent({
  contract,
  timeline,
  indicators,
}: {
  contract: Contract;
  timeline: StorylineEvent[];
  indicators: StorylineIndicators;
}) {
  const index = useContractIndex("register");
  const schede = useZoneDelleSchede();
  const {data:feed} = useGetContractsFeedStatus();
  const register=index?.generatedAt===feed?.lastUpdatedAt?index:undefined;
  const observation=register?.observation;
  const journey=getJourney(contract,observation?.journeys);
  const summarized = journey?.acts?.[0]?.provider === "jcitygov";
  const anac=bdncpUrlForCig(contract.cig);
  const source = contract.cig ? register?.refs[contract.cig] : null;
  const process = journey ? contractProcess(contract, journey, source) : null;
  const nationalTitle = process?.titleSource === "anac";
  const flags = useMemo(
    () => journey && register && observation
      ? contractFlags(observation.journeys, register.refs).flags.get(contract.id)
      : undefined,
    [contract.id, journey, observation, register],
  );
  const tender = source?.tender ?? timeline.find(event => event.progressivo === `ANAC:${contract.cig}`)?.estimatedAmount;
  const status = STATUS_META[indicators.status];
  const signals = journey?[]:detailSignals(contract, indicators);
  const cup = contract.cup || journey?.cup;
  const dossier = buildContractDossier({ contract: cup ? { ...contract, cup } : contract, timeline, indicators });
  const primaryOfficialLink = dossier.officialLinks[0] ?? null;
  const macrotemaLabel = contract.macrotema
    ? (MACROTEMA_LABELS[contract.macrotema] ?? null)
    : null;
  const dove = schede?.get(`/contratti/${contract.id}`);
  const zone = dove
    ? nomiIndicati(dove)
    : contract.latitude != null && contract.longitude != null
      ? zonaInPunto([contract.latitude, contract.longitude])?.nome
      : undefined;
  const locationLabel =
    [contract.geoAddress, zone].filter(Boolean).join(" · ") || null;

  return (
    <div className="space-y-8">
      <PageMeta
        title={process?.title || contract.title}
        description={`Contratto pubblico del Comune di Lamezia Terme${contract.cig ? `, CIG ${contract.cig}` : ""}. Fasi, importi e fonti documentate.`}
        path={`/contratti/${contract.id}`}
        type="article"
      />
      <SectionCover
        section="contratti"
        data-tour="contract-detail"
        back={<ContractReturnLink />}
        kicker={
          process ? (
            <p className="contract-scope">
              <span title="Ambito di spesa indicativo">{process.categoryLabel}</span>
              <span title={source?.contractType ? "Tipo di contratto dichiarato in ANAC" : "Tipo di contratto"}>
                {process.typeLabel}{!source?.contractType && process.type !== "altro" && " (tipo stimato)"}
              </span>
            </p>
          ) : (
            <p className="contract-scope">
              <span>{status.label}</span>
              {macrotemaLabel && <span>{macrotemaLabel}</span>}
            </p>
          )
        }
        title={process?.title || contract.title}
      />
      <div>
        {flags && (
          <a href="#da-verificare" className="signal-jump">
            <SignalLines flags={flags} />
          </a>
        )}
        {journey && contract.cig && (
          <ContractIdentifiers cig={contract.cig} cup={cup} source={source} journey={journey} />
        )}
        {!journey && contract.description && contract.description !== contract.title ? (
          <details className="mt-2">
            <summary className="min-h-11 py-3 text-sm font-semibold text-primary">Descrizione completa</summary>
            <p className="max-w-3xl leading-relaxed text-muted-foreground">{contract.description || contract.title}</p>
          </details>
        ) : null}
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
          <a href="#timeline-contratto" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
            <History className="h-4 w-4" />
            {journey?"Segui le fasi":"Segui la storia del contratto"}
          </a>
          {anac && !journey && <a className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline" href={anac} target="_blank" rel="noopener noreferrer">Scheda ANAC <ExternalLink size={15} aria-hidden="true"/></a>}
          {source && contract.cig && (
            <CivicRecordLink
              recordId={`contratto:${contract.cig}`}
              title={process?.title || contract.title}
            />
          )}
          <Link href={`/monitoraggio/nuovo?contractId=${contract.id}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline" data-testid="link-monitora-contratto">
            <Telescope className="h-4 w-4" />
            Monitora questo contratto
          </Link>
        </div>
      </div>

      {process ? (
        <ContractSpendingSummary
          process={process}
          tender={tender}
          supplier={supplierKey(contract.supplier) ? contract.supplier : undefined}
          source={source}
          tenderAward={journey?.tenderAward}
        />
      ) : (
      <section aria-labelledby="contract-summary-title">
        <h2 id="contract-summary-title" className="sr-only">Le informazioni essenziali</h2>
        <dl className="grid grid-cols-2 gap-6 border-y border-border py-5 lg:grid-cols-4">
          {contract.amount <= 0 && tender != null && tender > 0 ? (
            <FactCard icon={Euro} label="Valore del lotto ANAC" value={formatEuro(tender)} />
          ) : <FactCard icon={Euro} label="Importo" value={contract.amount > 0 ? formatEuro(contract.amount) : "Non disponibile"} />}
          <FactCard icon={Building2} label="Operatore" value={contract.supplier || "Non indicato"} />
          <FactCard icon={Calendar} label={source?.source === "ANAC" ? source.publication ? "Pubblicazione ANAC" : "Esito ANAC" : "Data dell’atto"} value={formatDate(source?.source === "ANAC" ? source.day : contract.awardDate)} />
          <FactCard icon={Gavel} label="Modalità" value={contract.procedureType || "Non indicata"} />
        </dl>
        {tender != null && tender > 0 && (
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {contract.amount > 0 ? `Valore del lotto ANAC ${formatEuro(tender)}. ` : ""}
            Il valore del lotto può differire dall’importo di aggiudicazione e dalle somme pagate.
          </p>
        )}
      </section>
      )}
        {locationLabel ? (
          <div className="mt-3 inline-flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4 text-primary" />
            {locationLabel}
          </div>
        ) : null}
      {signals.length > 0 ? <SignalsSection signals={signals} /> : null}
      {flags && observation && register && (
        <ContractSignals flags={flags} journeys={observation.journeys} refs={register.refs} />
      )}
      {journey && contract.cig?<ContractTrail key={contract.cig} journey={journey} cig={contract.cig}/>:<>
      <ContractTimeline title={contract.title} timeline={timeline} indicators={indicators} />
      <ProgressSection contract={contract} indicators={indicators} /></>}
      <MonitoringReportsSection subjectType="contract" contractId={contract.id} />

      <details className="group border-y border-border">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5">
          <div>
            <span className="eyebrow text-muted-foreground">Verifica</span>
            <h2 className="title-block mt-1">Dati tecnici, identificativi e fonti</h2>
            <p className="mt-1 max-w-3xl text-sm font-normal leading-relaxed text-muted-foreground">
              Apri questa sezione se vuoi controllare codici, provenienza,
              documentazione disponibile e limiti del fascicolo.
            </p>
          </div>
          <FileSearch className="h-5 w-5 shrink-0 text-primary" />
        </summary>

        <div className="space-y-6 border-t border-border py-5">
          {primaryOfficialLink && primaryOfficialLink.href !== anac && (
            <a href={primaryOfficialLink.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
              Verifica nella fonte ufficiale
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}

          {journey && (
            <MunicipalRecord
              journey={journey}
              source={source}
              description={summarized ? undefined : contract.description || contract.title}
            />
          )}
          <div className="py-2">
            <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
              <MetaRow icon={Landmark} label={source?.delegated ? "Ente delegante" : "Stazione appaltante"} value={source?.delegated ? "Comune di Lamezia Terme" : contract.stazioneAppaltante ?? "Comune di Lamezia Terme"} />
              <MetaRow icon={ShoppingCart} label="Strumento di acquisizione" value={contract.acquisitionTool} />
              <MetaRow icon={Layers} label="Ambito di spesa" value={process?.categoryLabel ?? macrotemaLabel} />
              <MetaRow icon={MapPin} label="Localizzazione" value={locationLabel} />
            </dl>
          </div>

          {journey&&observation?<div className="space-y-3 text-sm leading-6 text-muted-foreground">
            <h3 className="font-semibold text-foreground">Come leggiamo le fasi</h3>
            <p>
              La categoria di spesa è indicativa e serve a orientare la ricerca.
              Il CPV è il codice europeo che descrive l’oggetto dell’appalto.
              {source?.contractType
                ? " Il tipo di contratto è quello dichiarato in ANAC."
                : process?.type !== "altro" && " Il tipo di contratto è stimato dal CPV o dall’oggetto."}
              {process?.titleSource === "cpv"
                ? " Il titolo riprende la voce CPV del lotto."
                : process?.titleSource === "albo"
                ? " Il titolo riprende l’argomento dell’atto nel registro dell’Albo."
                : process?.titleSource === "context"
                ? " Il titolo identifica il progetto collegato, non l’oggetto del contratto."
                : journey.tenderTitle
                ? " Il titolo riassume l’oggetto del lotto indicato negli atti di gara."
                : nationalTitle
                ? " Il titolo riprende l’oggetto del lotto in ANAC."
                : summarized && " Il titolo riassume l’oggetto pubblicato nell’Albo pretorio."}
            </p>
            <p>Colleghiamo i dati ANAC e gli atti comunali tramite il CIG. Una stessa decisione può comparire in più fonti. La data di pubblicazione e quella di comunicazione dell’esito possono essere successive all’aggiudicazione. Non le usiamo per calcolare la durata della gara.</p>
            <p>Un avviso di programmazione riguarda l’investimento identificato dal CUP. Per una selezione di determine abbiamo indicato anche la pagina che richiama gli atti precedenti. Il conteggio dei riscontri include questi richiami. Non tutti i controlli o gli allegati sono pubblici.</p>
            <p>Le fasi servono a leggere le fonti. Le procedure possono avere passaggi diversi. L’assenza di un riscontro non dimostra omissioni o irregolarità.</p>
            <SourceCredit awardsAt={observation.awardsAt} executionAt={observation.executionAt}/>
          </div>:<>
          <ContractLifecycleRail dossier={dossier} />
          <div className="grid gap-4 lg:grid-cols-2">
            <ContractIdentifiersCard dossier={dossier} />
            <ContractWorkAxisCard dossier={dossier} />
          </div>
          <ContractEvidencePanel dossier={dossier} /></>}
          <ContractPublicLimitsBox limits={dossier.publicLimits} />
        </div>
      </details>
    </div>
  );
}

function FactCard({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div>
      <dt className="flex items-center gap-2 text-sm text-muted-foreground"><Icon className="h-4 w-4 text-primary" />{label}</dt>
      <dd className="mt-2 font-semibold leading-snug">{value}</dd>
    </div>
  );
}

function SignalsSection({ signals }: { signals: DetailSignal[] }) {
  return (
    <details className="contract-reading">
      <summary>Segnali di attenzione</summary>
      <p className="mb-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        Questi elementi servono a orientare la lettura del fascicolo. Non sono un punteggio di rischio e non indicano, da soli, irregolarità o responsabilità.
      </p>
      {signals.map((signal) => (
        <div key={signal.key} className="mb-4">
          <strong className="font-semibold">{signal.label}</strong>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{signal.detail}</p>
        </div>
      ))}
    </details>
  );
}

function MetaRow({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string | null | undefined;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div>
        <dt className="text-xs font-semibold text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 text-sm text-foreground">{value}</dd>
      </div>
    </div>
  );
}
