import { useState } from "react";
import { Link } from "wouter";
import type { ContractReferences } from "@/lib/contractIndex";
import { isCancelled, type Journeys } from "@/lib/contractJourney";
import { analyseContracts } from "./contractChecks";
import "./contractChecks.css";

const date = (value: string) => value.slice(0,10).split("-").reverse().join("/");

export function ContractPulse({ journeys, observed, count }: {
  journeys: Journeys; observed: string; count: number;
}) {
  const acts = Object.values(journeys).flatMap(j => j.acts ?? []).filter(a => a.provider === "jcitygov");
  const latest = acts.flatMap(a => a.date ? [a.date] : []).sort().at(-1);
  const published = acts.flatMap(a => a.published ? [a.published] : []).sort().at(-1);
  const end = Date.parse(observed.slice(0,10));
  if (!latest || !Number.isFinite(end)) return null;
  const days = Array.from({length: 14}, (_,i) => {
    const day = new Date(end - (13-i)*86400000).toISOString().slice(0,10);
    return { day, count: new Set(acts.filter(a => a.date === day).map(a => a.number)).size };
  });
  const peak = Math.max(1,...days.map(d => d.count));
  return <section className="ct-pulse" aria-label="Copertura delle determine dell’Albo">
    <div><small>Ultima determina</small><strong>{date(latest)}</strong></div>
    <div><small>Ultima pubblicazione</small><strong>{published ? date(published) : "—"}</strong></div>
    <div><small>Rilevazione Albo</small><strong>{date(observed)}</strong></div>
    <details>
      <summary>
        <span>{count} determine in archivio · andamento a 14 giorni</span>
        <span className="ct-bars" aria-hidden="true">{days.map(d =>
          <i key={d.day} title={date(d.day) + " · " + d.count} style={{height: Math.max(3, d.count*100/peak)+"%"}} />)}</span>
      </summary>
      <p>Determine per data dell’atto nelle fonti raccolte. Copertura parziale.</p>
      {days.map(d => <div key={d.day}>{date(d.day)} · {d.count}</div>)}
    </details>
  </section>;
}

export function ContractChecks({ journeys, refs, visible }: {
  journeys: Journeys; refs: ContractReferences; visible: {id:number; title:string}[];
}) {
  const titles = new Map(visible.map(c => [c.id,c.title]));
  const rules = analyseContracts(Object.entries(journeys).map(([cig,j]) => {
    const ref = refs[cig];
    return { cig, id:j.id, title:j.headline || titles.get(j.id) || cig,
      cup:j.cup, day:ref?.publication, cpv:ref?.cpvCode, lot:ref?.tender,
      tenderId:ref?.tenderId, framework:ref?.frameworkCig, procedure:ref?.procedure,
      issues:ref?.discrepancies,
      procedureOutcome:j.outcome, bidders:j.tenderers, excluded:j.withheld || isCancelled(j) };
  }), new Set(titles.keys()));
  const [picked, pick] = useState<number>();
  const current = picked ?? Math.max(0, rules.findIndex(r => r.hits.length));
  const rule = rules[current]!;
  const unique = new Set(rules.flatMap(r => r.hits.map(hit => hit.row.cig))).size;
  return <section className="ct-check" aria-label="Verifiche sui contratti">
    <h2>Segnali da verificare · {unique} CIG distinti</h2>
    <p>Ogni conteggio riguarda i CIG valutabili nella selezione. I confronti usano l’intero indice. Uno stesso CIG può comparire più volte. Un segnale non dimostra irregolarità.</p>
    <div className="ct-options">{rules.map((r,i) =>
      <button key={r.label} type="button" aria-pressed={i===current} onClick={() => pick(i)}>
        <span>{r.label}</span>
        <strong>{r.count ? <>{r.hits.length} <small>su {r.count}</small></> : <small>Dati insufficienti</small>}</strong>
        <span className="ct-track"><i style={{width: (r.count ? 100*r.hits.length/r.count : 0)+"%"}} /></span>
      </button>)}</div>
    <div role="status"><h3>{rule.label}</h3>
      <p>{rule.method}</p>
      {!rule.count ? <p>Dati insufficienti nella selezione.</p> :
        !rule.hits.length ? <p>Nessun riscontro tra i CIG valutabili.</p> :
          <p>{rule.hits.length} CIG da consultare</p>}
    </div>
    <ul>{rule.hits.map(({row,note}) =>
      <li key={row.cig}><Link href={"/contratti/"+row.id} state={{ contractsSearch: window.location.search }}>{row.cig} · {row.title} ↗</Link><p>{note}</p></li>
    )}</ul>
  </section>;
}
