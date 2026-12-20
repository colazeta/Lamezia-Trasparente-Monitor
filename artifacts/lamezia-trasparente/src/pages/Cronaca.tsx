import { lazy, Suspense, useRef, useState } from "react";
import {
  BarChart3, MapPin, List,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Info,
  Newspaper,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Link } from "wouter";
import {
  archivio,
  coperturaMensile,
  famiglie,
  filtra,
  numeroArticoli,
  periodo,
  voci,
  vuoti,
  type Episodio,
} from "@/lib/cronaca";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { Statistiche } from "./CronacaStatistiche";
import "./cronaca.css";

const Mappa = lazy(() => import("./CronacaMappa"));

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
const numeri = new Map<string, number>();
for (const item of archivio ?? []) {
  for (const voce of item.tipi) {
    numeri.set(voce.codice, (numeri.get(voce.codice) ?? 0) + 1);
  }
}

function Catalogo({ scegli }: { scegli: (codice: string) => void }) {
  const pannello = useRef<HTMLDetailsElement>(null);
  return (
    <details className="cr-catalogue" ref={pannello}>
      <summary>
        <BookOpen size={17} aria-hidden="true" /> Sfoglia il catalogo{" "}
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <p>
        Le {voci.length} tipologie sono raccolte in {famiglie.length} famiglie.
        Seleziona una voce per cercarla nell’intero archivio. Il numero indica
        le schede disponibili. Uno stesso episodio può rientrare in più voci.
      </p>
      <div className="cr-families">
        {famiglie.map((nome) => (
          <details key={nome}>
            <summary>
              {nome}
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            {voci
              .filter((v) => v.famiglia === nome)
              .map((v) => {
                const totale = numeri.get(v.codice) ?? 0;
                return (
                  <button
                    type="button"
                    key={v.codice}
                    onClick={() => {
                      if (pannello.current) pannello.current.open = false;
                      scegli(v.codice);
                    }}
                  >
                    <b>{v.codice}</b>
                    <span>{v.tipologia}</span>
                    <span>
                      {totale}
                      <span className="sr-only">
                        {" "}
                        {totale === 1 ? "scheda" : "schede"}
                      </span>
                    </span>
                  </button>
                );
              })}
          </details>
        ))}
      </div>
    </details>
  );
}

function Scheda({ item, mostra }: { item: Episodio; mostra: () => void }) {
  const { temporal, quality } = item;
  return (
    <article className="cr-entry" id={"fatto-" + item.event_id}>
      <div className="cr-date">
        <time dateTime={temporal.start}>
          {temporal.end ? (
            giorno.formatRange(new Date(temporal.start), new Date(temporal.end))
          ) : (
            <>
              <b>{Number(temporal.start.slice(-2))}</b>{" "}
              {mese.format(new Date(temporal.start))}
            </>
          )}
        </time>
        {temporal.end && (
          <small>
            {quality.has_source_conflict ? "Date discordanti" : "Intervallo"}
          </small>
        )}
      </div>
      <div className="cr-story">
        <h3>{item.title}</h3>
        <button type="button" className="cr-show-place" onClick={mostra}
          aria-label={"Mostra sulla mappa " + item.luogo.nome + " · " + item.title}>
          <MapPin size={15} aria-hidden="true" />
          {item.luogo.livello === "Comune" ? "Solo comune · Lamezia Terme" : item.luogo.nome}
        </button>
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
          <Newspaper size={17} aria-hidden="true" />
          {item.sources.length} articoli
          <span className="sr-only"> per {item.title}</span>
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
  const [vista, setVista] = useState(() => typeof window !== "undefined" && window.location.hash === "#statistiche" ? "Statistiche" : "Episodi");
  const viste = useRef<HTMLDivElement>(null);
  const [aperti, setAperti] = useState(false);
  const quadro = useRef<HTMLDetailsElement>(null);
  const filtri = useRef<HTMLElement>(null);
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
  const anni = [...new Set(archivio.map(e => e.temporal.start.slice(0, 4)))];
  const periodi = [...new Set(archivio.map(periodo))];
  const testate = [
    ...new Set(archivio.flatMap((e) => e.sources.map((s) => s.testata))),
  ].sort((a, b) => a.localeCompare(b, "it"));
  const aggiornato = archivio
    .map((e) => e.updated_at)
    .sort()
    .at(-1)!;
  const copertura = coperturaMensile(archivio, aggiornato);
  const conIntervallo = archivio.filter((e) => e.temporal.end).length;
  const discordanti = archivio.filter((e) => e.quality.has_source_conflict).length;
  const attivi = [
    {
      key: "mese",
      label:
        f.mese === "intervallo"
          ? "Tra più mesi"
          : f.mese.length === 4 ? f.mese : f.mese && mese.format(new Date(f.mese + "-01")),
    },
    { key: "famiglia", label: f.famiglia },
    { key: "tipo", label: voci.find((v) => v.codice === f.tipo)?.tipologia },
    { key: "fonte", label: f.fonte },
    { key: "luogo", label: archivio.find(e => e.luogo.id === f.luogo)?.luogo.nome },
  ].filter((filtro) => filtro.label);
  return (
    <div className="cr-page">
      <header className="cr-mast">
        <img
          src={withPublicBasePath("/lamezia-incisione.webp")}
          width={1961}
          height={802}
          alt=""
        />
        <div className="civic-wrap">
          <Link className="cr-back" href="/legalita">
            <ArrowLeft size={16} aria-hidden="true" /> Legalità e memoria
          </Link>
          <h1 className="civic-title">Cronaca di Lamezia</h1>
          <p className="civic-intro-text">
            I fatti raccontati dalla stampa a Lamezia Terme dal 1° gennaio 2025.
            Per ogni episodio puoi confrontare gli articoli e seguirne gli
            sviluppi.
          </p>
          <p className="cr-revision">
            <CalendarDays size={15} aria-hidden="true" /> Ultima revisione{" "}
            <time dateTime={aggiornato}>{data(aggiornato)}</time>
          </p>
        </div>
      </header>
      <div className="civic-wrap">
        <div className="cr-intro">
          <p className="cr-note">
            <Info size={17} aria-hidden="true" />
            <span>
              La raccolta è parziale. I conteggi dipendono dalla copertura della
              stampa e non misurano la criminalità. Le ipotesi e le misure
              cautelari non accertano responsabilità.
            </span>
          </p>
          <Catalogo
            scegli={(tipo) => {
              modifica({ ...vuoti, tipo });
              filtri.current?.focus({ preventScroll: true });
              filtri.current?.scrollIntoView?.({ block: "start" });
            }}
          />
        </div>
        <section
          tabIndex={-1}
          ref={filtri}
          aria-label="Filtri della rassegna"
          className="cr-filters"
        >
          <label className="cr-query">
            <span className="cr-query-name">Cerca nell’archivio</span>
            <span className="cr-field">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                value={f.q}
                placeholder="Parola, luogo o codice"
                onChange={(e) => modifica({ q: e.target.value })}
              />
            </span>
          </label>
          <button
            type="button"
            className="cr-toggle"
            aria-expanded={aperti}
            aria-controls="cr-options"
            onClick={() => setAperti(!aperti)}
          >
            <SlidersHorizontal size={17} aria-hidden="true" />
            Filtri{attivi.length > 0 && " (" + attivi.length + ")"}
          </button>
          <div id="cr-options" className="cr-options" data-open={aperti}>
            <label>
              Periodo del fatto
              <select
                value={f.mese}
                onChange={(e) => modifica({ mese: e.target.value })}
              >
                <option value="">Tutti i periodi</option>
                {anni.map(anno => <option value={anno} key={anno}>Anno {anno}</option>)}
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
                onChange={(e) =>
                  modifica({ famiglia: e.target.value, tipo: "" })
                }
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
          </div>
        </section>
        {attivi.length > 0 && (
          <div className="cr-active">
            {attivi.map(({ key, label }) => (
              <button
                type="button"
                key={key}
                aria-label={"Rimuovi filtro " + label}
                onClick={() => {
                  modifica({ [key]: "" });
                  filtri.current?.focus({ preventScroll: true });
                }}
              >
                {label}
                <X size={15} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
        <div id="statistiche" ref={viste} role="group" aria-label="Esplora la rassegna" className="cr-views">
          {([["Episodi", List], ["Statistiche", BarChart3], ["Mappa", MapPin]] as const).map(([label, Icon]) => (
            <button type="button" key={label} aria-pressed={vista === label}
              onClick={() => setVista(label)}>
              <Icon size={17} aria-hidden="true" />{label}
            </button>
          ))}
        </div>
        {vista === "Statistiche" && <Statistiche items={risultati} fino={aggiornato} filtro={f.mese} />}
        {vista === "Mappa" && (
          <Suspense fallback={<p role="status">Caricamento della mappa…</p>}>
            <Mappa items={filtra(archivio, { ...f, luogo: "" })} selezione={f.luogo}
              scegli={luogo => modifica({ luogo })} />
          </Suspense>
        )}
        <details className="cr-method cr-coverage" ref={quadro}>
          <summary>Copertura mensile e qualità delle date</summary>
          <p>
            Schede con un intervallo di date nell’intero archivio:{" "}
            {conIntervallo} su {archivio.length}. Schede con fonti discordanti:{" "}
            {discordanti}. I mesi senza schede indicano lacune nella raccolta.
          </p>
          <p>
            Seleziona un periodo per vedere tutte le sue schede e azzerare gli
            altri filtri. Ogni articolo si conta una sola volta per periodo.
          </p>
          <div className="cr-months">
            {copertura.map(({ chiave, schede, articoli }) => (
              <button
                key={chiave}
                type="button"
                disabled={!schede}
                onClick={() => {
                  if (quadro.current) quadro.current.open = false;
                  modifica({ ...vuoti, mese: chiave });
                  filtri.current?.focus({ preventScroll: true });
                  filtri.current?.scrollIntoView?.({ block: "start" });
                }}
              >
                <span>
                  {chiave === "intervallo"
                    ? "Tra più mesi"
                    : mese.format(new Date(chiave + "-01"))}
                </span>
                <small>
                  {schede
                    ? `${schede} ${schede === 1 ? "scheda" : "schede"} · ${articoli} articoli`
                    : "Senza schede"}
                </small>
              </button>
            ))}
          </div>
        </details>
        <details className="cr-method">
          <summary>Come leggere le schede</summary>
          <p>
            Il catalogo di ricerca raggruppa le tipologie in {famiglie.length}{" "}
            famiglie. Una scheda può avere più codici descrittivi. Nessun codice
            equivale a una qualificazione giudiziaria. Un articolo può
            documentare più azioni distinte e più testate possono riprendere lo
            stesso comunicato.
          </p>
          <p>
            Le schede seguono la data del fatto o del riscontro indicato. Gli
            intervalli a cavallo di due mesi compaiono solo in «Tra più mesi» e
            nell’anno di riferimento, se univoco. I periodi assenti dal filtro sono privi di
            schede. Le date accanto alle testate indicano la pubblicazione.
          </p>
          <p>
            Il filtro per testata seleziona le schede che la citano e conserva
            gli altri articoli. Omettiamo nomi, numeri civici e posizioni puntuali.
            Per segnalare sviluppi o chiedere una rettifica usa i{" "}
            <Link href="/contatti">contatti del progetto</Link>.
          </p>
        </details>
        <section aria-labelledby="cr-list">
          <div className="cr-result">
            <h2 id="cr-list" aria-live="polite" aria-atomic="true">
              {risultati.length}{" "}
              {risultati.length === 1 ? "episodio" : "episodi"}
              <span>
                {" "}
                · {n} {n === 1 ? "articolo" : "articoli"}{" "}
                {n === 1 ? "collegato" : "distinti"}
              </span>
            </h2>
            {Object.values(f).some(Boolean) ? (
              <button
                type="button"
                onClick={() => {
                  modifica(vuoti);
                  filtri.current?.focus({ preventScroll: true });
                }}
              >
                Azzera filtri
              </button>
            ) : (
              <span className="cr-outlets">
                {testate.length} {testate.length === 1 ? "testata" : "testate"}
              </span>
            )}
          </div>
          {risultati.length === 0 && (
            <p className="cr-empty">
              Nessuna scheda corrisponde alla ricerca. Prova a togliere un
              filtro o a cambiare parola.
            </p>
          )}
          {risultati.slice(0, limite).map((e) => (
            <Scheda key={e.event_id} item={e} mostra={() => {
              modifica({ luogo: e.luogo.id });
              setVista("Mappa");
              viste.current?.querySelectorAll("button")[2]?.focus({ preventScroll: true });
              viste.current?.scrollIntoView?.({ block: "start" });
            }} />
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
    </div>
  );
}
