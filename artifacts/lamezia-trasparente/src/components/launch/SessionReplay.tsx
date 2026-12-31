import { Playback, sourceLink, useEmbeddedVideo } from "@/lib/sessionPlayback";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { useSessionText } from "@/lib/sessionText";
import {
  recordingLength,
  recordingsFor,
  youtubeId,
} from "@/data/sessionRecordings";
import { SessionText } from "./SessionText";
import "./sessionReplay.css";

const CouncilReader = lazy(() =>
  import("@/pages/CouncilReader").then((m) => ({ default: m.CouncilReader })),
);

const longDay = (day: string, year = true) =>
  new Date(day + "T12:00:00Z").toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    ...(year && { year: "numeric" }),
    timeZone: "UTC",
  });

export function SessionReplay({ session }: { session: string }) {
  const text = useSessionText(session);
  return <Replay key={session} session={session} text={text} />;
}

export function Replay({ session, text, title = "Che cosa si è detto" }: {
  /** «Rivedi la seduta» se la scheda ha già gli interventi, che dicono che cosa si è detto. */
  title?: string;
  session: string;
  text: ReturnType<typeof useSessionText>;
}) {
  const recordings = recordingsFor(session);
  const section = useRef<HTMLElement>(null);
  const [chosen, choose] = useState(() => {
    const id = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("video");
    const asked = recordings.findIndex((r) => id && youtubeId(r.url) === id);
    // Without a choice, the first day of the sitting.
    return asked === -1 ? recordings.length - 1 : asked;
  });
  const player = useEmbeddedVideo();
  const { from } = player;
  // Solo per chi prepara il testo: `?anteprima` lo apre dal dispositivo prima della firma.
  const [preparing] = useState(
    () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("anteprima"),
  );
  useEffect(() => {
    if (window.location.hash === "#rivedi") section.current?.scrollIntoView?.();
  }, [session]);
  const recording = recordings[chosen];
  if (!recording)
    return text ? (
      <section id="rivedi" ref={section} tabIndex={-1} className="replay scroll-mt-36" aria-labelledby="rivedi-titolo">
        <h2 id="rivedi-titolo">{title}</h2>
        {text.days.map(({ day }) => (
          <SessionText key={day} text={text} day={day} />
        ))}
      </section>
    ) : null;
  const words = text?.days.some((d) => d.day === recording.day) ? text : null;
  const video = youtubeId(recording.url);
  const length = recordingLength(recording);
  const source = words?.days.find((d) => d.day === recording.day)?.video;
  const seek = video && (!source || source === video) ? player.seek : undefined;
  return (
    <section id="rivedi" ref={section} tabIndex={-1} className="replay scroll-mt-36" aria-labelledby="rivedi-titolo" data-reading={words !== null || preparing}>
      <h2 id="rivedi-titolo">{title}</h2>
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
                  player.reset();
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
              ref={player.frame}
              onLoad={player.listen}
              src={`${player.host}/embed/${video}?autoplay=1&start=${from}&enablejsapi=1&playsinline=1&origin=${encodeURIComponent(window.location.origin)}`}
              title={`Consiglio comunale, ${longDay(recording.day)}`}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : video ? (
            <button type="button" className="replay-screen" onClick={() => player.seek(0)}>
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
            <a className="replay-out" href={sourceLink(video, player.target)} target="_blank" rel="noreferrer">
              Non parte? Apri su YouTube <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
        {(words || preparing) && (
          <div className="replay-words">
            <Playback.Provider value={seek ? player.clock : null}>
              {words ? (
                <SessionText key={recording.day} text={words} day={recording.day} seek={seek} />
              ) : (
                <Suspense fallback={null}>
                  <CouncilReader key={recording.url} day={recording.day} video={video} seek={seek} />
                </Suspense>
              )}
            </Playback.Provider>
          </div>
        )}
      </div>
    </section>
  );
}
