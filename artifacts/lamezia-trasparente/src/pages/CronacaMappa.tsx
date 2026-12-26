import { useEffect, useMemo, useState, type ComponentProps } from "react";
import { GeoJSON, ImageOverlay, MapContainer, CircleMarker, Pane, Polyline, Rectangle, SVGOverlay, Tooltip } from "react-leaflet";
import { latLngBounds, type LatLngTuple } from "leaflet";
import "leaflet/dist/leaflet.css";
import context from "@/components/atlas/roads/context.json";
import strade from "@/components/atlas/roads/streets.json";
import { loadMunicipalBoundarySpatialLayer, type MunicipalBoundarySpatialCollection } from "@/data/spatialLayers";
import { calcolaCalore, colora, lato, limiti } from "@/lib/cronacaCalore";
import { luoghi } from "@/lib/cronacaLuoghi";
import { distribuzione, type Episodio } from "@/lib/cronaca";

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
      <Pane name="cr-fondo" style={{ zIndex: 150, pointerEvents: "none" }}>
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
const nomi = [luoghi.nicastro, luoghi.sambiase, luoghi.eufemia];

function immagine(valori: Float64Array) {
  const tela = document.createElement("canvas");
  tela.width = tela.height = lato;
  const ctx = tela.getContext("2d");
  if (!ctx) return null;
  const dati = ctx.createImageData(lato, lato);
  colora(valori, dati.data);
  ctx.putImageData(dati, 0, 0);
  return tela.toDataURL();
}

export default function CronacaMappa({ items, selezione, scegli, tutta, cambia }: {
  items: Episodio[];
  selezione: string;
  scegli: (id: string) => void;
  tutta: boolean;
  cambia: (valore: boolean) => void;
}) {
  const voci = distribuzione(items, e => [e.luogo.id]).map(([id, n]) => ({
    luogo: items.find(e => e.luogo.id === id)!.luogo, n,
  }));
  const attivo = Object.values(luoghi).find(l => l.id === selezione);
  const zone = voci.filter(v => v.luogo.livello !== "Comune" && (!attivo || v.luogo.id === attivo.id))
    .sort((a,b) => (b.luogo.bounds[1][0] - b.luogo.bounds[0][0]) - (a.luogo.bounds[1][0] - a.luogo.bounds[0][0]));
  const finestra = zone.length ? latLngBounds(zone.flatMap(v => v.luogo.bounds)) : latLngBounds(luoghi.comune.bounds);
  const { url, localizzati, soloComune } = useMemo(() => {
    const dati = calcolaCalore(items.filter(e => !selezione || e.luogo.id === selezione), tracciati);
    return {
      url: dati.localizzati && typeof document !== "undefined" ? immagine(dati.valori) : null,
      localizzati: dati.localizzati, soloComune: dati.soloComune,
    };
  }, [items, selezione]);
  return (
    <section className="cr-panel" aria-label="Mappa degli episodi">
      <div className="cr-heat-head">
        <h2>Mappa di calore</h2>
        <div className="cr-scope" role="group" aria-label="Episodi da visualizzare">
          <button type="button" aria-pressed={!tutta} onClick={() => tutta && cambia(false)}>Ipotesi di reato</button>
          <button type="button" aria-pressed={tutta} onClick={() => !tutta && cambia(true)}>Tutta la cronaca</button>
        </div>
      </div>
      <p aria-live="polite">
        <strong>In mappa {localizzati} su {localizzati + soloComune}.</strong>{" "}
        {soloComune > 0 && <span>Solo comune · {soloComune}</span>}
        {attivo && attivo.livello !== "Comune" && <> · {attivo.nome}</>}
      </p>
      <div className="cr-geo">
        <div className="cr-heat-frame">
          <MapContainer
            key={finestra.toBBoxString()}
            className="cr-map"
            bounds={finestra}
            boundsOptions={{ padding: [32, 38], maxZoom: 14 }}
            minZoom={9} maxZoom={15} zoomSnap={0.25}
            scrollWheelZoom={false}
            maxBounds={context.bounds as LatLngTuple[]}
          >
            <Fondo />
            {url && <ImageOverlay url={url} bounds={limiti} interactive={false} alt="" />}
            {nomi.map(l => (
              <CircleMarker key={l.id} center={l.bounds[1]} radius={0} interactive={false}
                pathOptions={{ fill: false, stroke: false }}>
                <Tooltip permanent direction="center" offset={[0, -12]} opacity={1} className="cr-toponimo">
                  {l.nome}
                </Tooltip>
              </CircleMarker>
            ))}
            {zone.map(({ luogo, n }) => {
              const linee = tracciati.get(luogo.nome);
              const handlers = { click: () => scegli(attivo ? "" : luogo.id) };
              const label = <Tooltip direction="top">{luogo.nome} · {n}</Tooltip>;
              return linee?.length ? (
                <Polyline key={luogo.id} positions={linee} eventHandlers={handlers}
                  pathOptions={{ color: "var(--cr-map-label)", opacity: attivo ? 0.8 : 0, weight: attivo ? 2 : 12 }}>{label}</Polyline>
              ) : (
                <Rectangle key={luogo.id} bounds={luogo.bounds} eventHandlers={handlers}
                  pathOptions={{ stroke: false, fill: true, fillOpacity: 0 }}>{label}</Rectangle>
              );
            })}
          </MapContainer>
          {!url && <div role="status" className="cr-heat-empty">
            {localizzati ? "Grafico non disponibile. Consulta i luoghi in elenco."
              : soloComune ? "È noto solo il comune. Nessuna posizione in mappa." : "Nessun episodio per questa selezione."}
          </div>}
          {url && <div className="cr-heat-key">
            <span>Episodi/km² · stima</span>
            <div>0 <i aria-hidden="true" /> 3+</div>
          </div>}
        </div>
        <div className="cr-places">
          <button type="button" aria-pressed={!selezione} onClick={() => scegli("")}>Tutti i luoghi <b>{items.length}</b></button>
          {voci.map(({ luogo, n }) => (
            <button type="button" key={luogo.id} aria-pressed={selezione === luogo.id}
              onClick={() => scegli(selezione === luogo.id ? "" : luogo.id)}>
              {luogo.livello === "Comune" ? "Solo comune" : luogo.nome} <b>{n}</b>
            </button>
          ))}
        </div>
      </div>
      <details>
        <summary>Come leggere la mappa</summary>
        <p>Il giallo indica la maggiore concentrazione di episodi riportati dalla stampa.
          La mappa non misura il rischio e non attesta reati. La prima vista raccoglie i fatti
          per cui le fonti suggeriscono un possibile reato. Tutta la cronaca include anche gli incendi di origine incerta.</p>
        <p>Ogni episodio pesa una volta. Distribuiamo il peso lungo la strada o su un’area indicativa,
          con una sfumatura di 500 metri. I colori mantengono la stessa scala con lo zoom e con i filtri.
          Le aree possono sovrapporsi. Selezionando un luogo si leggono le sole schede associate a quel nome.</p>
        <p>I casi con luogo riservato, incerto o noto solo a livello comunale restano in elenco senza generare calore.</p>
      </details>
    </section>
  );
}
