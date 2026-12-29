import { useState } from "react";
import { Search } from "lucide-react";
import { archiveKinds, archiveOrigins, type ArchiveItem } from "@/lib/sessionArchive";
import { clock } from "@/lib/sessionWords";
import "./sessionBrief.css";

const PRIMI = 12;
const piega = (s: string) =>
  s.toLocaleLowerCase("it").normalize("NFD").replace(/\p{M}/gu, "");

/** Evidenzia la parola senza cambiare il testo: accenti e maiuscole non contano. */
function Evidenzia({ testo, cerca }: { testo: string; cerca: string }) {
  const parola = piega(cerca.trim());
  const piegato = piega(testo);
  // Con legature o segni rari le lunghezze non coincidono: meglio non segnare nulla.
  if (parola.length < 3 || piegato.length !== testo.length) return testo;
  const pezzi = [];
  let da = 0;
  for (let i = piegato.indexOf(parola); i >= 0; i = piegato.indexOf(parola, da)) {
    pezzi.push(testo.slice(da, i), <mark key={i}>{testo.slice(i, i + parola.length)}</mark>);
    da = i + parola.length;
  }
  return [...pezzi, testo.slice(da)];
}

/**
 * Il testo della seduta dentro la scheda.
 *
 * Compare solo con un’edizione firmata e approvata: chi parla, a che minuto e
 * che cosa dice, nell’ordine in cui è successo. Il minuto porta al video.
 */
export function SessionText({ items, seek }: {
  items: readonly ArchiveItem[];
  seek?: (ms: number) => void;
}) {
  const [cerca, setCerca] = useState("");
  const [tutto, setTutto] = useState(false);
  const ordinati = [...items].sort(
    (a, b) => (a.start ?? Infinity) - (b.start ?? Infinity) || (a.page ?? 0) - (b.page ?? 0),
  );
  const parole = piega(cerca).split(/\s+/).filter(Boolean);
  const trovati = ordinati.filter((i) => {
    const testo = piega([i.person, i.topic, i.text].join(" "));
    return parole.every((p) => testo.includes(p));
  });
  const visti = tutto || parole.length ? trovati : trovati.slice(0, PRIMI);
  const origini = [...new Set(items.map((i) => archiveOrigins[i.origin]))].join(", ");
  return (
    <div className="session-text">
      <label>
        <span className="sr-only">Cerca nel testo della seduta</span>
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          autoComplete="off"
          maxLength={140}
          placeholder="Cerca nel testo"
          value={cerca}
          onChange={(e) => setCerca(e.target.value)}
        />
      </label>
      <p role="status">
        {parole.length
          ? trovati.length === 1
            ? "1 passaggio"
            : `${trovati.length} passaggi`
          : `${origini}. Può contenere omissioni.`}
      </p>
      <ol>
        {visti.map((i) => (
          <li key={i.id}>
            {i.start === null ? (
              <span>{i.page === null ? "" : `p. ${i.page}`}</span>
            ) : seek ? (
              <button type="button" onClick={() => seek(i.start! * 1000)}
                aria-label={`Ascolta da ${clock(i.start * 1000)}`}>
                {clock(i.start * 1000)}
              </button>
            ) : (
              <time>{clock(i.start * 1000)}</time>
            )}
            <div>
              <h3>
                {i.person ?? archiveKinds[i.kind]} <span>{i.topic}</span>
              </h3>
              <p>
                <Evidenzia testo={i.text} cerca={cerca} />
              </p>
            </div>
          </li>
        ))}
      </ol>
      {visti.length < trovati.length && (
        <button type="button" onClick={() => setTutto(true)}>
          Tutto il testo, {trovati.length} passaggi
        </button>
      )}
    </div>
  );
}
