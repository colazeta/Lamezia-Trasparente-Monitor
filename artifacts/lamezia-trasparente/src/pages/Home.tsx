import { lazy, Suspense } from "react";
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
  ArrowUpRight,
  Users,
} from "lucide-react";
import { configuredApiBaseUrl } from "@/lib/apiBaseUrl";
import { useContractIndex } from "@/lib/useContractIndex";
import { formatDate, formatEuro } from "./contracts/contractValues";
import { HomeSearch } from "@/components/home/HomeSearch";
import { PageMeta } from "@/components/seo/PageMeta";
import panorama from "@/assets/lamezia.svg";
import "./home.css";

const HomeSessions = lazy(() => import("./HomeSessions"));

export const HOME_PRIMARY_GATEWAYS = [
  {
    title: "Sedute e decisioni",
    question: "Di cosa si discute in Comune?",
    description: "Calendario e ordini del giorno",
    href: "/convocazioni",
    icon: CalendarDays,
  },
  {
    title: "Contratti pubblici",
    question: "Come vengono spesi i soldi?",
    description: "Categorie di spesa, importi e fasi",
    href: "/contratti",
    icon: Landmark,
  },
  {
    title: "Amministratori",
    question: "Chi amministra la città?",
    description: "Persone, ruoli e incarichi",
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
  ["Mappa del sito", "/guida"],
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
        className="civic-panorama"
        data-tour="home-hero"
        aria-labelledby="home-title"
      >
        <div className="home-sky" aria-hidden="true">
          <img
            width={1600}
            height={300}
            alt=""
            src={panorama}
            fetchPriority="high"
          />
        </div>
        <div className="civic-wrap">
          <h1 id="home-title">
            Lamezia <span>in chiaro</span>
            <em>.</em>
          </h1>
          <p>Esplora le decisioni e le spese del Comune.</p>
          <HomeSearch />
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
                    size={26}
                    strokeWidth={1.7}
                  />
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <span className="sr-only">{question}</span>
                  </div>
                  <ArrowUpRight aria-hidden="true" size={20} />
                </Link>
              ),
            )}
          </div>
        </section>

        <nav className="civic-quick-links" aria-label="Atti e dati del Comune">
          {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
            <Link href={href} key={href}>
              <Icon size={19} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="civic-bulletin">
          <Suspense
            fallback={
              <div className="home-agenda-loading" role="status">
                Carico le sedute…
              </div>
            }
          >
            <HomeSessions />
          </Suspense>
          <HomeContracts />
          <HomeCivicJourneys />
          <div className="civic-rail">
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
                  La copertura è parziale. Un documento assente dal sito
                  potrebbe essere disponibile presso il Comune.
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

export function HomeContracts() {
  const news = useContractIndex("news");
  if (!news?.latest.length) return null;
  return (
    <section className="home-contracts" aria-labelledby="latest-contracts">
      <h2 id="latest-contracts">Contratti recenti</h2>
      <ul>
        {news.latest.map((row) => (
          <li key={row.cig}>
            <Link
              href={
                configuredApiBaseUrl
                  ? `/contratti?q=${encodeURIComponent(row.cig)}`
                  : `/contratti/${row.id}`
              }
            >
              <span className="home-contract-meta">
                <time dateTime={row.day}>{formatDate(row.day, "short")}</time>
                {row.categoryLabel && <span>{row.categoryLabel}</span>}
              </span>
              <strong>{row.title}</strong>
              <small>
                {row.stageLabel && <span>{row.stageLabel}</span>}
                {row.awardAmount != null && row.awardAmount > 0 ? (
                  <span>Aggiudicazione {formatEuro(row.awardAmount)}</span>
                ) : row.tender != null && row.tender > 0 ? (
                  <span>Valore del lotto {formatEuro(row.tender)}</span>
                ) : null}
                <span className={row.stageLabel ? "sr-only" : undefined}>
                  CIG {row.cig}
                </span>
              </small>
              <ArrowUpRight aria-hidden="true" size={18} />
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href="/contratti"
        className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline"
      >
        Tutti i contratti{configuredApiBaseUrl ? "" : ` (${news.count})`}{" "}
        <ArrowUpRight aria-hidden="true" size={17} />
      </Link>
    </section>
  );
}

const CIVIC_JOURNEYS = [
  {
    href: "/proposte-civiche",
    title: "Proposte civiche",
    description: "Chi le propone e a che punto sono",
    icon: MessagesSquare,
  },
  {
    href: "/promessometro",
    title: "Programma del sindaco",
    description: "Impegni programmatici per tema e luogo",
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
