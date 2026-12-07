import { ExternalLink } from "lucide-react";

const CHECKED_DATE = "2026-12-06";
const DEADLINE_DATE = "2026-12-16";
const MUNICIPAL_NOTICE = "https://comune.lamezia-terme.cz.it/it/news/115184/carta-dedicata-a-te-2026-2027";
const INPS_NOTICE = "https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.12.date-e-scadenze-per-adi-auu-e-carta-dedicata-a-te-a-dicembre-2026.html";
const localDay = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const sourceClass =
  "inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export function CivicServiceNotices({ now = new Date() }: { now?: Date } = {}) {
  const today = localDay.format(now);
  if (today < CHECKED_DATE || today > DEADLINE_DATE) return null;

  return (
    <section aria-labelledby="civic-service-notice" className="mt-6 rounded-xl border border-border bg-background p-4 md:p-5">
      <p className="eyebrow text-primary">Avviso di servizio · sito del Comune</p>
      <h2 id="civic-service-notice" className="mt-2 text-lg font-bold text-foreground">
        Carta Dedicata a te: primo acquisto entro il 16 dicembre
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Per chi è già stato individuato come beneficiario, serve almeno un acquisto entro{" "}
        <time dateTime={DEADLINE_DATE}>mercoledì 16 dicembre 2026</time>{" "}
        per non perdere la quota 2026 di 500 euro. Non è una scadenza per fare domanda.
      </p>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
        Chi riceve la carta per la prima volta ritira prima la lettera allo sportello comunale
        di via A. Perugini, al piano terra, e poi la carta a Poste Italiane. L’orario
        pubblicato dal Comune per l’ultimo giorno dello sportello è 09:00–13:00:
        riguarda il ritiro della lettera, non l’orario del primo acquisto.
      </p>
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a className={sourceClass} href={MUNICIPAL_NOTICE}>
          Avviso del Comune <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        <a className={sourceClass} href={INPS_NOTICE}>
          Scadenza su INPS <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
      </div>
    </section>
  );
}
