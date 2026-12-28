import {
  CheckCircle2,
  ChevronDown,
  CircleDashed,
  ExternalLink,
  FileSearch,
} from "lucide-react";

import {
  performance2024ProcessEvents,
  type PerformanceProcessEvent,
} from "@/data/performanceProcessChain";

const STAGE_LABEL: Record<PerformanceProcessEvent["stage"], string> = {
  "plan-approval": "Piano approvato",
  "intermediate-monitoring": "Controllo a metà percorso",
  "final-monitoring": "Controllo finale",
  "reporting-consultation": "Relazione in consultazione",
  "oiv-validation": "Validazione OIV",
  "giunta-approval": "Approvazione della Giunta",
  "permanent-publication": "Pubblicazione permanente",
};

const STATUS = {
  "metadata-indexed": { label: "Solo nel registro ufficiale", Icon: FileSearch },
  "indexed-page-verified": { label: "Pagine controllate", Icon: CheckCircle2 },
  "pending-document": { label: "Documento non ancora trovato", Icon: CircleDashed },
} as const;

function formatDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

export function PerformanceProcessChainPanel() {
  return (
    <section className="ris-part" aria-labelledby="ris-percorso">
      <h2 id="ris-percorso">A che punto è il ciclo 2024</h2>
      <p className="ris-note">
        Un passaggio senza documento non equivale a un esito negativo.
      </p>
      <ol className="ris-list ris-chain" aria-label="Passaggi del ciclo 2024">
        {performance2024ProcessEvents.map((event) => (
          <li key={event.id} data-status={event.evidenceStatus}>
            {event.officialUrl ? (
              <details>
                <summary>
                  <StageName event={event} />
                  <ChevronDown aria-hidden="true" />
                </summary>
                <div className="ris-more">
                  <p>{event.note}</p>
                  <small>{event.sourceLocator}</small>
                  <a
                    href={event.officialUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    Fonte ufficiale
                    <span className="sr-only">: {event.title}</span>
                    <ExternalLink aria-hidden="true" />
                  </a>
                </div>
              </details>
            ) : (
              <StageName event={event} />
            )}
          </li>
        ))}
      </ol>
      <p className="ris-note">
        Il Comune ha annunciato gli ultimi tre passaggi il 14 ottobre 2025.
      </p>
    </section>
  );
}

function StageName({ event }: { event: PerformanceProcessEvent }) {
  const { label, Icon } = STATUS[event.evidenceStatus];
  return (
    <span className="ris-stage">
      <Icon aria-hidden="true" />
      <span className="ris-name">
        <h3>{STAGE_LABEL[event.stage]}</h3>
        <small>
          {[event.date && formatDate(event.date), label]
            .filter(Boolean)
            .join(" · ")}
        </small>
      </span>
    </span>
  );
}
