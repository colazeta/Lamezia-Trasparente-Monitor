import { Link } from "wouter";
import { ArrowRight, Calendar, Landmark, Search, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageMeta } from "@/components/seo/PageMeta";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import {
  councilSessionV0StatusLabels,
  type CouncilSessionV0,
} from "@/data/councilSessionV0";

export const HOME_PRIMARY_GATEWAYS = [
  {
    title: "Sedute e decisioni",
    question: "Di cosa si discute in Comune?",
    description:
      "Consiglio e commissioni: argomenti, documenti e video disponibili.",
    href: "/convocazioni",
    icon: Calendar,
  },
  {
    title: "Spesa pubblica",
    question: "Come vengono spesi i soldi?",
    description:
      "Contratti, affidamenti e fornitori, con le fonti da consultare.",
    href: "/contratti",
    icon: Landmark,
  },
  {
    title: "Amministratori",
    question: "Chi amministra la città?",
    description: "Sindaco, Giunta, Consiglio e commissioni: persone e ruoli.",
    href: "/organi",
    icon: Users,
  },
] as const;

const OTHER_TOPICS = [
  ["Progetti PNRR", "/pnrr"],
  ["Mappe del territorio", "/atlante-territoriale"],
  ["Legalità e memoria", "/legalita"],
  ["Proposte dei cittadini", "/proposte-civiche"],
  ["Come chiedere un documento", "/accesso-civico"],
  ["Guida al sito", "/guida"],
] as const;

export function openGlobalSearch() {
  document.dispatchEvent(
    new KeyboardEvent("keydown", { key: "/", bubbles: true }),
  );
}

function formatSessionDate(value: string | null) {
  if (!value) return "Data da verificare";
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(dateOnly ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return "Data da verificare";
  return new Intl.DateTimeFormat("it-IT", {
    timeZone: dateOnly ? "UTC" : "Europe/Rome",
    dateStyle: "long",
    ...(dateOnly ? {} : { timeStyle: "short" as const }),
  }).format(date);
}

export function Home() {
  return (
    <div className="civic-service-home mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 md:py-14">
      <PageMeta
        title="Lamezia Trasparente — orientarsi tra decisioni, spesa e amministratori"
        description="Cerca un argomento o esplora sedute del Comune, spesa pubblica, amministratori e proposte civiche. Documenti e fonti per capire la città."
        path="/"
      />
      <section data-tour="home-hero" aria-labelledby="home-title">
        <h1
          id="home-title"
          className="font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
        >
          Cosa vuoi sapere su Lamezia?
        </h1>
        <p className="mt-4 max-w-3xl text-lg leading-7 text-muted-foreground sm:text-xl">
          Informazioni su decisioni, spesa, persone e proposte per la città.
        </p>
        <Button
          onClick={openGlobalSearch}
          variant="outline"
          className="civic-service-search mt-7 h-auto w-full justify-start gap-3 whitespace-normal rounded-md border-2 border-primary px-5 py-4 text-left text-lg font-normal shadow-none sm:text-xl"
          aria-keyshortcuts="Control+K Meta+K"
        >
          <Search
            className="h-5 w-5 shrink-0 text-primary"
            aria-hidden="true"
          />
          Cerca un argomento o una persona
        </Button>
        <p className="mt-2 text-sm text-muted-foreground">
          Per esempio: Scordovillo, bilancio, il nome di un consigliere.
        </p>
      </section>

      <section
        data-tour="home-themes"
        aria-labelledby="home-choices"
        className="mt-12"
      >
        <h2 id="home-choices" className="sr-only">
          Oppure scegli da dove partire
        </h2>
        <div className="civic-service-paths grid gap-6 md:grid-cols-3 md:gap-0">
          {HOME_PRIMARY_GATEWAYS.map(
            ({ title, question, description, href }) => (
              <Link
                key={href}
                href={href}
                className="group py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:px-7 md:first:pl-0 md:last:pr-0"
              >
                <h3 className="font-display text-xl font-bold sm:text-2xl">
                  {question}
                </h3>
                <p className="sr-only">{description}</p>
                <span className="mt-3 inline-flex items-center gap-2 text-base font-semibold text-primary sm:text-lg">
                  {title}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            ),
          )}
        </div>
      </section>

      <nav
        aria-label="Atti e dati del Comune"
        className="mt-8 flex flex-wrap gap-x-6 gap-y-1 border-t border-border pt-3"
      >
        <Link
          href="/albo"
          className="inline-flex min-h-11 items-center gap-2 rounded font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Albo pretorio
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link
          href="/opendata"
          className="inline-flex min-h-11 items-center gap-2 rounded font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Open Data
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </nav>

      <HomeCivicJourneys />
      <HomeUpcomingSessions />
      <HomeInstitutionalSessions />

      <details className="civic-service-disclosure mt-9 border-y border-border py-4">
        <summary className="cursor-pointer rounded font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          Altri argomenti e strumenti
        </summary>
        <ul className="mt-4 grid gap-1 sm:grid-cols-2">
          {OTHER_TOPICS.map(([label, href]) => (
            <li key={href}>
              <Link
                href={href}
                className="block rounded px-2 py-3 text-sm text-primary hover:bg-primary/5 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </details>

      <details className="civic-service-disclosure border-b border-border py-4">
        <summary className="cursor-pointer rounded text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
          Da dove arrivano le informazioni?
        </summary>
        <div className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
          <p>
            Le schede collegano documenti ufficiali e, quando indicato, articoli
            e video. Una notizia non conferma da sola una decisione del Comune.
          </p>
          <p>
            La copertura è parziale: se non trovi qualcosa, non significa che
            non esista.
          </p>
          <p>
            L’Albo corrente è distinto dall’archivio storico. Nella pagina
            dell’Albo trovi la data dell’ultima rilevazione verificata, quando
            disponibile, e il link al portale ufficiale del Comune.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-3">
            <Link
              href="/fonti-dati"
              className="font-semibold text-primary hover:underline"
            >
              Consulta le fonti
            </Link>
            <Link
              href="/stato-monitoraggio"
              className="font-semibold text-primary hover:underline"
            >
              Controlla gli aggiornamenti
            </Link>
            <Link
              href="/metodologia"
              className="font-semibold text-primary hover:underline"
            >
              Come lavoriamo
            </Link>
          </div>
        </div>
      </details>
    </div>
  );
}

const CIVIC_JOURNEYS = [
  {
    href: "/proposte-civiche",
    title: "Proposte civiche",
    question: "Quali idee e richieste sono emerse?",
    description: "Esplora le proposte, chi le ha avanzate e il seguito documentato.",
  },
  {
    href: "/promessometro",
    title: "Impegni programmatici",
    question: "Che seguito hanno avuto gli impegni?",
    description: "Consulta gli impegni del programma e gli atti collegati, dove disponibili.",
  },
] as const;

export function HomeCivicJourneys() {
  return (
    <section aria-labelledby="home-civic-journeys" className="mt-12">
      <h2
        id="home-civic-journeys"
        className="font-display text-2xl font-bold sm:text-3xl"
      >
        Segui le questioni della città
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {CIVIC_JOURNEYS.map(({ href, title, question, description }) => (
          <Link
            key={href}
            href={href}
            className="group block rounded-md border border-border p-4 transition-colors hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <h3 className="text-base font-semibold leading-6">{question}</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {description}
            </p>
            <span className="mt-3 inline-flex items-center gap-2 font-semibold text-primary">
              {title}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/**
 * Only time-specific convocations reviewed against an official document.
 * No inferred time zone, editorial-only notice, or claim of actual occurrence.
 */
export function selectUpcomingHomeSessions(
  records: readonly CouncilSessionV0[],
  now: number,
): CouncilSessionV0[] {
  return records
    .filter((session) => {
      const scheduled = session.scheduledAt.value;
      const status = session.sessionStatus.value;
      return (
        !session.isDemoFixture &&
        !!session.provenance &&
        session.provenance.sourceReviewStatus !== "official_metadata_only" &&
        session.scheduledAt.sourceStatus === "verificato" &&
        (status === "programmata" || status === "non_verificata") &&
        scheduled !== null &&
        /T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})$/.test(scheduled) &&
        Date.parse(scheduled) > now
      );
    })
    .sort(
      (a, b) =>
        Date.parse(a.scheduledAt.value!) - Date.parse(b.scheduledAt.value!) ||
        a.id.localeCompare(b.id),
    )
    .slice(0, 3);
}

export function HomeUpcomingSessions({
  records = councilSessionV0ReviewedRecords,
  now = Date.now(),
}: {
  records?: readonly CouncilSessionV0[];
  now?: number;
} = {}) {
  const sessions = selectUpcomingHomeSessions(records, now);
  // Count dates in the full reviewed collection, not only the visible subset.
  const datesByNotice = new Map<string, Set<string>>();
  for (const record of records) {
    const noticeId = record.provenance?.noticeId;
    const date = record.scheduledAt.value?.slice(0, 10);
    if (
      record.isDemoFixture || !noticeId || !date ||
      record.scheduledAt.sourceStatus !== "verificato"
    ) continue;
    const dates = datesByNotice.get(noticeId) ?? new Set<string>();
    dates.add(date);
    datesByNotice.set(noticeId, dates);
  }

  return (
    <section aria-labelledby="home-upcoming-sessions" className="mt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2
          id="home-upcoming-sessions"
          className="font-display text-2xl font-bold sm:text-3xl"
        >
          Prossime convocazioni documentate
        </h2>
        <Link
          href="/convocazioni"
          className="text-base font-semibold text-primary hover:underline"
        >
          Consulta l’archivio delle convocazioni
        </Link>
      </div>
      {sessions.length > 0 ? (
        <ul className="mt-4 divide-y divide-border border-y border-border">
          {sessions.map((session) => {
            const noticeId = session.provenance?.noticeId;
            const hasSharedNotice = noticeId
              ? (datesByNotice.get(noticeId)?.size ?? 0) > 1
              : false;
            return (
              <li key={session.id}>
                <Link
                  href={`/convocazioni/${session.id}`}
                  className="civic-service-session group block py-4 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <h3 className="text-base font-semibold leading-6 group-hover:text-primary">
                    {session.title.value ?? "Convocazione"}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {formatSessionDate(session.scheduledAt.value)} ·{" "}
                    {councilSessionV0StatusLabels[
                      session.sessionStatus.value ?? "non_verificata"
                    ]}
                  </p>
                  {hasSharedNotice ? (
                    <p className="mt-1 text-sm leading-6">
                      L’avviso riguarda più date. Consulta l’ordine del giorno
                      nella scheda.
                    </p>
                  ) : session.agenda.sourceStatus === "verificato" &&
                    session.agenda.value?.[0] && (
                      <p className="mt-1 text-sm leading-6">
                        Ordine del giorno (primo punto): {session.agenda.value[0]}
                      </p>
                    )}
                  <span className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                    Scheda e fonte
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-md border border-border p-4 text-sm leading-6 text-muted-foreground">
          Nessuna prossima convocazione con data e ora verificate nelle fonti
          acquisite. Questo non significa che non siano previste altre sedute.
        </p>
      )}
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        Fino a tre convocazioni dalle fonti ufficiali acquisite, non un
        calendario completo. La convocazione non prova lo svolgimento della
        seduta; eventuali variazioni possono non essere ancora recepite.
      </p>
    </section>
  );
}

export function HomeInstitutionalSessions() {
  // Keep the existing curated order within each group. These are archive
  // examples, not a calendar of the next meetings or a completeness claim.
  const records = councilSessionV0ReviewedRecords.filter(
    (session) => !session.isDemoFixture,
  );
  const selection = [
    records.find(
      (session) => session.kind === "council" && session.scheduledAt.value,
    ),
    records.find(
      (session) => session.kind === "council" && !session.scheduledAt.value,
    ),
    records.find(
      (session) => session.kind === "commission" && session.scheduledAt.value,
    ),
  ].filter((session) => session !== undefined);

  return (
    <section aria-labelledby="home-sessions" className="mt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2
          id="home-sessions"
          className="font-display text-2xl font-bold sm:text-3xl"
        >
          Dall’archivio delle sedute
        </h2>
        <Link
          href="/convocazioni"
          className="text-base font-semibold text-primary hover:underline"
        >
          Vedi tutte le sedute
        </Link>
      </div>
      <p className="sr-only">
        Tre schede per iniziare. Gli stati indicati distinguono ciò che è
        confermato da ciò che resta da verificare.
      </p>
      <ul className="mt-4 divide-y divide-border border-y border-border">
        {selection.map((session) => (
          <li key={session.id}>
            <Link
              href={`/convocazioni/${session.id}`}
              className="civic-service-session group grid gap-2 py-4 transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary md:grid-cols-[1.15fr_1fr] md:gap-x-8"
            >
              <h3 className="text-base font-semibold leading-7 group-hover:text-primary sm:text-lg">
                {session.title.value
                  ?.replace(/ — segnalazione editoriale$/, "")
                  .replace(/^Consiglio comunale su /, "")
                  .replace(" — seduta del ", " — ")
                  .replace(" consiliare permanente", "") ??
                  "Seduta senza titolo"}
              </h3>
              <p className="text-base leading-7 text-muted-foreground">
                {formatSessionDate(session.scheduledAt.value)} ·{" "}
                {
                  councilSessionV0StatusLabels[
                    session.sessionStatus.value ?? "non_verificata"
                  ]
                }
              </p>
              {!session.provenance && (
                <p className="text-xs text-muted-foreground md:col-start-2">
                  Solo fonti editoriali; convocazione ufficiale non acquisita.
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        Selezione dall’archivio, non calendario delle prossime sedute. Fonti e
        limiti sono disponibili in ogni scheda.
      </p>
    </section>
  );
}
