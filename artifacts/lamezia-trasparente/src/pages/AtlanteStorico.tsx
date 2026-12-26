import { buildHistoryGraph } from "@/lib/historyGraph";
import { useState } from "react";
import { Link } from "wouter";
import { CircleMarker, MapContainer, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { BaseMap } from "@/components/territory/BaseMap";
import { periods, traceHref, tracesIn } from "@/data/tracce";
import { places, placeIds, placeHref, type PlaceId, type HistoricPlace } from "@/data/tracceLuoghi";

// Editorial classification of the places described in the linked Tracce entries.
// The period belongs to the evidence, never to the lifetime of a settlement.
const nuclei: Partial<Record<PlaceId, string>> = {
  terina: "Polis",
  "san-teodoro": "Borgo fortificato",
  timpone: "Rione della Giudecca",
  sambiase: "Casale e comune",
  zangarona: "Comunità arbëreshe",
  vena: "Comunità arbëreshe · dintorni",
  "eufemia-nuova": "Villaggio di bonifica",
};
const phases = [...periods].reverse();
const inventory = placeIds.map(id => ({
  id, place: places[id] as HistoricPlace, evidence: tracesIn(id), kind: nuclei[id],
}));

function download() {
  const result = buildHistoryGraph();
  if (!result.ok) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(result.graph)], {type:"application/json"}));
  a.download = "tracce-lametino.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const focus: Record<string,string> = {
  origini:"nome-lamezia", greci:"terina-greca", brettii:"terina-brettii", romani:"terme-acconia",
  bizantini:"neocastron", normanni:"castello-nicastro", svevi:"mastio", angioini:"torri-castello",
  spagnoli:"bastione-malta", francesi:"sambiase-comune", borbone:"pignatari-nicastro", novecento:"otto-strade",
};

export function AtlanteStorico() {
  const [index, setIndex] = useState(0);
  const [only, setOnly] = useState(false);
  const phase = phases[index - 1];
  const featured = phase?.sights.find(s => s.id === focus[phase.id]);
  const rows = inventory.map(row => ({
    ...row, evidence: row.evidence.filter(e => !phase || e.period.id === phase.id),
  })).filter(row => row.evidence.length && (!only || row.kind));
  const unplaced = (phase ? [phase] : phases).flatMap(p => p.sights.filter(s => !s.place));
  return (
    <section aria-label="Atlante storico" className="my-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select aria-label="Epoca" className="max-w-full rounded-lg border bg-background p-3"
          value={index} onChange={e => setIndex(Number(e.target.value))}>
          <option value={0}>Tutte le epoche</option>
          {phases.map((p,i) => <option key={p.id} value={i+1}>{p.name}</option>)}
        </select>
        <label><input type="checkbox" checked={only} onChange={e => setOnly(e.target.checked)} /> Solo insediamenti</label>
      </div>
      <input className="my-2 h-9 w-full" aria-label="Scorri le epoche" type="range"
        min={0} max={phases.length} value={index} aria-valuetext={phase?.name ?? "Tutte le epoche"}
        onChange={e => setIndex(Number(e.target.value))} />
      {phase && <p className="mb-3"><Link className="underline" href={traceHref(phase.id)}>{phase.name} · {phase.years} ↗</Link> {phase.note}</p>}
      {featured && <p className="mb-4">{featured.text} <Link className="underline" href={traceHref(featured.id)}>Fonti</Link></p>}
      {phase?.id === "borbone" && <button className="mb-4 underline" onClick={() => setIndex(phases.findIndex(p => p.id === "francesi")+1)}>Vedi le interruzioni del 1799 e del 1806–1815</button>}
      <p role="status" className="mb-3 text-sm">{rows.length} {rows.length === 1 ? "luogo" : "luoghi"} · Le epoche indicano testimonianze, non confini politici o durata degli abitati.</p>
      {rows.length ? <MapContainer key={index + "-" + only} style={{height:"clamp(280px, 42vh, 480px)",zIndex:0}}
        bounds={rows.map(r => r.place.at)} boundsOptions={{padding:[32,32],maxZoom:14}} scrollWheelZoom={false}>
        <BaseMap />
        {rows.map(({id,place,kind}) => <CircleMarker key={id} center={place.at} radius={9}
          pathOptions={{color:"hsl(var(--background))",weight:2,fillColor:kind ? "hsl(var(--chart-2))" : "hsl(var(--primary))",fillOpacity:1}}
          eventHandlers={{click:() => {
            const item = document.getElementById("tempo-"+id);
            item?.parentElement?.setAttribute("open", "");
            item?.focus();
          }}}>
          <Tooltip>{place.name}{place.approximate && " · zona indicativa"}</Tooltip>
        </CircleMarker>)}
      </MapContainer> : <p>Nessun luogo associato a questa selezione.</p>}
      <p className="my-3 text-sm">Arancio per gli insediamenti, blu per le altre tracce. Posizioni attuali da OpenStreetMap, ISTAT e Catalogo dei beni culturali.</p>
      <div className="max-h-96 overflow-auto" role="region" aria-label="Luoghi e testimonianze" tabIndex={0}>
        {rows.map(({id,place,kind,evidence}) =>
          <details key={id} className="border-t" data-atlas-id={place.atlas}>
            <summary id={"tempo-"+id} className="cursor-pointer py-3">
              {place.name} {kind && "· "+kind} {place.approximate && "· zona indicativa"}
            </summary>
            {evidence.map(e => <Link className="block py-2 underline" key={e.id+e.title} href={traceHref(e.id)}>
              {e.period.name} · {e.title}
            </Link>)}
            <Link className="block py-3 font-semibold" href={placeHref(id)}>Tutte le epoche del luogo →</Link>
          </details>)}
      </div>
      {!only && unplaced.length > 0 && <details className="border-t">
        <summary className="cursor-pointer py-3">Testimonianze senza punto in mappa ({unplaced.length})</summary>
        {unplaced.map(s => <Link className="block py-2 underline" key={s.id} href={traceHref(s.id)}>{s.title}</Link>)}
      </details>}
      <button type="button" className="my-3 underline" onClick={download}>Scarica il grafo completo di Tracce (JSON)</button>
    </section>
  );
}
