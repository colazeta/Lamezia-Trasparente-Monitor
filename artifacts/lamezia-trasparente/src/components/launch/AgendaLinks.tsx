import { Play, BookOpen } from "lucide-react";
import { clock } from "@/lib/sessionWords";
import type { Decision } from "@/data/sessionVotes";
import type { SessionDocument } from "@/lib/sessionText";
import {
  continuation,
  octoberDay,
  octoberPoint,
  octoberSession,
  octoberVideo,
} from "@/data/octoberAgenda";
import "./agendaLinks.css";

export type Jump = { session: string; day: string } & (
  | { video: string; ms: number }
  | { chapter: string }
);

export function AgendaLinks({
  session,
  point,
  title,
  text,
  go,
  act,
  dayOfNotice,
}: {
  session: string;
  point: number;
  title: string;
  text: SessionDocument | null;
  go: (jump: Jump) => void;
  act?: Decision;
  dayOfNotice?: string;
}) {
  const item =
    session === octoberSession ? octoberPoint(point, title) : undefined;
  const chapters = (text?.session === session ? text.days : []).flatMap(
    ({ day, chapters }) =>
      chapters
        .filter((c) => {
          // The second notice renumbers the points. Never infer a cross-day match by position.
          if (act) return day === act.date && c.act === act.number;
          return (
            day === dayOfNotice &&
            (session !== octoberSession || day === octoberDay) &&
            c.key === String(point)
          );
        })
        .filter((c) => c.turns.some((t) => t.text))
        .map((c) => ({ day, chapter: c.key })),
  );
  if (!item && !chapters.length) return null;
  return (
    <div className="agenda-links">
      {item && (
        <div className="agenda-outcome">
          <strong>{item.outcome}</strong>
          {item.source && (
            <a href={item.source[1]} target="_blank" rel="noreferrer">
              Secondo {item.source[0]}
            </a>
          )}
          {item.notice && (
            <a
              href={"https://www.delibo.it/api/documento/" + item.notice[1]}
              target="_blank"
              rel="noreferrer"
            >
              Nota di pubblicazione · Delibera {item.notice[0]}
            </a>
          )}
          {point >= 4 && (
            <a href={continuation} target="_blank" rel="noreferrer">
              Rinvio al 12 ottobre · Punto {point - 3}
            </a>
          )}
        </div>
      )}
      {chapters.map(({ day, chapter }) => (
        <button
          key={day + chapter}
          type="button"
          onClick={() => go({ session, day, chapter })}
        >
          <BookOpen size={16} aria-hidden /> Leggi gli interventi ·{" "}
          {day.split("-").reverse().join("/")}
        </button>
      ))}
      {item?.clips && (
        <details>
          <summary>
            Interventi e video del 9 ottobre · {item.clips.length} passaggi
          </summary>
          <p>
            Minuti indicativi dai sottotitoli automatici di YouTube. Ripresa di
            City One.
          </p>
          <div className="agenda-times">
            {item.clips.map(([ms, label]) => (
              <button
                type="button"
                key={ms}
                onClick={() =>
                  go({ session, day: octoberDay, video: octoberVideo, ms })
                }
              >
                <Play size={14} aria-hidden /> <time>{clock(ms)}</time> {label}
              </button>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
