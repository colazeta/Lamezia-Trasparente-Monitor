import { SectionCover } from "@/components/layout/SectionCover";
import { Link } from "wouter";
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  ExternalLink,
  History,
} from "lucide-react";

import {
  JCityGovAlboSnapshot,
  JCITYGOV_ALBO_HEADING_ID,
} from "@/components/JCityGovAlboSnapshot";
import {
  ALBO_OPERATIONAL_STATUS,
  ALBO_VERIFICATION_LABELS,
} from "@/data/alboStatus";
import {
  SOURCE_HEALTH,
  SOURCE_PRIORITY_LABELS,
  SOURCE_STATUS_LABELS,
  SOURCE_TYPE_LABELS,
  sourceNeedsReview,
  type OpenDataHealthCoverage,
  type SourceHealthItem,
  type SourceHealthStatus,
} from "@/data/sourceHealth";
import { RegisterTools, useRegister } from "./SourceRegister";

const dates = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Rome",
});
const civilDates = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "medium",
  timeZone: "UTC",
});
function formatDateTime(value: string | null) {
  if (!value) return "Non ancora disponibile";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Dato non leggibile";
  // An official edition date does not attest a release time.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    if (date.toISOString().slice(0, 10) !== value) return "Dato non leggibile";
    return civilDates.format(date);
  }
  return dates.format(date);
}

const statuses = Object.keys(SOURCE_STATUS_LABELS) as SourceHealthStatus[];
const sources = SOURCE_HEALTH.sources;
const counts = statuses.map((key) => ({
  key,
  count: sources.filter((source) => source.status === key).length,
}));
const needsReview = sources.filter((source) =>
  sourceNeedsReview(source.status),
).length;

function OpenDataCoveragePanel({
  coverage,
}: {
  coverage: OpenDataHealthCoverage;
}) {
  return (
    <section aria-labelledby="copertura-opendata" className="src-section">
      <h2 id="copertura-opendata" tabIndex={-1}>
        Copertura del catalogo Open Data
      </h2>
      <div className="src-progress">
        <p>
          {coverage.monitored} dei {coverage.published} dataset pubblicati hanno
          una voce nel registro tecnico, con fonte, data, cadenza e limiti
          verificabili.
        </p>
        <div>
          <strong>{coverage.percentage}%</strong>
          <div
            role="progressbar"
            aria-label={`Copertura Open Data ${coverage.percentage}%`}
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={coverage.percentage}
          >
            <div style={{ width: `${coverage.percentage}%` }} />
          </div>
        </div>
      </div>
      {coverage.missingDatasetIds.length > 0 && (
        <p>Restano da integrare {coverage.missingDatasetIds.join(", ")}.</p>
      )}
      <Link href="/opendata">
        Apri il catalogo <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </section>
  );
}

function AlboArchiveStatusPanel() {
  const status = ALBO_OPERATIONAL_STATUS;
  const counts = status.counts;
  const metrics = [
    ["Acquisiti", counts.acquired],
    ["Nuovi", counts.new],
    ["Modificati", counts.changed],
    ["Rimossi", counts.removed],
    ["Pubblicabili", counts.publishable],
    ["Minimizzati", counts.minimised],
    ["Solo metadato", counts.metadata_only],
    ["Esclusi", counts.excluded],
  ] as const;
  return (
    <section aria-labelledby="albo-pretorio-stato" className="src-section">
      <h2 id="albo-pretorio-stato" tabIndex={-1}>
        Albo Pretorio — archivio storico
      </h2>
      <p>
        Questi dati riguardano il flusso storico. Per il conteggio corrente,
        consulta la rilevazione del portale comunale qui sopra.
      </p>
      <a href={status.source_url} target="_blank" rel="noopener noreferrer">
        Fonte Tinnvision (storica) <ExternalLink size={16} aria-hidden="true" />
      </a>
      <dl className="src-stats">
        {metrics.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p>{status.official_albo_disclaimer}</p>
      <details>
        <summary>
          Verifica, metodo e limiti <ChevronDown size={18} aria-hidden="true" />
        </summary>
        <dl className="src-definition">
          <div>
            <dt>Fonte</dt>
            <dd>{status.source}</dd>
          </div>
          <div>
            <dt>Data della rilevazione storica</dt>
            <dd>{formatDateTime(status.last_update)}</dd>
          </div>
          <div>
            <dt>Verifica</dt>
            <dd>{ALBO_VERIFICATION_LABELS[status.verification_status]}</dd>
          </div>
          <div>
            <dt>Metodo</dt>
            <dd>{status.method ?? "Non documentato"}</dd>
          </div>
        </dl>
        <h3>Limiti noti</h3>
        <ul className="src-limits">
          {status.known_limits.map((limit) => (
            <li key={limit}>{limit}</li>
          ))}
        </ul>
        {status.warnings.length > 0 && <p>{status.warnings[0]}</p>}
      </details>
    </section>
  );
}

function SourceRow({ source }: { source: SourceHealthItem }) {
  // Forecast and reanalysis must be explicitly distinguished even before opening the row.
  const climate = source.id === "opendata-clima-giornaliero";
  return (
    <article className="src-health">
      <details>
        <summary>
          <h3>{source.name}</h3>
          <span className="src-status" data-status={source.status}>
            {SOURCE_STATUS_LABELS[source.status]}
          </span>
          <span className="src-checked">
            <span>
              {source.status === "archived"
                ? "Rilevazione storica"
                : source.status === "error" || source.checkKind === "materialization"
                  ? "Ultima evidenza"
                  : "Ultimo controllo"}
            </span>
            {formatDateTime(source.lastCheckedAt)}
          </span>
          <ChevronDown size={18} aria-hidden="true" />
        </summary>
        <div className="src-body">
          <p>{source.statusReason}</p>
          <dl className="src-definition">
            <div>
              <dt>
                {SOURCE_TYPE_LABELS[source.sourceType]} · priorità{" "}
                {SOURCE_PRIORITY_LABELS[source.priority]}
              </dt>
              <dd>{source.evidenceLabel}</dd>
            </div>
            <div>
              <dt>Evidenza disponibile</dt>
              <dd>{source.metricLabel}</dd>
            </div>
            <div>
              <dt>Ultimo aggiornamento</dt>
              <dd>{formatDateTime(source.lastUpdatedAt)}</dd>
            </div>
            <div>
              <dt>Cadenza attesa</dt>
              <dd>{source.expectedRefresh}</dd>
            </div>
            <div>
              <dt>Tracciabilità tecnica</dt>
              <dd>{source.traceabilityScore}%</dd>
            </div>
          </dl>
          {!climate && <p>{source.cautionNote}</p>}
          <div className="src-links">
            <Link href={source.route}>
              Apri nella piattaforma <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <a
              href={source.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Fonte <ExternalLink size={16} aria-hidden="true" />
            </a>
          </div>
          <details>
            <summary>
              <span className="src-history">
                <History size={16} aria-hidden="true" /> Cronologia evidenze (
                {source.history.length})
              </span>
              <ChevronDown size={17} aria-hidden="true" />
            </summary>
            <ol>
              {source.history.map((event) => (
                <li key={event.kind + event.at}>
                  <time dateTime={event.at}>{formatDateTime(event.at)}</time>
                  {event.label}
                </li>
              ))}
            </ol>
          </details>
        </div>
      </details>
      {climate && <p className="src-source-note">{source.cautionNote}</p>}
      {source.summaryNote && <p className="src-source-note">{source.summaryNote}</p>}
    </article>
  );
}

export function StatoMonitoraggio() {
  const register = useRegister("stato", [...statuses, "verifica"]);
  const results = sources.filter(
    (source) =>
      (!register.filter ||
        (register.filter === "verifica"
          ? sourceNeedsReview(source.status)
          : source.status === register.filter)) &&
      register.matches(
        source.name,
        SOURCE_TYPE_LABELS[source.sourceType],
        source.evidenceLabel,
        source.cautionNote,
        source.sourceUrl,
      ),
  );
  return (
    <div className="civic-wrap src-register">
      <SectionCover section="dati" title="Stato delle fonti">
        <p>
          Gli stati descrivono i controlli sulla raccolta dei dati e non
          valutano l’operato dell’ente.
        </p>
        <Link href="/fonti-dati">
          Fonti e limiti dei dati <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </SectionCover>

      <section aria-labelledby="riepilogo-monitoraggio">
        <h2 id="riepilogo-monitoraggio" className="sr-only">
          Riepilogo aggregato del monitoraggio
        </h2>
        <dl className="src-stats">
          <div>
            <dt>Fonti censite</dt>
            <dd>{sources.length}</dd>
          </div>
          <div>
            <dt>Da verificare</dt>
            <dd>{needsReview}</dd>
          </div>
          <div>
            <dt>Campi compilati</dt>
            <dd>{SOURCE_HEALTH.traceabilityScore}%</dd>
          </div>
          <div>
            <dt>Indice di freschezza</dt>
            <dd>{SOURCE_HEALTH.freshnessScore}%</dd>
          </div>
        </dl>
        <div className="src-links src-latest">
          <p>
            Evidenza più recente ·{" "}
            {formatDateTime(SOURCE_HEALTH.generatedAt)}
          </p>
          <a href={`#${JCITYGOV_ALBO_HEADING_ID}`}>
            Albo corrente <ArrowDown size={16} aria-hidden="true" />
          </a>
          <a href="#copertura-opendata">
            Copertura Open Data <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
        <details className="src-key">
          <summary id="legenda-stati">
            Come leggere gli stati e le percentuali{" "}
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <p>
            «Campi compilati» misura quante informazioni minime ci sono, come
            fonte, data, cadenza e limiti. «Indice di freschezza» è il punteggio
            medio (0–100) calcolato dall’età delle evidenze e dalla cadenza attesa:
            non è la percentuale delle fonti consultate. Gli archivi storici non
            entrano nel calcolo; i filtri non cambiano gli indici.
          </p>
          <p>
            Tra le fonti da verificare rientrano i flussi attivi senza evidenza
            aggiornata, inclusi quelli con avvisi o copertura parziale. Gli
            avvisi storici restano nella scheda dell’archivio.
          </p>
          <ul>
            {counts.map(({ key, count }) => (
              <li key={key} className="src-status" data-status={key}>
                {SOURCE_STATUS_LABELS[key]} · {count}
              </li>
            ))}
          </ul>
        </details>
      </section>

      <section aria-labelledby="dettaglio-fonti">
        <h2 id="dettaglio-fonti" className="sr-only">
          Dettaglio per fonte
        </h2>
        <RegisterTools
          register={register}
          placeholder="Cerca per fonte o tema"
          filterLabel="Stato della fonte"
          count={results.length}
          total={sources.length}
        >
          <option value="">Tutti gli stati</option>
          <option value="verifica">Da verificare ({needsReview})</option>
          {counts.map(({ key, count }) => (
            <option value={key} key={key}>
              {SOURCE_STATUS_LABELS[key]} ({count})
            </option>
          ))}
        </RegisterTools>
        {results.map((source) => (
          <SourceRow source={source} key={source.id} />
        ))}
      </section>

      <OpenDataCoveragePanel coverage={SOURCE_HEALTH.openDataCoverage} />
      <JCityGovAlboSnapshot />
      <AlboArchiveStatusPanel />

      <aside className="src-section">
        <h2>Nota metodologica</h2>
        <p>{SOURCE_HEALTH.methodologyNote}</p>
        <p>
          Ritardi ed errori riguardano la nostra raccolta. Non indicano omissioni,
          irregolarità o responsabilità individuali.
        </p>
      </aside>
    </div>
  );
}
