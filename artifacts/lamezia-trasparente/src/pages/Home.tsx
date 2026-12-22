import { lazy, Suspense, useEffect } from "react";
import { Link } from "wouter";
import { HomeSearch } from "@/components/home/HomeSearch";
import { searchSections } from "@/components/search/sectionSearch";
import { PageMeta } from "@/components/seo/PageMeta";
import { withPublicBasePath } from "@/lib/publicBasePath";
import sections from "@/assets/lamezia-sezioni.svg";
import legends from "@/assets/leggende-notte.webp";
import drawings from "@/assets/letture.webp";
import words from "@/assets/vocabolario.webp";
import "./home.css";

const HomeNews = lazy(() => import("./HomeNews"));

type Destination = readonly [label: string, href: string];

export const HOME_LINKS = {
  primary: [
    ["Sedute", "/convocazioni"],
    ["Contratti", "/contratti"],
    ["Amministratori", "/organi"],
  ],
  council: [
    ["Albo pretorio", "/albo"],
    ["Delibere", "/delibere"],
    ["Progetti PNRR", "/pnrr"],
    ["Fornitori", "/incarichimetro"],
    ["Programma del sindaco", "/promessometro"],
    ["Proposte civiche", "/proposte-civiche"],
    ["Legalità", "/legalita"],
    ["Open Data", "/opendata"],
  ],
  city: [
    ["Cosa fare", "/vivere-lamezia"],
    ["Accadde oggi", "/calendario-civico"],
  ],
  maps: [
    ["Territorio", "/atlante-territoriale"],
    ["Case e affitti", "/atlante-territoriale?tema=casa"],
    ["Autobus", "/atlante-mobilita"],
    ["Piste ciclabili", "/lamezia-ciclabile"],
    ["Incidenti stradali", "/atlante-territoriale?tema=incidenti"],
    ["Lamezia di notte", "/atlante-notturno"],
    ["Temi per quartiere", "/temi"],
    ["Elezioni 2025", "/atlante-elettorale"],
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
      {items.map(([label, href]) => (
        <li key={href}>
          <Link href={href}>{label}</Link>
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
          </h1>
          <HomeSearch />
        </div>
      </section>

      <section className="civic-wrap home-part" aria-labelledby="novita">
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

      <nav
        className="civic-wrap home-part home-council"
        data-tour="home-themes"
        aria-labelledby="comune"
      >
        <h2 id="comune">Il Comune</h2>
        <Links className="home-primary" items={HOME_LINKS.primary} />
        <Links className="home-links" items={HOME_LINKS.council} />
      </nav>

      <nav className="home-part" aria-labelledby="citta">
        <h2 id="citta" className="sr-only">
          La città
        </h2>
        <Link href="/leggende" className="home-legends">
          <img src={legends} width={1680} height={560} alt="" loading="lazy" />
          <span className="civic-wrap">Leggende</span>
        </Link>
        <div className="civic-wrap home-drawings">
          <Link href="/vocabolario" className="home-words">
            <img src={words} width={1380} height={460} alt="" loading="lazy" />
            <span>Vocabolario</span>
          </Link>
          {DRAWINGS.filter(([, href]) => isPublished(href)).map(
            ([label, href, position]) => (
              <Link href={href} key={href}>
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
        </div>
        <div className="civic-wrap">
          <Links className="home-links" items={HOME_LINKS.city} />
        </div>
      </nav>

      <nav className="civic-wrap home-part home-maps" aria-labelledby="atlanti">
        <div>
          {/* Shared links point to /#atlanti. */}
          <h2 id="atlanti" tabIndex={-1}>
            Le mappe
          </h2>
          <Links className="home-primary" items={HOME_LINKS.maps} />
        </div>
        <figure>
          <img src={sections} width={608} height={889} alt="" loading="lazy" />
          <figcaption>Sezioni di censimento ISTAT 2021</figcaption>
        </figure>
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
