import { lazy, Suspense, useRef } from "react";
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
const City = lazy(() => import("@/components/home/City"));
const Carburanti = lazy(() => import("@/components/home/Carburanti"));
const Numbers = lazy(() => import("@/components/home/Numbers"));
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

      <div className="home-today">
        <section className="oggi-week" aria-labelledby="home-week">
          <div className="home-today-head"><h2 id="home-week">Questa settimana</h2><Link href="/vivere-lamezia">Agenda</Link></div>
          <Suspense fallback={<ListSkeleton label="Carico gli eventi…" rows={4} />}><HomeWeek now={now}/></Suspense>
        </section>
        <Suspense fallback={<ListSkeleton label="Carico le cronache…" rows={3} />}><City /></Suspense>
        <section className="oggi-comune" aria-labelledby="home-comune">
          <div className="home-today-head"><h2 id="home-comune">Dal Comune</h2><Link href="/albo/">Albo Pretorio</Link></div>
          <Suspense fallback={<ListSkeleton label="Carico gli atti…" rows={3} />}><HomeComune now={now}/></Suspense>
        </section>
        <Suspense fallback={<ListSkeleton label="Carico i carburanti…" rows={3} />}><Carburanti /></Suspense>
        <Suspense fallback={<ListSkeleton label="Carico le serie…" rows={3} />}><Numbers now={now}/></Suspense>
        <Suspense fallback={<ListSkeleton label="Carico le memorie…" rows={3} />}><HomeTiles now={now}/></Suspense>
      </div>
    </div>
  );
}
