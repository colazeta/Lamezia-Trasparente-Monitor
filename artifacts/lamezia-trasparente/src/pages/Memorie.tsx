import { lazy, Suspense, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Heart,
} from "lucide-react";
import { Link } from "wouter";
import { returnToList } from "@/components/layout/useListReturn";
import { PageMeta } from "@/components/seo/PageMeta";
import { letture } from "@/data/lettureMemorie";
import { romeDay } from "@/lib/scadenze";
import { useNow } from "@/lib/useNow";
import "./memorie.css";

const AccaddeOggi = lazy(() => import("@/components/calendar/AccaddeOggi"));

const sections = [
  [
    "La lingua",
    [
      ["Vocabolario", "/vocabolario"],
      ["Grammatica", "/grammatica"],
      ["Proverbi", "/vocabolario?vista=proverbi"],
    ],
  ],
  [
    "I racconti",
    [
      ["Poesie", "/poesie"],
      ["Leggende", "/leggende"],
      ["Sapori", "/sapori"],
    ],
  ],
  [
    "La città nel tempo",
    [
      ["Tracce", "/tracce"],
      ["Calendario civico", "/calendario-civico"],
      ["Natale lametino", "/natale"],
    ],
  ],
] as const;

// Si contano le date civili italiane, anche quando il giorno dura 23 o 25 ore.
// Il passo di cinque evita ripetizioni fra terne consecutive e, con 18 schede,
// porta ogni lettura in apertura prima di ricominciare.
export function dailyStories(day: string) {
  const days = (Date.parse(day) - Date.parse("2026-12-28")) / 86_400_000;
  const start = (days * 5) % letture.length;
  return [0, 1, 2].map(
    (i) => letture[(start + i + letture.length) % letture.length],
  );
}

function Feature({ day }: { day: string }) {
  const [selection, select] = useState({ day, index: 0 });
  const index = selection.day === day ? selection.index : 0;
  const stories = dailyStories(day);
  const story = stories[index];
  function move(delta: number) {
    select({ day, index: (index + delta + stories.length) % stories.length });
  }

  return (
    <section
      className="mem-feature"
      aria-label="Le letture del giorno"
      aria-roledescription="carosello"
    >
      <div className="mem-picture">
        <img
          key={story.image}
          src={story.image}
          alt={story.alt}
          fetchPriority="high"
        />
      </div>
      <div className="mem-story">
        <div aria-live="polite" aria-atomic="true">
          <div className="mem-category">
            {story.category}
            <span aria-hidden="true">
              <b>0{index + 1}</b> / 0{stories.length}
            </span>
            <span className="sr-only">
              Lettura {index + 1} di {stories.length}
            </span>
          </div>
          <h2>
            {story.title} <i>{story.italic}</i>
          </h2>
          <p>{story.description}</p>
        </div>
        <div className="mem-controls">
          <Link href={story.href}>
            {story.cta} <ArrowRight size={18} aria-hidden />
          </Link>
          <button
            type="button"
            aria-label="Racconto precedente"
            onClick={() => move(-1)}
          >
            <ArrowLeft size={20} aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Racconto successivo"
            onClick={() => move(1)}
          >
            <ArrowRight size={20} aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}

export function Memorie() {
  const day = romeDay(useNow());
  const index = useRef<HTMLElement>(null);

  function jumpToIndex() {
    index.current?.focus({ preventScroll: true });
    index.current?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <PageMeta
        title="Memorie di Lamezia — a Lumera"
        description="Parole del dialetto, poesie, leggende, sapori e storia di Lamezia Terme. Tre letture al giorno e le raccolte della città."
        path="/esplora/tradizioni"
      />
      <header className="mem-heading">
        <Link
          href="/esplora"
          onClickCapture={returnToList}
          aria-label="Torna a Esplora"
        >
          <ArrowLeft size={17} aria-hidden /> Esplora
        </Link>
        <h1>
          Memorie{" "}
          <i>
            di Lamezia<em aria-hidden>.</em>
          </i>
        </h1>
        <div>
          <button type="button" className="mem-jump" onClick={jumpToIndex}>
            Raccolte <ArrowDown size={16} aria-hidden />
          </button>
          <Link href="/preferiti">
            <Heart size={17} aria-hidden /> Preferiti
          </Link>
        </div>
      </header>
      <Feature day={day} />
      <nav
        className="mem-index"
        aria-label="Raccolte di Memorie"
        tabIndex={-1}
        ref={index}
      >
        {sections.map(([title, links], i) => (
          <section key={title}>
            <h2>
              <i aria-hidden>0{i + 1}</i>
              {title}
            </h2>
            {links.map(([label, href]) => (
              <Link key={href} href={href}>
                {label}
                <ChevronRight size={17} aria-hidden />
              </Link>
            ))}
          </section>
        ))}
      </nav>
      <Suspense fallback={null}>
        <AccaddeOggi index={false} />
      </Suspense>
    </>
  );
}
