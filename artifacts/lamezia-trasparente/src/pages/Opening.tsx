import type { CSSProperties, MouseEventHandler, ReactNode, RefObject } from "react";
import {
  Activity, ArrowLeft, BookOpen, Braces, BriefcaseBusiness, CalendarDays, ChartNoAxesCombined, ChevronRight,
  ClipboardList, CloudSun, Database, FileCheck, FileSearch, Handshake, HeartHandshake, Landmark, Lightbulb,
  Library, ListChecks, ListTree, Mail, MapPin, Megaphone, Newspaper, PencilLine, Radar, Rss, Scale, ShieldCheck,
  Signpost, UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Link } from "wouter";
import { atlases } from "@/components/atlas/editions";
import { returnToList } from "@/components/layout/useListReturn";
import { PageMeta } from "@/components/seo/PageMeta";
import "./opening.css";

const icons = new Map<string, LucideIcon>([
  ["/convocazioni", UsersRound],
  ["/delibere", FileCheck],
  ["/albo/", ClipboardList],
  ["/regolamenti", BookOpen],
  ["/vivere-lamezia", CalendarDays],
  ["/avvisi", Megaphone],
  ["/stagioni", CloudSun],
  ["/terzo-settore", HeartHandshake],
  ["/segnalazioni", PencilLine],
  ["/accesso-civico", FileSearch],
  ["/proposte-civiche", Lightbulb],
  ["/interventi-locali", Signpost],
  ["/guida", ListTree],
  ["/chi-siamo", UsersRound],
  ["/contatti", Mail],
  ["/note-legali", Scale],
  ["/opendata", Database],
  ["/fonti-dati", Library],
  ["/stato-monitoraggio", Activity],
  ["/feeds", Rss],
  ["/sviluppatori", Braces],
  ["/organi", Landmark],
  ["/amministratori", UsersRound],
  ["/macchina-comunale", BriefcaseBusiness],
  ["/monitoraggio", Radar],
  ["/promessometro", ListChecks],
  ["/performance", ChartNoAxesCombined],
  ["/incarichimetro", Handshake],
  ["/piao", ShieldCheck],
  ["/opendata#ricerca", MapPin],
  ["/cronaca", Newspaper],
  ["/presidi", ShieldCheck],
  ...Object.values(atlases).map(({ href, Icon }): [string, LucideIcon] => [href, Icon]),
]);

export interface Path {
  href: string;
  label: string;
  /** Un valore o un limite che cambia la scelta. Non una descrizione. */
  note?: ReactNode;
}

/** Le strade che partono dalla raccolta: tutta la riga è cliccabile. */
export function Paths({ label, items, wide = false }: { label: string; items: readonly Path[]; wide?: boolean }) {
  return (
    <nav className={wide ? "lx-list ap-paths ap-doors" : "lx-list ap-paths"} aria-label={label}>
      {items.map((item) => {
        const Icon = icons.get(item.href);
        return (
          <Link key={item.href} href={item.href}>
            {Icon && <Icon aria-hidden />}
            <span>
              <strong>{item.label}</strong>
              {item.note && <small>{item.note}</small>}
            </span>
            <ChevronRight size={16} aria-hidden />
          </Link>
        );
      })}
    </nav>
  );
}

/** L’apertura di una raccolta: manifesto, titolo e ritorno a Esplora. */
export function Opening({
  list,
  slug,
  title,
  description,
  heading,
  poster,
  night,
  focus,
  anchor,
  scale,
  className,
  children,
}: {
  list: { root: RefObject<HTMLDivElement | null>; remember: MouseEventHandler<HTMLElement> };
  slug: string;
  title: string;
  description: string;
  /** Il titolo com’è composto sul manifesto, senza il punto finale. */
  heading: ReactNode;
  poster: string;
  /** Tonalità del cielo del manifesto, in HSL: lo prosegue sul telefono. */
  night?: string;
  /** Altezza del ritaglio nella fascia del telefono. */
  focus?: string;
  /** Altezza del ritaglio sullo schermo largo, quando il soggetto sta in basso. */
  anchor?: string;
  /** Corpo del titolo rispetto a Decisioni, quando una parola sola è più lunga. */
  scale?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      ref={list.root}
      onClickCapture={list.remember}
      className={"lx lx-detail ap" + (className ? " " + className : "")}
      data-raccolta={slug}
      style={{ "--ap-poster": `url("${poster}")`, "--ap-night": night, "--ap-focus": focus, "--ap-anchor": anchor, "--ap-scale": scale } as CSSProperties}
    >
      <PageMeta title={title + " — a Lumera"} description={description} path={"/esplora/" + slug} />
      <header className="ap-hero">
        <span className="ap-art" aria-hidden />
        <Link href="/esplora" onClickCapture={returnToList} aria-label="Torna a Esplora">
          <ArrowLeft size={17} aria-hidden /> Esplora
        </Link>
        <h1>{heading}<em aria-hidden>.</em></h1>
      </header>
      <div className="ap-column">{children}</div>
    </div>
  );
}
