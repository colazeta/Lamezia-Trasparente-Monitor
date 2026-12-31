import { isRoute, routes } from "@/lib/contractRoute";
import { useRef, useState } from "react";
import {
  BookOpen,
  HeartHandshake,
  Route,
  Trees,
  Zap,
  Building2,
  Drama,
  Trophy,
  ShieldCheck,
  Monitor,
  Landmark,
  CircleHelp,
  ChevronDown,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  filters,
  hasEvidence,
  isFilter,
  type EvidenceFilter,
  type Journey,
} from "@/lib/contractJourney";
import { spendingLabels, type SpendingKey } from "@/lib/contractSpending";
import {
  awardTotals,
  stageLabels,
  type ContractProcess,
  type Stage,
} from "@/lib/contractProcess";
import { formatDate, formatEuro } from "./contractValues";
import { signalFilterLabel } from "./signalGuide";
import "./contractJourney.css";

const icons: Record<SpendingKey, LucideIcon> = {
  scuola: BookOpen,
  sociale: HeartHandshake,
  mobilita: Route,
  ambiente: Trees,
  energia: Zap,
  territorio: Building2,
  cultura: Drama,
  sport: Trophy,
  sicurezza: ShieldCheck,
  digitale: Monitor,
  comune: Landmark,
  altro: CircleHelp,
};
const groups: [string, EvidenceFilter[]][] = [
  [
    "Preparazione e scelta",
    [
      "programma",
      "progetto",
      "procedura",
      "decisioni",
      "inviti",
      "offerte",
      "diretti",
      "aperta",
      "offerenti",
      "un-offerente",
      "controlli",
    ],
  ],
  [
    "Esito e contratto",
    [
      "esito",
      "affidamenti",
      "aggiudicata",
      "esiti",
      "interrotta",
      "senza-esito",
      "criterio",
      "importi",
      "stipula",
    ],
  ],
  [
    "Lavori, servizi e forniture",
    [
      "esecuzione",
      "chiusura",
      "avvio",
      "urgenza",
      "sal",
      "subappalti",
      "varianti",
      "impegni",
      "sospensioni",
      "proroghe",
      "liquidazioni",
      "pagamenti",
      "collaudo",
    ],
  ],
];
export function SourceCredit({
  awardsAt,
  executionAt,
}: {
  awardsAt: string;
  executionAt: string;
}) {
  return (
    <p className="journey-credit">
      Elaborazione di dati{" "}
      <a href="https://dati.anticorruzione.it/opendata">ANAC</a> ·
      aggiudicazioni al {formatDate(awardsAt)}, esecuzione al{" "}
      {formatDate(executionAt)} ·{" "}
      <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.it">
        CC BY-SA 4.0
      </a>
    </p>
  );
}

type Props = {
  rows: Journey[];
  categories: ContractProcess[];
  stages: ContractProcess[];
  category: string;
  stage: string;
  selected: string;
  update: (key: "categoria" | "stato" | "fase", value: string) => void;
};

const stageOrder: Stage[] = [
  "procedura",
  "affidamento",
  "stipula",
  "esecuzione",
  "chiusura",
];
const exceptions: Stage[] = ["interrotta", "altro"];

export function ObservationSelection({
  category,
  stage,
  selected,
  signal,
  year,
  route,
  update,
}: Pick<Props, "category" | "stage" | "selected"> & {
  signal: string;
  year: string;
  route: string;
  update: (
    key: "categoria" | "stato" | "fase" | "segnale" | "modalita" | "anno",
    value: string,
  ) => void;
}) {
  const chips = [
    { name: "segnale", label: signalFilterLabel(signal) },
    {
      name: "anno",
      label:
        year === "all"
          ? undefined
          : year === "senza-data"
            ? "Senza data"
            : year,
    },
    {
      name: "modalita",
      label: isRoute(route) ? routes[route].label : undefined,
    },
    { name: "categoria", label: spendingLabels[category as SpendingKey] },
    { name: "stato", label: stageLabels[stage as Stage] },
    { name: "fase", label: isFilter(selected) ? filters[selected] : undefined },
  ] as const;
  return (
    <div className="observation-selected">
      {chips.map(
        ({ name, label }) =>
          label && (
            <button
              type="button"
              key={name}
              onClick={() => update(name, "all")}
              aria-label={"Rimuovi filtro " + label}
            >
              {label} <X size={15} aria-hidden="true" />
            </button>
          ),
      )}
    </div>
  );
}

export function ContractObserver({
  rows,
  categories,
  stages,
  category,
  stage,
  selected,
  update,
}: Props) {
  const reveal = useRef<HTMLButtonElement>(null);
  const [expanded, expand] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [mode, setMode] = useState<"amount" | "count">("amount");
  const totals = awardTotals(categories);
  const byValue = mode === "amount" && totals.known > 0;
  const ranking = (Object.keys(spendingLabels) as SpendingKey[])
    .map((key) => {
      const group = categories.filter((row) => row.category === key);
      const { amount, known } = awardTotals(group);
      return {
        key,
        known,
        count: group.length,
        value: byValue ? amount : group.length,
      };
    })
    .filter((item) => item.count > 0 || item.key === category)
    .sort((a, b) => (b.value ?? -1) - (a.value ?? -1) || b.count - a.count);
  const max = ranking[0]?.value || 1;
  const count = (key: Stage) =>
    stages.filter((row) => row.stage === key).length;
  const known = rows.filter((row) => row.localMethod || row.method).length;
  const openTenders = rows.filter(
    (row) => hasEvidence(row, "aperta") && row.tenderers != null,
  ).length;
  function selectEvent(key: EvidenceFilter) {
    update("fase", key === selected ? "all" : key);
    expand(false);
    reveal.current?.focus({ preventScroll: true });
    reveal.current?.scrollIntoView?.({ block: "center" });
  }
  return (
    <section
      className="journey-observer"
      aria-label="Esplora la spesa per categoria e fase"
    >
      <div className="process-panels">
        <section aria-labelledby="process-categories">
          <div className="process-head">
            <h2 id="process-categories">Categorie di spesa</h2>
            <div
              className="process-metric civic-switch"
              role="group"
              aria-label="Misura per categoria"
            >
              <button
                type="button"
                aria-pressed={byValue}
                disabled={!totals.known}
                onClick={() => setMode("amount")}
              >
                Importi
              </button>
              <button
                type="button"
                aria-pressed={!byValue}
                onClick={() => setMode("count")}
              >
                Numero
              </button>
            </div>
          </div>
          <p>
            {byValue
              ? `Importi aggiudicati · ${totals.known} su ${categories.length} CIG`
              : categories.length === 1
                ? "1 contratto"
                : categories.length + " contratti"}
          </p>
          <div id="process-ranking">
            {ranking
              .filter(({ key }, i) => showAll || i < 5 || key === category)
              .map(({ key, value, known, count }) => {
                const Icon = icons[key];
                return (
                  <button
                    type="button"
                    key={key}
                    className="process-category"
                    aria-pressed={category === key}
                    onClick={() =>
                      update("categoria", category === key ? "all" : key)
                    }
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{spendingLabels[key]}</span>
                    <strong>
                      {value == null
                        ? "n.d."
                        : byValue
                          ? formatEuro(value)
                          : value}
                    </strong>
                    {byValue && (
                      <span className="sr-only">
                        Importi disponibili per {known} CIG su {count}
                      </span>
                    )}
                    <span className="process-rail" aria-hidden="true">
                      <i style={{ width: ((value ?? 0) / max) * 100 + "%" }} />
                    </span>
                  </button>
                );
              })}
            {!ranking.length && <p>Nessuna categoria tra i risultati.</p>}
          </div>
          {ranking.length > 5 && (
            <button
              className="process-more"
              type="button"
              aria-expanded={showAll}
              aria-controls="process-ranking"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll
                ? "Mostra meno"
                : "Tutte le categorie (" + ranking.length + ")"}{" "}
              <ChevronDown size={16} aria-hidden="true" />
            </button>
          )}
        </section>
        <section aria-labelledby="process-stages">
          <div className="process-head">
            <h2 id="process-stages">Fase del contratto</h2>
            <span>{stages.length} CIG</span>
          </div>
          <p>Fase più avanzata documentata per ciascun CIG.</p>
          <div className="process-path">
            {stageOrder.map((key, i) => (
              <button
                type="button"
                key={key}
                className="process-stage"
                data-stage={key}
                aria-pressed={stage === key}
                onClick={() => update("stato", stage === key ? "all" : key)}
              >
                <span aria-hidden="true">{i + 1}</span>
                {stageLabels[key]}
                <span className="process-rail" aria-hidden="true">
                  <i
                    style={{
                      width:
                        (count(key) / Math.max(stages.length, 1)) * 100 + "%",
                    }}
                  />
                </span>
                <strong>{count(key)}</strong>
              </button>
            ))}
          </div>
          <div className="process-others">
            {exceptions
              .filter((key) => count(key) || stage === key)
              .map((key) => (
                <button
                  type="button"
                  key={key}
                  aria-pressed={stage === key}
                  onClick={() => update("stato", stage === key ? "all" : key)}
                >
                  {stageLabels[key]} <strong>{count(key)}</strong>
                </button>
              ))}
          </div>
        </section>
      </div>
      <div className="observation-foot">
        {!expanded && selected === "all" && (
          <div
            className="process-highlights"
            role="group"
            aria-label="Passaggi frequenti"
          >
            {(["diretti", "varianti", "proroghe", "liquidazioni"] as const).map(
              (key) => {
                const n = rows.filter((row) => hasEvidence(row, key)).length;
                return (
                  n > 0 && (
                    <button
                      type="button"
                      key={key}
                      onClick={() => selectEvent(key)}
                    >
                      {key === "proroghe" ? "Proroghe" : filters[key]}{" "}
                      <strong>{n}</strong>
                    </button>
                  )
                );
              },
            )}
          </div>
        )}
        <button
          ref={reveal}
          type="button"
          aria-expanded={expanded}
          aria-controls="observation-groups"
          onClick={() => expand(!expanded)}
        >
          Tutti i passaggi <ChevronDown size={16} aria-hidden="true" />
        </button>
      </div>
      <div id="observation-groups" hidden={!expanded}>
        <p className="observation-method">
          Passaggi documentati per {rows.length} CIG, anche nelle fasi
          precedenti. Lo stesso CIG può comparire più volte.
        </p>
        <div className="observation-groups">
          {groups.map(([group, keys]) => (
            <section key={group}>
              <h3>{group}</h3>
              {keys.map((key) => {
                const denominator =
                  key === "diretti"
                    ? known
                    : key === "un-offerente"
                      ? openTenders
                      : 0;
                return (
                  <button
                    type="button"
                    key={key}
                    onClick={() => selectEvent(key)}
                    aria-pressed={selected === key}
                  >
                    {filters[key]}
                    <strong>
                      {rows.filter((row) => hasEvidence(row, key)).length}
                      {denominator ? " su " + denominator : ""}
                    </strong>
                  </button>
                );
              })}
            </section>
          ))}
        </div>
        <div className="observation-method">
          <details className="method">
            <summary>Come contiamo le fasi</summary>
            <p>
              La programmazione include gli investimenti collegati tramite CUP.
              Il confronto sugli affidamenti diretti include adesioni e
              affidamenti in house tra le procedure note. Per calcolare quante
              gare aperte hanno avuto un solo offerente consideriamo quelle con
              un numero di partecipanti noto.
            </p>
          </details>
          <p>
            Zero: nessun riscontro nei dati consultati. Una proroga prevista può
            non essere stata usata. Non misura la regolarità del Comune.
          </p>
        </div>
      </div>
    </section>
  );
}
