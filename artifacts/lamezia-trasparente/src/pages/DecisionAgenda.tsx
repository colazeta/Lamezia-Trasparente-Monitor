import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Clock, X } from "lucide-react";
import { civilDayKey } from "@/components/civic/CivicDateStamp";
import {
  formatSessionDate,
  officialSessionDate,
  SessionTime,
} from "@/components/launch/UpcomingSessions";
import { labelForMonth } from "@/components/launch/SessionsCalendar";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  knownSessionStatus,
  type CouncilSessionV0,
} from "@/data/councilSessionV0";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { shortSessionTitle } from "@/lib/sessionTitle";

const weekday = new Intl.DateTimeFormat("it-IT", {
  weekday: "long",
  timeZone: "UTC",
});
const month = new Intl.DateTimeFormat("it-IT", {
  month: "short",
  timeZone: "UTC",
});

// Match the reviewed wording exactly. A correction invalidates its short
// heading automatically. New points always work without a hand-written title.
const titles = new Map([
  [
    "Mozione prot. n. 86534: messa in sicurezza di via Raul Morelli, prevenzione degli allagamenti e raccolta delle acque meteoriche.",
    "Prevenire gli allagamenti in via Raul Morelli",
  ],
  [
    "Mozione prot. n. 91829: partecipazione all’avviso regionale DGR 605/2026 sulla portualità turistica per un approdo leggero e un punto di alaggio e varo sul litorale lametino.",
    "Approdo turistico sul litorale lametino",
  ],
  [
    "Interrogazione prot. n. 81741: sicurezza, manutenzione, agibilità e gestione del campetto polivalente di Sant’Eufemia in via delle Nazioni.",
    "Il campetto di Sant’Eufemia",
  ],
  [
    "Comunicazioni del Presidente del Consiglio, comprese quelle sull’intervenuta approvazione dei verbali del 9 e 12 ottobre e del 3 e 19 novembre 2026.",
    "Comunicazioni del presidente del Consiglio",
  ],
  [
    "Consulta comunale giovanile: comunicazione e presa d’atto delle designazioni dei gruppi consiliari.",
    "Designazioni per la Consulta comunale giovanile",
  ],
  [
    "Proposta n. 2791: conferma per il 2027 dell’aliquota 2026 dell’addizionale comunale all’IRPEF.",
    "Addizionale comunale IRPEF per il 2027",
  ],
  [
    "Esame della proposta di deliberazione di Consiglio comunale n. 2807 del 14 dicembre 2026: approvazione del Regolamento delle sanzioni pecuniarie amministrative in materia edilizia e paesaggistica previste dal D.P.R. n. 380/2001 e ss.mm.ii.",
    "Regolamento sulle sanzioni in materia edilizia e paesaggistica",
  ],
]);

function preview(point: string) {
  const title = titles.get(point);
  if (title) return title;
  const words = point.trim().split(/\s+/);
  return words.length > 13 ? words.slice(0, 13).join(" ") + "…" : point;
}

type Entry = { record: CouncilSessionV0; date: string; shared: boolean };

export function calendarDays(
  records: readonly CouncilSessionV0[],
  now: number,
) {
  const dates = new Map<string, Set<string>>();
  const groups = new Map<string, Entry[]>();
  const today = civilDayKey(new Date(now).toISOString())!;
  const future = new Set<string>();
  for (const record of records) {
    const date = officialSessionDate(record);
    const day = civilDayKey(date);
    if (!day || !date) continue;
    const notice = record.provenance!.noticeId;
    const days = dates.get(notice) ?? new Set<string>();
    days.add(day);
    dates.set(notice, days);
    const upcoming = date.includes("T") ? Date.parse(date) > now : day >= today;
    if (upcoming) {
      const status = record.sessionStatus.value;
      if (status !== "programmata" && status !== "non_verificata") continue;
      future.add(day);
    }
    const group = groups.get(day) ?? [];
    group.push({ record, date, shared: false });
    groups.set(day, group);
  }

  // Group by Italian day, not notice or UTC instant. Reserve room for
  // upcoming dates, then fill remaining places with the latest archive days.
  const sorted = [...groups.keys()].sort();
  const next = sorted.findIndex((day) => future.has(day));
  const end = next < 0 ? sorted.length : Math.min(next + 3, sorted.length);
  const days = sorted.slice(Math.max(0, end - 3), end);
  for (const day of days) {
    const group = groups.get(day)!;
    group.sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
    for (const item of group) {
      item.shared =
        (dates.get(item.record.provenance!.noticeId)?.size ?? 0) > 1;
    }
  }
  return { days, groups, initial: next < 0 ? days.at(-1) : sorted[next] };
}

function Session({ record, date, shared }: Entry) {
  const title = shortSessionTitle(record.title.value);
  const status = knownSessionStatus(record);
  const items =
    !shared && record.agenda.sourceStatus === "verificato"
      ? (record.agenda.value ?? [])
      : [];
  const href = "/convocazioni/" + record.id;
  return (
    <article className="ap-entry">
      <div className="ap-organ">
        <h2>{items.length ? <Link href={href}>{title}</Link> : title}</h2>
        {date.includes("T") && (
          <span>
            <Clock aria-hidden size={17} />
            <SessionTime value={date} />
          </span>
        )}
      </div>
      {record.venue && <p>{record.venue.split(", via ")[0]}</p>}
      {status && <p>{status}</p>}
      {items.length > 0 ? (
        <>
          <ol aria-label="Anteprima dell’ordine del giorno">
            {items.slice(0, 3).map((text, i) => (
              <li key={i}>{preview(text)}</li>
            ))}
          </ol>
          <Dialog>
            <DialogTrigger className="ap-more">
              {items.length === 1
                ? "Leggi il punto all’ordine del giorno"
                : "Vedi tutti i " + items.length + " punti"}
              <ArrowRight size={18} aria-hidden />
            </DialogTrigger>
            <DialogContent className="ap-dialog" withCloseButton={false}>
              <DialogTitle>Ordine del giorno</DialogTitle>
              <DialogClose aria-label="Chiudi">
                <X size={20} aria-hidden />
              </DialogClose>
              <DialogDescription>
                {title} · {formatSessionDate(date)}
              </DialogDescription>
              <div
                className="ap-scroll"
                tabIndex={0}
                role="region"
                aria-label="Punti e fonti"
              >
                {record.venue && <p>{record.venue}</p>}
                <Link href={href}>
                  Scheda e fonti <ArrowRight size={18} aria-hidden />
                </Link>
                <ol>
                  {items.map((point, i) => (
                    <li key={i}>{point}</li>
                  ))}
                </ol>
                <p>Una convocazione non prova che la seduta si sia svolta.</p>
              </div>
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <Link className="ap-more" href={href}>
          {shared
            ? "L’avviso riguarda più date. Apri la scheda"
            : "Apri la convocazione"}
          <ArrowRight size={18} aria-hidden />
        </Link>
      )}
    </article>
  );
}

export default function DecisionAgenda({
  picked,
  onPick,
  records = councilSessionV0ReviewedRecords,
}: {
  picked: string;
  onPick: (day: string) => void;
  records?: readonly CouncilSessionV0[];
}) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const { days, groups, initial } = useMemo(
    () => calendarDays(records, now),
    [records, now],
  );
  const active = days.includes(picked) ? picked : initial;
  if (!active) return null;
  const multipleMonths = days[0].slice(0, 7) !== days.at(-1)!.slice(0, 7);
  return (
    <section aria-labelledby="home-upcoming-sessions" className="ap-agenda">
      <div className="ap-top">
        <h2 id="home-upcoming-sessions">Convocazioni</h2>
        <span>{labelForMonth(active.slice(0, 7))}</span>
      </div>
      <div className="ap-dates" role="group" aria-label="Scegli una data">
        {days.map((day) => {
          const stamp = new Date(day + "T00:00:00Z");
          return (
            <button
              type="button"
              key={day}
              onClick={() => onPick(day)}
              aria-pressed={day === active}
              aria-label={formatSessionDate(day)}
              aria-controls="ap-selected"
            >
              <b>{stamp.getUTCDate()}</b>
              <span>
                {multipleMonths
                  ? month.format(stamp) + " " + day.slice(0, 4)
                  : weekday.format(stamp)}
              </span>
            </button>
          );
        })}
      </div>
      <div id="ap-selected" aria-live="polite">
        {groups.get(active)!.map((item) => (
          <Session key={item.record.id} {...item} />
        ))}
      </div>
    </section>
  );
}
