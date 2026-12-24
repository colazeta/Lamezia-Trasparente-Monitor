import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import {
  CalendarDays,
  Feather,
  Castle,
  Quote,
  ChartNoAxesCombined,
  Scale,
  BriefcaseBusiness,
  Gavel,
  ChevronDown,
  ClipboardCheck,
  Database,
  FileText,
  Landmark,
  Map,
  ArrowDown,
  ArrowRight,
  MessagesSquare,
  ChevronRight,
  Users,
} from "lucide-react";
import { configuredApiBaseUrl } from "@/lib/apiBaseUrl";
import { useContractIndex } from "@/lib/useContractIndex";
import { formatDate, formatEuro } from "./contracts/contractValues";
import { HomeNatale } from "@/components/home/HomeNatale";
import { SpendingPicture, WorksScene } from "@/components/home/HomeScenes";
import { HomeSearch } from "@/components/home/HomeSearch";
import { PageMeta } from "@/components/seo/PageMeta";
import { HomeAtlases } from "@/components/home/HomeAtlases";
import { HomeLandscape } from "@/components/home/HomeLandscape";
import { usePaused } from "@/components/home/motion/clock";
import { Reveal, RollingAmount } from "@/components/home/motion/reveal";
import { useLivingFlame } from "@/components/home/motion/useLivingFlame";
import vocabolario from "@/assets/vocabolario.webp";
import "./home.css";
import "./homeMotion.css";

const AccaddeOggi = lazy(() => import("@/components/calendar/AccaddeOggi"));
const HomeSessions = lazy(() => import("./HomeSessions"));

export const HOME_PRIMARY_GATEWAYS = [
  {
    title: "Sedute e decisioni",
    description: "Consiglio e commissioni",
    href: "/convocazioni",
    icon: CalendarDays,
  },
  {
    title: "Contratti pubblici",
    description: "Gare, importi e affidamenti",
    href: "/contratti",
    icon: Landmark,
  },
  {
    title: "Amministratori",
    description: "Organi, ruoli e profili",
    href: "/organi",
    icon: Users,
  },
] as const;

const OTHER_TOPICS = [
  ["Atti fondamentali", "/atti-fondamentali"],
  ["Mappe del territorio", "/atlante-territoriale"],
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
  {
    href: "/pnrr",
    label: (
      <>
        <span className="max-sm:sr-only">Progetti </span>PNRR
      </>
    ),
    icon: ChartNoAxesCombined,
  },
  { href: "/incarichimetro", label: "Fornitori", icon: BriefcaseBusiness },
  {
    href: "/albo",
    label: (
      <>
        Albo<span className="max-sm:sr-only"> pretorio</span>
      </>
    ),
    icon: FileText,
  },
  { href: "/delibere", label: "Delibere", icon: Gavel },
  { href: "/opendata", label: "Open Data", icon: Database },
] as const;

export function Home() {
  const bulletin = useRef<HTMLDivElement>(null);
  const titleDot = useRef<HTMLElement>(null);
  const moving = !usePaused();
  useLivingFlame(moving);
  useEffect(() => {
    // Cold fragment links arrive before the lazy page. Sessions and contracts
    // can then change the height above the heading independently.
    const target = document.getElementById("atlanti");
    if (!target || window.location.hash !== "#atlanti") return;
    if (
      document.activeElement !== document.body &&
      document.activeElement !== target
    )
      return;
    target.focus({ preventScroll: true });
    target.scrollIntoView?.({ block: "start" });
    if (!bulletin.current || typeof ResizeObserver === "undefined") return;
    let position = window.scrollY;
    const observer = new ResizeObserver(() => {
      // Leave manual scrolling, focus changes and history navigation alone.
      if (
        document.activeElement !== target ||
        window.location.hash !== "#atlanti" ||
        window.scrollY !== position
      ) {
        observer.disconnect();
        return;
      }
      target.scrollIntoView?.({ block: "start" });
      position = window.scrollY;
    });
    observer.observe(bulletin.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="civic-service-home" data-motion={moving || undefined}>
      <PageMeta
        title="a Lumera — decisioni, spesa e amministratori di Lamezia Terme"
        description="Cerca un argomento o esplora sedute del Comune, spesa pubblica, amministratori e proposte civiche. Documenti e fonti per capire la città."
        path="/"
      />
      <section
        className="civic-panorama"
        data-tour="home-hero"
        aria-labelledby="home-title"
      >
        <HomeLandscape titleDot={titleDot} />
        <div className="civic-wrap">
          <p className="home-kicker">Osservatorio civico indipendente</p>
          <h1 id="home-title">
            Lamezia <span>in chiaro</span>
            <em ref={titleDot}>.</em>
          </h1>
          <HomeSearch />
        </div>
      </section>

      <div className="civic-wrap">
        <section data-tour="home-themes" aria-labelledby="home-choices">
          <h2 id="home-choices" className="sr-only">
            Oppure scegli da dove partire
          </h2>
          <Reveal className="civic-service-paths">
            {HOME_PRIMARY_GATEWAYS.map(
              ({ title, description, href, icon: Icon }) => (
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
                  </div>
                  <ArrowRight aria-hidden="true" size={20} />
                </Link>
              ),
            )}
          </Reveal>
        </section>

        <Reveal
          as="nav"
          className="civic-quick-links"
          aria-label="Atti e dati del Comune"
        >
          {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
            <Link href={href} key={href}>
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
          <a href="#atlanti">
            <Map size={19} aria-hidden="true" />
            Atlanti <ArrowDown size={15} aria-hidden="true" />
          </a>
        </Reveal>
      </div>

      <div className="civic-bulletin" ref={bulletin}>
        <Suspense
          fallback={
            <div className="home-agenda-loading" role="status">
              Carico le sedute…
            </div>
          }
        >
          <HomeSessions />
        </Suspense>
        <div className="home-follow">
          <HomeContracts />
          <HomeCivicJourneys />
        </div>
      </div>

      <div className="civic-wrap">
        <Link className="home-vivere" href="/vivere-lamezia">
          <CalendarDays size={23} aria-hidden />
          <span>
            <strong>Vivere Lamezia</strong>
            <span>Scopri cosa fare oggi e nel fine settimana</span>
          </span>
          <ArrowRight size={20} aria-hidden />
        </Link>
        <Reveal
          as="nav"
          className="home-voc"
          aria-label="Lingua e tradizioni del Lametino"
        >
          <Link href="/vocabolario" className="home-dictionary">
            <span>
              <strong>Vocabolario <em>lametino</em></strong>
              <span>Come si dice «alto» a Nicastro e a Sambiase?</span>
              <span className="home-words">
                <span>
                  <small>Nicastro</small> <b>atu</b>
                </span>{" "}
                <span>
                  <small>Sambiase</small>{" "}
                  <b>
                    <span className="sr-only">autu</span>
                    <span aria-hidden="true">
                      a<i>u</i>
                      <i>tu</i>
                    </span>
                  </b>
                </span>
              </span>
            </span>
            <img width={1380} height={460} src={vocabolario} loading="lazy" alt="" />
          </Link>
          <div className="home-traditions">
            <Link href="/vocabolario?vista=proverbi">
              <Quote size={19} aria-hidden />
              <span>Proverbi e modi di dire</span>
              <ArrowRight size={17} aria-hidden />
            </Link>
            <Link href="/poesie">
              <Feather size={19} aria-hidden />
              <span>Le poesie del Lametino</span>
              <ArrowRight size={17} aria-hidden />
            </Link>
            <Link href="/leggende">
              <Castle size={19} aria-hidden />
              <span>Leggende del Lametino</span>
              <ArrowRight size={17} aria-hidden />
            </Link>
          </div>
        </Reveal>
        <Suspense fallback={null}>
          <AccaddeOggi />
        </Suspense>
        <HomeAtlases />
      </div>
      <HomeNatale />
      <div className="civic-wrap">
        <div className="civic-rail">
          <details className="civic-service-disclosure">
            <summary>
              Altri argomenti e strumenti <ChevronDown aria-hidden="true" />
            </summary>
            <ul className="grid gap-1 pb-5 sm:grid-cols-2">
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
              Fonti e aggiornamenti <ChevronDown aria-hidden="true" />
            </summary>
            <div className="max-w-3xl space-y-3 pb-6 leading-6 text-muted-foreground">
              <p>
                Una notizia non conferma da sola una decisione del Comune. La
                copertura è parziale. Altri atti possono essere disponibili
                presso il Comune.
              </p>
              <p>
                L’Albo corrente è distinto dall’archivio storico. Trovi il link
                al portale ufficiale e la data dell’ultima rilevazione
                verificata, quando disponibile.
              </p>
              <div className="home-source-links">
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
  );
}

export function HomeContracts() {
  const [settled, setSettled] = useState(false);
  const news = useContractIndex("news", () => setSettled(true));
  const latest = news?.latest ?? [];
  // Without the index the scene still leads to the register.
  const missing = settled && !latest.length;
  return (
    <section
      className="home-contracts has-scene"
      aria-labelledby={latest.length ? "latest-contracts" : undefined}
    >
      <div className="home-scene-head">
        <h2 id="latest-contracts">
          Contratti <em>{missing ? "pubblici" : "recenti"}</em>
        </h2>
        {!configuredApiBaseUrl && (
          <Link href="/contratti?vista=gara">
            <Scale aria-hidden="true" size={18} /> Con o senza gara
          </Link>
        )}
      </div>
      <WorksScene />
      {latest.length > 0 && (
        <ul>
          {latest.map((row) => (
            <li key={row.cig}>
              <Link
                href={
                  configuredApiBaseUrl
                    ? `/contratti?q=${encodeURIComponent(row.cig)}`
                    : `/contratti/${row.id}`
                }
              >
                <SpendingPicture label={row.categoryLabel} />
                <span className="home-contract-meta">
                  <time dateTime={row.day}>{formatDate(row.day, "short")}</time>
                  {row.categoryLabel && <span>{row.categoryLabel}</span>}
                </span>
                <strong>{row.title}</strong>
                <small>
                  {row.stageLabel && <span>{row.stageLabel}</span>}
                  {row.awardAmount != null && row.awardAmount > 0 ? (
                    <span>
                      Aggiudicazione{" "}
                      <RollingAmount>
                        {formatEuro(row.awardAmount)}
                      </RollingAmount>
                    </span>
                  ) : row.tender != null && row.tender > 0 ? (
                    <span>
                      Valore del lotto{" "}
                      <RollingAmount>{formatEuro(row.tender)}</RollingAmount>
                    </span>
                  ) : null}
                  <span className={row.stageLabel ? "sr-only" : undefined}>
                    CIG {row.cig}
                  </span>
                </small>
                <ChevronRight aria-hidden="true" size={18} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="home-list-more">
        <Link
          href="/contratti"
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline"
        >
          Tutti i contratti
          {news && !configuredApiBaseUrl ? ` (${news.count})` : ""}{" "}
          <ArrowRight aria-hidden="true" size={17} />
        </Link>
      </p>
    </section>
  );
}

const CIVIC_JOURNEYS = [
  {
    href: "/proposte-civiche",
    title: "Proposte civiche",
    description: "Dossier, discussioni e atti collegati",
    icon: MessagesSquare,
  },
  {
    href: "/promessometro",
    title: "Programma del sindaco",
    description: "Impegni programmatici e risultati documentati",
    icon: ClipboardCheck,
  },
] as const;

export function HomeCivicJourneys() {
  return (
    <Reveal
      as="section"
      aria-labelledby="home-civic-journeys"
      className="civic-journeys"
    >
      <h2 id="home-civic-journeys">Segui le questioni della città</h2>
      {CIVIC_JOURNEYS.map(({ href, title, description, icon: Icon }) => (
        <Link key={href} href={href}>
          <Icon size={23} strokeWidth={1.8} aria-hidden="true" />
          <div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
          <ArrowRight size={17} aria-hidden="true" />
        </Link>
      ))}
    </Reveal>
  );
}
