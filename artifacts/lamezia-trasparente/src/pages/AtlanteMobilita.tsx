import { useState } from "react";

const source = "https://www.lameziamultiservizi.it/trasporti/orari-e-linee/";

const stops = {
  colombo: { name: "Terminal Colombo", x: 110, y: 244, ty: -29 },
  ospedale: { name: "Ospedale", x: 245, y: 244, ty: -29 },
  municipio: { name: "Municipio", x: 365, y: 124, ty: -24 },
  fiorentino: { name: "Piazza Fiorentino", x: 485, y: 244, ty: -29 },
  cimitero: { name: "Cimitero Sambiase", x: 635, y: 244, ty: -29 },
  marinella: { name: "Marinella", x: 745, y: 124, ty: -24 },
  cafarone: { name: "Lido Cafarone", x: 745, y: 364, ty: 33 },
  centrale: { name: "Stazione centrale", x: 865, y: 244, ty: -29 },
  aeroporto: { name: "Aeroporto", x: 985, y: 124, ty: -24 },
  sanpietro: { name: "San Pietro Lametino", x: 985, y: 364, ty: 33 },
} as const;

type Stop = keyof typeof stops;
type TransitLine = {
  id: string;
  name: string;
  colour: string;
  path: string;
  stops: readonly Stop[];
};
const lines: readonly TransitLine[] = [
  { id: "4", name: "Sambiase · Marinella · Stazione centrale", colour: "#1261b5", path: "M110 238 H245 L365 124 L485 238 H635 L745 124 L865 238", stops: ["colombo", "ospedale", "municipio", "fiorentino", "cimitero", "marinella", "centrale"] },
  { id: "5", name: "Cafarone · Stazione centrale · San Pietro Lametino", colour: "#a23124", path: "M110 250 H635 L745 364 L865 250 L985 364", stops: ["colombo", "ospedale", "fiorentino", "cimitero", "cafarone", "centrale", "sanpietro"] },
  { id: "90", name: "Navetta aeroportuale", colour: "#087449", path: "M865 244 L985 124", stops: ["centrale", "aeroporto"] },
];

export function AtlanteMobilita() {
  const [selected, setSelected] = useState<string | null>(null);
  const visible = selected ? lines.filter(line => line.id === selected) : lines;
  const activeStops = new Set(visible.flatMap(line => line.stops));
  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:py-12">
      <header className="max-w-3xl space-y-2">
        <p className="text-sm font-semibold text-muted-foreground">Atlante territoriale / Mobilità</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Lamezia in autobus</h1>
        <p className="text-muted-foreground">Schema sperimentale di tre linee e delle loro principali fermate.</p>
      </header>
      <section aria-label="Mappa schematica degli autobus" className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap gap-2 border-b border-border p-4" aria-label="Filtra linee">
          <button type="button" aria-pressed={selected === null} onClick={() => setSelected(null)} className="rounded-full border border-border px-4 py-2 text-sm font-semibold aria-pressed:bg-foreground aria-pressed:text-background">Tutte</button>
          {lines.map(line => (
            <button type="button" key={line.id} aria-pressed={selected === line.id} onClick={() => setSelected(line.id)} className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold aria-pressed:bg-muted">
              <span className="rounded-md px-2 py-1 text-white" style={{ backgroundColor: line.colour }}>{line.id}</span>
              <span>{line.id === "90" ? "Aeroporto" : "Linea " + line.id}</span>
            </button>
          ))}
        </div>
        <div className="overflow-x-auto bg-white" tabIndex={0} role="region" aria-label="Schema scorrevole orizzontalmente">
          <svg viewBox="0 0 1100 460" className="block h-auto w-full min-w-[760px]" role="img" aria-labelledby="mobility-map-title mobility-map-desc">
            <title id="mobility-map-title">Linee 4, 5 e 90</title>
            <desc id="mobility-map-desc">Schema non geografico delle fermate selezionate. L’elenco sottostante indica le sequenze delle linee mostrate.</desc>
            <text x="35" y="46" fontSize="18" fontWeight="700" fill="#162532">Rete urbana · estratto</text>
            <text x="1065" y="46" textAnchor="end" fontSize="13" fill="#52616a">Non in scala</text>
            {visible.map(line => <path key={line.id} d={line.path} stroke={line.colour} strokeWidth="8" fill="none" strokeLinejoin="round" strokeLinecap="round" />)}
            {(Object.keys(stops) as Stop[]).filter(id => activeStops.has(id)).map(id => {
              const stop = stops[id];
              const shared = visible.filter(line => line.stops.includes(id)).length > 1;
              return <g key={id}><circle cx={stop.x} cy={stop.y} r={shared ? 12 : 7} fill="white" stroke={shared ? "#162532" : visible.find(line => line.stops.includes(id))?.colour} strokeWidth={shared ? 3 : 3.5} />
                <text x={stop.x} y={stop.y + stop.ty} textAnchor="middle" fill="#162532" fontSize="14" fontWeight={shared ? 700 : 500}>{stop.name}</text>
              </g>;
            })}
            <circle cx="40" cy="425" r="8" fill="white" stroke="#162532" strokeWidth="2.5" />
            <text x="56" y="430" fontSize="13" fill="#52616a">Fermata con denominazione condivisa</text>
          </svg>
        </div>
        <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">Schema non geografico, con fermate intermedie omesse. Una denominazione condivisa non certifica la coincidenza fisica delle fermate. Su schermi piccoli, scorri lo schema orizzontalmente.</p>
      </section>
      <section aria-label="Percorsi delle linee" className="space-y-3">
        <h2 className="text-xl font-semibold">Percorsi rappresentati</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {visible.map(line => (
            <article key={line.id} className="rounded-xl border border-border bg-card p-4">
              <h3 className="mb-3 flex items-start gap-2 text-sm font-semibold"><span className="shrink-0 rounded px-2 py-1 text-white" style={{ backgroundColor: line.colour }}>{line.id}</span>{line.name}</h3>
              <ol className="ml-2 space-y-2 border-l-2 pl-4 text-sm" style={{ borderColor: line.colour }}>
                {line.stops.map(id => <li key={id}>{stops[id].name}</li>)}
              </ol>
            </article>
          ))}
        </div>
      </section>
      <aside className="rounded-xl border border-border p-4 text-sm text-muted-foreground space-y-2">
        <h2 className="font-semibold text-foreground">Fonte e limiti</h2>
        <p>Fonte: <a className="underline underline-offset-2" href={source}>Lamezia Multiservizi – Orari e linee</a>, consultata il 18 dicembre 2026. Elaborazione grafica indipendente dei collegamenti indicati nella fonte; riuso da verificare prima della pubblicazione definitiva.</p>
        <p>Anteprima non ufficiale e non completa: mostra solo tre linee e una selezione di fermate, senza varianti stagionali, orari o informazioni in tempo reale. Per viaggiare consulta il gestore.</p>
      </aside>
    </main>
  );
}
