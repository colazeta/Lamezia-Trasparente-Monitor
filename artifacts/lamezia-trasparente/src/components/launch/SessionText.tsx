import { octoberSession } from "@/data/octoberAgenda";
import { usePlaying } from "@/lib/sessionPlayback";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { ChevronDown, PencilLine, Search } from "lucide-react";
import { decisions } from "@/data/sessionVotes";
import { correctionLink, type SessionDocument, type SessionTurn } from "@/lib/sessionText";
import { clock } from "@/lib/sessionWords";
import { VoteResult } from "./SessionVotes";
import "./sessionBrief.css";
import "./sessionVotes.css";

const PRIMI = 30;
const IGNOTA = "?";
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

const passaggi = (n: number) => (n === 1 ? "1 passaggio" : `${n} passaggi`);

/**
 * Il testo della seduta dentro la scheda, un punto alla volta.
 *
 * Ogni punto porta il voto scritto nella delibera e chi ha parlato. Il minuto
 * sposta il video. Un errore si segnala dal passaggio stesso.
 */
export function SessionText({ text, day, seek, target }: {
  target?: { key: string };
  text: SessionDocument;
  day: string;
  seek?: (ms: number) => void;
}) {
  const thematic = text.session === octoberSession;
  const parte = text.days.find((d) => d.day === day)!;
  const [cerca, setCerca] = useState("");
  const [voce, setVoce] = useState("");
  const [aperto, apri] = useState<string | null>(parte.chapters[0].key);
  const [tutti, setTutti] = useState<string[]>([]);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (!target) return;
    setCerca("");
    setVoce("");
    apri(target.key);
    const timer = window.setTimeout(() => {
      const button = list.current?.querySelector<HTMLButtonElement>(`[id="punto-${target.key}"] > button`);
      button?.focus({ preventScroll: true });
      button?.scrollIntoView?.({ block: "center" });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [target]);
  const nomi = new Map(text.people);
  const nome = (who: string | null) =>
    who === null ? "Voce da riconoscere" : who === "presidenza" ? "Presidenza" : nomi.get(who)!;
  const parole = piega(cerca).split(/\s+/).filter(Boolean);
  const filtro = parole.length > 0 || voce !== "";
  const passa = (t: SessionTurn) => {
    if (!filtro) return true;
    if (t.text === null || (voce && (t.who ?? IGNOTA) !== voce)) return false;
    const testo = piega(t.text);
    return parole.every((p) => testo.includes(p));
  };
  const punti = parte.chapters
    .map((c) => ({ ...c, visti: c.turns.filter(passa) }))
    .filter((c) => c.visti.length > 0);
  const turni = useMemo(() => parte.chapters.flatMap((c) => c.turns), [parte]);
  const active = usePlaying(turni);
  useEffect(() => {
    if (!active?.text || filtro) return;
    const chapter = parte.chapters.find((c) => c.turns.includes(active));
    if (!chapter) return;
    apri(chapter.key);
    if (chapter.turns.indexOf(active) >= PRIMI)
      setTutti((keys) => keys.includes(chapter.key) ? keys : [...keys, chapter.key]);
  }, [active, filtro, parte]);
  const riletti = turni.filter((t) => t.read).length;
  const voci = [...new Set(turni.flatMap((t) => (t.text === null ? [] : [t.who ?? IGNOTA])))].sort(
    (a, b) => Number(!nomi.has(a)) - Number(!nomi.has(b)) || a.localeCompare(b),
  );
  const giorni = text.days.map((d) => d.day);
  return (
    <div className="session-text">
      <label className="civic-search">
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
      {voci.length > 1 && (
        <select aria-label="Chi parla" value={voce} onChange={(e) => setVoce(e.target.value)}>
          <option value="">Tutte le voci</option>
          {voci.map((v) => (
            <option key={v} value={v}>
              {nome(v === IGNOTA ? null : v)}
            </option>
          ))}
        </select>
      )}
      <p role="status">
        {filtro
          ? passaggi(punti.reduce((n, c) => n + c.visti.length, 0))
          : riletti === turni.length
            ? "Testo automatico, riletto per intero."
            : `Testo automatico, può contenere errori. Passaggi riletti: ${riletti} su ${turni.length}.`}
      </p>
      <ol className="session-points" ref={list}>
        {punti.map((c) => {
          const visibile = filtro || aperto === c.key || parte.chapters.length === 1;
          const intero = filtro || tutti.includes(c.key);
          const mostrati = intero ? c.visti : c.visti.slice(0, PRIMI);
          const voto = decisions.find((d) => d.number === c.act && giorni.includes(d.date));
          return (
            <li key={c.key} id={"punto-" + c.key}>
              <button
                type="button"
                aria-expanded={visibile}
                disabled={filtro}
                onClick={() => apri(aperto === c.key ? null : c.key)}
              >
                <span>
                  {/^\d+$/.test(c.key) && <b>{c.key}</b>} {c.title}
                  <small>
                    {!thematic && clock(c.turns[0].ms) + " · "}{passaggi(c.visti.length)}
                    {voto && ` · Delibera ${voto.number}`}
                  </small>
                </span>
                <ChevronDown size={18} aria-hidden="true" />
              </button>
              {visibile && (
                <>
                  {voto && !filtro && (
                    <div className="session-vote">
                      <VoteResult d={voto} />
                    </div>
                  )}
                  <ol>
                    {mostrati.map((t, i) => (
                      <li aria-current={active === t && t.text ? "time" : undefined} key={t.ms + "-" + i}>
                        {t.text === null ? (
                          <span />
                        ) : seek ? (
                          <button type="button" onClick={() => seek(t.ms)} aria-label={thematic ? `Ascolta il passaggio ${i+1} del punto ${c.key}` : `Ascolta da ${clock(t.ms)}`}>
                            {thematic ? "Ascolta" : clock(t.ms)}
                          </button>
                        ) : (
                          thematic ? <span /> : <time>{clock(t.ms)}</time>
                        )}
                        {t.text === null ? (
                          <p className="session-gap">Passaggio in attesa di rilettura.</p>
                        ) : (
                          <div>
                            {(i === 0 || mostrati[i - 1].text === null || mostrati[i - 1].who !== t.who) && (
                              <h3 data-known={t.who !== null}>
                                {t.who && t.who !== "presidenza" ? (
                                  <Link href={"/amministratori/" + t.who}>{nome(t.who)}</Link>
                                ) : (
                                  nome(t.who)
                                )}
                              </h3>
                            )}
                            <p>
                              <Evidenzia testo={t.text} cerca={cerca} />
                            </p>
                            <a
                              className="session-fix"
                              href={correctionLink(text.session, day, t)}
                              aria-label={`Correggi il passaggio al minuto ${clock(t.ms)}`}
                            >
                              <PencilLine size={14} aria-hidden="true" />
                              {t.read ? "Riletto · Correggi" : "Correggi"}
                            </a>
                          </div>
                        )}
                      </li>
                    ))}
                  </ol>
                  {mostrati.length < c.visti.length && (
                    <button type="button" className="session-more" onClick={() => setTutti([...tutti, c.key])}>
                      Continua, altri {passaggi(c.visti.length - mostrati.length)}
                    </button>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ol>
      <details>
        <summary>Come nasce questo testo</summary>
        <p>
          Lo scrive un programma dall’audio della registrazione ({text.maker}). Aggiornato il{" "}
          {text.updated.split("-").reverse().join("/")}.
        </p>
        <p>Il nome di chi parla viene dalle parole della presidenza o da chi ha riletto, mai dalla voce.</p>
        <p>I voti vengono dalle delibere. Restano fuori i passaggi su persone private, finché qualcuno non li rilegge.</p>
      </details>
    </div>
  );
}
