import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  BarChart3, MapPin, List,
  ArrowDown,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  Download,
  Info,
  Link2,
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

import { Catalogo, coloreFamiglia } from "./CronacaCatalogo";
import { ancora, csv, episodioDa, leggiFiltri, scriviFiltri } from "@/lib/cronacaScambio";
import registro from "./cronacaRegistro.json";
import { MapSkeleton } from "@/components/layout/LoadingSkeleton";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { ConfrontoAnnuale } from "./CronacaConfronto";
import { Statistiche } from "./CronacaStatistiche";
import { comeZona, nomiZone, scelte, soloComune, zonaScelta, zoneDellaCronaca } from "@/lib/zoneLuoghi";
import ipotesi from "@/data/cronacaIpotesi.json";
import "./cronaca.css";
import { SectionCover } from "@/components/layout/SectionCover";

const Contesto = lazy(async () => ({ default: (await import("./CronacaMappa")).ContestoEpisodio }));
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
const vociPerPagina = 6;
const titoli: Record<string, string[]> = registro;
const meseBreve = new Intl.DateTimeFormat("it-IT", { month: "short", timeZone: "UTC" });

const pagina = () => window.location.origin + withPublicBasePath("/cronaca/");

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

function Scheda({ item, aperta, mostra, prima, scegli, filtraGiorno, vicini, apri }: {
  item: Episodio;
  aperta: boolean;
  prima: boolean;
  mostra: () => void;
  scegli: (famiglia: string) => void;
  filtraGiorno: (giorno: string) => void;
  vicini: [Episodio | undefined, Episodio | undefined];
  apri: (item: Episodio) => void;
}) {
  const { temporal, quality } = item;
  const pubblicazioni = [...new Set(item.sources.map(s => s.published_at))].sort();
  const riga = titoli[item.event_id];
  const [, categoria, titolo] = riga?.[0] === item.title ? riga :
    [item.title, item.tipi[0]?.tipologia ?? "Cronaca", item.title];
  const details = useRef<HTMLDetailsElement>(null);
  const [expanded, setExpanded] = useState(aperta);
  const id = "fonti-" + item.event_id;
  return (
    <article className="cr-entry row-target" data-first={prima} id={"fatto-" + item.event_id} tabIndex={-1} data-linked={aperta}>
      <div className="cr-stamp">
        <button type="button" aria-label={"Episodi del " + data(temporal.start)}
          onClick={() => filtraGiorno(temporal.start)}>
          <time dateTime={temporal.start}>{Number(temporal.start.slice(8, 10))} <small>
            {meseBreve.format(new Date(temporal.start))} {temporal.start.slice(0, 4) !== String(new Date().getFullYear()) && temporal.start.slice(0, 4)}
          </small>{temporal.end && <abbr title="Inizio intervallo"> ∼</abbr>}</time>
        </button>
        <button type="button" onClick={() => scegli(item.tipi[0]?.famiglia ?? "")}
          aria-label={"Filtra per " + (item.tipi[0]?.famiglia ?? "")}>{categoria}</button>
      </div>
      <div className="cr-story">
        <h3>
          <button className="row-open" type="button" aria-expanded={expanded} aria-controls={id}
            onClick={() => {
              if (details.current) details.current.open = !details.current.open;
            }}>
            {titolo}
          </button>
        </h3>
        <p className="cr-lead">{item.summary}</p>
        {item.procedural_summary && (
          <p className="cr-outcome" data-fase={item.fase?.id}>
            <strong>{item.fase?.nome ?? "Sviluppi"}</strong> {item.procedural_summary}
          </p>
        )}
        <p className="cr-where">
          {item.luogo.livello !== "Comune" && <span>{item.luogo.nome}</span>}
          <span>{item.sources.length} {item.sources.length === 1 ? "articolo" : "articoli"}</span>
        </p>
      </div>
      <details className="cr-sources" open={aperta} id={id} ref={details}
        onToggle={event => setExpanded(event.currentTarget.open)}>
        <summary>
          <span className="sr-only">
            {item.sources.length} {item.sources.length === 1 ? "articolo" : "articoli"} per {item.title}.{" "}
          </span>
          {expanded ? "Chiudi" : "Leggi la scheda"}
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <div className="cr-dossier">
          <div>
            {titolo !== item.title && <h4>{item.title}</h4>}
            {temporal.end && <p className="cr-when">Tra il {data(temporal.start)} e il {data(temporal.end)}</p>}
            {quality.has_source_conflict && <small>Fonti discordanti</small>}
            {item.procedural_summary && <aside>
              <strong>{item.fase?.nome ?? "Sviluppi"}</strong>
              <p>{item.procedural_summary}</p>
            </aside>}
            <p>{item.summary}</p>
            {item.luogo.livello === "Comune" ? <small>Solo comune indicato</small> : (
              <figure>
                {expanded && <Suspense fallback={<div className="cr-mini" />}><Contesto luogo={item.luogo} /></Suspense>}
                <figcaption>
                  <button type="button" className="cr-show-place" onClick={mostra}
                    aria-label={"Mostra sulla mappa " + item.luogo.nome + " · " + item.title}>
                    <MapPin size={15} aria-hidden="true" />{item.luogo.nome}
                  </button>
                  <small>{doveSta(item.luogo)}</small>
                </figcaption>
              </figure>
            )}
          </div>
          <div>
            {pubblicazioni.length > 1 && <>
              <h4>Cronologia della copertura</h4>
              <ol>
                {pubblicazioni.map(d => (
                  <li key={d}><time dateTime={d}>{data(d)}</time>
                    <p>{[...new Set(item.sources.filter(s => s.published_at === d).map(s => s.testata))].join(" · ")}</p>
                  </li>
                ))}
              </ol>
            </>}
            <h4>Articoli originali <span>{item.sources.length}</span></h4>
            <ul className="cr-papers">
              {item.sources.map(s => (
                <li key={s.source_id}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    <span>{s.testata}<time dateTime={s.published_at}>{data(s.published_at)}</time></span>
                    <ArrowUpRight size={17} aria-hidden="true" />
                    <span className="sr-only"> · {item.title} (nuova scheda)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="cr-topics">
          {[...new Set(item.tipi.map(t => t.famiglia))].map(nome => (
            <button type="button" key={nome} style={{ color: coloreFamiglia(nome) }}
              aria-label={"Filtra per " + nome} onClick={() => scegli(nome)}>{nome}</button>
          ))}
        </div>

        <ul className="cr-codes" aria-label="Tipologie di ricerca">
          {item.tipi.map((v, i) => (
            <li key={v.codice}>
              <b>{v.codice}</b> {v.tipologia}
              {item.offences[i]?.attempt_status === "attempted"
                ? " · tentativo"
                : ""}
            </li>
          ))}
        </ul>
        {item.fase && <small>{item.fase.nome}. {item.fase.nota}</small>}
        <small>Verifica del {data(item.updated_at)}</small>
        <CopiaLink indirizzo={() => pagina() + ancora(item.event_id)}>Copia link alla scheda</CopiaLink>
        <nav className="cr-altre" aria-label="Altri episodi">
          {vicini.map((vicino, i) => vicino && (
            <button type="button" key={vicino.event_id} data-verso={i ? "prima" : "dopo"} onClick={() => {
              if (details.current) details.current.open = false;
              apri(vicino);
            }}>
              {i ? "Precedente" : "Più recente"}
              <span>{titoli[vicino.event_id]?.[0] === vicino.title ? titoli[vicino.event_id][2] : vicino.title}</span>
            </button>
          ))}
        </nav>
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
/** Prima la zona. «A Nicastro» è una delle sue zone, non si sa quale. */
function doveSta(luogo: Episodio["luogo"]) {
  const zone = zoneDellaCronaca(luogo.id);
  if (soloComune(luogo.id)) return `Una delle ${zone.length} zone`;
  return zone.length > 2 ? `In ${zone.length} zone` : zone.map((z) => nomiZone[z]).join(" e ") || luogo.perimetro || "Area indicativa";
}
const zoneNote = scelte((archivio ?? []).flatMap((e) => zoneDellaCronaca(e.luogo.id)));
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
  const [tutta, setTutta] = useState(() => {
    if (typeof window === "undefined") return true;
    const ambito = new URLSearchParams(window.location.search).get("mappa");
    return ambito ? ambito !== "ipotesi" : initialView() !== "Mappa";
  });
  const query = scriviFiltri(f);
  const ordine = perFonte ? (query ? "&" : "?") + "ordine=articoli" : "";
  const ambito = vista === "Mappa" || !tutta ? (query || ordine ? "&" : "?") + (tutta ? "mappa=tutta" : "mappa=ipotesi") : "";
  const share = query + ordine + ambito + (vista === "Episodi" ? "" : "#" + vista.toLowerCase());
  const viste = useRef<HTMLDivElement>(null);
  const [nota, setNota] = useState(false);
  const [strumenti, setStrumenti] = useState(false);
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
      setTutta(true);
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
    setCollegata("");
    const categoria = patch.tipo ? voci.find(v => v.codice === patch.tipo)?.famiglia : patch.famiglia;
    if (categoria === "Cronaca generale") setTutta(true);
    setFiltri(correnti => ({ ...correnti,
      ...(categoria && correnti.catalogo && (categoria === "Cronaca generale") !== (correnti.catalogo === "generale")
        ? { catalogo: "" } : {}),
      ...(patch.mese !== undefined ? { giorno: "" } : {}), ...patch }));
    setLimite(vociPerPagina);
  }
  function vaiAiRisultati() {
    resultTitle.current?.focus({ preventScroll: true });
    resultTitle.current?.scrollIntoView?.({ block: "start", behavior: "instant" });
  }
  function applica(patch: Partial<typeof vuoti>) {
    modifica(patch);
    filtri.current?.focus({ preventScroll: true });
    filtri.current?.scrollIntoView?.({ block: "start" });
  }
  function scegliFamiglia(famiglia: string) {
    applica({ famiglia, tipo: "" });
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
  const base = !tutta
    ? archivio.filter(e => e.catalogo === "criminologico" && Object.hasOwn(ipotesi, e.event_id))
    : archivio;
  const selezione = filtra(base, f);
  const risultati = perFonte
    ? [...selezione].sort((a, b) => ultimaFonte(b).localeCompare(ultimaFonte(a)))
    : selezione;
  const totalePagine = Math.ceil(risultati.length / vociPerPagina);
  const corrente = Math.max(1, Math.min(totalePagine, limite / vociPerPagina));
  const inizio = (corrente - 1) * vociPerPagina;
  const n = numeroArticoli(risultati);
  // Scelta una zona, chi è noto solo «a Nicastro» si legge, ma detto a parte.
  const larghi = zonaScelta(f.luogo) ? risultati.filter((e) => soloComune(e.luogo.id)) : [];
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
    { key: "giorno", label: f.giorno && data(f.giorno) },
    {
      key: "mese",
      label:
        f.mese === "intervallo"
          ? "Tra più mesi"
          : f.mese.length === 4 ? f.mese : f.mese && mese.format(new Date(f.mese + "-01")),
    },
    { key: "catalogo", label: f.catalogo && (f.catalogo === "generale" ? "Catalogo generale" : "Catalogo criminologico") },
    { key: "famiglia", label: f.famiglia },
    { key: "tipo", label: voci.find((v) => v.codice === f.tipo)?.tipologia },
    { key: "fonte", label: f.fonte },
    { key: "luogo", label: place ? placeLabel(place) : nomiZone[zonaScelta(f.luogo)] ?? "" },
    {
      key: "sviluppi",
      label: f.sviluppi === "noti" ? "Con sviluppi" : f.sviluppi === "nessuno" ? "Senza sviluppi raccolti"
        : fasi.find(v => v.id === f.sviluppi)?.nome,
    },
  ].filter((filtro) => filtro.label);
  // Mappa e statistiche mostrano già periodo, luogo e categoria nei propri comandi.
  const propri = vista === "Mappa" ? ["mese", "luogo", "famiglia"] : vista === "Statistiche" ? ["mese", "famiglia"] : [];
  const inVista = attivi.filter(({ key }) => !propri.includes(key));
  // The comparison sets its own period and follows every other choice.
  const confrontabili = [!tutta && "Ipotesi di reato", ...attivi.filter(({ key }) => key !== "mese" && key !== "giorno").map(({ label }) => label), f.q.trim()]
    .filter(Boolean).join(" · ");
  const senzaPeriodo = filtra(base, { ...f, mese: "", giorno: "" });
  /** Dalla mappa e dalle statistiche si torna al registro, con gli stessi filtri. */
  function leggi() {
    setVista("Episodi");
    setCollegata("");
    requestAnimationFrame(vaiAiRisultati);
  }
  const annate = [
    ...anni.map(anno => [anno, "Anno " + anno] as const),
    ...(f.mese && !anni.includes(f.mese)
      ? [[f.mese, f.mese === "intervallo" ? "Tra più mesi" : mese.format(new Date(f.mese + "-01"))] as const] : []),
  ];
  const mappa = vista === "Mappa" && (
    <Suspense fallback={<MapSkeleton className="cr-attesa" />}>
      <Mappa items={filtra(base, { ...f, luogo: "" })} selezione={f.luogo} scegli={luogo => modifica({ luogo })}
        tutta={tutta} cambia={valore => {
          setTutta(valore);
          modifica({ luogo: "", ...(!valore && f.famiglia === "Cronaca generale" ? { famiglia: "", tipo: "" } : {}) });
        }}
        quando={attivi.find(({ key }) => key === "giorno" || key === "mese")?.label}
        filtro={f.mese} periodi={annate} cambiaPeriodo={mese => modifica({ mese, giorno: "" })}
        categorie={famiglie} famiglia={f.famiglia || voci.find(v => v.codice === f.tipo)?.famiglia || ""}
        cambiaFamiglia={famiglia => modifica({ famiglia, tipo: "" })}
        onLeggi={leggi} />
    </Suspense>
  );
  const filtrata = Object.values(f).some(Boolean) || !tutta;
  return (
    <div className="cr-page" data-view={vista}>
      <div className="civic-wrap cr-mast">
        <SectionCover section="legalita" title="Cronache" accent="di Lamezia">
          <p>{archivio.length} episodi · {numeroArticoli(archivio)} articoli</p>
          <div className="lumera-tools">
            <button type="button" aria-label="Informazioni sulla rassegna" aria-expanded={nota} onClick={() => setNota(!nota)}>
              <Info size={18} /> Come leggerle
            </button>
          </div>
        </SectionCover>
        {nota && <>
          <p className="cr-note">Aggiornato il {data(aggiornato)}. Rassegna parziale. Le notizie non misurano la criminalità né accertano responsabilità. ∼ indica l’inizio di un intervallo.</p>
          <details className="cr-method">
            <summary>Come leggere le schede</summary>
            <p>
              Il registro unisce il catalogo criminologico e la cronaca generale (CG). I fatti generali entrano nei totali della rassegna e restano esclusi dalle ipotesi di reato. Una scheda può avere più codici descrittivi. Nessun codice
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
        </>}
        {vista === "Episodi" && <button type="button" className="cr-jump" onClick={vaiAiRisultati}>
          Vai agli episodi <ArrowDown size={16} aria-hidden="true" />
        </button>}
        <div id={vista.toLowerCase()} ref={viste} role="group" aria-label="Esplora la rassegna" className="cr-views">
          {([["Episodi", List], ["Mappa", MapPin], ["Statistiche", BarChart3]] as const).map(([label, Icon]) => (
            <button type="button" key={label} aria-pressed={vista === label}
              data-mode={label} onClick={() => {
                if (label === "Mappa") setStrumenti(false);
                setVista(label);
                viste.current?.scrollIntoView?.({ block: "start" });
              }}>
              <Icon size={17} aria-hidden="true" />{label === "Episodi" ? "Ultime" : label}
            </button>
          ))}
          {vista === "Episodi" && <><button type="button" className="cr-tool" aria-label="Cerca episodi" aria-expanded={strumenti} onClick={() => {
            setStrumenti(true);
            requestAnimationFrame(() => filtri.current?.querySelector("input")?.focus());
          }}><Search size={19} /></button>
          <button type="button" className="cr-tool" aria-label="Mostra o nascondi strumenti" aria-expanded={strumenti} onClick={() => setStrumenti(!strumenti)}><SlidersHorizontal size={19} /></button></>}
        </div>
        <section data-tools={strumenti || (filtrata && vista === "Episodi")}
          hidden={vista !== "Episodi"}
          tabIndex={-1}
          ref={filtri}
          aria-label="Filtri della rassegna"
          className="cr-filters" onFocus={() => setStrumenti(true)}
        >
          <label className="cr-query">
            <span className="cr-query-name">Cerca nell’archivio</span>
            <span className="cr-field civic-search">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                maxLength={120}
                value={f.q}
                placeholder="Fatti o luoghi"
                onChange={(e) => modifica({ q: e.target.value })}
              />
            </span>
          </label>
          <Catalogo fino={aggiornato} items={filtra(base, { ...f, tipo: "", famiglia: "" })}
            scegli={tipo => applica({ tipo, famiglia: "" })} scegliFamiglia={scegliFamiglia} />
          <button
            type="button"
            aria-label="Filtri"
            className="cr-toggle"
            aria-expanded={aperti}
            aria-controls="cr-options"
            onClick={() => setAperti(!aperti)}
          >
            <SlidersHorizontal size={17} aria-hidden="true" />
            <span>Filtri</span>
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
              Catalogo
              <select value={f.catalogo} onChange={e => {
                if (e.target.value === "generale") setTutta(true);
                modifica({ catalogo: e.target.value, famiglia: "", tipo: "" });
              }}>
                <option value="">Entrambi i cataloghi</option>
                <option value="generale">Cronaca generale</option>
                <option value="criminologico">Criminologico</option>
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
                <optgroup label="Zone">
                  {zoneNote.map(([id, nome]) => <option value={comeZona(id)} key={id}>{nome}</option>)}
                </optgroup>
                <optgroup label="Luoghi scritti nelle fonti">
                  {places.map((place) => (
                    <option value={place.id} key={place.id}>{placeLabel(place)}</option>
                  ))}
                </optgroup>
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
            <label className="cr-sort">
              Ordina per
              <select value={perFonte ? "articoli" : "fatti"} onChange={event => {
                setPerFonte(event.target.value === "articoli");
                setLimite(vociPerPagina);
              }}>
                <option value="fatti">Data del fatto</option>
                <option value="articoli">Pubblicazione più recente</option>
              </select>
            </label>
            <div className="cr-utilities" hidden={!aperti}>
              <div className="cr-actions">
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
                      <ConfrontoAnnuale items={senzaPeriodo} fino={aggiornato}
                        titolo={confrontabili} />
                    )}
                  </details>
                )}
              </div>
            </div>
          </div>
        </section>
        {(inVista.length > 0 || (!tutta && vista !== "Mappa")) && (
          <div className="cr-active">
            {!tutta && vista !== "Mappa" && (
              <button type="button" onClick={() => setTutta(true)}>
                Ipotesi di reato <X size={15} aria-hidden="true" />
              </button>
            )}
            {inVista.map(({ key, label }) => (
              <button
                type="button"
                key={key}
                aria-label={"Rimuovi filtro " + label}
                onClick={() => {
                  modifica({ [key]: "" });
                  (vista === "Episodi" ? filtri.current : viste.current?.querySelector<HTMLElement>("[aria-pressed=true]"))
                    ?.focus({ preventScroll: true });
                }}
              >
                {label}
                <X size={15} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
        {vista === "Statistiche" && (
          <Statistiche categorie={famiglie} items={risultati} fino={aggiornato} filtro={f.mese} giorno={f.giorno}
            famiglia={f.famiglia} tipo={f.tipo} scegli={modifica} senzaPeriodo={senzaPeriodo}
            periodi={annate}
            leggi={leggi}
            copertura={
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
                        setTutta(true);
                        modifica({ ...vuoti, mese: chiave });
                        leggi();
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
            } />
        )}
        {mappa}
        {vista === "Episodi" && <section tabIndex={-1} aria-labelledby="cr-list">
          <div className="cr-result" data-compact={!filtrata && vista === "Episodi"}>
            <h2 id="cr-list" ref={resultTitle} tabIndex={-1} aria-live="polite" aria-atomic="true">
              {risultati.length}{" "}
              {risultati.length === 1 ? "episodio" : "episodi"}
              <span>
                {" "}
                · {n} {n === 1 ? "articolo" : "articoli"}{" "}
                {n === 1 ? "collegato" : "distinti"}
              </span>
            </h2>
            {filtrata ? (
              <button
                type="button"
                onClick={() => {
                  modifica(vuoti);
                  setTutta(true);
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
            {larghi.length > 0 && (
              <p>
                {larghi.length} {larghi.length === 1 ? "noto" : "noti"} solo «a{" "}
                {soloComune(larghi[0].luogo.id)}», senza una zona precisa.
              </p>
            )}
          </div>
          {risultati.length === 0 && (
            <p className="cr-empty">
              Nessuna scheda corrisponde alla ricerca. Prova a togliere un
              filtro o a cambiare parola.
            </p>
          )}
          {risultati.slice(inizio, inizio + vociPerPagina).map((e, i) => (
            <Scheda prima={i === 0} scegli={scegliFamiglia}
              vicini={[risultati[inizio + i - 1], risultati[inizio + i + 1]]} apri={vicino => {
                setLimite(Math.ceil((risultati.indexOf(vicino) + 1) / vociPerPagina) * vociPerPagina);
                // Reopens an episode that was linked before and closed by hand.
                setCollegata("");
                requestAnimationFrame(() => setCollegata(vicino.event_id));
              }}
              filtraGiorno={giorno => applica({ mese: "", giorno })} key={e.event_id} item={e} aperta={e.event_id === collegata} mostra={() => {
              modifica({ luogo: e.luogo.id });
              if (!Object.hasOwn(ipotesi, e.event_id)) setTutta(true);
              setVista("Mappa");
              viste.current?.querySelector<HTMLButtonElement>('[data-mode="Mappa"]')?.focus({ preventScroll: true });
              viste.current?.scrollIntoView?.({ block: "start" });
            }} />
          ))}
          {totalePagine > 1 && <nav className="cr-pager" aria-label="Pagine degli episodi">
            {Array.from({ length: totalePagine + 2 }, (_, pos) => {
              const prev = pos === 0;
              const next = pos === totalePagine + 1;
              const target = prev ? corrente - 1 : next ? corrente + 1 : pos;
              const centro = Math.min(Math.max(3, corrente), totalePagine - 2);
              if (pos > 1 && pos < totalePagine && Math.abs(centro - pos) > 1)
                return Math.abs(centro - pos) === 2 ? <span key={pos}>…</span> : null;
              return <button type="button" key={pos} disabled={target < 1 || target > totalePagine}
                aria-current={pos === corrente ? "page" : undefined}
                aria-label={prev ? "Pagina precedente" : next ? "Pagina successiva" : "Pagina " + pos}
                onClick={() => {
                  setCollegata("");
                  setLimite(target * vociPerPagina);
                  const lista = resultTitle.current?.closest("section");
                  lista?.focus({ preventScroll: true });
                  lista?.scrollIntoView?.({ block: "start", behavior: "instant" });
                }}>{prev ? "‹" : next ? "›" : pos}</button>;
            })}
          </nav>}
        </section>}
      </div>
    </div>
  );
}
