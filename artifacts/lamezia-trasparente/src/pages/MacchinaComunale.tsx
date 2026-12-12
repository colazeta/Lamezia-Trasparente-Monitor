import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, ExternalLink } from "lucide-react";
import "./civicWorkforce.css";
import {
  MACCHINA_COMUNALE_SECONDARY_SOURCE_APPLICATION,
  SECONDARY_SOURCES_POLICY,
} from "@/content/secondarySourcesPolicy";

import {
  DATA_STATUS,
  MACCHINA_COMUNALE_DATASET_NOTE,
  getVacancyRate,
  getVacantPositions,
  macchinaComunaleRecords,
  publicAdministrativeSignals,
  summarizeMacchinaComunale,
  type DataStatus,
} from "@/data/macchinaComunale";
import dotazioneComunale from "@/data/macchinaComunaleDotazione.json";

const ALL_AREAS = "__all_areas__";
const ALL_STATUSES = "__all_statuses__";

type AreaFilter = typeof ALL_AREAS | string;
type StatusFilter = typeof ALL_STATUSES | DataStatus;

const STATUS_LABELS: Record<DataStatus, string> = {
  ufficiale: "Ufficiale",
  estratto: "Estratto",
  arricchito: "Arricchito",
  "da verificare": "Da verificare",
  "non rintracciato": "Non rintracciato",
};

function formatNumber(value: number | null) {
  return value == null ? "—" : value.toLocaleString("it-IT");
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("it-IT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Europe/Rome",
  }).format(date);
}

function formatRate(value: number | null) {
  if (value == null) return "Non calcolabile";
  return new Intl.NumberFormat("it-IT", {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(value);
}

function OrganicoComunale() {
  const { observationDate, filledPositions, revisedEstablishment, source } =
    dotazioneComunale;
  const vacantPositions = revisedEstablishment - filledPositions;
  const vacancyRate = new Intl.NumberFormat("it-IT", {
    style: "percent",
    maximumFractionDigits: 2,
  }).format(vacantPositions / revisedEstablishment);
  const localDate = new Intl.DateTimeFormat("it-IT", {
    dateStyle: "long",
    timeZone: "Europe/Rome",
  });
  const formatLocalDate = (iso: string) => {
    const date = localDate.format(new Date(iso));
    return date.startsWith("1 ") ? date.replace("1 ", "1° ") : date;
  };

  return (
    <section
      aria-labelledby="dotazione-comunale-heading"
      id="dotazione-comunale"
    >
      <p className="work-flag">
        Dato comunale ·{" "}
        <time dateTime={observationDate}>
          {formatLocalDate(observationDate)}
        </time>
      </p>
      <h2 id="dotazione-comunale-heading">
        Posti coperti e vacanti nel Comune
      </h2>
      <dl className="work-staff">
        {[
          ["Posti coperti", filledPositions],
          ["Dotazione aggiornata", revisedEstablishment],
          ["Posti vacanti", vacantPositions],
        ].map(([label, total]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{total}</dd>
          </div>
        ))}
      </dl>
      <div className="work-bar" aria-hidden="true">
        <span
          style={{
            width: (100 * filledPositions) / revisedEstablishment + "%",
          }}
        />
      </div>
      <p>
        L’allegato {source.annex} confronta i {filledPositions} posti coperti al{" "}
        {formatLocalDate(observationDate)} con i {revisedEstablishment} posti
        della dotazione aggiornata dalla delibera del{" "}
        {formatLocalDate(source.actDate)}. Risultano{" "}
        <strong>
          {vacantPositions} posti vacanti ({vacancyRate})
        </strong>
        .
      </p>
      <p>
        È un dato complessivo del Comune. Non indica il personale oggi in
        servizio, la disponibilità nei singoli uffici o i bandi aperti.
      </p>
      <a href={source.url}>
        Consulta l’allegato {source.annex} sull’Albo comunale
        <ExternalLink aria-hidden="true" size={16} />
      </a>
    </section>
  );
}

function HiringPlan() {
  return (
    <section aria-labelledby="piano-assunzioni-heading" id="piano-assunzioni">
      <p className="work-flag">
        Atto ufficiale · <time dateTime="2026-12-04">4 dicembre 2026</time>
      </p>
      <h2 id="piano-assunzioni-heading">Assunzioni previste dal Comune</h2>
      <p>
        Il piano dei fabbisogni 2026–2028 (PIAO, sezione 3.3) prevede{" "}
        <strong>28 posti a tempo indeterminato nel 2027</strong> (allegato D) e{" "}
        <strong>9 nel 2028</strong> (allegato F).
      </p>
      <p>
        Per la <strong>vigilanza</strong>, nei totali sono inclusi{" "}
        <strong>4 posti da agente nel 2027</strong> e{" "}
        <strong>4 nel 2028</strong>. Nel 2027 sono previsti anche un ispettore e
        un funzionario di vigilanza esperto informatico.
      </p>
      <p>
        Sono posti programmati, non bandi aperti o assunzioni concluse. Non
        indicano quante persone sono in servizio e non alimentano gli indicatori
        dimostrativi qui sotto.
      </p>
      <div className="work-links">
        <a href={dotazioneComunale.source.url}>
          Delibera n. 301 e allegati sull’Albo{" "}
          <ExternalLink aria-hidden="true" size={16} />
        </a>
        <a href="https://www.delibo.it/lamezia-terme-079160/delibere/variazione-al-piao-2026-2028-approvazione-modifica-alla-sottosezione-3-z30tekfSVs3q3Eqb">
          Testo archiviato della delibera{" "}
          <ExternalLink aria-hidden="true" size={16} />
        </a>
      </div>
    </section>
  );
}

function AdministrativeSources() {
  return (
    <section aria-labelledby="segnali-pubblici" className="work-block">
      <h2 id="segnali-pubblici">Segnali pubblici da verificare</h2>
      <p>
        {SECONDARY_SOURCES_POLICY.summary} Questi elementi non alimentano i
        conteggi sull'organico finché non sono confermati da fonti ufficiali o
        atti pubblici pertinenti.
      </p>
      {publicAdministrativeSignals.map((signal) => (
        <article className="work-story" key={signal.id}>
          <div className="work-byline">
            <time dateTime={signal.source.publishedAt}>
              {formatDate(signal.source.publishedAt)}
            </time>
            <span>Da verificare con fonte primaria</span>
          </div>
          <div>
            <h3>{signal.title}</h3>
            <p>{signal.documentedFact}</p>
            <a href={signal.source.url} target="_blank" rel="noreferrer">
              Fonte giornalistica
              <ExternalLink aria-hidden="true" size={16} />
            </a>
            <details className="work-fold">
              <summary>Elementi riportati e verifiche</summary>
              <div className="work-split">
                <div>
                  <h4>Elementi riportati</h4>
                  <ul>
                    {signal.reportedElements.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4>Verifiche proporzionate</h4>
                  <ul>
                    {signal.verificationNeeds.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <h4>Uso civico prudente</h4>
              <p>{signal.civicUse}</p>
              <p>
                {signal.source.label}. Stato della fonte ·{" "}
                {signal.source.sourceType}, pubblicazione del{" "}
                {formatDate(signal.source.publishedAt)}.
              </p>
            </details>
          </div>
        </article>
      ))}
    </section>
  );
}

const areas = Array.from(
  new Set(macchinaComunaleRecords.map((record) => record.area)),
);
const summary = summarizeMacchinaComunale(macchinaComunaleRecords);

function SampleStaffing() {
  const [areaFilter, setAreaFilter] = useState<AreaFilter>(ALL_AREAS);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(ALL_STATUSES);
  const filteredRecords = macchinaComunaleRecords.filter(
    (record) =>
      (areaFilter === ALL_AREAS || record.area === areaFilter) &&
      (statusFilter === ALL_STATUSES || record.dataStatus === statusFilter),
  );

  return (
    <section aria-label="Sintesi degli indicatori" className="work-block">
      <h2>Dataset dimostrativo</h2>
      <p>
        La simulazione per area usa dati di esempio, separati dai dati comunali.
        Gli indicatori sono segnali di monitoraggio aggregato e non valutano
        produttività individuale, responsabilità personali o correttezza degli
        uffici.
      </p>
      <details className="work-fold">
        <summary id="tabella-organico">
          Organico, scoperture e stato delle fonti
        </summary>
        <p>{MACCHINA_COMUNALE_DATASET_NOTE}</p>
        <dl className="work-totals">
          {[
            [
              "Aree censite",
              formatNumber(summary.totalAreas),
              "Conteggio delle aree presenti nell’esempio, non elenco ufficiale completo.",
            ],
            [
              "Servizi con scopertura",
              formatNumber(summary.servicesWithDocumentedGap),
              "Calcolato solo dove posti vacanti o dati equivalenti sono disponibili.",
            ],
            [
              "Scopertura media",
              formatRate(summary.averageVacancyRate),
              "Media dei soli record con numeratore e denominatore presenti.",
            ],
            [
              "Dati incompleti",
              formatNumber(summary.missingOrIncompleteData),
              "Dato non rintracciato o campo necessario mancante. Richiede verifica della fonte.",
            ],
          ].map(([label, value, note]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {value}
                <small>{note}</small>
              </dd>
            </div>
          ))}
        </dl>
        <h3>Filtra gli esempi</h3>
        <p>
          I filtri restringono l’elenco, lasciando invariata la sintesi. Il
          tasso di scopertura è mostrato solo quando il dato previsto e i posti
          vacanti sono disponibili.
        </p>
        <div className="work-filters">
          <label htmlFor="area-filter">
            Area / settore
            <select
              id="area-filter"
              aria-label="Filtra per area"
              value={areaFilter}
              onChange={(event) => setAreaFilter(event.currentTarget.value)}
            >
              <option value={ALL_AREAS}>Tutte le aree</option>
              {areas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </label>
          <label htmlFor="status-filter">
            Stato del dato
            <select
              id="status-filter"
              aria-label="Filtra per stato del dato"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.currentTarget.value as StatusFilter)
              }
            >
              <option value={ALL_STATUSES}>Tutti gli stati</option>
              {DATA_STATUS.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="work-links">
          <p role="status">
            {filteredRecords.length}{" "}
            {filteredRecords.length === 1 ? "esempio" : "esempi"} su{" "}
            {summary.totalServices}
          </p>
          {(areaFilter !== ALL_AREAS || statusFilter !== ALL_STATUSES) && (
            <button
              type="button"
              onClick={() => {
                setAreaFilter(ALL_AREAS);
                setStatusFilter(ALL_STATUSES);
                document
                  .getElementById("area-filter")
                  ?.focus({ preventScroll: true });
              }}
            >
              Azzera filtri
            </button>
          )}
        </div>
        {filteredRecords.length === 0 && (
          <p>Nessun esempio corrisponde ai filtri scelti.</p>
        )}
        {filteredRecords.map((record) => (
          <article key={record.id} className="work-sample">
            <div>
              <h4>{record.area}</h4>
              <p>{record.service}</p>
            </div>
            <dl className="work-figures">
              <div>
                <dt>Previsto</dt>
                <dd>{formatNumber(record.plannedStaff)}</dd>
              </div>
              <div>
                <dt>Disponibile</dt>
                <dd>{formatNumber(record.availableStaff)}</dd>
              </div>
              <div>
                <dt>Vacanti</dt>
                <dd>{formatNumber(getVacantPositions(record))}</dd>
              </div>
              <div>
                <dt>Tasso</dt>
                <dd>{formatRate(getVacancyRate(record))}</dd>
              </div>
            </dl>
            <details className="work-fold">
              <summary>
                {STATUS_LABELS[record.dataStatus]} · Fonte e limiti
              </summary>
              <p>{record.caveat}</p>
              <p>
                {record.source.url ? (
                  <a href={record.source.url} target="_blank" rel="noreferrer">
                    {record.source.label}
                    <ExternalLink size={16} aria-hidden="true" />
                  </a>
                ) : (
                  record.source.label
                )}
                . {record.source.note}
              </p>
              <p>Aggiornamento · {formatDate(record.lastUpdated)}</p>
            </details>
          </article>
        ))}
      </details>
    </section>
  );
}

export function MacchinaComunale() {
  return (
    <div className="civic-wrap civic-workforce">
      <header className="work-top">
        <div>
          <h1 className="civic-title">Macchina comunale</h1>
          <p className="civic-intro-text">
            Quanti posti sono coperti e quali assunzioni ha programmato il
            Comune?
          </p>
        </div>
        <Link href="/incarichimetro">
          Incarichi e consulenze <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </header>
      <div className="work-split work-official">
        <OrganicoComunale />
        <HiringPlan />
      </div>
      <AdministrativeSources />
      <SampleStaffing />
      <section
        aria-labelledby="metodologia-macchina-comunale"
        className="work-block"
      >
        <details className="work-fold">
          <summary id="metodologia-macchina-comunale">
            Nota metodologica e limiti
          </summary>
          <div className="max-w-prose">
            <p>
              Il modulo descrive capacità amministrativa, organico e stato delle
              fonti a livello aggregato. Un dato mancante, non rintracciato o da
              verificare indica una esigenza di documentazione e non costituisce
              prova di negligenza, illecito, inefficienza individuale o
              responsabilità personale.
            </p>
            <p>
              Il tasso di scopertura è calcolato come posti vacanti diviso
              organico previsto solo quando entrambi i dati sono presenti. In
              assenza di campi necessari, l'indicatore resta non calcolabile per
              evitare inferenze non supportate.
            </p>
            <p>
              La sostituzione dei dati di esempio dovrà documentare fonte, data
              di aggiornamento, metodo di estrazione e limiti d'uso pubblico per
              ogni record, privilegiando PIAO, dotazione organica, piano dei
              fabbisogni, Amministrazione Trasparente e atti ufficiali
              pubblicati. Fonti giornalistiche o segnalazioni pubbliche possono
              orientare verifiche e richieste di accesso, ma restano escluse dai
              conteggi finché non sono riscontrate con documenti primari e vanno
              riesaminate, ritirate o declassate in caso di rettifiche, nuove
              fonti ufficiali o riscontro insufficiente.
            </p>

            <h3>Applicazione al modulo Macchina comunale</h3>
            <ul>
              {MACCHINA_COMUNALE_SECONDARY_SOURCE_APPLICATION.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </details>
      </section>
      <nav
        className="work-links"
        aria-label="Strumenti per verificare le fonti"
      >
        <Link href="/accesso-civico">
          FOIA / Accesso civico <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link href="/monitoraggio">
          Monitor civico <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <Link href="/fonti-dati">
          Fonti dati <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </nav>
    </div>
  );
}
