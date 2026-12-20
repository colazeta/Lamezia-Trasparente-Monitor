import { useState } from "react";
import { ArrowUpRight, ChevronDown, Search } from "lucide-react";
import { Link } from "wouter";
import {
  archivio,
  famiglie,
  filtra,
  numeroArticoli,
  periodo,
  voci,
  vuoti,
  type Episodio,
} from "@/lib/cronaca";
import "./cronaca.css";

const giorno = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const mese = new Intl.DateTimeFormat("it-IT", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const data = (iso: string) => giorno.format(new Date(iso));
const vociPerPagina = 15;

function Scheda({ item }: { item: Episodio }) {
  const { temporal, quality } = item;
  return (
    <article className="cr-entry" id={"fatto-" + item.event_id}>
      <div className="cr-date">
        <time dateTime={temporal.start}>
          {temporal.end
            ? giorno.formatRange(
                new Date(temporal.start),
                new Date(temporal.end),
              )
            : data(temporal.start)}
        </time>
        {temporal.end && (
          <small>
            {quality.has_source_conflict ? "Date discordanti" : "Intervallo"}
          </small>
        )}
      </div>
      <div className="cr-story">
        <h3>{item.title}</h3>
        <p>{item.summary}</p>
        {item.procedural_summary && (
          <p>
            <strong>Sviluppi</strong> · {item.procedural_summary}
          </p>
        )}
        <ul className="cr-codes" aria-label="Tipologie di ricerca">
          {item.tipi.map((v, i) => (
            <li key={v.codice}>
              <b>{v.codice}</b> {v.tipologia}
              {item.offences[i].attempt_status === "attempted"
                ? " · tentativo"
                : ""}
            </li>
          ))}
        </ul>
      </div>
      <details className="cr-sources">
        <summary>
          {item.sources.length} articoli{" "}
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <ul>
          {item.sources.map((s) => (
            <li key={s.source_id}>
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                {s.testata} <ArrowUpRight size={14} aria-hidden="true" />
                <span className="sr-only"> · {item.title} (nuova scheda)</span>
                <time dateTime={s.published_at}>{data(s.published_at)}</time>
              </a>
            </li>
          ))}
        </ul>
        <small>Verifica del {data(item.updated_at)}</small>
      </details>
    </article>
  );
}

export function Cronaca() {
  const [f, setFiltri] = useState(vuoti);
  const [limite, setLimite] = useState(vociPerPagina);
  function modifica(patch: Partial<typeof vuoti>) {
    setFiltri({ ...f, ...patch });
    setLimite(vociPerPagina);
  }
  if (!archivio?.length)
    return (
      <section className="civic-wrap cr-page">
        <h1 className="civic-title">Cronaca di Lamezia</h1>
        <p role="status">
          L’archivio è temporaneamente indisponibile. I dati richiedono una
          verifica.
        </p>
      </section>
    );
  const risultati = filtra(archivio, f);
  const n = numeroArticoli(risultati);
  const periodi = [...new Set(archivio.map(periodo))];
  const testate = [
    ...new Set(archivio.flatMap((e) => e.sources.map((s) => s.testata))),
  ].sort((a, b) => a.localeCompare(b, "it"));
  const aggiornato = archivio
    .map((e) => e.updated_at)
    .sort()
    .at(-1)!;
  return (
    <div className="civic-wrap cr-page">
      <header>
        <div className="cr-top">
          <Link href="/legalita">Legalità e memoria</Link>
          <span>
            Ultima revisione{" "}
            <time dateTime={aggiornato}>{data(aggiornato)}</time>
          </span>
        </div>
        <h1 className="civic-title">Cronaca di Lamezia</h1>
        <p className="civic-intro-text">
          Dal 1° gennaio 2026 raccogliamo le notizie sui fatti avvenuti a
          Lamezia Terme. Ogni scheda riunisce gli articoli che raccontano lo
          stesso episodio.
        </p>
        <p className="cr-note">
          <strong>La raccolta è parziale.</strong> Le notizie dipendono dalla
          copertura della stampa. I conteggi descrivono l’archivio e non
          misurano la criminalità. Le ipotesi e le misure cautelari non
          accertano responsabilità.
        </p>
      </header>
      <section aria-label="Filtri della rassegna" className="cr-filters">
        <label className="cr-query">
          Cerca nell’archivio
          <span>
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={f.q}
              placeholder="Parola o codice"
              onChange={(e) => modifica({ q: e.target.value })}
            />
          </span>
        </label>
        <label>
          Periodo del fatto
          <select
            value={f.mese}
            onChange={(e) => modifica({ mese: e.target.value })}
          >
            <option value="">Tutti i periodi</option>
            {periodi
              .filter((p) => p !== "intervallo")
              .sort()
              .reverse()
              .map((p) => (
                <option key={p} value={p}>
                  {mese.format(new Date(p + "-01"))}
                </option>
              ))}
            {periodi.includes("intervallo") && (
              <option value="intervallo">Tra più mesi</option>
            )}
          </select>
        </label>
        <label>
          Famiglia
          <select
            value={f.famiglia}
            onChange={(e) => modifica({ famiglia: e.target.value, tipo: "" })}
          >
            <option value="">Tutte le famiglie</option>
            {famiglie.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Tipologia
          <select
            value={f.tipo}
            onChange={(e) => modifica({ tipo: e.target.value })}
          >
            <option value="">Tutte le tipologie</option>
            {famiglie
              .filter((v) => !f.famiglia || v === f.famiglia)
              .map((v) => (
                <optgroup label={v} key={v}>
                  {voci
                    .filter((t) => t.famiglia === v)
                    .map((t) => (
                      <option key={t.codice} value={t.codice}>
                        {t.codice} · {t.tipologia}
                      </option>
                    ))}
                </optgroup>
              ))}
          </select>
        </label>
        <label>
          Testata
          <select
            value={f.fonte}
            onChange={(e) => modifica({ fonte: e.target.value })}
          >
            <option value="">Tutte le testate</option>
            {testate.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      </section>
      <details className="cr-method">
        <summary>Come leggere date, fonti e {voci.length} tipologie</summary>
        <p>
          Il catalogo di ricerca raggruppa le tipologie in {famiglie.length}{" "}
          famiglie. Una scheda può avere più codici descrittivi. Nessun codice
          equivale a una qualificazione giudiziaria. Un articolo può documentare
          più azioni distinte e più testate possono riprendere lo stesso
          comunicato.
        </p>
        <p>
          Le schede seguono la data del fatto o del riscontro indicato. Gli
          intervalli a cavallo di due mesi compaiono solo in «Tra più mesi» e
          nella vista completa. I periodi assenti dal filtro sono privi di
          schede. Le date accanto alle testate indicano la pubblicazione.
        </p>
        <p>
          Il filtro per testata seleziona le schede che la citano e conserva gli
          altri articoli. Tralasciamo nomi, indirizzi e punti sulla mappa. Per
          segnalare sviluppi o chiedere una rettifica usa i{" "}
          <Link href="/contatti">contatti del progetto</Link>.
        </p>
      </details>
      <section aria-labelledby="cr-list">
        <div className="cr-result">
          <h2 id="cr-list" aria-live="polite" aria-atomic="true">
            {risultati.length} {risultati.length === 1 ? "episodio" : "episodi"}
            <span>
              {" "}
              · {n} {n === 1 ? "articolo" : "articoli"}{" "}
              {n === 1 ? "collegato" : "distinti"}
            </span>
          </h2>
          <button
            type="button"
            onClick={() => modifica(vuoti)}
            disabled={!Object.values(f).some(Boolean)}
          >
            Azzera filtri
          </button>
        </div>
        {risultati.length === 0 && (
          <p className="cr-empty">
            Nessuna scheda corrisponde alla ricerca. Prova a togliere un filtro
            o a cambiare parola.
          </p>
        )}
        {risultati.slice(0, limite).map((e) => (
          <Scheda key={e.event_id} item={e} />
        ))}
        {risultati.length > limite && (
          <button
            className="cr-more"
            type="button"
            onClick={() => setLimite(limite + vociPerPagina)}
          >
            Mostra altri episodi
          </button>
        )}
      </section>
    </div>
  );
}
