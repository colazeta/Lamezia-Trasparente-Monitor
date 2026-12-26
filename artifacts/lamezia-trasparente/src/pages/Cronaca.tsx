import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  BarChart3, MapPin, List,
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronDown,
  Download,
  Info,
  Link2,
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
  fasi,
  filtra,
  numeroArticoli,
  periodo,
  voci,
  vuoti,
  type Episodio,
} from "@/lib/cronaca";
import { finoAl } from "@/lib/cronacaConfronto";
import { ancora, csv, episodioDa, leggiFiltri, scriviFiltri } from "@/lib/cronacaScambio";
import { SectionCover } from "@/components/layout/SectionCover";
import { MapSkeleton } from "@/components/layout/LoadingSkeleton";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { Cifre, ConfrontoAnnuale } from "./CronacaConfronto";
import { Statistiche } from "./CronacaStatistiche";
import ipotesi from "@/data/cronacaIpotesi.json";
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
const pagina = () => window.location.origin + withPublicBasePath("/cronaca/");

function Catalogo({ fino, scegli }: { fino: string; scegli: (codice: string) => void }) {
  const pannello = useRef<HTMLDetailsElement>(null);
  return (
    <details className="cr-catalogue" ref={pannello}>
      <summary>
        <BookOpen size={17} aria-hidden="true" /> Sfoglia il catalogo{" "}
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      <p>
        Schede raccolte dal 1° gennaio al {finoAl(fino)} di ciascun anno. Zero significa nessuna scheda,
        non nessun reato. Un episodio può rientrare in più voci.
      </p>
      <div className="cr-families">
        <div className="cr-figures-head" aria-hidden="true">
          <span>{Number(fino.slice(0, 4)) - 1}</span>
          <span>{fino.slice(0, 4)}</span>
          <span>Var.</span>
        </div>
        {famiglie.map((nome) => (
          <details key={nome}>
            <summary>
              <span>{nome}</span>
              <Cifre items={filtra(archivio ?? [], { ...vuoti, famiglia: nome })} fino={fino} />
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            {voci
              .filter((v) => v.famiglia === nome)
              .map((v) => (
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
                  <Cifre items={filtra(archivio ?? [], { ...vuoti, tipo: v.codice })} fino={fino} />
                </button>
              ))}
          </details>
        ))}
      </div>
    </details>
  );
}

function CopiaLink({ indirizzo, children }: { indirizzo: () => string; children: string }) {
  const [esito, setEsito] = useState("");
  async function copia() {
    const link = indirizzo();
    try {
      await navigator.clipboard.writeText(link);
      setEsito("Link copiato");
    } catch {
      setEsito(link);
    }
  }
  return (
    <span className="cr-copy">
      <button type="button" onClick={copia}>
        <Link2 size={16} aria-hidden="true" /> {children}
      </button>
      <span role="status">{esito}</span>
    </span>
  );
}

function scarica(items: Episodio[]) {
  const blob = new Blob(["\uFEFF" + csv(items, pagina())], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "cronaca-lamezia-rassegna-parziale.csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function Scheda({ item, aperta, mostra, perFonte }: { item: Episodio; perFonte: boolean; aperta: boolean; mostra: () => void }) {
  const { temporal, quality } = item;
  const details = useRef<HTMLDetailsElement>(null);
  const [expanded, setExpanded] = useState(aperta);
  const id = "fonti-" + item.event_id;
  return (
    <article className="cr-entry" id={"fatto-" + item.event_id} tabIndex={-1} data-linked={aperta}>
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
        {perFonte && <small>Ultimo articolo · {data(ultimaFonte(item))}</small>}
        {temporal.end && (
          <small>
            {quality.has_source_conflict ? "Fonti discordanti" : "Intervallo"}
          </small>
        )}
      </div>
      <div className="cr-story">
        <h3>
          <button type="button" aria-expanded={expanded} aria-controls={id}
            onClick={() => {
              if (details.current) details.current.open = !details.current.open;
            }}>
            {item.title}
          </button>
        </h3>
        {item.luogo.livello === "Comune" ? (
          <small>Senza posizione in mappa</small>
        ) : (
          <button type="button" className="cr-show-place" onClick={mostra}
            aria-label={"Mostra sulla mappa " + item.luogo.nome + " · " + item.title}>
            <MapPin size={15} aria-hidden="true" />
            {item.luogo.nome}
          </button>
        )}
        {quality.has_source_conflict && !temporal.end && <small>Fonti discordanti</small>}
        {item.procedural_summary && (
          <p className="cr-outcome" data-fase={item.fase?.id}>
            <strong>{item.fase?.nome ?? "Sviluppi"}</strong> {item.procedural_summary}
          </p>
        )}
      </div>
      <details className="cr-sources" open={aperta} id={id} ref={details}
        onToggle={event => setExpanded(event.currentTarget.open)}>
        <summary>
          <Newspaper size={17} aria-hidden="true" />
          Dettagli · {item.sources.length} {item.sources.length === 1 ? "fonte" : "fonti"}
          <span className="sr-only"> per {item.title}</span>
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <p>{item.summary}</p>
        <h4>Articoli originali</h4>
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
        {item.fase && <small>{item.fase.nome}. {item.fase.nota}</small>}
        <small>Verifica del {data(item.updated_at)}</small>
        <CopiaLink indirizzo={() => pagina() + ancora(item.event_id)}>Copia link alla scheda</CopiaLink>
      </details>
    </article>
  );
}

function Cronologia({ righe, items, scelta, fino, scegli }: {
  items: Episodio[];
  righe: ReturnType<typeof coperturaMensile>;
  scelta: string;
  fino: string;
  scegli: (v: string) => void;
}) {
  const mesi = righe.filter(r => r.chiave !== "intervallo");
  const extra = righe.find(r => r.chiave === "intervallo");
  const anni = [...new Set(mesi.map(r => r.chiave.slice(0, 4)))];
  const massimo = Math.max(1, ...mesi.map(r => r.schede));
  return (
    <section className="cr-rhythm" aria-label="Episodi per mese nell’intero archivio">
      <div className="cr-years">
        {anni.map(anno => {
          const gruppo = mesi.filter(r => r.chiave.startsWith(anno));
          return (
            <div className="cr-year" key={anno}>
              <h2>{anno}</h2>
              <div className="cr-bars">
                {gruppo.map(({ chiave, schede }) => {
                  const nome = mese.format(new Date(chiave + "-01"));
                  const parziale = fino.startsWith(chiave);
                  return (
                    <button type="button" key={chiave} disabled={!schede}
                      title={nome + (parziale ? " · parziale" : "")}
                      aria-label={`Filtra ${chiave} · ${schede} ${schede === 1 ? "episodio" : "episodi"}${parziale ? " · parziale" : ""}`}
                      aria-pressed={scelta === chiave}
                      onClick={() => scegli(scelta === chiave ? "" : chiave)}>
                      <b>{schede || "—"}</b>
                      <i data-partial={parziale} style={{ height: (schede / massimo) * 62 + "%" }} />
                      <span>{nome.slice(0, 3)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      <ConfrontoAnnuale items={items} fino={fino} />
      <div className="cr-caption">
        <span>Intero archivio · ultimo mese parziale</span>
        {extra && <button type="button" aria-pressed={scelta === extra.chiave}
          onClick={() => scegli(scelta === extra.chiave ? "" : extra.chiave)}>
          {extra.schede} tra più mesi ↗
        </button>}
      </div>
    </section>
  );
}

const ultimaFonte = (item: Episodio) => item.sources.at(-1)?.published_at ?? "";

const placeLabel = (place: Episodio["luogo"]) =>
  place.livello === "Comune" ? "Solo comune indicato" : place.nome;
const places = [...new Map((archivio ?? []).map(({ luogo }) => [luogo.id, luogo])).values()]
  .sort((a, b) => placeLabel(a).localeCompare(placeLabel(b), "it"));

function initialView() {
  const hash = typeof window !== "undefined" ? window.location.hash : "";
  if (hash === "#statistiche") return "Statistiche";
  if (hash === "#mappa") return "Mappa";
  return "Episodi";
}

export function Cronaca() {
  const [f, setFiltri] = useState(vuoti);
  const [vista, setVista] = useState<string>(initialView);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const [perFonte, setPerFonte] = useState(false);
  const [tutta, setTutta] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("mappa") === "tutta");
  const query = scriviFiltri(f);
  const ordine = perFonte ? (query ? "&" : "?") + "ordine=articoli" : "";
  const ambito = vista === "Mappa" && tutta ? (query || ordine ? "&" : "?") + "mappa=tutta" : "";
  const share = query + ordine + ambito + (vista === "Episodi" ? "" : "#" + vista.toLowerCase());
  const viste = useRef<HTMLDivElement>(null);
  const [aperti, setAperti] = useState(false);
  const quadro = useRef<HTMLDetailsElement>(null);
  const filtri = useRef<HTMLElement>(null);
  const [limite, setLimite] = useState(vociPerPagina);
  const [collegata, setCollegata] = useState("");
  // A link can carry a search or one episode, to reach even beyond the first page.
  useEffect(() => {
    setFiltri(leggiFiltri(window.location.search));
    setPerFonte(new URLSearchParams(window.location.search).get("ordine") === "articoli");
    function apri() {
      const episodio = episodioDa(window.location.hash);
      if (!archivio || !episodio) {
        if (["#statistiche", "#mappa"].includes(window.location.hash)) {
          setVista(initialView());
          viste.current?.scrollIntoView?.({ block: "start" });
        }
        return;
      }
      const pagine = Math.ceil((archivio.indexOf(episodio) + 1) / vociPerPagina);
      setPerFonte(false);
      setVista("Episodi");
      setFiltri(vuoti);
      setLimite(pagine * vociPerPagina);
      setCollegata(episodio.event_id);
    }
    apri();
    window.addEventListener("hashchange", apri);
    return () => window.removeEventListener("hashchange", apri);
  }, []);
  useEffect(() => {
    if (!collegata) return;
    const scheda = document.getElementById("fatto-" + collegata);
    scheda?.focus({ preventScroll: true });
    scheda?.scrollIntoView?.({ block: "start" });
  }, [collegata]);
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
  const base = vista === "Mappa" && !tutta
    ? archivio.filter(e => Object.hasOwn(ipotesi, e.event_id))
    : archivio;
  const selezione = filtra(base, f);
  const risultati = perFonte
    ? [...selezione].sort((a, b) => ultimaFonte(b).localeCompare(ultimaFonte(a)))
    : selezione;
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
  const place = places.find((item) => item.id === f.luogo);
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
    { key: "luogo", label: place ? placeLabel(place) : "" },
    {
      key: "sviluppi",
      label: f.sviluppi === "noti" ? "Con sviluppi" : f.sviluppi === "nessuno" ? "Senza sviluppi raccolti"
        : fasi.find(v => v.id === f.sviluppi)?.nome,
    },
  ].filter((filtro) => filtro.label);
  // The comparison sets its own period and follows every other choice.
  const confrontabili = [...attivi.filter(({ key }) => key !== "mese").map(({ label }) => label), f.q.trim()]
    .filter(Boolean).join(" · ");
  return (
    <div className="cr-page">
      <div className="civic-wrap cr-mast">
        <SectionCover section="cronaca" title="Cronaca di Lamezia">
          <dl className="cr-numbers" aria-label="Intero archivio">
            <div><dt>Episodi</dt><dd>{archivio.length}</dd></div>
            <div><dt>Articoli</dt><dd>{numeroArticoli(archivio)}</dd></div>
            <div><dt>Testate</dt><dd>{testate.length}</dd></div>
          </dl>
          <p className="cr-revision">
            <CalendarDays size={15} aria-hidden="true" /> Aggiornato il{" "}
            <time dateTime={aggiornato}>{data(aggiornato)}</time>
          </p>
        </SectionCover>
        <div className="cr-context">
          <p className="cr-note">
            <Info size={17} aria-hidden="true" />
            <span>
              Rassegna parziale. Le notizie non misurano la criminalità né accertano responsabilità.
            </span>
          </p>
          <button type="button" className="cr-jump" onClick={() => {
            resultTitle.current?.focus({ preventScroll: true });
            resultTitle.current?.scrollIntoView?.({ block: "start" });
          }}>
            Vai agli episodi <ArrowDown size={16} aria-hidden="true" />
          </button>
        </div>
        <div id={vista === "Mappa" ? "mappa" : "statistiche"} ref={viste} role="group" aria-label="Esplora la rassegna" className="cr-views">
          {([["Episodi", List], ["Statistiche", BarChart3], ["Mappa", MapPin]] as const).map(([label, Icon]) => (
            <button type="button" key={label} aria-pressed={vista === label}
              onClick={() => setVista(label)}>
              <Icon size={17} aria-hidden="true" />{label}
            </button>
          ))}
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
                maxLength={120}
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
              Luogo indicato
              <select value={f.luogo} onChange={(e) => modifica({ luogo: e.target.value })}>
                <option value="">Tutti i luoghi</option>
                {places.map((place) => (
                  <option value={place.id} key={place.id}>{placeLabel(place)}</option>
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
            <label>
              Sviluppi
              <select
                value={f.sviluppi}
                onChange={(e) => modifica({ sviluppi: e.target.value })}
              >
                <option value="">Tutti gli episodi</option>
                <option value="noti">Con sviluppi</option>
                {fasi.map((v) => (
                  <option key={v.id} value={v.id}>{v.nome}</option>
                ))}
                <option value="nessuno">Senza sviluppi raccolti</option>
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
        <div className="cr-intro">
          {vista === "Episodi" && (
            <details className="cr-calendar">
              <summary><CalendarDays size={17} aria-hidden="true" /> Per mese <ChevronDown size={16} aria-hidden="true" /></summary>
                <Cronologia righe={copertura} items={archivio} scelta={f.mese} fino={aggiornato} scegli={chiave => {
                  modifica({ mese: chiave });
                  filtri.current?.focus({ preventScroll: true });
                  filtri.current?.scrollIntoView?.({ block: "start" });
                }} />
              {confrontabili && (
                <ConfrontoAnnuale items={filtra(archivio, { ...f, mese: "" })} fino={aggiornato}
                  titolo={confrontabili} />
              )}
            </details>
          )}
          <Catalogo
            fino={aggiornato}
            scegli={(tipo) => {
              modifica({ ...vuoti, tipo });
              filtri.current?.focus({ preventScroll: true });
              filtri.current?.scrollIntoView?.({ block: "start" });
            }}
          />
        </div>
        {vista === "Statistiche" && (
          <ConfrontoAnnuale items={filtra(archivio, { ...f, mese: "" })} fino={aggiornato}
            titolo={confrontabili || "Intero archivio"} />
        )}
        {vista === "Statistiche" && <Statistiche items={risultati} fino={aggiornato} filtro={f.mese} />}
        {vista === "Mappa" && (
          <Suspense fallback={<MapSkeleton className="cr-map" />}>
            <Mappa items={filtra(base, { ...f, luogo: "" })} selezione={f.luogo}
              tutta={tutta} cambia={valore => {
                setTutta(valore);
                modifica({ luogo: "" });
              }}
              scegli={luogo => modifica({ luogo })} />
          </Suspense>
        )}
        <section aria-labelledby="cr-list">
          <div className="cr-result">
            <h2 id="cr-list" ref={resultTitle} tabIndex={-1} aria-live="polite" aria-atomic="true">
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
          <div className="cr-actions">
            <label className="cr-sort">
              Ordina per
              <select value={perFonte ? "articoli" : "fatti"} onChange={event => {
                setPerFonte(event.target.value === "articoli");
                setLimite(vociPerPagina);
              }}>
                <option value="fatti">Data del fatto</option>
                <option value="articoli">Ultimo articolo</option>
              </select>
            </label>
            {risultati.length > 0 && (
              <>
                <CopiaLink key={share} indirizzo={() => pagina() + share}>
                  {attivi.length || f.q || perFonte ? "Copia link alla ricerca" : "Copia link"}
                </CopiaLink>
                <button type="button" onClick={() => scarica(risultati)}>
                  <Download size={16} aria-hidden="true" /> Scarica CSV
                </button>
              </>
            )}
          </div>
          {risultati.length === 0 && (
            <p className="cr-empty">
              Nessuna scheda corrisponde alla ricerca. Prova a togliere un
              filtro o a cambiare parola.
            </p>
          )}
          {risultati.slice(0, limite).map((e) => (
            <Scheda perFonte={perFonte} key={e.event_id} item={e} aperta={e.event_id === collegata} mostra={() => {
              modifica({ luogo: e.luogo.id });
              if (!Object.hasOwn(ipotesi, e.event_id)) setTutta(true);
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
            «Sviluppi» riporta ciò che le testate hanno riferito dopo il fatto. Se manca, non ne abbiamo
            trovati: non significa che il caso sia chiuso o irrisolto. Chi è coinvolto resta innocente
            fino a una condanna definitiva.
          </p>
          <p>
            Il filtro per testata seleziona le schede che la citano e conserva
            gli altri articoli. Omettiamo nomi, numeri civici e posizioni puntuali.
            Per segnalare sviluppi o chiedere una rettifica usa i{" "}
            <Link href="/contatti">contatti del progetto</Link>.
          </p>
        </details>
      </div>
    </div>
  );
}
