import { lazy, Suspense, useEffect } from "react";
import { Link } from "wouter";
import { HomeSearch } from "@/components/home/HomeSearch";
import { searchSections } from "@/components/search/sectionSearch";
import { PageMeta } from "@/components/seo/PageMeta";
import { withPublicBasePath } from "@/lib/publicBasePath";
import panorama from "@/assets/lamezia.svg";
import "./home.css";

const HomeNews = lazy(() => import("./HomeNews"));

type Destination = readonly [label: string, href: string];

export const HOME_SECTIONS: {
  id: string;
  title: string;
  links: readonly Destination[];
}[] = [
  {
    id: "comune",
    title: "Comune",
    links: [
      ["Sedute", "/convocazioni"],
      ["Contratti", "/contratti"],
      ["Amministratori", "/organi"],
      ["Albo pretorio", "/albo"],
      ["Delibere", "/delibere"],
      ["Progetti PNRR", "/pnrr"],
      ["Fornitori", "/incarichimetro"],
      ["Programma del sindaco", "/promessometro"],
      ["Proposte civiche", "/proposte-civiche"],
      ["Open Data", "/opendata"],
    ],
  },
  {
    id: "citta",
    title: "Città",
    links: [
      ["Cosa fare", "/vivere-lamezia"],
      ["Accadde oggi", "/calendario-civico"],
      ["Vocabolario", "/vocabolario"],
      ["Proverbi", "/vocabolario?vista=proverbi"],
      ["Poesie", "/poesie"],
      ["Leggende", "/leggende"],
      ["Sapori", "/sapori"],
      ["Legalità", "/legalita"],
    ],
  },
  {
    // Shared links point to /#atlanti.
    id: "atlanti",
    title: "Mappe",
    links: [
      ["Territorio", "/atlante-territoriale"],
      ["Case e affitti", "/atlante-territoriale?tema=casa"],
      ["Autobus", "/atlante-mobilita"],
      ["Piste ciclabili", "/lamezia-ciclabile"],
      ["Incidenti stradali", "/atlante-territoriale?tema=incidenti"],
      ["Lamezia di notte", "/atlante-notturno"],
      ["Temi per quartiere", "/temi"],
      ["Elezioni 2025", "/atlante-elettorale"],
    ],
  },
];

// A section appears here only once it is part of the public navigation.
const published = new Set(
  searchSections.map(({ href }) => href.split("?")[0].replace(/\/$/, "")),
);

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
        <picture className="home-sky">
          <source
            media="(min-width: 52.01rem)"
            srcSet={withPublicBasePath("/lamezia-incisione.webp")}
          />
          <img
            width={1600}
            height={300}
            alt=""
            src={panorama}
            fetchPriority="high"
          />
        </picture>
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
        <section aria-labelledby="novita">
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

        <div data-tour="home-themes">
          {HOME_SECTIONS.map(({ id, title, links }) => (
            <nav key={id} aria-labelledby={id}>
              <h2 id={id} tabIndex={-1}>
                {title}
              </h2>
              <ul className="home-links">
                {links
                  .filter(([, href]) => published.has(href.split("?")[0]))
                  .map(([label, href]) => (
                    <li key={href}>
                      <Link href={href}>{label}</Link>
                    </li>
                  ))}
              </ul>
            </nav>
          ))}
        </div>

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
