import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import type { Decision } from "@/data/sessionVotes";
import type { SessionDocument, SessionTurn } from "@/lib/sessionText";
import "./spokenWords.css";

const FIRST = 40;

/** Il punto di cui servono le parole. */
export interface Asked {
  points: readonly number[];
  acts: readonly number[];
  /** Giorno e parole del titolo ufficiale: valgono anche in seconda convocazione. */
  day?: string;
  match?: string;
}

/**
 * I passaggi di un punto, in ordine. Una seconda convocazione ricomincia a
 * numerare: il numero vale solo nel giorno dell’avviso, poi contano l’atto o il titolo.
 */
export function spokenOn(text: SessionDocument, noticeDay: string | undefined, asked: Asked) {
  const turns = text.days.flatMap(({ day, chapters }) =>
    chapters
      .filter((c) =>
        // Con la delibera da una parte e dall’altra decide solo quella.
        c.act !== null && asked.acts.length > 0
          ? asked.acts.includes(c.act)
          : (asked.match && day === asked.day && c.title.includes(asked.match)) ||
            (asked.acts.length === 0 && day === noticeDay && asked.points.includes(Number(c.key))),
      )
      .flatMap((c) => c.turns),
  );
  return turns.some((t) => t.text) ? turns : [];
}

/** Chi parla e che cosa dice, parola per parola. */
export function SpokenWords({
  text,
  turns,
  who,
}: {
  text: SessionDocument;
  turns: readonly SessionTurn[];
  /** Solo una voce, senza ripeterne il nome. */
  who?: string;
}) {
  const [all, showAll] = useState(false);
  const names = new Map(text.people);
  const name = (t: SessionTurn) =>
    t.who === null ? "Voce da riconoscere" : t.who === "presidenza" ? "Presidenza" : names.get(t.who);
  const said = who ? turns.filter((t) => t.who === who) : turns;
  const shown = all ? said : said.slice(0, FIRST);
  return (
    <div className="spoken">
      <p className="spoken-limit">
        {said.every((t) => t.read)
          ? "Trascrizione riletta. Non è il verbale."
          : "Trascrizione automatica, può contenere errori. Non è il verbale."}
      </p>
      {shown.map((t, i) => (
        <div key={t.ms + "-" + i}>
          {!who && t.text && (i === 0 || !shown[i - 1].text || shown[i - 1].who !== t.who) && (
            <h4>{name(t)}</h4>
          )}
          {t.text ? <p>{t.text}</p> : <p className="spoken-gap">Passaggio in attesa di rilettura.</p>}
        </div>
      ))}
      {shown.length < said.length && (
        <button type="button" onClick={() => showAll(true)}>
          Continua a leggere
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

/** Le parole di un punto sotto il punto stesso, dove non ci sono sintesi da affiancare. */
export function SpokenPoint({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="spoken-open" aria-expanded={open} onClick={() => setOpen(!open)}>
        Leggi parola per parola
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && children}
    </>
  );
}

/** Per gli ordini del giorno senza interventi raccontati. */
export function wordsBelow(text: SessionDocument, noticeDay?: string) {
  return function words(point: number, act?: Decision) {
    const turns = spokenOn(text, noticeDay, { points: [point], acts: act ? [act.number] : [] });
    return turns.length > 0 ? (
      <SpokenPoint>
        <SpokenWords text={text} turns={turns} />
      </SpokenPoint>
    ) : null;
  };
}
