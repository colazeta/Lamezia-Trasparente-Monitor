import { useState } from "react";
import { usaSchedeLocali } from "./SchedaLocale";
import { Link } from "wouter";
import {
  ArrowDownToLine,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Link2,
} from "lucide-react";
import { withPublicBasePath } from "../../lib/publicBasePath";
import { richiestaPresidio } from "../../lib/presidi/richieste";
import {
  bozza,
  confronti,
  esiti,
  descriviEsito,
  revisioni,
  fasi,
  giorno,
  nome,
  schedaTesto,
  valore,
  type Fascicolo,
  type Verifica,
} from "./fascicoli";

function url(s: string) {
  if (/^\/(?!\/)[^\\\s]*$/.test(s)) return withPublicBasePath(s as `/${string}`);
  return /^https:\/\/[^\s\\]+$/.test(s) ? s : "";
}
const assoluto = (s: string) => (url(s) ? new URL(url(s), window.location.origin).href : "");

function Copia({ testo, link = false }: { testo: () => string; link?: boolean }) {
  const [stato, set] = useState("");
  const Icon = stato === "ok" ? Check : link ? Link2 : Copy;
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(testo());
            set("ok");
          } catch {
            set("manuale");
          }
        }}
      >
        <Icon size={16} aria-hidden />
        <span aria-live="polite">
          {stato === "ok" ? "Copiato" : link ? "Copia link" : "Copia bozza"}
        </span>
      </button>
      {stato === "manuale" && (
        <label>
          Copia manualmente
          <textarea readOnly onFocus={(e) => e.target.select()} value={testo()} />
        </label>
      )}
    </>
  );
}

function Lotti({ lotti }: { lotti: NonNullable<Verifica["lotti"]> }) {
  const coppie = confronti(lotti);
  const max = Math.max(1, ...lotti.map((l) => l.project?.lot ?? 0));
  return (
    <div className="mc-lotti">
      <strong>Pubblicazione e valore del lotto</strong>
      {lotti.map((l) => (
        <div key={l.cig}>
          <div className="mc-line">
            <Link href={"/contratti?q=" + l.cig}>{l.cig}</Link>
            <span>{giorno(l.day)}</span>
            <b>{valore(l.project?.lot)}</b>
          </div>
          <span className="mc-bar" aria-hidden>
            <i style={{ width: (Math.max(0, l.project?.lot ?? 0) / max) * 100 + "%" }} />
          </span>
          <small>
            CPV {l.project?.cpv ?? "n.d."} · {l.category?.toLocaleLowerCase("it")}
          </small>
        </div>
      ))}
      <details open={coppie.some((c) => c.stesso)}>
        <summary>Confronto tra coppie ({coppie.length})</summary>
        {coppie.map((c) => (
          <p key={c.a + c.b}>
            <b>
              {c.a} / {c.b}
            </b>{" "}
            ·{" "}
            {c.giorni === 0 ? "stesso giorno" : c.giorni === 1 ? "1 giorno" : c.giorni + " giorni"}{" "}
            ·{" "}
            {c.stesso === null ? (
              "CPV n.d."
            ) : c.stesso ? (
              <strong>stesso CPV</strong>
            ) : (
              "CPV diversi"
            )}
          </p>
        ))}
      </details>
    </div>
  );
}

function Passaggio({ f, v, aperto }: { f: Fascicolo; v: Verifica; aperto: boolean }) {
  const testo = bozza(f, v);
  const storia = revisioni(f.id, v);
  const traccia = v.traccia && v.esito !== "riscontrato" && richiestaPresidio(v.traccia);
  const fonti = [...v.riferimenti].sort((a, b) => (a.data ?? "z").localeCompare(b.data ?? "z"));
  return (
    <details className="mc-step" open={aperto}>
      <summary>
        <span className={"mc-state " + v.esito}>{esiti[v.esito]}</span>
        <strong>{v.domanda}</strong>
      </summary>
      <p>{v.fatto}</p>
      {v.lotti && <Lotti lotti={v.lotti} />}
      <p className="mc-note">{v.limite}</p>
      <div className="mc-next">
        <b>Prossima verifica</b>
        <p>{v.prossimo}</p>
      </div>
      <ol className="mc-time" aria-label="Riferimenti in ordine cronologico">
        {fonti.map((a, i) => (
          <li key={i}>
            <small>
              {a.data
                ? (a.dataOsservazione ? "Consultato il " : "") + giorno(a.data)
                : "Riferimento"}
            </small>
            {url(a.url) ? (
              <a href={url(a.url)} target="_blank" rel="noopener noreferrer">
                {a.titolo} <ArrowUpRight size={14} aria-hidden />
              </a>
            ) : (
              a.titolo
            )}
          </li>
        ))}
      </ol>
      <details className="mc-method">
        <summary>Criterio e perimetro</summary>
        <p>{v.metodo}</p>
      </details>
      {storia.length > 0 && (
        <details className="mc-method">
          <summary>
            Storico degli esiti ·{" "}
            {storia.length === 1 ? "prima lettura" : storia.length + " revisioni"}
          </summary>
          {[...storia].reverse().map(({ data, scheda }, i) => (
            <div key={storia.length - i}>
              <p>
                <b>
                  {giorno(data)} · {descriviEsito(scheda.esito)}
                </b>
                {" · "}
                {i === 0 ? "Scheda attuale" : "Revisione " + (storia.length - i)}
              </p>
              {i > 0 && (
                <>
                  <p>
                    {scheda.domanda} {scheda.fatto}
                  </p>
                  <p>{scheda.metodo}</p>
                  <p>
                    {scheda.limite} {scheda.prossimo}
                  </p>
                  <details>
                    <summary>Fonti della revisione {storia.length - i}</summary>
                    <ul>
                      {scheda.riferimenti.map((a, j) => (
                        <li key={j}>
                          {giorno(a.data)} ·{" "}
                          {url(a.url) ? (
                            <a href={url(a.url)} target="_blank" rel="noopener noreferrer">
                              {a.titolo}
                            </a>
                          ) : (
                            a.titolo
                          )}
                        </li>
                      ))}
                    </ul>
                  </details>
                </>
              )}
            </div>
          ))}
        </details>
      )}
      <Link className="mc-more" href={v.link}>
        {v.codice === "cronologie"
          ? "Tutte le cronologie"
          : v.esito === "segnale"
            ? "Vedi nei contratti"
            : "Apri la verifica nei Presìdi"}{" "}
        ↗
      </Link>
      {traccia && (
        <div className="mc-draft">
          <Link href={"/accesso-civico?presidio=" + v.traccia}>Prepara l’accesso civico</Link>
          <p>
            {traccia.titolo}
            {traccia.periodo === null
              ? " · Inserisci " + f.id.slice(4) + " nella pagina successiva."
              : ""}
          </p>
        </div>
      )}
      {testo && (
        <details className="mc-draft">
          <summary>
            {v.codice === "rinvii-bdncp"
              ? "Chiedi di correggere il rinvio"
              : "Prepara una richiesta di documenti"}
          </summary>
          <p>Bozza da verificare e completare. Nessun invio automatico.</p>
          <p className="mc-text">{testo}</p>
          <div className="mc-tools">
            <Copia testo={() => testo} />
            <Link href="/accesso-civico">Guida all’accesso civico ↗</Link>
          </div>
        </details>
      )}
    </details>
  );
}

export function Dettaglio({
  f,
  edizione,
  fase,
  novita,
  salva,
  preferita,
}: {
  f: Fascicolo;
  edizione: string;
  fase?: string;
  novita: boolean;
  salva: (fase?: string) => void;
  preferita?: Verifica;
}) {
  const Icon = fase ? BookmarkCheck : Bookmark;
  const [titolo, codice] = nome(f);
  function scarica() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([schedaTesto(f, edizione, assoluto)], { type: "text/plain;charset=utf-8" }),
    );
    a.download = "Lamezia-" + f.id.replace(/[^\w-]/g, "-") + ".txt";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  const elenco = preferita
    ? [preferita, ...f.verifiche.filter((v) => v !== preferita)]
    : f.verifiche;
  return (
    <article className="mc-detail" aria-label={f.titolo}>
      <h3>{titolo}</h3>
      {codice && <p className="mc-context">{codice}</p>}
      <div className="mc-tools">
        <button
          type="button"
          aria-pressed={!!fase}
          onClick={() => salva(fase ? undefined : fasi[0])}
        >
          <Icon size={16} aria-hidden />
          {fase ? "Seguito" : "Segui"}
        </button>
        {/^(?:cup:[A-Z]\d{2}[A-Z]\d{11}|cig:[A-Z0-9]{10})$/.test(f.id) && (
          <Link
            className="mc-more"
            href={"/monitoraggio?incrocio=" + encodeURIComponent(f.id.slice(4))}
          >
            Cerca atti collegati
          </Link>
        )}
        <Copia link testo={() => assoluto("/monitoraggio?fascicolo=" + encodeURIComponent(f.id))} />
        {usaSchedeLocali() && f.verifiche.some((v) => v.codice === "cronologie") && (
          <Link
            className="mc-more"
            href={"/monitoraggio/nuovo?fascicolo=" + encodeURIComponent(f.id)}
          >
            Aggiungi appunti
          </Link>
        )}
        <button type="button" onClick={scarica}>
          <ArrowDownToLine size={16} aria-hidden />
          Scarica
        </button>
      </div>
      {fase && (
        <div className="mc-private">
          <label>
            Il tuo stato · solo su questo browser
            <select value={fase} onChange={(e) => salva(e.target.value)}>
              {fasi.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          {novita && (
            <button type="button" onClick={() => salva(fase)}>
              Dati cambiati · segna come letto
            </button>
          )}
        </div>
      )}
      {elenco.map((v, i) => (
        <Passaggio key={v.codice} f={f} v={v} aperto={!i} />
      ))}
    </article>
  );
}
