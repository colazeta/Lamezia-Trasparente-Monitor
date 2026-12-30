import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, Play } from "lucide-react";
import { CouncilReader, sourceLink } from "@/pages/CouncilReader";
import { useSessionText } from "@/lib/sessionText";
import {
  recordingLength,
  recordingsFor,
  youtubeId,
} from "@/data/sessionRecordings";
import { SessionText } from "./SessionText";
import "./sessionReplay.css";

const longDay = (day: string, year = true) =>
  new Date(day + "T12:00:00Z").toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    ...(year && { year: "numeric" }),
    timeZone: "UTC",
  });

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
  const [wanted, read] = useState(false);
  // Il testo pubblicato entra da solo nella scheda. Senza, resta la lettura sul dispositivo.
  const text = useSessionText(session);
  useEffect(() => {
    if (window.location.hash === "#rivedi") section.current?.scrollIntoView?.();
  }, [session]);
  const recording = recordings[chosen];
  if (!recording)
    return text ? (
      <section id="rivedi" ref={section} className="replay scroll-mt-36" aria-labelledby="rivedi-titolo">
        <h2 id="rivedi-titolo">Che cosa si è detto</h2>
        {text.days.map(({ day }) => (
          <SessionText key={day} text={text} day={day} />
        ))}
      </section>
    ) : null;
  const words = text?.days.some((d) => d.day === recording.day) ? text : null;
  const reading = wanted || words !== null;
  const video = youtubeId(recording.url);
  const length = recordingLength(recording);
  const seek = video ? (ms: number) => play(Math.floor(ms / 1000)) : undefined;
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
          {words ? (
            <SessionText key={recording.day} text={words} day={recording.day} seek={seek} />
          ) : reading ? (
            <>
              <p role="status">
                Questo sito non pubblica ancora il testo della seduta. Puoi leggerlo dai sottotitoli del video.
              </p>
              <CouncilReader key={recording.url} day={recording.day} video={video} seek={seek} />
            </>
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
