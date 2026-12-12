import { useState } from "react";
import { ArrowDownRight, ChevronDown, X } from "lucide-react";
import {
  filters,
  hasEvidence,
  isFilter,
  type EvidenceFilter,
  type Journey,
} from "@/lib/contractJourney";
import { formatDate } from "./contractValues";
import "./contractJourney.css";

const overview = [
  ["diretti", "Affidamenti diretti"],
  ["aggiudicata", "Aggiudicazioni"],
  ["esecuzione", "Riscontri di esecuzione"],
  ["chiusura", "Riscontri di chiusura"],
] as const;
const municipalOverview = [
  ["affidamenti", "Affidamenti nell’Albo"],
  ["liquidazioni", "Liquidazioni"],
  ["proroghe", "Proroghe tecniche"],
  ["fonti", "Anche in ANAC"],
] as const;
const groups: [string, EvidenceFilter[]][] = [
  [
    "Preparazione e scelta",
    [
      "programma",
      "progetto",
      "procedura",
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
      "affidamenti",
      "aggiudicata",
      "esiti",
      "interrotta",
      "senza-esito",
      "criterio",
      "importi",
      "stipula",
      "fonti",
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
      <a href="https://dati.anticorruzione.it/opendata">ANAC</a> per CIG, con
      date e importi selezionati. Aggiudicazioni acquisite il{" "}
      {formatDate(awardsAt)}, esecuzione il {formatDate(executionAt)}. Estratti
      ANAC distribuiti con licenza{" "}
      <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.it">
        CC BY-SA 4.0
      </a>
      .
    </p>
  );
}

type Props = {
  rows: Journey[];
  municipal?: boolean;
  onExample?: () => void;
  years: string[];
  year: string;
  selected: string;
  onYear: (year: string) => void;
  onSelect: (key: string) => void;
  awardsAt: string;
  executionAt: string;
};

export function ContractObserver({
  rows,
  municipal,
  onExample,
  years,
  year,
  selected,
  onYear,
  onSelect,
  awardsAt,
  executionAt,
}: Props) {
  const metrics = municipal ? municipalOverview : overview;
  const [expanded, expand] = useState(false);
  const known = rows.filter((row) => row.method).length;
  const openTenders = rows.filter(
    (row) => hasEvidence(row, "aperta") && row.tenderers != null,
  ).length;
  const count = (key: EvidenceFilter) =>
    rows.filter((row) => hasEvidence(row, key)).length;
  const select = (key: EvidenceFilter) =>
    onSelect(key === selected ? "all" : key);
  return (
    <section className="journey-observer" aria-labelledby="observation-title">
      <div className="observation-head">
        <h2 id="observation-title">
          {municipal ? "Cosa emerge dagli atti?" : "Come procede Lamezia?"}
        </h2>
        <label>
          {municipal ? "Ultimo atto dell’Albo" : "Pubblicazione ANAC"}
          <select value={year} onChange={(e) => onYear(e.target.value)}>
            <option value="all">Tutti gli anni</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y === "senza-data" ? "Senza data" : y}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="observation-metrics">
        {metrics.map(([key, label]) => {
          const total = key === "diretti" ? known : rows.length;
          const n = count(key);
          return (
            <button
              type="button"
              key={key}
              aria-pressed={key === selected}
              disabled={!total && selected !== key}
              onClick={() => select(key)}
            >
              <span>
                {label} <ArrowDownRight aria-hidden="true" size={16} />
              </span>
              <span>
                <strong>{total ? n : "—"}</strong>
                {total > 0 && (
                  <>
                    {" "}
                    su {total} {key === "diretti" ? "con modalità ANAC" : "CIG"}
                  </>
                )}
              </span>
              <span aria-hidden="true">
                <i style={{ width: total ? (100 * n) / total + "%" : "0%" }} />
              </span>
            </button>
          );
        })}
      </div>
      <div className="observation-foot">
        {onExample ? (
          <button type="button" className="text-left" onClick={onExample}>
            Segui un caso · Calabria Food &amp; Tourism Academy{" "}
            <ArrowDownRight aria-hidden="true" size={16} />
          </button>
        ) : (
          <p>Seleziona un numero per vedere i CIG corrispondenti.</p>
        )}
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="observation-groups"
          onClick={() => expand(!expanded)}
        >
          {expanded ? "Chiudi dettaglio" : "Esplora tutte le fasi"}{" "}
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      </div>
      <div id="observation-groups" hidden={!expanded}>
        <div className="observation-groups">
          {groups.map(([group, keys]) => (
            <section key={group}>
              <h3>{group}</h3>
              {keys
                .filter((key) => !metrics.some(([k]) => k === key))
                .map((key) => (
                  <button
                    type="button"
                    key={key}
                    onClick={() => select(key)}
                    aria-pressed={selected === key}
                  >
                    {filters[key]}
                    <strong>
                      {count(key)}
                      {key === "un-offerente" && openTenders > 0
                        ? " su " + openTenders
                        : ""}
                    </strong>
                  </button>
                ))}
            </section>
          ))}
        </div>
        <div className="observation-method">
          <p>
            Contiamo una volta ogni CIG tra i {rows.length} selezionati prima
            del filtro per fase. Per la programmazione includiamo anche gli
            investimenti collegati tramite CUP. Gli affidamenti diretti
            comprendono adesioni e affidamenti in house classificati così da
            ANAC.
          </p>
          <p>
            Per le gare aperte con un solo offerente il confronto include solo
            quelle con un numero di offerenti noto. I riscontri di urgenza
            riguardano le consegne documentate nelle determine esaminate. Una
            proroga prevista come opzione non prova che sia stata esercitata.
          </p>
          <p>
            {municipal
              ? "L’anno si riferisce all’ultimo atto collegato al CIG. Le liquidazioni non provano l’effettivo pagamento."
              : "L’anno si riferisce alla pubblicazione ANAC del CIG."}{" "}
            Sono presenti anche procedure di anni precedenti aggiornate di
            recente. La copertura varia nel tempo. Un conteggio pari a zero
            significa che qui non abbiamo trovato riscontri. Non misura la
            regolarità o il rendimento del Comune.
          </p>
          <SourceCredit awardsAt={awardsAt} executionAt={executionAt} />
        </div>
      </div>
      {isFilter(selected) && (
        <div className="observation-selected">
          <button
            type="button"
            onClick={() => onSelect("all")}
            aria-label={"Rimuovi filtro " + filters[selected]}
          >
            {filters[selected]} <X size={15} aria-hidden="true" />
          </button>
          <span role="status">
            {count(selected)} di {rows.length} CIG
          </span>
        </div>
      )}
    </section>
  );
}
