import { useEffect, useState, type ComponentProps } from "react";
import { GeoJSON, MapContainer, Pane, Polyline, Rectangle, SVGOverlay, Tooltip } from "react-leaflet";
import type { LatLngTuple } from "leaflet";
import "leaflet/dist/leaflet.css";
import context from "@/components/atlas/roads/context.json";
import strade from "@/components/atlas/roads/streets.json";
import { loadMunicipalBoundarySpatialLayer, type MunicipalBoundarySpatialCollection } from "@/data/spatialLayers";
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
          <rect x={-5000} y={-5000} width={10000} height={10000} fill="hsl(var(--background))" />
          <path d={context.sea} fill="hsl(var(--chart-3) / .24)" />
          <path d={context.green} fill="hsl(var(--success) / .14)" />
          <path d={context.urban} fill="hsl(var(--muted-foreground) / .18)" />
          <g fill="none" strokeLinecap="round">
            <path d={context.water} stroke="hsl(var(--chart-3))" vectorEffect="non-scaling-stroke" />
            <path d={context.rail} stroke="hsl(var(--muted-foreground))" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
            <path d={context.runway} stroke="hsl(var(--border))" strokeWidth={14} />
            <path d={context.streets} stroke="hsl(var(--card))" vectorEffect="non-scaling-stroke" />
            <path d={context.main} stroke="hsl(var(--muted-foreground) / .4)" strokeWidth={3} vectorEffect="non-scaling-stroke" />
            <path d={context.main} stroke="hsl(var(--card))" strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
          </g>
        </SVGOverlay>
      </Pane>
      {confine && <GeoJSON
        data={confine as unknown as ComponentProps<typeof GeoJSON>["data"]}
        interactive={false}
        style={{ color: "hsl(var(--muted-foreground))", fill: false, weight: 1.6 }}
        attribution={confine.metadata.attribution}
      />}
      {confine === null && <div className="cr-map-warning">Confine temporaneamente non disponibile</div>}
    </>
  );
}

export default function CronacaMappa({ items, selezione, scegli }: {
  items: Episodio[];
  selezione: string;
  scegli: (id: string) => void;
}) {
  const voci = distribuzione(items, e => [e.luogo.id]).map(([id, n]) => ({
    luogo: items.find(e => e.luogo.id === id)!.luogo, n,
  }));
  const attivo = Object.values(luoghi).find(l => l.id === selezione);
  const selezionate = voci.filter(v => !attivo || v.luogo.id === attivo.id);
  const localizzate = selezionate.filter(v => v.luogo.livello !== "Comune");
  const totale = selezionate.reduce((somma, v) => somma + v.n, 0);
  const inMappa = localizzate.reduce((somma, v) => somma + v.n, 0);
  const finestra = attivo ?? luoghi.comune;
  return (
    <section className="cr-panel" aria-label="Mappa degli episodi">
      <h2>{attivo ? attivo.nome : "Luoghi degli episodi"}</h2>
      <p aria-live="polite">
        {totale === 0 ? "Nessun episodio per questa selezione." : (
          <>
            <strong>In mappa {inMappa} su {totale}.</strong>{" "}
            {inMappa ? "Linee per le strade, riquadri per le zone. Posizioni indicative."
              : "Per questi episodi è disponibile solo il comune."}
          </>
        )}
      </p>
      <div className="cr-geo">
        <MapContainer
          key={finestra.id}
          className="cr-map"
          bounds={finestra.bounds}
          boundsOptions={{ padding: [18, 18] }}
          minZoom={9} maxZoom={16} zoomSnap={0.25}
          scrollWheelZoom={false}
          maxBounds={context.bounds as LatLngTuple[]}
        >
          <Fondo />
          {localizzate
            .sort((a,b) => (b.luogo.bounds[1][0] - b.luogo.bounds[0][0]) - (a.luogo.bounds[1][0] - a.luogo.bounds[0][0]))
            .map(({ luogo, n }) => {
              const linee = strade.find(s => s.place === luogo.nome)?.lines;
              const handlers = { click: () => scegli(luogo.id) };
              const label = <Tooltip permanent={!!attivo} direction="top">{luogo.nome} · {n}</Tooltip>;
              return linee?.length ? (
                <Polyline key={luogo.id} positions={linee as LatLngTuple[][]} eventHandlers={handlers}
                  pathOptions={{ color: "hsl(var(--chart-2))", weight: 5 }}>{label}</Polyline>
              ) : (
                <Rectangle key={luogo.id} bounds={luogo.bounds} eventHandlers={handlers}
                  pathOptions={{ color: "hsl(var(--primary))", weight: 2, dashArray: "5 3", fillOpacity: 0.18 }}>{label}</Rectangle>
              );
            })}
        </MapContainer>
        <div className="cr-places">
          <button type="button" aria-pressed={!selezione} onClick={() => scegli("")}>Tutti i luoghi <b>{items.length}</b></button>
          {voci.map(({ luogo, n }) => (
            <button type="button" key={luogo.id} aria-pressed={selezione === luogo.id}
              onClick={() => scegli(luogo.id)}>
              {luogo.livello === "Comune" ? "Solo comune" : luogo.nome} <b>{n}</b>
            </button>
          ))}
        </div>
      </div>
      <details>
        <summary>Precisione dei luoghi</summary>
        <p>Il contorno indica il comune. Nessun simbolo identifica un edificio o il punto esatto del fatto.
        Ogni episodio compare una volta, al livello di dettaglio pubblicabile.
        «Solo comune» comprende anche i casi con fonti discordanti sul luogo o posizione riservata.
        I conteggi per luogo mantengono gli altri filtri.</p>
      </details>
    </section>
  );
}
