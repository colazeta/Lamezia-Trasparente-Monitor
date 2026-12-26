import { lazy, Suspense, useRef } from "react";
import { ChevronDown, FileText, HardHat, Scale } from "lucide-react";
import { Link, Redirect } from "wouter";
import { HomeLandscape } from "@/components/home/HomeLandscape";
import { HomeNatale } from "@/components/home/HomeNatale";
import { HomeSearch } from "@/components/home/HomeSearch";
import { usePaused } from "@/components/home/motion/clock";
import { useLivingFlame } from "@/components/home/motion/useLivingFlame";
import { ListSkeleton } from "@/components/layout/LoadingSkeleton";
import { PageMeta } from "@/components/seo/PageMeta";
import { isChristmasSeason } from "@/lib/christmasSeason";
import { useNow } from "@/lib/useNow";
import "./home.css";
import "./homeMotion.css";
import "./homeToday.css";

const HomeWeek = lazy(() => import("@/components/home/HomeWeek"));
const HomeComune = lazy(() => import("@/components/home/HomeComune"));
const HomeTiles = lazy(() => import("@/components/home/HomeTiles"));

const longDay = new Intl.DateTimeFormat("it-IT", {
  timeZone: "Europe/Rome",
  weekday: "long",
  day: "numeric",
  month: "long",
});

export function Home() {
  const titleDot = useRef<HTMLElement>(null);
  const moving = !usePaused();
  useLivingFlame(moving);
  const now = useNow();

  // The atlases left the home for their own collection.
  if (window.location.hash === "#atlanti")
    return <Redirect to="/esplora/mappe" replace />;

  const title = (
    <>
      <p className="home-date">{longDay.format(now)}</p>
      <h1 id="home-title">
        Oggi <span>a Lamezia</span>
        <em ref={titleDot}>.</em>
      </h1>
    </>
  );
  return (
    <div className="civic-service-home" data-motion={moving || undefined}>
      <PageMeta
        title="a Lumera — che cosa succede a Lamezia Terme"
        description="Eventi, sedute del Comune e contratti recenti. Da qui si aprono atti, spesa pubblica, amministratori, mappe e tradizioni di Lamezia Terme."
        path="/"
      />
      {isChristmasSeason(now) ? (
        <HomeNatale now={now}>{title}</HomeNatale>
      ) : (
        <section className="civic-panorama" aria-labelledby="home-title">
          <HomeLandscape titleDot={titleDot} />
          <div className="civic-wrap">
            {title}
            <HomeSearch />
          </div>
        </section>
      )}

      <nav className="civic-wrap home-registers" aria-label="Consultazione diretta">
        <Link href="/contratti"><HardHat aria-hidden="true" />Contratti</Link>
        <Link href="/albo/"><FileText aria-hidden="true" />Albo Pretorio</Link>
        <Link href="/legalita"><Scale aria-hidden="true" />Legalità</Link>
      </nav>

      <div className="civic-wrap home-today">
        <section aria-labelledby="home-week" className="home-week">
          <div className="home-today-head">
            <h2 id="home-week">Questa settimana</h2>
            <Link href="/vivere-lamezia">Agenda</Link>
          </div>
          <Suspense fallback={<ListSkeleton label="Carico gli eventi…" rows={5} />}>
            <HomeWeek now={now} />
          </Suspense>
        </section>
        <div>
          <section aria-labelledby="home-comune">
            <h2 id="home-comune">Dal Comune</h2>
            <Suspense fallback={<ListSkeleton label="Carico gli atti…" rows={3} />}>
              <HomeComune now={now} />
            </Suspense>
          </section>
          <div className="home-tiles">
            <Suspense fallback={null}>
              <HomeTiles now={now} />
            </Suspense>
          </div>
        </div>
      </div>

      <div className="civic-wrap">
        <details className="civic-service-disclosure home-sources">
          <summary>
            Fonti e aggiornamenti <ChevronDown aria-hidden="true" />
          </summary>
          <div className="max-w-3xl space-y-3 pb-6 leading-6 text-muted-foreground">
            <p>
              Una notizia non conferma da sola una decisione del Comune. La
              copertura è parziale. Altri atti possono essere disponibili presso
              il Comune.
            </p>
            <p>
              L’Albo corrente è distinto dall’archivio storico. Trovi il link al
              portale ufficiale e la data dell’ultima rilevazione verificata,
              quando disponibile.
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
  );
}
