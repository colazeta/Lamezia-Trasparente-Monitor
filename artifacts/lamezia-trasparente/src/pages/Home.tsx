import { lazy, Suspense, useEffect } from "react";
import { Link } from "wouter";
import {
  Bike,
  BookOpen,
  BriefcaseBusiness,
  Bus,
  CalendarDays,
  CalendarHeart,
  Car,
  ChartNoAxesCombined,
  ClipboardCheck,
  Database,
  FileText,
  Gavel,
  House,
  Landmark,
  Map as MapIcon,
  MessagesSquare,
  Moon,
  Scale,
  Users,
  Vote,
  type LucideIcon,
} from "lucide-react";
import { HomeSearch } from "@/components/home/HomeSearch";
import { searchSections } from "@/components/search/sectionSearch";
import { PageMeta } from "@/components/seo/PageMeta";
import { withPublicBasePath } from "@/lib/publicBasePath";
import sections from "@/assets/lamezia-sezioni.svg";
import legends from "@/assets/leggende-notte.webp";
import drawings from "@/assets/letture.webp";
import words from "@/assets/vocabolario.webp";
import "./home.css";

const AccaddeOggi = lazy(() => import("@/components/calendar/AccaddeOggi"));
const HomeNews = lazy(() => import("./HomeNews"));

type Destination = readonly [label: string, href: string, icon: LucideIcon];

export const HOME_LINKS = {
  primary: [
    ["Sedute", "/convocazioni", CalendarDays],
    ["Contratti", "/contratti", Landmark],
    ["Amministratori", "/organi", Users],
  ],
  council: [
    ["Albo pretorio", "/albo", FileText],
    ["Delibere", "/delibere", Gavel],
    ["Progetti PNRR", "/pnrr", ChartNoAxesCombined],
    ["Fornitori", "/incarichimetro", BriefcaseBusiness],
    ["Programma del sindaco", "/promessometro", ClipboardCheck],
    ["Proposte civiche", "/proposte-civiche", MessagesSquare],
    ["Legalità", "/legalita", Scale],
    ["Open Data", "/opendata", Database],
  ],
  maps: [
    ["Territorio", "/atlante-territoriale", MapIcon],
    ["Case e affitti", "/atlante-territoriale?tema=casa", House],
    ["Autobus", "/atlante-mobilita", Bus],
    ["Piste ciclabili", "/lamezia-ciclabile", Bike],
    ["Incidenti stradali", "/atlante-territoriale?tema=incidenti", Car],
    ["Lamezia di notte", "/atlante-notturno", Moon],
    ["Temi per quartiere", "/temi", BookOpen],
    ["Elezioni 2025", "/atlante-elettorale", Vote],
  ],
} satisfies Record<string, readonly Destination[]>;

// Position of each drawing in the shared illustration strip.
const DRAWINGS = [
  ["Poesie", "/poesie", "0%"],
  ["Proverbi", "/vocabolario?vista=proverbi", "100%"],
  ["Sapori", "/sapori", "50%"],
] as const;

// A section appears here only once it is part of the public navigation.
const published = new Set(
  searchSections.map(({ href }) => href.split("?")[0].replace(/\/$/, "")),
);

const isPublished = (href: string) => published.has(href.split("?")[0]);

function Links({
  items,
  className,
}: {
  items: readonly Destination[];
  className: string;
}) {
  return (
    <ul className={className}>
      {items.map(([label, href, Icon]) => (
        <li key={href}>
          <Link href={href}>
            <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Home() {
  useEffect(() => {
    const target = document.getElementById("atlanti");
    if (!target || window.location.hash !== "#atlanti") return;
    target.focus({ preventScroll: true });
    target.scrollIntoView?.({ block: "start" });
  }, []);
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
        <div className="home-sky">
          <img
            width={1961}
            height={802}
            alt=""
            src={withPublicBasePath("/lamezia-incisione.webp")}
            fetchPriority="high"
          />
        </div>
        <div className="civic-wrap">
          <p className="home-kicker">Osservatorio civico indipendente</p>
          <h1 id="home-title">
            Lamezia <span>in chiaro</span>
            <em>.</em>
          </h1>
          <HomeSearch />
        </div>
      </section>

      <div className="civic-wrap home-body">
        <section className="home-latest" aria-labelledby="novita">
          <h2 id="novita">Novità</h2>
          <Suspense
            fallback={
              <p className="home-loading" role="status">
                Carico le novità…
              </p>
            }
          >
            <HomeNews />
          </Suspense>
        </section>

        <nav data-tour="home-themes" aria-labelledby="comune">
          <h2 id="comune">Il Comune</h2>
          <Links className="home-primary" items={HOME_LINKS.primary} />
          <Links className="home-links" items={HOME_LINKS.council} />
        </nav>

        <nav aria-labelledby="citta">
          <h2 id="citta">La città</h2>
          <div className="home-city">
            <Link href="/leggende" className="home-legends">
              <img src={legends} width={1680} height={560} alt="" loading="lazy" />
              <span>Leggende</span>
            </Link>
            <Link href="/vocabolario" className="home-words">
              <img src={words} width={1380} height={460} alt="" loading="lazy" />
              <span>Vocabolario</span>
            </Link>
            <div>
              {DRAWINGS.filter(([, href]) => isPublished(href)).map(
                ([label, href, position]) => (
                  <Link href={href} className="home-drawing" key={href}>
                    <i
                      aria-hidden="true"
                      style={{
                        backgroundImage: `url(${drawings})`,
                        backgroundPosition: `${position} 50%`,
                      }}
                    />
                    <span>{label}</span>
                  </Link>
                ),
              )}
              <Link href="/vivere-lamezia" className="home-events">
                <CalendarHeart size={30} strokeWidth={1.6} aria-hidden="true" />
                <span>Cosa fare</span>
              </Link>
            </div>
          </div>
        </nav>
        <Suspense fallback={null}>
          <AccaddeOggi />
        </Suspense>
      </div>

      <nav className="home-maps" aria-labelledby="atlanti">
        <div className="civic-wrap">
          <div>
            {/* Shared links point to /#atlanti. */}
            <h2 id="atlanti" tabIndex={-1}>
              Le mappe
            </h2>
            <Links className="home-map-links" items={HOME_LINKS.maps} />
          </div>
          <figure>
            <img src={sections} width={608} height={889} alt="" loading="lazy" />
            <figcaption>Sezioni di censimento ISTAT 2021</figcaption>
          </figure>
        </div>
      </nav>

      <div className="civic-wrap">
        <p className="home-note">
          La copertura è parziale. Una notizia non conferma da sola una
          decisione del Comune. <Link href="/fonti-dati">Fonti</Link>{" "}
          <Link href="/stato-monitoraggio">Aggiornamenti</Link>{" "}
          <Link href="/metodologia">Metodo</Link>
        </p>
      </div>
    </div>
  );
}
