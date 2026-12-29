import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, ArrowUpRight, BookOpen, Play } from "lucide-react";
import { CouncilReader, sourceLink } from "@/pages/CouncilReader";
import { archiveKinds, archiveOrigins, useSessionArchive } from "@/lib/sessionArchive";
import { clock } from "@/lib/sessionWords";
import {
  recordingLength,
  recordingsFor,
  sessionRecordings,
  youtubeId,
  type SessionRecording,
} from "@/data/sessionRecordings";
import "./sessionReplay.css";

const longDay = (day: string, year = true) =>
  new Date(day + "T12:00:00Z").toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    ...(year && { year: "numeric" }),
    timeZone: "UTC",
  });

/** I testi firmati dell'archivio, se ci sono. Altrimenti la lettura sul dispositivo. */
function Words({ session, recording, seek }: {
  session: string;
  recording: SessionRecording;
  seek?: (ms: number) => void;
}) {
  const { items, status } = useSessionArchive();
  const published = items.filter((item) => item.session === session);
  if (published.length)
    return (
      <div className="replay-published">
        {published.map((item) => (
          <article key={item.id}>
            <p>
              {[archiveKinds[item.kind], item.person, item.start !== null && clock(item.start * 1000)]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <h4>{item.topic}</h4>
            <div>{item.text}</div>
            <p>
              {archiveOrigins[item.origin]} · {item.source}
            </p>
          </article>
        ))}
      </div>
    );
  return (
    <>
      <p role="status">
        {status === "loading"
          ? "Controllo i testi pubblicati…"
          : "Questo sito non pubblica ancora il testo della seduta. Puoi leggerlo dai sottotitoli del video."}
      </p>
      <CouncilReader
        key={recording.url}
        day={recording.day}
        video={youtubeId(recording.url)}
        seek={seek}
      />
    </>
  );
}

export function SessionReplay({ session }: { session: string }) {
  const recordings = recordingsFor(session);
  const section = useRef<HTMLElement>(null);
  const [chosen, choose] = useState(() => {
    const id = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("video");
    const asked = recordings.findIndex((r) => id && youtubeId(r.url) === id);
    // Without a choice, the first day of the sitting.
    return asked === -1 ? recordings.length - 1 : asked;
  });
  const [from, play] = useState<number | null>(null);
  const [reading, read] = useState(false);
  useEffect(() => {
    if (window.location.hash === "#rivedi") section.current?.scrollIntoView?.();
  }, [session]);
  const recording = recordings[chosen];
  if (!recording) return null;
  const video = youtubeId(recording.url);
  const length = recordingLength(recording);
  return (
    <section id="rivedi" ref={section} className="replay scroll-mt-36" aria-labelledby="rivedi-titolo" data-reading={reading}>
      <h2 id="rivedi-titolo">Che cosa si è detto</h2>
      {recordings.length > 1 && (
        <div className="replay-days" role="group" aria-label="Giorni della seduta">
          {recordings
            .map((r, i) => [r, i] as const)
            .reverse()
            .map(([r, i]) => (
              <button
                type="button"
                key={r.url}
                aria-pressed={i === chosen}
                onClick={() => {
                  choose(i);
                  play(null);
                }}
              >
                {longDay(r.day, false)}
              </button>
            ))}
        </div>
      )}
      <div className="replay-body">
        <div className="replay-watch">
          {video && from !== null ? (
            <iframe
              key={video + from}
              src={`https://www.youtube-nocookie.com/embed/${video}?autoplay=1&start=${from}`}
              title={`Consiglio comunale, ${longDay(recording.day)}`}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : video ? (
            <button type="button" className="replay-screen" onClick={() => play(0)}>
              <Play size={30} fill="currentColor" aria-hidden="true" />
              <strong>Guarda la registrazione</strong>
              {length && <span>{length}</span>}
            </button>
          ) : (
            <a className="replay-screen" href={recording.url} target="_blank" rel="noreferrer">
              <ArrowUpRight size={30} aria-hidden="true" />
              <strong>Guarda su {recording.publisher}</strong>
              {length && <span>{length}</span>}
            </a>
          )}
          <p>
            Ripresa di {recording.publisher}, non del Comune. Può essere incompleta.
            {video && from === null && " Il video si carica da YouTube dopo il clic."}
          </p>
          {video && from !== null && (
            <a className="replay-out" href={sourceLink(video, from * 1000)} target="_blank" rel="noreferrer">
              Non parte? Apri su YouTube <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
        <div className="replay-words">
          {reading ? (
            <Words session={session} recording={recording}
              seek={video ? (ms) => play(Math.floor(ms / 1000)) : undefined} />
          ) : (
            <button type="button" className="replay-read" onClick={() => read(true)}>
              <BookOpen size={24} aria-hidden="true" />
              <span>
                <strong>Leggi le parole</strong>
                Cerca un tema, salta al minuto in cui se ne parla.
              </span>
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/** Le sedute che si possono riascoltare, dalla più recente. */
export function RecordedSessions() {
  const [all, showAll] = useState(false);
  return (
    <section className="replay-list" aria-labelledby="riascolta-titolo">
      <h2 id="riascolta-titolo">Riascolta il Consiglio</h2>
      <ul data-all={all}>
        {sessionRecordings.map((r) => {
          const video = youtubeId(r.url);
          return (
            <li key={r.url}>
              <Link href={`/convocazioni/${r.session}${video ? "?video=" + video : ""}#rivedi`}>
                <Play size={16} fill="currentColor" aria-hidden="true" />
                <strong>{longDay(r.day)}</strong>
                <span>{recordingLength(r) || "Durata non indicata"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <button type="button" aria-expanded={all} onClick={() => showAll(!all)}>
        {all ? "Mostra meno" : `Altre ${sessionRecordings.length - 2} registrazioni`}
      </button>
    </section>
  );
}
