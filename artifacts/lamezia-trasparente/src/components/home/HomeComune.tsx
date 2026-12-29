import { Pages, Stamp } from "./Pages";
import { delibereRecenti } from "@/data/delibereRecenti";
import { deliberaHref, NO_SUBJECT } from "@/lib/delibereView";
import { Link } from "wouter";
import {
  officialSessionDate,
  selectUpcomingHomeSessions,
} from "@/components/launch/UpcomingSessions";
import type { CouncilSessionV0 } from "@/data/councilSessionV0";
import { councilSessionV0ReviewedRecords } from "@/data/councilSessionV0Reviewed";
import { configuredApiBaseUrl } from "@/lib/apiBaseUrl";
import { shortSessionTitle } from "@/lib/sessionTitle";
import { useContractIndex } from "@/lib/useContractIndex";
import { formatEuro } from "@/pages/contracts/contractValues";

const decisions = delibereRecenti.filter(d=>d.actDate && d.origin!=="citation" &&
  d.publicVisibility==="publishable_with_minimisation" && d.subject && d.subject!==NO_SUBJECT)
  .sort((a,b)=>b.actDate!.localeCompare(a.actDate!))
  .filter((d,i,all)=>all.findIndex(other=>other.dedupeKey===d.dedupeKey)===i)
  .slice(0,3);

/** The next two checked meetings or, when there is none, the latest one. */
export function sessionsForToday(
  now: number,
  records: readonly CouncilSessionV0[] = councilSessionV0ReviewedRecords,
) {
  const next = selectUpcomingHomeSessions(records, now).slice(0, 2);
  if (next.length) return { upcoming: true, sessions: next };
  const past = records
    .filter((session) => {
      const date = officialSessionDate(session);
      return date && Date.parse(date) <= now;
    })
    .sort(
      (a, b) =>
        Date.parse(b.scheduledAt.value!) - Date.parse(a.scheduledAt.value!),
    );
  return { upcoming: false, sessions: past.slice(0, 1) };
}

export default function HomeComune({now}:{now:Date}) {
  const {upcoming,sessions}=sessionsForToday(now.getTime());
  const news=useContractIndex("news");
  const contracts=(news?.latest??[]).filter(r=>r.title && !/oggetto da leggere|oggetto non (disponibile|riportato)/i.test(r.title))
    .sort((a,b)=>b.day.localeCompare(a.day)).slice(0,3);
  const items=Array.from({length:Math.max(sessions.length,decisions.length,contracts.length)},(_,i)=>{
    const session=sessions[i], decision=decisions[i], contract=contracts[i];
    const date=session && officialSessionDate(session);
    const research=session?.contextResearch;
    const researchLabel=research?.status==="reviewed_matches" ? "Fonti collegate"
      : research?.status==="checked_no_match" ? "Ricerca senza riscontri" : "Ricerca da fare";
    return <div key={i}>
      {session && date && <Link className="civic-row" href={`/convocazioni/${session.id}`}>
        <Stamp date={date}/><span><b>Convocazioni</b>
          <strong>{shortSessionTitle(session.title.value)}</strong>
          {!upcoming && (session.sessionStatus.value!=="svolta" || session.sessionStatus.sourceStatus!=="verificato") && <small>Svolgimento da verificare</small>}
          {research && <small>{researchLabel} · {research.articles.length} {research.articles.length===1 ? "articolo" : "articoli"}{research.media.length > 0 && ` · ${research.media.length} video`}</small>}
        </span></Link>}
      {decision && <Link className="civic-row" href={deliberaHref(decision)}>
        <Stamp date={decision.actDate!}/><span><b>Deliberazioni</b>
          <strong className="oggi-clamp">{decision.subject}</strong>
          <small>{[decision.organ==="giunta"?"Giunta":decision.organ==="consiglio"?"Consiglio":null,
            decision.actNumber && "N. "+decision.actNumber].filter(Boolean).join(" · ")}</small>
        </span></Link>}
      {contract && <Link className="civic-row" href={configuredApiBaseUrl ?
        "/contratti?q="+encodeURIComponent(contract.cig) : "/contratti/"+contract.id}>
        <Stamp date={contract.day}/><span><b>Contratti</b>
        <strong className="oggi-clamp">{contract.title}</strong>
        <small>{contract.awardAmount && contract.awardAmount>0 ? "Aggiudicazione "+formatEuro(contract.awardAmount)
          : contract.tender && contract.tender>0 ? "Valore del lotto "+formatEuro(contract.tender) : null}</small>
        </span></Link>}
    </div>;
  });
  return <Pages name="Dal Comune" items={items}/>;
}
