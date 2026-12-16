import { Link } from "wouter";
import { ChevronDown } from "lucide-react";
import { bdncpUrlForCig } from "@/lib/bdncp";
import {
  eventInPhase,
  eventTitle,
  getJourney,
  isCancelled,
  phaseKeys,
  phaseName,
  sortEvents,
  type Journeys,
  type JourneyEvent,
} from "@/lib/contractJourney";
import { withPublicBasePath } from "@/lib/publicBasePath";
import type { ProjectSpending } from "@/lib/pnrrSpending";

const date = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Rome",
});
function day(value?: string | null) {
  return value && Number.isFinite(Date.parse(value))
    ? date.format(new Date(value))
    : "Data non disponibile";
}

function source(event: JourneyEvent, cig: string) {
  if (event.url?.startsWith("/data/public/albo/documents/"))
    return withPublicBasePath(event.url as `/${string}`);
  if (event.url?.startsWith("https://")) return event.url;
  return event.archive ? bdncpUrlForCig(cig) : null;
}

export function PnrrCivicFile({
  spending,
  journeys,
  registerDate,
}: {
  spending: ProjectSpending;
  journeys?: Journeys;
  registerDate?: string;
}) {
  if (spending.status !== "available" || !spending.contracts.length)
    return null;
  return (
    <section aria-labelledby="pnrr-civic-file" className="pnrr-file">
      <h2 id="pnrr-civic-file">Fascicolo civico · le fasi dei contratti</h2>
      <p>
        Registro del {day(registerDate)}. Apri un CIG per vedere date e fonti.
        Le fasi indicano quali passaggi sono citati nei documenti disponibili.
        L’ultimazione di un contratto non certifica il collaudo o l’apertura
        dell’opera.
      </p>
      {spending.contracts.map((contract) => {
        const journey = getJourney(contract, journeys);
        if (!journey) return null;
        const events = sortEvents(journey.events.filter((e) => !e.context));
        const phases = phaseKeys.filter((key) =>
          events.some((e) => eventInPhase(e, key)),
        );
        return (
          <details key={contract.cig}>
            <summary>
              <span>
                <strong>
                  {contract.type && contract.type + " · "}CIG {contract.cig}
                </strong>
                {isCancelled(journey) && <b> · {journey.outcome}</b>}
                <span className="block">{contract.title}</span>
                <span className="pnrr-file-phases">
                  {phases.map((key) => (
                    <span key={key}>{phaseName[key]}</span>
                  ))}
                </span>
              </span>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            {!events.length && (
              <p>Nessun passaggio specifico del CIG nel registro consultato.</p>
            )}
            <ol>
              {events.map((event, i) => {
                const href = source(event, contract.cig);
                return (
                  <li key={i} className="pnrr-expense-event">
                    <div>
                      {event.dateLabel && (
                        <span className="block">{event.dateLabel}</span>
                      )}
                      <time dateTime={event.date || undefined}>
                        {day(event.date)}
                      </time>
                    </div>
                    <div>
                      <strong>{eventTitle(event)}</strong>
                      {event.note && <p>{event.note}</p>}
                      <div>
                        {href ? (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {event.source}
                          </a>
                        ) : (
                          <span>{event.source} · Solo riferimento</span>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
            <Link href={"/contratti/" + contract.id}>
              Scheda completa del CIG {contract.cig}
            </Link>
          </details>
        );
      })}
    </section>
  );
}
