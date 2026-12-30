import { Playback, useEmbeddedVideo, usePlaying } from "@/lib/sessionPlayback";
import { clock } from "@/lib/sessionWords";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, Play } from "lucide-react";
import { CouncilReader, sourceLink } from "@/pages/CouncilReader";
import type { Jump } from "./AgendaLinks";
import { references, octoberVideo } from "@/data/octoberAgenda";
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
  const archive = useSessionText(session);
  return <Replay key={session} session={session} archive={archive} />;
}

function OctoberGuide({ seek }: { seek: (ms: number) => void }) {
  const active = usePlaying(references);
  return (
    <div className="replay-guide">
      <strong>Due passaggi del 9 ottobre</strong>
      <p>Minuti indicativi dai sottotitoli automatici. Titoli dalla{" "}
        <a href="https://albo.tinnvision.cloud/allegati/2026_3221_1_X?ente=00301390795">convocazione</a>.
      </p>
      {references.map((r) => (
        <button key={r.ms} type="button" onClick={() => seek(r.ms)} aria-current={active === r ? "time" : undefined}>
          <time>{clock(r.ms)}</time> {r.title}
        </button>
      ))}
    </div>
  );
}

export function Replay({ session, archive, jump }: {
  session: string;
  archive: ReturnType<typeof useSessionText>;
  jump?: Jump;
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
  const [wanted, read] = useState(false);
  // Il testo pubblicato entra da solo nella scheda. Senza, resta la lettura sul dispositivo.
  const { text, unavailable } = archive;
  const handled = useRef<Jump | undefined>(undefined);
  const [chapter, show] = useState<{ day: string; key: string }>();
  useEffect(() => {
    if (!jump || jump.session !== session || jump === handled.current) return;
    handled.current = jump;
    const index = recordings.findIndex((r) => r.day === jump.day);
    if ("ms" in jump && (index < 0 || youtubeId(recordings[index].url) !== jump.video)) return;
    if (index >= 0 && index !== chosen) {
      player.reset();
      choose(index);
    }
    if ("ms" in jump) {
      player.seek(jump.ms);
      section.current?.focus({ preventScroll: true });
      section.current?.scrollIntoView?.({ block: "start" });
    } else {
      player.reset();
      show({ day: jump.day, key: jump.chapter });
    }
  }, [jump, session, recordings, chosen, player]);
  useEffect(() => {
    if (window.location.hash === "#rivedi") section.current?.scrollIntoView?.();
  }, [session]);
  const recording = recordings[chosen];
  if (!recording)
    return text ? (
      <section id="rivedi" ref={section} tabIndex={-1} className="replay scroll-mt-36" aria-labelledby="rivedi-titolo">
        <h2 id="rivedi-titolo">Che cosa si è detto</h2>
        {text.days.map(({ day }) => (
          <SessionText key={day} text={text} day={day} target={chapter?.day === day ? chapter : undefined} />
        ))}
      </section>
    ) : null;
  const words = text?.days.some((d) => d.day === recording.day) ? text : null;
  const reading = wanted || words !== null;
  const video = youtubeId(recording.url);
  const length = recordingLength(recording);
  const source = words?.days.find((d) => d.day === recording.day)?.video;
  const seek = video && (!source || source === video) ? player.seek : undefined;
  return (
    <section id="rivedi" ref={section} tabIndex={-1} className="replay scroll-mt-36" aria-labelledby="rivedi-titolo" data-reading={reading}>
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
        <div className="replay-words">
          <Playback.Provider value={seek ? player.clock : null}>
            {!reading && video === octoberVideo && seek && <OctoberGuide seek={seek} />}
            {words ? (
              <SessionText key={recording.day} text={words} day={recording.day} seek={seek} target={chapter?.day === recording.day ? chapter : undefined} />
            ) : reading ? (
              <>
                <p role="status">
                  {unavailable ? "Archivio temporaneamente non disponibile." : "Questo sito non pubblica ancora il testo della seduta."} Puoi aprire un file o incollare i sottotitoli.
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
          </Playback.Provider>
        </div>
      </div>
    </section>
  );
}
