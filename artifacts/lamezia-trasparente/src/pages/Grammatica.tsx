import { Manuale } from "./Manuale";
import { useRef, useState } from "react";
import { useLocation, useSearch } from "wouter";
import course from "@/data/grammatica.json";
import hill from "@/assets/vocabolario.webp";
import "./grammatica.css";

const { lessons, sources } = course;
const storageKey = "lt:grammatica:v1";
const numberOf = (index: number) => String(index + 1).padStart(2, "0");

function readProgress(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return lessons.filter(l => Array.isArray(saved) && saved.includes(l.id)).map(l => l.id);
  } catch {
    return [];
  }
}

function Practice({ lesson, complete }: {
  lesson: typeof lessons[number];
  complete: () => void;
}) {
  const [picked, pick] = useState<number>();
  const right = picked === lesson.answer;
  return (
    <fieldset className="gl-practice">
      <legend>{lesson.question}</legend>
      <div>
        {lesson.options.map((option, i) => (
          <button key={option} aria-pressed={i === picked}
            onClick={() => {
              pick(i);
              if (i === lesson.answer) complete();
            }}>
            {option}
          </button>
        ))}
      </div>
      <p role="status">{picked !== undefined && (right
        ? "Esatto! " + lesson.feedback
        : "Riprova. Confronta la frase con la traduzione.")}</p>
    </fieldset>
  );
}

export function Grammatica() {
  const [, navigate] = useLocation();
  const id = new URLSearchParams(useSearch()).get("lezione");
  const [done, setDone] = useState(readProgress);
  const [temporary, setTemporary] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const index = Math.max(0, lessons.findIndex(l => l.id === id));
  const lesson = lessons[index];
  const source = sources[lesson.source as keyof typeof sources];
  const next = lessons[index + 1] ?? lessons.find(l => !done.includes(l.id) && l !== lesson) ?? lessons[0];

  function openLesson(key: string) {
    navigate("/grammatica/?lezione=" + encodeURIComponent(key));
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView?.({ block: "start" });
    });
  }

  function complete() {
    if (done.includes(lesson.id)) return;
    const updated = [...done, lesson.id];
    setDone(updated);
    try {
      localStorage.setItem(storageKey, JSON.stringify(updated));
    } catch {
      setTemporary(true);
    }
  }

  return (
    <div className="gl-book">
      <div className="civic-wrap">
        <header className="gl-cover">
          <div>
            <span className="gl-label">{id ? "Corso · Esercizi" : "Manuale di grammatica · Prima edizione"}</span>
            <h1>Grammatica <em>del lametino</em></h1>
            <nav aria-label="Raccolte linguistiche">
              <a href="/grammatica/" aria-current={!id ? "page" : undefined}>Manuale</a>
              <a href="/grammatica/?lezione=suoni" aria-current={id ? "page" : undefined}>Corso</a>
              <a href="/vocabolario/">Vocabolario</a>
              <a href="/vocabolario/?vista=proverbi">Proverbi</a>
              <a href="/poesie/">Poesie</a>
            </nav>
          </div>
          <img src={hill} width="1380" height="460" alt="" />
        </header>
        {!id ? <Manuale /> : <div className="gl-grid">
          <nav aria-label="Lezioni">
            <div className="gl-label">{done.length} / {lessons.length} completate</div>
            <progress aria-label="Lezioni completate" value={done.length} max={lessons.length} />
            {temporary && <small>Progressi disponibili solo finché la pagina resta aperta.</small>}
            <select aria-label="Scegli una lezione" value={lesson.id} onChange={e => openLesson(e.target.value)}>
              {lessons.map((l, i) => <option value={l.id} key={l.id}>{numberOf(i)} · {l.topic} {done.includes(l.id) ? "✓" : ""}</option>)}
            </select>
            <ol>
              {lessons.map((l, i) => (
                <li key={l.id}>
                  <button aria-current={i === index ? "step" : undefined} onClick={() => openLesson(l.id)}>
                    <span>{numberOf(i)}</span>{l.topic}
                    {done.includes(l.id) && <span aria-label="Completata">✓</span>}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <article>
            <div className="gl-panel">
              <h2 tabIndex={-1} ref={heading}>{numberOf(index)} · {lesson.topic} / {source.area}</h2>
              <blockquote>{lesson.quote.split("*").map((part, i) =>
                i % 2 ? <mark key={i}>{part}</mark> : part
              )}</blockquote>
              <p>{lesson.translation}</p>
            </div>
            <h3>{lesson.title}</h3>
            {lesson.notes.map(note => <p key={note}>{note}</p>)}
            <details>
              <summary>Fonte e variante locale</summary>
              <a href={source.url} target="_blank" rel="noopener noreferrer">{source.credit} ↗</a>
              <p>La grafia segue la fonte. La spiegazione riguarda questi esempi e non esaurisce le parlate lametine.</p>
            </details>
            <Practice key={lesson.id} lesson={lesson} complete={complete} />
            <div className="gl-turn">
              {index > 0 && <button onClick={() => openLesson(lessons[index - 1].id)}>← Indietro</button>}
              <button onClick={() => openLesson(next.id)}>{index + 1 === lessons.length ? "Ripassa" : "Avanti"} · {next.topic} →</button>
            </div>
            <details>
              <summary>Laboratorio orale · Come lo diresti a casa?</summary>
              <p>Fatti raccontare una passeggiata di ieri e poi la stessa strada durante l’infanzia. Quali verbi descrivono un fatto concluso? Quali un’abitudine?</p>
              <p>Annota frase, traduzione e luogo dove chi parla ha imparato il dialetto. Chiedi il consenso prima di registrare e, separatamente, prima di pubblicare. Cerchiamo in particolare testimonianze di Sant’Eufemia.</p>
            </details>
          </article>
        </div>}
      </div>
    </div>
  );
}
