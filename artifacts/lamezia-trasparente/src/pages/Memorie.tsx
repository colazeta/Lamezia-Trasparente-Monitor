import { lazy, Suspense, useState } from "react";
import { ArrowRight, ChevronRight, Heart } from "lucide-react";
import { Link } from "wouter";
import { letture } from "@/data/lettureMemorie";
import { romeDay } from "@/lib/scadenze";
import { useNow } from "@/lib/useNow";
import "./memorie.css";

const AccaddeOggi = lazy(() => import("@/components/calendar/AccaddeOggi"));

const shortDay = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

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

function Readings({ day }: { day: string }) {
  const [selection, select] = useState({ day, index: 0 });
  const index = selection.day === day ? selection.index : 0;
  const stories = dailyStories(day);
  const story = stories[index];
  return (
    <section aria-label="Le letture del giorno">
      <div className="ap-top">
        <h2>Letture di oggi</h2>
        <span>{shortDay.format(new Date(day))}</span>
      </div>
      <div className="ap-dates" role="group" aria-label="Scegli una lettura">
        {stories.map((entry, i) => (
          <button
            type="button"
            key={entry.href}
            onClick={() => select({ day, index: i })}
            aria-pressed={i === index}
            aria-controls="mem-reading"
          >
            <b aria-hidden>{i + 1}</b>
            <span>{entry.category}</span>
          </button>
        ))}
      </div>
      <article id="mem-reading" className="mem-reading" aria-live="polite" aria-atomic="true">
        <img key={story.image} src={story.image} alt={story.alt} />
        <div>
          <h2>
            {story.title} <i>{story.italic}</i>
          </h2>
          <p>{story.description}</p>
          <Link className="ap-more" href={story.href}>
            {story.cta} <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
      </article>
    </section>
  );
}

/** Le letture del giorno e le nove raccolte, dentro l’apertura di Memorie. */
export function Memorie() {
  return (
    <>
      <Readings day={romeDay(useNow())} />
      <nav className="mem-index" aria-label="Raccolte di Memorie">
        {sections.map(([title, links], i) => (
          <section key={title}>
            <h2>
              <i aria-hidden>0{i + 1}</i>
              {title}
            </h2>
            {links.map(([label, href]) => (
              <Link key={href} href={href}>
                {label}
                <ChevronRight size={16} aria-hidden />
              </Link>
            ))}
          </section>
        ))}
      </nav>
      <Suspense fallback={null}>
        <AccaddeOggi index={false} />
      </Suspense>
      <section className="ap-archive" aria-label="Salvati">
        <Link href="/preferiti">
          <Heart size={17} aria-hidden /> Preferiti
        </Link>
      </section>
    </>
  );
}
