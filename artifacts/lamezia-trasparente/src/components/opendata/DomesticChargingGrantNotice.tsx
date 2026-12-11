import { ExternalLink } from "lucide-react";
import { useEffect, useRef } from "react";

import notice from "@/data/domesticChargingGrantNotice.json";

const date = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long", timeZone: "Europe/Rome",
});
const clock = new Intl.DateTimeFormat("it-IT", {
  hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/Rome",
});

function LocalDate({ value, withTime = false }: { value: string; withTime?: boolean }) {
  const instant = new Date(value);
  return (
    <time dateTime={value}>
      {date.format(instant)}{withTime ? `, ore ${clock.format(instant)}` : ""}
    </time>
  );
}

export function DomesticChargingGrantNotice({ now = new Date() }: { now?: Date } = {}) {
  const section = useRef<HTMLElement>(null);
  const isPublished = +now >= Date.parse(notice.publishedFrom) && +now < Date.parse(notice.plannedCloseAt);

  useEffect(() => {
    if (!isPublished) return;
    // The browser can resolve the fragment before the lazy section has mounted.
    // Wait for this layout and leave keyboard focus where the browser put it.
    const frame = window.requestAnimationFrame(() => {
      const target = section.current;
      if (target && window.location.hash === `#${target.id}`) {
        target.scrollIntoView({ block: "start" });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isPublished]);

  // Published advance notice, not a live check of the application platform.
  if (!isPublished) return null;

  return (
    <section
      aria-labelledby="ricarica-domestica-heading"
      className="mb-6 scroll-mt-24 rounded-xl border border-card-border bg-card p-4 sm:p-5"
      id="ricarica-domestica"
      ref={section}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">Misura nazionale</p>
      <h2 className="mt-1 font-display text-lg font-bold text-foreground" id="ricarica-domestica-heading">
        Bonus colonnine domestiche
      </h2>
      <p className="mt-2 max-w-prose text-sm leading-6 text-muted-foreground">
        Il Ministero ha fissato la riapertura delle domande online per l’annualità {notice.edition}:
        {" "}<strong className="text-foreground"><LocalDate value={notice.opensAt} withTime /></strong>,
        con chiusura prevista il{" "}
        <strong className="text-foreground"><LocalDate value={notice.plannedCloseAt} withTime /></strong>.
        Lo sportello può chiudere prima se finiscono i fondi.
      </p>
      <p className="mt-2 max-w-prose text-sm leading-6 text-muted-foreground">
        Per privati residenti in Italia e condomìni, con installazioni completate
        tra il <LocalDate value={notice.eligibleInstallationFrom} /> e il{" "}
        <LocalDate value={notice.eligibleInstallationThrough} />.
        Non riguarda le colonnine pubbliche del Comune.
      </p>
      <a
        className="mt-2 flex min-h-11 w-fit items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        href={notice.source.invitaliaUrl}
      >
        Istruzioni e accesso su Invitalia
        <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
      <a
        className="flex w-fit min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        href={notice.source.programmeUrl}
      >
        Requisiti sul sito del Ministero
        <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
      </a>
    </section>
  );
}
