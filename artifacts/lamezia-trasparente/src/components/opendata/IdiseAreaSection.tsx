import { Link } from "wouter";
import { useEffect } from "react";
import idise from "@/data/generated/lameziaIstatIdise2023.json";
import idiseUrl from "@/data/generated/lameziaIstatIdise2023.json?url&no-inline";
import { count, Values } from "./sheet/parts";
import { IdiseContext } from "./IdiseContext";

const two = new Intl.NumberFormat("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const colors = ["hsl(var(--chart-1))", "hsl(var(--chart-5))"];
const membership = new Map(idise.areas.flatMap((area, index) => area.sections.map(section => [section, index] as const)));
const linkClass = "inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline";
const indicatorLabels: Record<string, string> = {
  DIS1: "70+ soli, senza abitazione di proprietà",
  DIS2: "Persone in famiglie senza occupati o pensioni da lavoro",
  DIS3: "Persone in famiglie a basso reddito equivalente",
  DIS4: "Occupazione 25–64 anni",
  DIS5: "0–64 anni in famiglie a bassa intensità lavorativa",
  DIS6: "Occupati 25–64 anni con lavoro non stabile",
  DIS7: "25–64 anni con basso livello di istruzione",
  DIS8: "15–29 anni, né occupati né iscritti a studi",
  DIS9: "Studenti che abbandonano o ripetono l’anno",
};

export interface IdiseMapFrame { width: number; height: number; sections: Array<{id:string; path:string}> }

export function IdiseAreaSection({ map }: { map?: IdiseMapFrame | null }) {
  useEffect(() => {
    const fragment = window.location.hash.slice(1);
    if (!["idise-2023", "idise-confronto"].includes(fragment)) return;
    const frame = window.requestAnimationFrame(() => document.getElementById(fragment)?.scrollIntoView?.({block:"start"}));
    return () => window.cancelAnimationFrame(frame);
  }, []);
  const validMap = map && map.sections.length === idise.coverage.atlasSections &&
    new Set(map.sections.map(s=>s.id)).size === map.sections.length &&
    [...membership.keys()].every(id=>map.sections.some(s=>s.id===id && s.path));
  return (
    <section className="ds-part" aria-labelledby="idise-title" id="idise-2023">
      <h2 id="idise-title">Disagio socio-economico · IDISE 2023</h2>
      <p>ISTAT individua {idise.coverage.officialAreas} aree urbane nelle {idise.coverage.mappedSections} sezioni indicate, con {count(idise.coverage.residents)} residenti.</p>
      <p>Indice con media comunale 100. Non è una percentuale, né una misura dei singoli residenti.</p>
      <p>Dati al 31 dicembre 2023. File regionale sostituito il 28 ottobre 2026; verificato il 1 gennaio 2027.</p>
      <a href="#idise-confronto" className={linkClass}>Confronta Lamezia con provincia, regione e Italia</a>
      {validMap ? (
        <div className="my-4 rounded-lg border border-border p-3">
          <svg className="mx-auto block w-full max-w-[28rem]" viewBox={`-2 -2 ${map.width+4} ${map.height+4}`} role="img" aria-label="Mappa delle due aree ufficiali IDISE 2023. Le altre sezioni non sono classificate in questa pubblicazione.">
            {map.sections.map(s=>{
              const index=membership.get(s.id);
              return <path key={s.id} d={s.path} fill={index===undefined?"hsl(var(--muted))":colors[index]} stroke={index===undefined?"hsl(var(--border))":"hsl(var(--foreground))"} strokeWidth={index===undefined?0.25:0.65} fillRule="evenodd" data-idise-area={index===undefined?undefined:idise.areas[index]!.id} />;
            })}
          </svg>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs" aria-label="Legenda delle aree">
            {idise.areas.map((a,i)=><li className="inline-flex items-center gap-2" key={a.id}><i className="h-3 w-3 rounded-sm border border-border" style={{backgroundColor:colors[i]}} aria-hidden="true"/>Area {i+1}</li>)}
            <li className="inline-flex items-center gap-2"><i className="h-3 w-3 rounded-sm border border-border bg-muted" aria-hidden="true"/>Altre sezioni</li>
          </ul>
        </div>
      ) : <p className="text-muted-foreground">Mappa non disponibile in questa sessione; i dati ufficiali restano consultabili.</p>}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {idise.areas.map((a,i)=>(
          <div className="rounded-lg border border-border p-3" key={a.id} data-idise-card={a.id}>
            <h3 className="flex items-center gap-2 text-sm font-semibold"><i className="h-3 w-3 rounded-sm" style={{backgroundColor:colors[i]}} aria-hidden="true"/>Area {i+1}</h3>
            <p className="text-xs text-muted-foreground">Codice ISTAT {a.id}</p>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-sm">
              <div><dt>Indice IDISE</dt><dd className="text-xl font-semibold tabular-nums">{two.format(a.index)}</dd></div>
              <div><dt>Sezioni dell’area</dt><dd className="text-xl font-semibold tabular-nums">{a.sectionsCount}</dd></div>
              <div><dt>Residenti nell’area</dt><dd className="font-semibold tabular-nums">{count(a.residents)}</dd></div>
              <div><dt>Famiglie nell’area</dt><dd className="font-semibold tabular-nums">{count(a.families)}</dd></div>
            </dl>
            <details className="mt-2 border-t border-border">
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-primary">Le {a.sectionsCount} sezioni dell’area {i+1}</summary>
              <ul className="flex flex-wrap gap-x-3" aria-label={`Sezioni dell’area ${i+1}`}>
                {a.sections.map(section=><li key={section}><Link href={"/temi?luogo="+encodeURIComponent("sez:"+section)} className={linkClass}>Sezione {Number(section.slice(6))}</Link></li>)}
              </ul>
            </details>
          </div>
        ))}
      </div>
      <p className="mt-2">Le altre sezioni non sono classificate da questo rilascio; non significa assenza di disagio.</p>
      <Values id="idise-indicators" title="I nove indicatori delle due aree" caption="Indicatori ufficiali IDISE per area, 2023 (in percentuale)" head={["Indicatore","Area 1","Area 2"]} text={[0]} rows={Object.entries(indicatorLabels).map(([key,label])=>[
        label,...idise.areas.map(a=>two.format(a.indicators[key as keyof typeof a.indicators])+"%"),
      ])}>
        <details className="px-2"><summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-primary">Definizioni complete ISTAT</summary><dl className="space-y-2 text-sm">{Object.entries(idise.definitions).map(([key,definition])=><div key={key}><dt className="font-medium">{key}</dt><dd>{definition}</dd></div>)}</dl></details>
      </Values>
      <div className="flex flex-wrap gap-x-4">
        <a href={idise.source.url} className={linkClass}>Fonte ISTAT e metodologia</a>
        <a href={idiseUrl} download="lamezia-idise-2023.json" className={linkClass}>Dati delle aree (JSON)</a>
        <a href={idise.source.licenseUrl} className={linkClass}>CC BY 4.0</a>
      </div>
      <details className="mt-2 border-t border-border"><summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-primary">Perimetro e limiti</summary>
        <p>Le ADU sono aggregazioni di sezioni urbane contigue individuate da ISTAT. I dati elementari si riferiscono alla popolazione residente in famiglia al 31 dicembre 2023 nelle sezioni 2021 di centro abitato con edifici prevalentemente residenziali. Il valore medio comunale è fissato a 100; non va confrontato con altre città o anni. L'originale di Lamezia contiene solo le due ADU, non una ripartizione ASC né valori individuali di disagio. I confini mostrano appartenenza alle aree, non valori puntuali. Non si può dedurre disagio, reddito, condizioni individuali o sicurezza dal luogo. Abbiamo verificato le 15 appartenenze e le somme di popolazione e famiglie con il censimento comunale conservato.</p>
      </details>
      <IdiseContext labels={indicatorLabels}/>
    </section>
  );
}
