import { Play, BookOpen } from "lucide-react";
import { discussionFor } from "@/data/octoberDiscussion";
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
  const discussion = item && discussionFor(point, title);
  const start = item?.clips?.[0][0];
  const listen = (ms: number) =>
    go({ session, day: octoberDay, video: octoberVideo, ms });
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
      {discussion && (
        <details className="agenda-debate">
          <summary>{discussion.question}</summary>
          {start !== undefined && (
            <p className="debate-origin">
              {point >= 4
                ? "9 ottobre · Discussione comune ai punti 4–7"
                : "9 ottobre · Sintesi dalla registrazione di City One"}
            </p>
          )}
          <dl>
            {discussion.positions.map(([names, role, view, offset], i) => (
              <div key={i}>
                <dt>
                  {names.length > 0 && <strong>{names.join(" e ")}</strong>}
                  <span>{role}</span>
                </dt>
                <dd>
                  {view}
                  {offset !== undefined && (
                    <button
                      type="button"
                      aria-label={"Ascolta · " + [...names, role].join(" · ")}
                      onClick={() => listen(offset)}
                    >
                      <Play size={14} aria-hidden />
                      Ascolta
                    </button>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {discussion.ballots && (
            <section
              className="debate-ballots"
              aria-label="Votazioni del 9 ottobre"
            >
              <h4>Esiti proclamati in aula</h4>
              {discussion.ballots.map(
                ([label, yes, no, abstentions, offset]) => (
                  <div key={label}>
                    <button
                      type="button"
                      aria-label={"Ascolta l’esito · " + label}
                      onClick={() => listen(offset)}
                    >
                      <Play size={14} aria-hidden />
                      {label}
                    </button>
                    <span>
                      {yes} favorevoli · {no} contrari · {abstentions}{" "}
                      {abstentions === 1 ? "astenuto" : "astenuti"}
                    </span>
                  </div>
                ),
              )}
              <p>
                Il dettaglio nominativo sarà disponibile dopo il riscontro
                sull’atto.
              </p>
            </section>
          )}
          <p className="debate-end">{discussion.conclusion}</p>
          <div className="debate-sources">
            {point === 2 && start !== undefined && (
              <button type="button" onClick={() => listen(5880000)}>
                <Play size={14} aria-hidden />
                Ascolta lo scrutinio
              </button>
            )}
            <a href={discussion.source[1]} target="_blank" rel="noreferrer">
              Resoconto · {discussion.source[0]}
            </a>
            {start !== undefined && (
              <button
                type="button"
                onClick={() =>
                  go({
                    session,
                    day: octoberDay,
                    video: octoberVideo,
                    ms: start,
                  })
                }
              >
                <Play size={14} aria-hidden /> Riascolta il dibattito
              </button>
            )}
          </div>
        </details>
      )}
      {item && (
        <div className="agenda-outcome">
          <strong>{item.outcome}</strong>
          {item.source && item.source[1] !== discussion?.source[1] && (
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
    </div>
  );
}
