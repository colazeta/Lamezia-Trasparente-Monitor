import { BookOpen } from "lucide-react";
import type { Decision } from "@/data/sessionVotes";
import type { SessionDocument } from "@/lib/sessionText";

/** Il punto del testo pubblicato da aprire. */
export type Jump = { session: string; day: string; chapter: string };

/** Da un punto all’ordine del giorno alle parole dette, quando il testo è pubblicato. */
export function AgendaLinks({
  session,
  point,
  text,
  go,
  act,
  dayOfNotice,
}: {
  session: string;
  point: number;
  text: SessionDocument;
  go: (jump: Jump) => void;
  act?: Decision;
  dayOfNotice?: string;
}) {
  const chapters = text.days.flatMap(({ day, chapters }) =>
    chapters
      // A second notice renumbers the points. Never infer a cross-day match by position.
      .filter((c) =>
        act
          ? day === act.date && c.act === act.number
          : day === dayOfNotice && c.key === String(point),
      )
      .filter((c) => c.turns.some((t) => t.text))
      .map((c) => ({ day, chapter: c.key })),
  );
  return (
    <>
      {chapters.map(({ day, chapter }) => (
        <button
          key={day + chapter}
          type="button"
          className="agenda-read"
          onClick={() => go({ session, day, chapter })}
        >
          <BookOpen size={16} aria-hidden="true" /> Leggi le parole dette in aula
        </button>
      ))}
    </>
  );
}
