import { ArchivePlaces } from "@/components/ArchivePlaces";
import { useState } from "react";
import { Link } from "wouter";
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Copy,
  Layers,
  MapPin,
  Check,
} from "lucide-react";
import streets from "@/data/atlas-streets.json";
import localities from "@/data/atlas-places.json";
import { withPublicBasePath } from "@/lib/publicBasePath";
import {
  memoryResources,
  dateLabel,
  placeProfile,
  storyPath,
  type Memory,
  type MemoryPlace,
} from "@/lib/civicCalendar";
import { samePlace } from "@/lib/calendarGraph";
import { traceHref, tracesLinkedTo } from "@/data/tracce";
import { Photograph } from "./Photograph";

const otherSections: Record<string, [string, string]> = {
  trame: ["Trame Festival", "/legalita/trame-festival"],
  "giorno-che-non-ce": ["Legalità e memoria", "/legalita"],
  "primo-aereo": [
    "Traffico aeroportuale",
    "/opendata?tema=mobility-connections&dataset=lamezia-air-traffic-monthly",
  ],
  "neve-a-sambiase": [
    "Clima di Lamezia",
    "/opendata?tema=climate-territory&dataset=lamezia-climate-daily",
  ],
  fiocchi: [
    "Clima di Lamezia",
    "/opendata?tema=climate-territory&dataset=lamezia-climate-daily",
  ],
  museo: ["Progetti PNRR", "/pnrr"],
};

export function atlasLink(place: MemoryPlace) {
  const params = new URLSearchParams();
  if (place.locality) params.set("localita", place.locality);
  // An ANNCSU camera is an indicative street view, never an event coordinate.
  const bounds =
    place.street &&
    streets.streets.find((s) => s.name === place.street)?.bounds;
  if (bounds)
    params.set(
      "vistaMappa",
      [0, 1]
        .map((i) => ((bounds[0][i] + bounds[1][i]) / 2).toFixed(4))
        .join(",") + ",16",
    );
  return "/atlante-territoriale" + (params.size ? "?" + params.toString() : "");
}

function Share({ event }: { event: Memory }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const url = new URL(
    withPublicBasePath(storyPath(event) as `/${string}`),
    window.location.origin,
  ).href;
  return (
    <div className="memory-share">
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setStatus("copied");
          } catch {
            setStatus("manual");
          }
        }}
      >
        {status === "copied" ? (
          <Check size={16} aria-hidden />
        ) : (
          <Copy size={16} aria-hidden />
        )}
        <span aria-live="polite">
          {status === "copied" ? "Link copiato" : "Copia link"}
        </span>
      </button>
      {status === "manual" && (
        <input
          aria-label="Link da copiare"
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
          autoFocus
        />
      )}
    </div>
  );
}

export function Story({
  event,
  eyebrow,
  select,
}: {
  event: Memory;
  eyebrow: string;
  select?: (e: Memory) => void;
}) {
  const place = memoryResources.places[event.place],
    other = otherSections[event.id];
  const nearby = select ? samePlace(event) : [];
  const profile = placeProfile(place);
  const area = place.locality
    ? localities.places[place.locality as keyof typeof localities.places]
    : undefined;
  return (
    <article className="memory-hero" aria-labelledby="story-title">
      <Photograph event={event} />
      <div className="memory-text">
        <div className="memory-byline">
          <span className="memory-kicker">{eyebrow}</span>
          <span>{memoryResources.themes[event.theme]}</span>
        </div>
        <p className="memory-date">{dateLabel(event)}</p>
        <h2 id="story-title">{event.title}</h2>
        <ArchivePlaces archive="storie" id={event.id} title={event.title} />
        <Link
          href={atlasLink(place)}
          className="memory-map"
          title={"Apri l’Atlante territoriale" + (area ? " · " + area : "")}
        >
          <MapPin size={16} aria-hidden />
          {place.label}
          <ArrowUpRight size={15} aria-hidden />
        </Link>
        <p className="memory-story">{event.story}</p>
        {tracesLinkedTo("/calendario-civico/?storia=" + event.id).map(
          ({ sight }) => (
            <Link
              key={sight.id}
              href={traceHref(sight.id)}
              className="memory-map"
            >
              <Layers size={16} aria-hidden />
              Traccia storica · {sight.title}
            </Link>
          ),
        )}
        <div className="memory-actions">
          <details className="memory-evidence">
            <summary>
              <BookOpen size={16} aria-hidden />
              Fonti e testimonianze
              <ChevronDown size={16} aria-hidden />
            </summary>
            <div>
              {event.historicalSignificance && (
                <p>
                  <b>Perché lo ricordiamo</b> · {event.historicalSignificance}
                </p>
              )}
              <p>
                <b>{event.evidence.kind}</b> · {event.evidence.note}
              </p>
              <ul>
                {event.evidence.sources.map((id) => {
                  const source = memoryResources.sources[id];
                  return (
                    <li key={id}>
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href={source.url}
                      >
                        {source.label} ↗
                      </a>
                    </li>
                  );
                })}
              </ul>
              <p>
                Atlante ·{" "}
                {area
                  ? "Località ISTAT 2021 di riferimento (" + area + ")."
                  : "Vista comunale."}{" "}
                {place.street
                  ? "Inquadratura indicativa dalla via nell’indirizzario ANNCSU."
                  : ""}
              </p>
              {profile && (
                <p>
                  <Link href={profile}>Memoria amministrativa del luogo ↗</Link>
                </p>
              )}
              {other && (
                <Link href={other[1]}>{other[0]} su Lamezia Trasparente ↗</Link>
              )}
            </div>
          </details>
          <Share event={event} />
        </div>
        {select && nearby.length > 0 && (
          <div className="memory-place">
            <span>Qui anche</span>
            {nearby.map((e) => (
              <button type="button" key={e.id} onClick={() => select(e)}>
                {e.title} · {e.year ?? "Tradizione"} ↗
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
