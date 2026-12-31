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
import { findPublication, isPersonal, publicationHref, publicationId } from "@/lib/alboRegister";
import { JCITYGOV_ALBO_OFFICIAL_URL } from "@/lib/jcitygovAlboSnapshot";
import { formatDate, formatEuro } from "./contractValues";
import "./contractJourney.css";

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
// Only link a public register row when both projections identify the same
// municipal publication. A numbered label is not sufficient by itself.
function municipalPublicationHref(event: JourneyEvent, cig: string, journey: Journey) {
  if (event.url !== JCITYGOV_ALBO_OFFICIAL_URL || event.context || !event.date)
    return null;
  const number = /^Albo (\d{4}\/\d+)$/.exec(event.source)?.[1];
  if (!number) return null;
  const record = findPublication(publicationId(number));
  if (!record || record.source !== "jcitygov" || isPersonal(record) || record.cig !== cig ||
      (record.act?.date !== event.date && record.start !== event.date))
    return null;
  const references = (journey.acts ?? []).filter((act) =>
    act.provider === "jcitygov" && act.number === number);
  if (references.length !== 1 || references[0].date !== event.date ||
      references[0].published !== record.start || references[0].expires !== record.end)
    return null;
  return publicationHref(record);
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
  const publication = municipalPublicationHref(event, cig, journey);
  const isOfficialListing = href === JCITYGOV_ALBO_OFFICIAL_URL;
  const phase = phaseKeys
    .filter((k) => eventInPhase(event, k))
    .map((k) => phaseName[k])
    .join(" · ");
  const awarded =
    !!event.archive && event.kinds.includes("award");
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
              <span>Imprese offerenti · {journey.tenderers}</span>
            )}
          </div>
        )}
        {event.kinds.includes("publication") &&
          journey.deadline &&
          !isDirect(journey) && (
            <p>
              Termine per le offerte · {formatDate(journey.deadline, "short")}
            </p>
          )}
        <div className="journey-links">
          {publication && <Link href={publication}>{event.source}</Link>}
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer"
              aria-label={publication ? "Albo ufficiale · " + event.source.slice(5) : undefined}>
              {publication ? "Albo ufficiale" : event.source + (isOfficialListing ? " · elenco ufficiale" : "")}
              <ArrowUpRight aria-hidden="true" size={14} />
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
  const [early, setEarly] = useState(false);
  const initial = journey.events.filter(
    (event) =>
      eventInPhase(event, "programma") ||
      eventInPhase(event, "progetto") ||
      eventInPhase(event, "procedura"),
  );
  const groups = phaseKeys.map((key) => ({
    key,
    events: journey.events.filter((event) => eventInPhase(event, key)),
  }));
  const active = selected ? groups.find((g) => g.key === selected) : null;
  const events = early ? initial : (active?.events ?? journey.events);
  const stopped = isCancelled(journey);
  const downstream = selected === "esecuzione" || selected === "chiusura";
  const guide = selected && guidance[selected];
  const flip = (key: Phase) => {
    setEarly(false);
    setSelected(key === selected ? null : key);
  };
  const showAll = () => {
    setSelected(null);
    setEarly(false);
  };
  const complete = !selected && !early;
  return (
    <section
      id="timeline-contratto"
      data-tour="contract-timeline"
      className="contract-trail scroll-mt-24"
      aria-labelledby="journey-title"
    >
      <div className="journey-header">
        <h2 id="journey-title">Le fasi del contratto</h2>
        <div className="civic-switch" role="group" aria-label="Quali fasi mostrare">
          <button
            type="button"
            aria-pressed={early}
            aria-controls="journey-events"
            onClick={() => {
              setSelected(null);
              setEarly(!early);
            }}
          >
            Fasi iniziali
          </button>
          <button
            type="button"
            aria-pressed={complete}
            aria-controls="journey-events"
            onClick={showAll}
          >
            <List aria-hidden="true" size={16} />
            Tutta la storia
          </button>
        </div>
      </div>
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
      {early ? (
        <p className="journey-intro">
          Programmazione, progetto e scelta dell’operatore. Il CIG da solo non
          documenta la decisione di contrarre.
        </p>
      ) : guide ? (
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
                ? "Affidamento diretto? Cerca decisione, motivazioni, prezzo e verifiche sull’operatore. Non dare per scontata una gara con più offerte."
                : guide.guide}
          </p>
        </div>
      ) : (
        <p className="journey-intro">
          Scegli una fase. Un riscontro mancante può dipendere dalle fonti o dal
          tipo di procedura.
        </p>
      )}
      {journey.withheld && (
        <p className="journey-warning">
          Alcuni dati delle fonti non sono concordi. Abbiamo escluso i passaggi
          incerti dalla ricostruzione.
        </p>
      )}
      {journey.project &&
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
          <h3>
            {early
              ? "Dalla programmazione alla scelta"
              : selected
                ? phaseName[selected]
                : "Cronologia"}
          </h3>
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
            {stopped && downstream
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
