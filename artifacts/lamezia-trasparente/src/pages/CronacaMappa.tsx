import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { GeoJSON, ImageOverlay, MapContainer, useMap, useMapEvents, Pane, Polyline, SVGOverlay } from "react-leaflet";
import { latLngBounds, type LatLngTuple } from "leaflet";
import "leaflet/dist/leaflet.css";
import { ArrowRight, ChevronLeft, Focus, Maximize, Minimize } from "lucide-react";
import { AtlasContext } from "@/components/atlas/AtlasContext";
import "./atlasExplorer.css";
import "./cronacaMappa.css";
import context from "@/components/atlas/roads/context.json";
import strade from "@/components/atlas/roads/streets.json";
import { loadMunicipalBoundarySpatialLayer, type MunicipalBoundarySpatialCollection } from "@/data/spatialLayers";
import { calcolaDensita, colora, lato, limiti, tinte } from "@/lib/cronacaDensita";
import { luoghi } from "@/lib/cronacaLuoghi";
import { serieStorica, distribuzione, type Episodio } from "@/lib/cronaca";

function Fondo() {
  const [confine, setConfine] = useState<MunicipalBoundarySpatialCollection | null>();
  useEffect(() => {
    let attivo = true;
    loadMunicipalBoundarySpatialLayer().then(
      dati => { if (attivo) setConfine(dati); },
      () => { if (attivo) setConfine(null); },
    );
    return () => { attivo = false; };
  }, []);
  return (
    <>
      <AtlasContext base names places={nomi} />
      <Pane name="cr-fondo" style={{ zIndex: 240, pointerEvents: "none" }}>
        <SVGOverlay
          bounds={context.bounds as LatLngTuple[]}
          attributes={{ viewBox: "-5000 -5000 10000 10000", preserveAspectRatio: "none" }}
          attribution='<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>'
        >
          <rect x={-5000} y={-5000} width={10000} height={10000} fill="var(--cr-map-land)" />
          <path d={context.sea} fill="var(--cr-map-sea)" />
          <path d={context.green} fill="var(--cr-map-green)" />
          <path d={context.urban} fill="var(--cr-map-urban)" />
          <g fill="none" strokeLinecap="round">
            <path d={context.water} stroke="var(--cr-map-river)" vectorEffect="non-scaling-stroke" />
            <path d={context.rail} stroke="var(--cr-map-line)" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
            <path d={context.runway} stroke="var(--cr-map-runway)" strokeWidth={14} />
            <path d={context.streets} stroke="var(--cr-map-street)" vectorEffect="non-scaling-stroke" />
            <path d={context.main} stroke="var(--cr-map-casing)" strokeWidth={3} vectorEffect="non-scaling-stroke" />
            <path d={context.main} stroke="var(--cr-map-road)" strokeWidth={1.3} vectorEffect="non-scaling-stroke" />
          </g>
        </SVGOverlay>
      </Pane>
      {confine && <GeoJSON
        data={confine as unknown as ComponentProps<typeof GeoJSON>["data"]}
        interactive={false}
        style={{ color: "var(--cr-map-line)", fill: false, weight: 1.6 }}
        attribution={confine.metadata.attribution === "© OpenStreetMap contributors"
          ? undefined
          : confine.metadata.attribution}
      />}
      {confine === null && <div className="cr-map-warning">Confine temporaneamente non disponibile</div>}
    </>
  );
}

const tracciati = new Map(strade.map(s => [s.place, s.lines as [number, number][][]]));
// Shared label placement and collision handling. These anchors only name
// places on the basemap. They do not enter the density calculation.
const nomi = [
  { name: "Nicastro", lat: 38.978, lon: 16.3194, tier: 1 },
  { name: "Sambiase", lat: 38.969, lon: 16.2805, tier: 1, side: "left" as const },
  { name: "S. Eufemia", lat: 38.924, lon: 16.251, tier: 1 },
  { name: "Aeroporto", lat: 38.903, lon: 16.241, tier: 2 },
  { name: "San Pietro Lametino", lat: 38.87, lon: 16.278, tier: 2 },
  { name: "Marinella", lat: 38.927, lon: 16.218, tier: 3 },
  { name: "Gabella", lat: 38.984, lon: 16.274, tier: 3 },
  { name: "Zangarona", lat: 38.97, lon: 16.348, tier: 3 },
];

// Room for the controls above and for the key and the zoom below.
const margini = { paddingTopLeft: [28, 74] as [number, number], paddingBottomRight: [44, 46] as [number, number] };

function Inquadratura({ area, reset }: { area: LatLngTuple[]; reset: number }) {
  const map = useMap();
  useEffect(() => {
    const fit = () => {
      map.invalidateSize();
      map.fitBounds(area, { ...margini, maxZoom: 14, animate: false });
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(fit);
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map, area, reset]);
  return null;
}

function immagine(valori: Float32Array) {
  const tela = document.createElement("canvas");
  tela.width = tela.height = lato;
  const ctx = tela.getContext("2d");
  if (!ctx) return null;
  const dati = ctx.createImageData(lato, lato);
  colora(valori, dati.data);
  ctx.putImageData(dati, 0, 0);
  return tela.toDataURL();
}

const nomePeriodo = (p: string) => p === "intervallo" ? "Tra più mesi"
  : new Date(p + "-01T12:00:00").toLocaleDateString("it-IT", { month: "long", year: "numeric" });

// The full name stays in the list and in the button title.
const breve: Record<string, string> = {
  "Area industriale Papa Benedetto XVI": "Area industriale",
  "Zona dell’ospedale Giovanni Paolo II": "Ospedale",
  "Litorale lametino": "Litorale",
  "Corso Giovanni Nicotera": "Corso Nicotera",
};

type Zona = { luogo: Episodio["luogo"]; n: number };

function Etichette({ zone, scegli }: { zone: Zona[]; scegli: (id: string) => void }) {
  const [, aggiorna] = useState(0);
  const refresh = () => aggiorna(n => n + 1);
  const map = useMapEvents({ move: refresh, zoomend: refresh, resize: refresh });
  const occupati: { x:number; y:number }[] = [];
  const size = map.getSize();
  const layer = map.getContainer().parentElement;
  if (!layer) return null;
  return createPortal(<>{[...zone].sort((a,b) => b.n-a.n).map(({ luogo, n }) => {
    const centro = map.latLngToContainerPoint(latLngBounds(luogo.bounds).getCenter());
    if (centro.x < 0 || centro.y < 0 || centro.x > size.x || centro.y > size.y) return null;
    const x = Math.max(70, Math.min(size.x - 70, centro.x));
    const y = Math.max(92, Math.min(size.y - 48, centro.y));
    if (occupati.some(p => Math.abs(x-p.x)<158 && Math.abs(y-p.y)<46)) return null;
    occupati.push({ x,y });
    return <button type="button" className="cr-local" key={luogo.id}
      style={{left:x,top:y}} title={luogo.nome} aria-label={`${luogo.nome}, ${n} ${n === 1 ? "episodio" : "episodi"}`} onClick={() => scegli(luogo.id)}>
      <b>{n}</b><span>{breve[luogo.nome] ?? luogo.nome}</span>
    </button>;
  })}</>, layer);
}

function Profilo({ items, fino, filtro, apri, tutti }: {
  items:Episodio[]; fino:string; filtro:string; apri?: (item: Episodio) => void; tutti?: () => void;
}) {
  const {righe, esclusi} = serieStorica(items, fino, 1, filtro);
  const massimo = Math.max(1,...righe.map(r => r.eventi.length));
  const categorie = distribuzione(items, e => e.tipi.map(t => t.tipologia));
  const [mese, setMese] = useState("");
  const corrente = righe.find(r => r.mese === mese);
  return <div className="cr-territorio">
    <strong>{items.length} {items.length === 1 ? "episodio" : "episodi"}</strong>
    <h4>Categorie</h4>
    <div className="cr-voci">{categorie.map(([c,n]) => <span key={c}>{c} <b>{n}</b></span>)}</div>
    {categorie.reduce((a,[,n]) => a+n,0)>items.length && <small>Un episodio può avere più categorie.</small>}
    <h4>Episodi per mese</h4>
    {[...new Set(righe.map(r => r.mese.slice(0,4)))].reverse().map(anno =>
      <div key={anno} className="cr-annata"><b>{anno}</b>
        {righe.filter(r => r.mese.startsWith(anno)).map(r =>
          <button type="button" key={r.mese} aria-label={r.mese + " · " + r.eventi.length}
            aria-pressed={mese === r.mese} onClick={() => setMese(mese === r.mese ? "" : r.mese)}>
            {r.eventi.length || "–"}<i style={{height: (r.eventi.length/massimo)*26}}/>
            <span>{"GFMAMGLASOND"[Number(r.mese.slice(-2))-1]}</span>
          </button>)}
      </div>)}
    {esclusi > 0 && <small>Intervalli esclusi dal grafico · {esclusi}</small>}
    <h4>{corrente ? new Date(corrente.mese + "-01T12:00:00").toLocaleDateString("it-IT", {month:"long",year:"numeric"}) : "Ultimi episodi"}</h4>
    {corrente && !corrente.eventi.length && <small>Nessuna scheda nel mese.</small>}
    {(corrente?.eventi ?? items.slice(0,3)).map(e => <div key={e.event_id} className="cr-fatto">
      <time dateTime={e.temporal.start}>{e.temporal.start.split("-").reverse().join("/")}</time>
      <span>{apri ? <button type="button" onClick={() => apri(e)}>{e.title}</button> : e.title}
        {e.procedural_summary && <small>{e.procedural_summary}</small>}</span>
    </div>)}
    {tutti && items.length > 3 && <button type="button" className="cr-tutti" onClick={tutti}>
      Leggi tutti i {items.length} episodi <ArrowRight size={16} aria-hidden="true" />
    </button>}
  </div>;
}

const primiLuoghi = 7;

export default function CronacaMappa({ items, selezione, scegli, tutta, cambia, onLeggi, apri, fino, filtro, anni = [], cambiaPeriodo }: {
  fino: string;
  filtro: string;
  items: Episodio[];
  selezione: string;
  scegli: (id: string) => void;
  onLeggi?: () => void;
  apri?: (item: Episodio) => void;
  tutta: boolean;
  cambia: (valore: boolean) => void;
  anni?: string[];
  cambiaPeriodo?: (periodo: string) => void;
}) {
  const [calore, setCalore] = useState(true);
  const [estesa, setEstesa] = useState(false);
  const [reset, setReset] = useState(0);
  const [tuttiLuoghi, setTuttiLuoghi] = useState(false);
  const dialogo = useRef<HTMLDialogElement>(null);
  const espandi = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!estesa) return;
    const el = dialogo.current!;
    el.showModal();
    return () => el.close();
  }, [estesa]);
  const chiudi = () => {
    setEstesa(false);
    requestAnimationFrame(() => espandi.current?.focus({ preventScroll: true }));
  };
  const voci = distribuzione(items, e => [e.luogo.id]).map(([id, n]) => ({
    luogo: items.find(e => e.luogo.id === id)!.luogo, n,
  }));
  const precise = voci.filter(v => v.luogo.livello !== "Comune");
  const comune = voci.find(v => v.luogo.livello === "Comune");
  const massimo = Math.max(1, ...precise.map(v => v.n));
  const attivo = Object.values(luoghi).find(l => l.id === selezione);
  const zone = precise.filter(v => !attivo || v.luogo.id === attivo.id)
    .sort((a,b) => (b.luogo.bounds[1][0] - b.luogo.bounds[0][0]) - (a.luogo.bounds[1][0] - a.luogo.bounds[0][0]));
  const finestra = zone.length ? latLngBounds(zone.flatMap(v => v.luogo.bounds)) : latLngBounds(luoghi.comune.bounds);
  const sud = finestra.getSouth(), ovest = finestra.getWest();
  const nord = finestra.getNorth(), est = finestra.getEast();
  const area = useMemo<LatLngTuple[]>(() => [[sud, ovest], [nord, est]], [sud, ovest, nord, est]);
  const { url, localizzati, soloComune } = useMemo(() => {
    const dati = calcolaDensita(items.filter(e => !selezione || e.luogo.id === selezione));
    return {
      url: calore && dati.localizzati + dati.soloComune && typeof document !== "undefined" ? immagine(dati.valori) : null,
      localizzati: dati.localizzati, soloComune: dati.soloComune,
    };
  }, [items, selezione, calore]);
  const totale = localizzati + soloComune;
  const carte = (
    <div className="cr-heat-frame atlas-explorer" data-calore={calore}>
      <div className="atlas-canvas">
        <div className="cr-map-tools">
          <div role="group" aria-label="Rappresentazione geografica">
            <button type="button" className="cr-heat-mode" aria-pressed={calore} onClick={() => setCalore(true)}>Densità</button>
            <button type="button" className="cr-places-mode" aria-pressed={!calore} onClick={() => setCalore(false)}>Luoghi</button>
          </div>
          <button type="button" aria-label="Inquadra i risultati" onClick={() => setReset(v => v + 1)}>
            <Focus aria-hidden="true" size={19} />
          </button>
          {estesa ? (
            <button type="button" className="cr-map-close" aria-label="Riduci mappa" onClick={chiudi}>
              <Minimize aria-hidden="true" size={19} />
            </button>
          ) : (
            <button type="button" ref={espandi} className="cr-map-expand" aria-label="Mappa a tutto schermo" onClick={() => setEstesa(true)}>
              <Maximize aria-hidden="true" size={19} />
            </button>
          )}
        </div>
        <MapContainer
          className="cr-map"
          bounds={area}
          boundsOptions={{ ...margini, maxZoom: 14 }}
          minZoom={9} maxZoom={15} zoomSnap={0.25}
          scrollWheelZoom={estesa}
          maxBounds={context.bounds as LatLngTuple[]}
          maxBoundsViscosity={1}
        >
          <Inquadratura area={area} reset={reset} />
          <Fondo />
          {url && <ImageOverlay className="cr-density" url={url} bounds={limiti} interactive={false} alt="" />}
          {!calore && <Etichette zone={zone} scegli={scegli} />}
          {attivo && tracciati.get(attivo.nome)?.length ? (
            <Polyline positions={tracciati.get(attivo.nome)!} interactive={false}
              pathOptions={{color:calore ? "var(--cr-map-label)" : "var(--cr-map-ink)", weight:4}} />
          ) : null}
        </MapContainer>
        {(!localizzati || (calore && !url)) && <div role="status" className="cr-heat-empty">
          {localizzati ? "Grafico non disponibile. Consulta i luoghi in elenco."
            : soloComune ? "È noto solo il comune. Nessuna posizione precisa in mappa." : "Nessun episodio per questa selezione."}
        </div>}
        {url && <div className="cr-heat-key">
          <span>0</span>
          {tinte.map((c, i) => <i key={i} aria-hidden="true" style={{ background: `rgb(${c.join(" ")})` }} />)}
          <span>8+ episodi/km²</span>
        </div>}
      </div>
    </div>
  );
  const profilo = attivo && attivo.livello !== "Comune" && (
    <div className="cr-sheet">
      <button type="button" onClick={() => scegli("")}><ChevronLeft size={17} aria-hidden="true" /> Tutti i luoghi</button>
      <h3>{attivo.nome}</h3>
      <Profilo key={attivo.id + filtro} items={items.filter(e => e.luogo.id === attivo.id)} fino={fino} filtro={filtro}
        apri={apri && (e => { setEstesa(false); apri(e); })} tutti={onLeggi && (() => { setEstesa(false); onLeggi(); })} />
    </div>
  );
  const conteggio = (
    <div className="cr-map-status">
      <span aria-live="polite">
        <strong>{localizzati} su {totale}</strong> in mappa
      </span>
      {onLeggi && totale > 0 && (
        <button className="cr-map-read" type="button" onClick={() => {
          if (estesa) setEstesa(false);
          requestAnimationFrame(onLeggi);
        }}>
          {totale === 1 ? "Leggi l’episodio" : "Leggi gli episodi"} <ArrowRight size={16} aria-hidden="true" />
        </button>
      )}
      <progress max={totale || 1} value={localizzati} aria-label="Copertura territoriale" />
      <p id="cr-map-note" className="cr-map-note">
        Copertura della stampa. Non misura il rischio.{soloComune > 0 && ` ${soloComune} noti solo nel comune, divisi su tutto il territorio.`}
      </p>
    </div>
  );
  return (
    <section className="cr-panel cr-map-panel" aria-label="Mappa degli episodi">
      <div className="cr-heat-head">
        <h2>{calore ? "Dove si concentra la cronaca" : "Luoghi degli episodi"}</h2>
        <div className="cr-scope" role="group" aria-label="Episodi da visualizzare">
          <button type="button" aria-pressed={!tutta} onClick={() => tutta && cambia(false)}>Ipotesi di reato</button>
          <button type="button" aria-pressed={tutta} onClick={() => !tutta && cambia(true)}>Tutta la cronaca</button>
        </div>
        {cambiaPeriodo && (
          <select aria-label="Periodo della mappa" value={filtro} onChange={e => cambiaPeriodo(e.target.value)}>
            <option value="">Tutti gli anni</option>
            {anni.map(anno => <option key={anno}>{anno}</option>)}
            {filtro && !anni.includes(filtro) && <option value={filtro}>{nomePeriodo(filtro)}</option>}
          </select>
        )}
      </div>
      <div className="cr-geo">
        <div className="cr-cartografia">
          {estesa ? (
            <dialog aria-describedby="cr-map-note" ref={dialogo} aria-label="Mappa degli episodi" className="cr-map-dialog" onCancel={chiudi}>
              {carte}
              {profilo || conteggio}
              {profilo && <p id="cr-map-note" className="cr-map-note">Copertura della stampa. Non misura il rischio.</p>}
            </dialog>
          ) : <>{carte}{conteggio}</>}
        </div>
        {(!estesa && profilo) || <div className="cr-places" data-tutti={tuttiLuoghi}>
          <button type="button" aria-pressed={!selezione} onClick={() => scegli("")}>Tutti i luoghi <b>{items.length}</b></button>
          {precise.map(({ luogo, n }, i) => (
            <button type="button" key={luogo.id} aria-pressed={selezione === luogo.id} data-oltre={i >= primiLuoghi}
              onClick={() => scegli(selezione === luogo.id ? "" : luogo.id)}>
              {luogo.nome} <b>{n}</b>
              <i aria-hidden="true" style={{ width: (100 * n) / massimo + "%" }} />
            </button>
          ))}
          {precise.length > primiLuoghi && (
            <button type="button" className="cr-places-more" aria-expanded={tuttiLuoghi} onClick={() => setTuttiLuoghi(!tuttiLuoghi)}>
              {tuttiLuoghi ? "Riduci l’elenco" : `Mostra altri ${precise.length - primiLuoghi}`}
            </button>
          )}
          {comune && (
            <button type="button" className="cr-comune" aria-pressed={selezione === comune.luogo.id}
              onClick={() => scegli(selezione === comune.luogo.id ? "" : comune.luogo.id)}>
              Solo comune <b>{comune.n}</b>
            </button>
          )}
        </div>}
      </div>
      <details>
        <summary>Come leggere la mappa</summary>
        <p>Il chiaro indica dove ci sono più episodi per km².</p>
        <p>Ogni episodio pesa una volta e si divide per la superficie del suo luogo.</p>
        <p>Un quartiere occupa tutto il suo perimetro, una via i suoi civici. Fuori non c’è sfumatura.</p>
        <p>«Ipotesi di reato» raccoglie i fatti per cui le fonti suggeriscono un possibile reato.</p>
        <p>«Tutta la cronaca» include anche gli incendi di origine incerta.</p>
        <p>I colori mantengono la stessa scala con lo zoom e con i filtri.</p>
        <p>Gli episodi noti solo a livello comunale si dividono su tutto il comune: nessuna posizione.</p>
        <p>Nicastro e Sambiase seguono le sezioni ISTAT del centro abitato. Non sono confini ufficiali di quartiere.</p>
      </details>
    </section>
  );
}

/** Finestra di orientamento: mai un punto attribuito all'episodio. */
export function ContestoEpisodio({ luogo }: Pick<Episodio, "luogo">) {
  const traccia = tracciati.get(luogo.nome);
  return (
    <div className="cr-heat-frame cr-mini" data-calore="false">
      <MapContainer className="cr-map" bounds={luogo.bounds} boundsOptions={{ maxZoom: 15, padding: [12,12] }}
        zoomSnap={0.25} zoomControl={false} dragging={false} scrollWheelZoom={false}
        keyboard={false} touchZoom={false} doubleClickZoom={false} boxZoom={false}>
        <Fondo />
        {traccia?.length ? <Polyline positions={traccia} interactive={false}
          pathOptions={{ color: "var(--cr-map-ink)", weight: 4 }} /> : null}
      </MapContainer>
    </div>
  );
}
