import { useState } from "react";
import { Link } from "wouter";
import {
  ArrowUpRight,
  CalendarRange,
  ClipboardList,
  FileSearch,
  PencilRuler,
  HardHat,
  ScrollText,
  List,
  type LucideIcon,
} from "lucide-react";
import {
  eventInPhase,
  eventTitle,
  isCancelled,
  isDirect,
  phaseKeys,
  phaseName,
  type Journey,
  type JourneyEvent,
  type Phase,
} from "@/lib/contractJourney";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { bdncpUrlForCig } from "@/lib/bdncp";
import { formatDate, formatEuro } from "./contractValues";
import "./contractJourney.css";
import "./municipalRecord.css";

const guidance: Record<
  Phase,
  { icon: LucideIcon; question: string; guide: string }
> = {
  programma: {
    icon: CalendarRange,
    question: "Perché il Comune ha previsto questa spesa?",
    guide:
      "Cerca il fabbisogno, le priorità e le risorse negli atti di indirizzo e, quando previsto, nel programma triennale. Il CUP identifica l’investimento, che può avere più affidamenti. Se trovi proroghe o urgenze, verifica le ragioni e se si ripetono.",
  },
  progetto: {
    icon: PencilRuler,
    question: "Cosa si vuole realizzare, con quali tempi e costi?",
    guide:
      "Il progetto o il capitolato descrive la prestazione. Confronta il quadro economico e il cronoprogramma con le successive modifiche.",
  },
  procedura: {
    icon: ClipboardList,
    question: "Come viene scelto l’operatore?",
    guide:
      "La decisione di contrarre, gli eventuali inviti o il bando e i verbali aiutano a ricostruire criteri, offerte, valutazioni e controlli sui requisiti.",
  },
  esito: {
    icon: ScrollText,
    question: "Qual è l’esito e cosa è stato sottoscritto?",
    guide:
      "Confronta l’atto di affidamento o di aggiudicazione con la stipula. Cerca il contraente, le verifiche e le condizioni economiche. La comunicazione dell’esito può avere una data diversa.",
  },
  esecuzione: {
    icon: HardHat,
    question: "Chi esegue il contratto e cosa cambia in corso d’opera?",
    guide:
      "Cerca consegna, stati di avanzamento (SAL), controlli, subappalti autorizzati e altri subaffidamenti, varianti motivate, eventuali sospensioni, contestazioni e rimedi. La liquidazione di una fattura da sola non prova il pagamento.",
  },
  chiusura: {
    icon: FileSearch,
    question: "Cosa è stato consegnato e verificato?",
    guide:
      "L’ultimazione, il collaudo o la verifica di conformità e il saldo sono passaggi distinti. Un certificato può riguardare solo una parte delle opere.",
  },
};
function sourceHref(event: JourneyEvent, cig: string) {
  const href = event.url;
  if (href?.startsWith("/data/public/albo/documents/"))
    return withPublicBasePath(href as `/${string}`);
  if (href?.startsWith("https://")) return href;
  return event.archive ? bdncpUrlForCig(cig) : null;
}
function EventLine({
  event,
  cig,
  journey,
}: {
  event: JourneyEvent;
  cig: string;
  journey: Journey;
}) {
  const href = sourceHref(event, cig);
  const phase = phaseKeys
    .filter((k) => eventInPhase(event, k))
    .map((k) => phaseName[k])
    .join(" · ");
  const awarded =
    event.source === "ANAC · Aggiudicazioni" && event.kinds.includes("award");
  return (
    <li className="journey-event">
      {event.date ? (
        <time dateTime={event.date}>{formatDate(event.date, "short")}</time>
      ) : (
        <span>Data assente</span>
      )}
      <i aria-hidden="true" />
      <div>
        <span className="journey-tag">
          {event.context ? "Contesto dell’investimento" : phase || "Altri atti"}
        </span>
        <h3>{eventTitle(event)}</h3>
        {event.note && <p>{event.note}</p>}
        {awarded && (
          <div className="journey-terms">
            {journey.awardAmount != null && (
              <strong>{formatEuro(journey.awardAmount)}</strong>
            )}
            {journey.criterion && <span>{journey.criterion}</span>}
            {journey.tenderers != null && (
              <span>
                Imprese offerenti indicate da ANAC · {journey.tenderers}
              </span>
            )}
          </div>
        )}
        {event.kinds.includes("publication") &&
          journey.deadline &&
          !isDirect(journey) && (
            <p>
              Termine per le offerte riportato da ANAC ·{" "}
              {formatDate(journey.deadline, "short")}
            </p>
          )}
        <div className="journey-links">
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {event.source} <ArrowUpRight aria-hidden="true" size={14} />
            </a>
          ) : (
            <span>{event.source} · Solo riferimento</span>
          )}
          {event.archive && (
            <a
              href={event.archive}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={"Archivio ZIP originale per " + eventTitle(event)}
            >
              Dati originali (ZIP)
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

export function ContractTrail({
  cig,
  journey,
}: {
  cig: string;
  journey: Journey;
}) {
  const [selected, setSelected] = useState<Phase | null>(null);
  const [source, setSource] = useState<"all" | "albo" | "anac">("all");
  const bySource = {
    all: journey.events,
    albo: journey.events.filter((event) => event.source.startsWith("Albo ")),
    anac: journey.events.filter((event) => event.source.startsWith("ANAC")),
  };
  const filtered = bySource[source];
  const groups = phaseKeys.map((key) => ({
    key,
    events: filtered.filter((event) => eventInPhase(event, key)),
  }));
  const active = selected ? groups.find((g) => g.key === selected) : null;
  const events = active?.events ?? filtered;
  const stopped = isCancelled(journey);
  const downstream = selected === "esecuzione" || selected === "chiusura";
  const guide = selected && guidance[selected];
  const flip = (key: Phase) => setSelected(key === selected ? null : key);
  const showAll = () => {
    setSource("all");
    setSelected(null);
  };
  const complete = !selected && source === "all";
  return (
    <section
      id="timeline-contratto"
      data-tour="contract-timeline"
      className="contract-trail scroll-mt-24"
      aria-labelledby="journey-title"
    >
      <div className="journey-header">
        <h2 id="journey-title">Le fasi del contratto</h2>
        <button type="button" aria-pressed={complete} onClick={showAll}>
          <List aria-hidden="true" size={16} />
          Tutta la storia
        </button>
      </div>
      {bySource.albo.length > 0 &&
        bySource.albo.length < journey.events.length && (
          <div
            className="journey-source"
            role="group"
            aria-label="Filtra la storia per fonte"
          >
            {(["all", "albo", "anac"] as const).map(
              (key) =>
                bySource[key].length > 0 && (
                  <button
                    type="button"
                    key={key}
                    aria-pressed={source === key}
                    aria-controls="journey-events"
                    onClick={() => setSource(key)}
                  >
                    {key === "all"
                      ? "Tutte le fonti"
                      : key === "albo"
                        ? "Solo Albo"
                        : "Solo ANAC"}
                    <span>{bySource[key].length}</span>
                  </button>
                ),
            )}
          </div>
        )}
      <div
        className="journey-steps"
        role="group"
        aria-label="Filtra la storia per fase"
      >
        {groups.map(({ key, events: items }) => {
          const Icon = guidance[key].icon;
          const missing =
            stopped && (key === "esecuzione" || key === "chiusura")
              ? "Non attesa"
              : "Senza riscontri";
          const contextOnly = items.length > 0 && items.every((e) => e.context);
          return (
            <button
              type="button"
              key={key}
              aria-pressed={key === selected}
              aria-controls="journey-events"
              data-present={items.length > 0}
              onClick={() => flip(key)}
            >
              <span>
                <Icon size={20} aria-hidden="true" />
              </span>
              <strong>{phaseName[key]}</strong>
              <small>
                {contextOnly
                  ? "Solo contesto"
                  : items.length
                    ? items.length +
                      (items.length === 1 ? " riscontro" : " riscontri")
                    : missing}
              </small>
            </button>
          );
        })}
      </div>
      {guide ? (
        <div className="journey-guidance">
          <h3>
            {stopped && downstream
              ? "La procedura non ha portato a un’aggiudicazione"
              : guide.question}
          </h3>
          <p>
            {stopped && downstream
              ? "Per questo esito non ci aspettiamo gli atti di un contratto in esecuzione."
              : selected === "procedura" && isDirect(journey)
                ? "Per un affidamento diretto cerca la decisione, le ragioni della scelta, il prezzo e le verifiche sull’operatore. Non presupporre una gara con più offerte."
                : guide.guide}
          </p>
        </div>
      ) : (
        <p className="journey-intro">
          Scegli una fase per capire quali atti cercare. Le fasi non seguono
          sempre lo stesso ordine. Un riscontro mancante può dipendere dalle
          fonti disponibili o dal tipo di procedura.
        </p>
      )}
      {journey.withheld && (
        <p className="journey-warning">
          Alcuni dati delle fonti non sono concordi. Abbiamo escluso i passaggi
          incerti dalla ricostruzione.
        </p>
      )}
      {source === "all" &&
        journey.project &&
        (!selected || selected === "programma" || selected === "progetto") && (
          <Link
            className="journey-project"
            href={"/pnrr/" + journey.project.cup}
          >
            Progetto PNRR · {journey.project.title}{" "}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        )}
      <div id="journey-events">
        <div className="journey-group-label">
          <h3>{selected ? phaseName[selected] : "Cronologia"}</h3>
          <span role="status">
            {events.length} {events.length === 1 ? "riscontro" : "riscontri"}
          </span>
        </div>
        {events.length > 0 ? (
          <ol aria-label="Riscontri in ordine di data">
            {events.map((event, i) => (
              <EventLine
                event={event}
                key={[selected, event.date, event.source, i].join("-")}
                cig={cig}
                journey={journey}
              />
            ))}
          </ol>
        ) : (
          <p className="journey-intro">
            {source !== "all"
              ? "Nessun riscontro per questa fase nella fonte selezionata. Prova a consultare tutte le fonti."
              : stopped && downstream
                ? "Nessun passaggio successivo risulta nelle fonti."
                : "Non abbiamo collegato atti per questa fase. Potrebbe non essere prevista o non essere visibile nei dati raccolti."}
          </p>
        )}
      </div>
      {!complete && (
        <button className="journey-all" type="button" onClick={showAll}>
          Mostra tutta la cronologia
        </button>
      )}
    </section>
  );
}
