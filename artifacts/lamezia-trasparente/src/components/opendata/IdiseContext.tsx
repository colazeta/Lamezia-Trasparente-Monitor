import { useState } from "react";
import context from "@/data/generated/lameziaIstatIdiseContext2023.json";
import contextUrl from "@/data/generated/lameziaIstatIdiseContext2023.json?url&no-inline";
import { count, Values } from "./sheet/parts";

const two = new Intl.NumberFormat("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const linkClass = "inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline";
const city = context.geographies[0]!;
const benchmarks = context.geographies.slice(1);
const availability = {province:"Provincia di Catanzaro",region:"Calabria",national:"Italia"} as const;

/** Compare official elementary rates only, never the area-specific composite index. */
export function IdiseContext({ labels }: { labels: Record<string, string> }) {
  const [picked, setPicked] = useState<keyof typeof availability>("national");
  const comparison = benchmarks.find(b=>b.id===picked)!;
  const rate = (key:string, geography:typeof city) => two.format(geography.indicators[key as keyof typeof geography.indicators])+"%";
  return <section className="mt-5 border-t border-border pt-4" id="idise-confronto" aria-labelledby="idise-context-title">
    <h3 id="idise-context-title" className="text-base font-semibold">Come si confronta Lamezia</h3>
    <p>Indicatori elementari 2023, non l’indice composito IDISE.</p>
    <p className="text-sm">Nel perimetro ISTAT: {count(city.populationInScope)} dei {count(city.populationInFamilies)} residenti in famiglia.</p>
    <label htmlFor="idise-comparison" className="mt-3 block text-sm font-medium">Confronta Lamezia con</label>
    <select id="idise-comparison" value={picked} onChange={event=>setPicked(event.target.value as keyof typeof availability)} className="mt-1 min-h-11 w-full rounded-md border border-border bg-background px-3 text-sm sm:max-w-xs">
      {Object.entries(availability).map(([key,label])=><option key={key} value={key}>{label}</option>)}
    </select>
    <div className="my-3 grid gap-2 sm:grid-cols-2" aria-live="polite" data-idise-context-summary="">
      {["DIS3","DIS4"].map(key=><div key={key} className="rounded-lg border border-border p-3">
        <p className="text-sm font-medium">{labels[key]}</p>
        <dl className="mt-1 grid grid-cols-2 gap-2 text-sm"><div><dt>Lamezia</dt><dd className="text-xl font-semibold tabular-nums">{rate(key,city)}</dd></div><div><dt>{availability[picked]}</dt><dd className="text-xl font-semibold tabular-nums">{rate(key,comparison)}</dd></div></dl>
      </div>)}
    </div>
    <Values id="idise-context-indicators" title="Tutti i nove indicatori a confronto" caption={`Indicatori ISTAT 2023: Lamezia Terme e ${availability[picked]}`} head={["Indicatore","Lamezia",availability[picked]]} text={[0]} rows={Object.entries(labels).map(([key,label])=>[label,rate(key,city),rate(key,comparison)])}/>
    <p className="mt-2 text-sm">Ogni tasso ha il proprio denominatore. Le sezioni non residenziali o fuori dai centri abitati sono escluse.</p>
    <p className="mt-1 text-sm">Per {availability[picked]}: {count(comparison.populationInScope)} dei {count(comparison.populationInFamilies)} residenti in famiglia nel perimetro dello studio.</p>
    <p className="mt-1 text-sm">File sostituito il 9 dicembre 2026; verificato il 1 gennaio 2027.</p>
    <div className="flex flex-wrap gap-x-4">
      <a href={context.source.workbookUrl} className={linkClass}>Workbook originale ISTAT (XLSX)</a>
      <a href={contextUrl} download="lamezia-idise-confronti-2023.json" className={linkClass}>Dati del confronto (JSON)</a>
    </div>
  </section>;
}
