import { ChevronDown, ExternalLink } from "lucide-react";

import {
  performanceSourceDocuments,
  type PerformanceSourceDocument,
} from "@/data/performanceObjectiveRegistry";

/** Che cosa è stato controllato davvero: tre livelli che non vanno confusi. */
const CHECKED: Record<PerformanceSourceDocument["acquisitionStatus"], string> = {
  "metadata-verified": "Controllati titolo e atto",
  "indexed-page-verified": "Controllato il testo delle pagine",
  "visual-page-verified": "Controllate le pagine a vista",
};

export function PerformanceSources() {
  return (
    <details className="ris-sources">
      <summary>
        <h2>{performanceSourceDocuments.length} documenti consultati</h2>
        <ChevronDown aria-hidden="true" />
      </summary>
      <p className="ris-note">
        Un obiettivo compare solo se la fonte ne indica la pagina.
      </p>
      <ul className="ris-list">
        {performanceSourceDocuments.map((source) => (
          <li key={source.id}>
            <h3>{source.title}</h3>
            <small>
              {CHECKED[source.acquisitionStatus]} ·{" "}
              {source.objectiveExtractionStatus === "pending"
                ? "obiettivi da estrarre"
                : "obiettivi estratti"}
            </small>
            {source.note ? <p>{source.note}</p> : null}
            <small>
              {[
                `Ciclo ${source.cycle}`,
                source.approvalAct &&
                source.sourceLocator.includes(source.approvalAct)
                  ? null
                  : source.approvalAct,
                source.responsibleOffice,
                source.sourceLocator,
              ]
                .filter(Boolean)
                .join(" · ")}
            </small>
            <a
              href={source.officialUrl}
              target="_blank"
              rel="noreferrer noopener"
            >
              Fonte ufficiale
              <span className="sr-only">: {source.title}</span>
              <ExternalLink aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
