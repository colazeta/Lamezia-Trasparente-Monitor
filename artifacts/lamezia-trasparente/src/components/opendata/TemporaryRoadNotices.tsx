import { ExternalLink } from "lucide-react";

const alboRoot = "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca";
const alboIndex = `${alboRoot}/igrid/4531/3713`;
const romeDay = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome",
  year: "numeric", month: "2-digit", day: "2-digit" });

const notices = [
  {
    number: "313/2026",
    detailId: "287712",
    checked: "2026-12-06",
    month: "8 dicembre 2026",
    starts: "2026-12-08",
    ends: "2026-12-08",
    publicationEnds: "2026-12-11",
    place: "Corso Giovanni Nicotera e piazza Ardito",
    hours: "Dalle 17:00 a fine manifestazione",
    description: "Divieto di circolazione e di sosta con rimozione in corso Giovanni Nicotera, da via Carducci a piazza Ardito, e in piazza Ardito. Il dispositivo indica anche le deviazioni e le eccezioni.",
  },
  {
    number: "324/2026",
    detailId: "288743",
    checked: "2026-12-06",
    month: "9–23 dicembre 2026",
    starts: "2026-12-09",
    ends: "2026-12-23",
    publicationEnds: "2026-12-17",
    place: "Via delle Terme",
    hours: "07:00–18:00",
    description: "Senso unico alternato con semaforo o movieri dalla rotatoria di via Martiri di Nassiriya all’incrocio con via G. Rohlfs.",
    publicationNote: "Il periodo di pubblicazione all’Albo termina il 17 dicembre; la misura è prevista fino al 23.",
  },
] as const;

const marketNoticeUrl = "https://comune.lamezia-terme.cz.it/it/news/2090550";

function MarketScheduleNotice() {
  return (
    <section aria-labelledby="market-schedule-notice" className="mt-4 rounded-md border border-card-border p-3">
      <h3 id="market-schedule-notice" className="break-words text-sm font-bold text-foreground">
        Mercato di via Cataldi/Vercillo: anticipato a lunedì 7 dicembre
      </h3>
      <p className="mt-1 break-words text-sm text-muted-foreground">
        Il mercato del martedì, nella Nuova area Pino Cosentino, si tiene
        {" "}<time dateTime="2026-12-07">lunedì 7 dicembre 2026</time> anziché martedì 8.
      </p>
      <a className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        href={marketNoticeUrl}>
        Avviso del Comune sul mercato (ordinanza 308/2026)
        <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </section>
  );
}

export function TemporaryRoadNotices({ now = new Date() }: { now?: Date } = {}) {
  const today = romeDay.format(now);
  const items = notices.filter((item) => item.checked <= today && today <= item.ends);
  const showMarket = today === "2026-12-07";
  if (!items.length && !showMarket) return null;
  return (
    <div className="mt-4 border-t border-card-border pt-3">
      {showMarket && <MarketScheduleNotice />}
      {items.length > 0 && <div className={showMarket ? "mt-4" : undefined}>
      <h3 className="text-sm font-bold text-foreground">Viabilità temporanea</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Avvisi selezionati dall’Albo comunale, non una mappa del traffico in tempo reale. Orari locali.
        Verifica eventuali rettifiche e la segnaletica sul posto.
      </p>
      <ul className="mt-2 space-y-3">
        {items.map((item) => {
          const canLinkToNotice = today <= item.publicationEnds;
          return (
            <li key={item.number} className="min-w-0 rounded-md border border-card-border p-3">
              <h4 className="break-words text-sm font-bold text-foreground">{item.place}</h4>
              <p className="mt-1 break-words text-sm text-muted-foreground">
                <time dateTime={item.starts}>{item.month}</time> · {item.hours}
              </p>
              <p className="mt-1 break-words text-sm text-muted-foreground">{item.description}</p>
              {"publicationNote" in item && (
                <p className="mt-1 text-xs text-muted-foreground">{item.publicationNote}</p>
              )}
              <a className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                href={canLinkToNotice ? `${alboRoot}/display/${item.detailId}?p_p_state=pop_up` : alboIndex}>
                {canLinkToNotice ? `Ordinanza comunale ${item.number}` : `Albo comunale (rif. ${item.number})`}
                <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
              </a>
            </li>
          );
        })}
      </ul>
      </div>}
    </div>
  );
}
