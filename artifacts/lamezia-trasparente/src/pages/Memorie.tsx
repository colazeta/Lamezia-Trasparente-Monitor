import { lazy, Suspense, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronRight, Heart } from "lucide-react";
import { Link } from "wouter";
import { ArchivePhoto } from "@/components/memorie/ArchivePhoto";
import { workers } from "@/data/mestieri";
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

/** Una persona al giorno, in ordine, con la data civile italiana. */
export function workerOf(day: string) {
  const days = (Date.parse(day) - Date.parse("2026-12-29")) / 86_400_000;
  return workers[((days % workers.length) + workers.length) % workers.length];
}

function People({ day }: { day: string }) {
  const [choice, choose] = useState<{ day: string; id: string } | null>(null);
  const root = useRef<HTMLElement>(null);
  const worker =
    (choice?.day === day && workers.find((w) => w.id === choice.id)) || workerOf(day);
  const next = workers[(workers.indexOf(worker) + 1) % workers.length];
  return (
    <section ref={root} className="mem-people" aria-labelledby="mem-people">
      <h2 id="mem-people">Chi lavorava qui</h2>
      <article key={worker.id} aria-live="polite" aria-atomic="true">
        {worker.photo && <ArchivePhoto id={worker.photo} />}
        <div>
          <p className="mem-trade">{worker.trade}</p>
          <h3>{worker.name}</h3>
          <p>{worker.text}</p>
          {worker.link && (
            <Link className="mem-link" href={worker.link.href}>
              {worker.link.label} <ArrowRight size={16} aria-hidden />
            </Link>
          )}
          <a
            className="mem-source"
            href={worker.source.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {worker.source.label} <ArrowUpRight size={14} aria-hidden />
          </a>
        </div>
      </article>
      <button
        type="button"
        className="mem-next"
        onClick={() => {
          choose({ day, id: next.id });
          root.current?.scrollIntoView?.({ block: "start" });
        }}
      >
        <small>Un’altra persona</small>
        <strong>{next.name}</strong>
        <ArrowRight size={20} aria-hidden />
      </button>
    </section>
  );
}

/** Una persona al giorno e le nove raccolte, dentro l’apertura di Memorie. */
export function Memorie() {
  return (
    <>
      <People day={romeDay(useNow())} />
      <nav className="mem-index" aria-label="Raccolte di Memorie">
        {sections.map(([title, links]) => (
          <section key={title}>
            <h2>{title}</h2>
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
