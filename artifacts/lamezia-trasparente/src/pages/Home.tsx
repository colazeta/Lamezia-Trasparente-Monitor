import { Link } from "wouter";
import {
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  ClipboardCheck,
  Database,
  FileText,
  Landmark,
  Map,
  MessagesSquare,
  Search,
  Users,
} from "lucide-react";
import { openCivicSearch } from "@/components/search/CommandPalette";
import "./home.css";
import {
  UpcomingSessions as HomeUpcomingSessions,
  formatSessionDate,
} from "@/components/launch/UpcomingSessions";
import { PageMeta } from "@/components/seo/PageMeta";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { councilSessionV0StatusLabels } from "@/data/councilSessionV0";

export {
  UpcomingSessions as HomeUpcomingSessions,
  selectUpcomingHomeSessions,
} from "@/components/launch/UpcomingSessions";

export const HOME_PRIMARY_GATEWAYS = [
  {
    title: "Sedute e decisioni",
    question: "Di cosa si discute in Comune?",
    description:
      "Ordini del giorno, documenti e video di Consiglio e commissioni.",
    href: "/convocazioni",
    icon: CalendarDays,
  },
  {
    title: "Spesa pubblica",
    question: "Come vengono spesi i soldi?",
    description:
      "Contratti, importi e fornitori del Comune, con le fonti disponibili.",
    href: "/contratti",
    icon: Landmark,
  },
  {
    title: "Amministratori",
    question: "Chi amministra la città?",
    description:
      "Ruoli e componenti della Giunta, del Consiglio e delle commissioni.",
    href: "/organi",
    icon: Users,
  },
] as const;

const OTHER_TOPICS = [
  ["Atti fondamentali", "/atti-fondamentali"],
  ["Mappe del territorio", "/atlante-territoriale"],
  ["Delibere e atti", "/delibere"],
  ["Legalità e memoria", "/legalita"],
  ["Beni confiscati", "/beni-confiscati"],
  ["Come chiedere un documento", "/accesso-civico"],
  ["Guida al sito", "/guida"],
] as const;

export function openGlobalSearch() {
  document.dispatchEvent(
    new KeyboardEvent("keydown", { key: "/", bubbles: true }),
  );
}

const QUICK_LINKS = [
  { href: "/albo", label: "Albo pretorio", icon: FileText },
  { href: "/opendata", label: "Open Data", icon: Database },
  { href: "/pnrr", label: "Progetti PNRR", icon: ChartNoAxesCombined },
  { href: "/atlante-elettorale", label: "Atlante elettorale", icon: Map },
] as const;

export function Home() {
  return (
    <div className="civic-service-home">
      <PageMeta
        title="Lamezia Trasparente — orientarsi tra decisioni, spesa e amministratori"
        description="Cerca un argomento o esplora sedute del Comune, spesa pubblica, amministratori e proposte civiche. Documenti e fonti per capire la città."
        path="/"
      />
      <section
        data-tour="home-hero"
        className="civic-panorama"
        aria-labelledby="home-title"
      >
        <img
          alt=""
          className="civic-engraving"
          width={1961}
          height={802}
          fetchPriority="high"
          src={import.meta.env.BASE_URL + "lamezia-incisione.webp"}
        />
        <div className="civic-wrap">
          <div className="civic-intro">
            <p className="civic-kicker">Osservatorio civico indipendente</p>
            <h1 id="home-title">
              Cosa vuoi sapere <br />
              su <em>Lamezia?</em>
            </h1>
            <p className="civic-lead">
              Segui le decisioni del Comune, consulta gli atti e scopri come
              vengono spese le risorse pubbliche.
            </p>
            <button
              type="button"
              className="civic-service-search"
              onClick={openGlobalSearch}
              aria-haspopup="dialog"
              aria-label="Cerca un argomento o una persona"
              aria-keyshortcuts="Control+K Meta+K /"
            >
              <Search size={22} strokeWidth={2} aria-hidden="true" />
              <span>
                <span className="hidden min-[920px]:inline">Cerca un </span>
                argomento o una persona
              </span>
              <strong aria-hidden="true">Cerca</strong>
            </button>
            <div className="civic-examples">
              <span>Prova con</span>
              {["Scordovillo", "Aeroporto", "Microforesta"].map((term) => (
                <button
                  key={term}
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => openCivicSearch(term)}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="civic-wrap">
        <section data-tour="home-themes" aria-labelledby="home-choices">
          <h2 id="home-choices" className="sr-only">
            Oppure scegli da dove partire
          </h2>
          <div className="civic-service-paths">
            {HOME_PRIMARY_GATEWAYS.map(
              ({ title, question, description, href, icon: Icon }) => (
                <Link key={href} href={href}>
                  <Icon
                    className="civic-path-icon"
                    aria-hidden="true"
                    size={32}
                    strokeWidth={1.7}
                  />
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <span className="sr-only">{question}</span>
                  </div>
                </Link>
              ),
            )}
          </div>
        </section>

        <nav className="civic-quick-links" aria-label="Atti e dati del Comune">
          <span>Accesso rapido</span>
          {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
            <Link href={href} key={href}>
              <Icon size={19} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="civic-bulletin">
          <div>
            <HomeUpcomingSessions className="civic-upcoming" />
            <HomeInstitutionalSessions />
          </div>
          <div className="civic-rail">
            <HomeCivicJourneys />
            <details className="civic-service-disclosure">
              <summary>
                Altri argomenti e strumenti <ChevronDown aria-hidden="true" />
              </summary>
              <ul className="grid gap-1 pb-5 sm:grid-cols-2 min-[881px]:grid-cols-1">
                {OTHER_TOPICS.map(([label, href]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="inline-flex min-h-11 items-center text-primary hover:underline"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>

            <details className="civic-service-disclosure">
              <summary>
                Da dove arrivano le informazioni?{" "}
                <ChevronDown aria-hidden="true" />
              </summary>
              <div className="max-w-3xl space-y-3 pb-6 leading-6 text-muted-foreground">
                <p>
                  Le schede collegano documenti ufficiali e, quando indicato,
                  articoli e video. Una notizia non conferma da sola una
                  decisione del Comune.
                </p>
                <p>
                  La copertura è parziale: se non trovi qualcosa, non significa
                  che non esista.
                </p>
                <p>
                  L’Albo corrente è distinto dall’archivio storico. Nella pagina
                  dell’Albo trovi la data dell’ultima rilevazione verificata,
                  quando disponibile, e il link al portale ufficiale del Comune.
                </p>
                <div className="flex flex-col items-start gap-3">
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
        </div>
      </div>
    </div>
  );
}

const CIVIC_JOURNEYS = [
  {
    href: "/proposte-civiche",
    title: "Proposte civiche",
    description: "Chi ha avanzato una proposta e quale seguito ha avuto?",
    icon: MessagesSquare,
  },
  {
    href: "/promessometro",
    title: "Impegni programmatici",
    description: "Quali atti si possono collegare agli impegni del programma?",
    icon: ClipboardCheck,
  },
] as const;

export function HomeCivicJourneys() {
  return (
    <section aria-labelledby="home-civic-journeys" className="civic-journeys">
      <h2 id="home-civic-journeys">Segui le questioni della città</h2>
      {CIVIC_JOURNEYS.map(({ href, title, description, icon: Icon }) => (
        <Link key={href} href={href}>
          <Icon size={23} strokeWidth={1.8} aria-hidden="true" />
          <div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </Link>
      ))}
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
    <section aria-labelledby="home-sessions" className="civic-archive">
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
              className="civic-service-session group grid gap-2 py-4 transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:grid-cols-[1.15fr_1fr] sm:gap-x-6"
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
                <p className="text-sm text-muted-foreground sm:col-start-2">
                  Solo fonti editoriali; convocazione ufficiale non acquisita.
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm leading-5 text-muted-foreground">
        Selezione dall’archivio, non calendario delle prossime sedute. Fonti e
        limiti sono disponibili in ogni scheda.
      </p>
    </section>
  );
}
