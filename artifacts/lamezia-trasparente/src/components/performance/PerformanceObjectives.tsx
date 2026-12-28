import { Check, ChevronDown, ExternalLink, Minus } from "lucide-react";

import {
  deriveWeightedPhaseProgress,
  performanceObjectiveRecords,
  type PerformanceObjectivePhase,
  type PerformanceObjectiveRecord,
} from "@/data/performanceObjectiveRegistry";

const isDone = (phase: PerformanceObjectivePhase) =>
  phase.finalStatus === "completed";

/** Gli obiettivi con la pagina della fonte: prima il nome, poi quanto è stato fatto. */
export function PerformanceObjectives() {
  return (
    <section className="ris-part" aria-labelledby="ris-obiettivi">
      <h2 id="ris-obiettivi">
        Primi {performanceObjectiveRecords.length} obiettivi verificati
      </h2>
      <p className="ris-note">
        Situazione al 31 dicembre 2024. L’elenco del Comune è più lungo.
      </p>
      <p className="ris-note">
        Il calcolo è nostro: non è il valore ufficiale, un voto o una
        validazione OIV.
      </p>
      <ul className="ris-list">
        {performanceObjectiveRecords.map((objective) => (
          <ObjectiveRow key={objective.id} objective={objective} />
        ))}
      </ul>
    </section>
  );
}

function ObjectiveRow({ objective }: { objective: PerformanceObjectiveRecord }) {
  const progress = deriveWeightedPhaseProgress(objective);
  const { phases, title, shortTitle = title } = objective;
  const done = phases.filter(isDone).length;
  const missing = phases.filter((phase) => !isDone(phase));

  return (
    <li>
      <details>
        <summary>
          <span className="ris-name">
            <h3>{shortTitle}</h3>
            {objective.office ? <small>{objective.office}</small> : null}
          </span>
          <strong className="ris-value">
            {progress === null ? "—" : `${progress}%`}
          </strong>
          <ChevronDown aria-hidden="true" />
          <span className="ris-bar" aria-hidden="true">
            <i style={{ width: `${progress ?? 0}%` }} />
          </span>
          <small className="ris-steps">
            {done} fasi su {phases.length} concluse
            {missing.length > 0
              ? `. Non conclusa: ${missing.map((phase) => phase.title.toLowerCase()).join(", ")}`
              : ""}
          </small>
        </summary>
        <div className="ris-more">
          {shortTitle !== title ? <p>{title}</p> : null}
          {objective.responsible ? (
            <p>Responsabile: {objective.responsible}</p>
          ) : null}
          <ol aria-label={`Fasi di ${shortTitle}`}>
            {phases.map((phase) => (
              <li key={phase.id}>
                {isDone(phase) ? (
                  <Check aria-hidden="true" className="text-success" />
                ) : (
                  <Minus aria-hidden="true" />
                )}
                <span>
                  {phase.title}
                  <small>
                    peso {phase.weightPercent ?? "—"}% · finale{" "}
                    {phase.finalProgressPercent ?? "—"}% · {phase.sourceLocator}
                  </small>
                  {phase.expectedResult ? (
                    <small>Risultato atteso: {phase.expectedResult}</small>
                  ) : null}
                </span>
              </li>
            ))}
          </ol>
          {objective.evidenceUrl ? (
            <a
              href={objective.evidenceUrl}
              target="_blank"
              rel="noreferrer noopener"
            >
              Apri il PDF · {objective.sourceLocator}
              <ExternalLink aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </details>
    </li>
  );
}
