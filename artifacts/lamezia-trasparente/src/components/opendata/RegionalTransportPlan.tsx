import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import { MUNICIPAL_TRAFFIC_PLAN, REGIONAL_TRANSPORT_PLAN } from "@/data/regionalTransportPlan2026";
import { DATED_CHECK_DAYS, daysAfter, isCurrent, nextRomeDayBoundary } from "@/lib/scadenze";

const linkClass = "inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

export function RegionalTransportPlan({ now }: { now?: Date } = {}) {
  const [clock, setClock] = useState(() => new Date());
  useEffect(() => {
    if (now) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    function refresh() {
      if (timer !== undefined) clearTimeout(timer);
      const current = new Date();
      setClock(current);
      timer = setTimeout(refresh, nextRomeDayBoundary(current) - current.getTime());
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      if (timer !== undefined) clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [now]);
  const heading = useRef<HTMLHeadingElement>(null);
  const municipalHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    let frame = 0;
    function reveal() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const hash = window.location.hash;
        if (hash === "#opendata-regional-transport-plan") heading.current?.scrollIntoView?.({block:"start"});
        if (hash === "#municipal-traffic-plan") municipalHeading.current?.scrollIntoView?.({block:"start"});
      });
    }
    reveal();
    // Cold shared links and client-router search navigation; native anchors
    // scroll on their own and browser Back retains native restoration.
    window.addEventListener("pushState", reveal);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("pushState", reveal); };
  },[]);
  const plan=REGIONAL_TRANSPORT_PLAN;
  const municipal=MUNICIPAL_TRAFFIC_PLAN;
  const municipalCheckCurrent = isCurrent({ from: municipal.verifiedOn, until: daysAfter(municipal.verifiedOn, DATED_CHECK_DAYS) }, now ?? clock);
  return <section aria-labelledby="opendata-regional-transport-plan" className="mb-6 border-t border-border py-4 sm:py-5">
    <p className="text-xs font-semibold text-primary">Programmazione regionale · atto approvato</p>
    <h2 id="opendata-regional-transport-plan" className="title-block mt-1 scroll-mt-24 text-foreground" tabIndex={-1} ref={heading}>Lamezia nel Piano regionale dei trasporti</h2>
    <p className="mt-2 max-w-prose text-sm text-muted-foreground">Aggiornamento approvato con deliberazione del Consiglio regionale n. 108 del <time dateTime={plan.approvedOn}>30 novembre 2026</time>.</p>
    <p className="mt-1 max-w-prose text-sm font-medium text-foreground">Progetti e obiettivi al 2045, non nuovi orari o cantieri avviati.</p>
    <div className="mt-3 grid gap-3 md:grid-cols-2" data-prt-local-groups="">
      {plan.groups.map(group=><div key={group.id} className="min-w-0 rounded-lg border border-border p-3">
        <h3 className="text-sm font-bold text-foreground">{group.title}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{group.caution}</p>
        <ul className="mt-2 divide-y divide-border" aria-label={group.title}>
          {group.items.map(item=><li key={item.id} className="py-2" data-prt-id={item.id}>
            <h4 className="text-sm font-semibold text-foreground">{item.title}</h4>
            <p className="mt-1 text-sm text-muted-foreground">{item.detail}</p>
            <a href={`${plan.summaryUrl}#page=${item.page}`} className={linkClass}>Piano, p. {item.page}<ExternalLink className="h-4 w-4" aria-hidden="true"/></a>
          </li>)}
        </ul>
      </div>)}
    </div>
    <p className="mt-2 max-w-prose text-sm text-muted-foreground">Le voci possono sovrapporsi. Non sommiamo gli interventi, né attribuiamo importi, tempi di consegna o stato dei lavori.</p>
    <p className="mt-2 max-w-prose text-sm text-muted-foreground">Per il contratto CIS Volare consulta la <a className={linkClass} href="#opendata-airport-terminal-works">scheda dell’aerostazione</a>.</p>
    <section aria-labelledby="municipal-traffic-plan" className="mt-4 rounded-lg border border-border p-3">
      <p className="text-xs font-semibold text-primary">Programmazione comunale · consultazione conclusa</p>
      <h3 id="municipal-traffic-plan" ref={municipalHeading} tabIndex={-1} className="mt-1 scroll-mt-24 text-base font-semibold text-foreground">Piano urbano del traffico di Lamezia (PGTU)</h3>
      <p className="mt-2 text-sm text-muted-foreground">Il Comune ha avviato l’aggiornamento del piano redatto nel {municipal.previousPlanYear}. La raccolta dei questionari si è chiusa il <time dateTime={municipal.consultationClosedOn}>19 marzo 2026</time>: oltre {municipal.responsesMoreThan} questionari compilati, secondo il comunicato comunale del <time dateTime={municipal.announcementOn}>20 marzo</time>.</p>
      <p className="mt-2 text-sm font-medium text-foreground">La consultazione non equivale all’adozione del nuovo piano. {municipalCheckCurrent ? "Al 2 gennaio 2027, nessun atto di adozione o approvazione successiva verificato nelle fonti consultate." : "Per lo stato successivo consulta le fonti comunali: il controllo datato va rinnovato."}</p>
      <div className="mt-1 flex flex-wrap gap-x-4">
        <a className={linkClass} href={municipal.consultationUrl}>Esito del questionario (Comune)<ExternalLink className="h-4 w-4" aria-hidden="true"/></a>
        <a className={linkClass} href={municipal.informationUrl}>Pagina del PGTU (Comune)<ExternalLink className="h-4 w-4" aria-hidden="true"/></a>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Pagina informativa aggiornata dal Comune il <time dateTime={municipal.informationPageUpdatedOn}>18 giugno 2026</time>. Fonti consultate il <time dateTime={municipal.verifiedOn}>2 gennaio 2027</time>. Il questionario non è presentato come ancora aperto.</p>
    </section>
    <details className="mt-3 border-t border-border">
      <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-primary">Trasporto pubblico: la riforma è distinta dal Piano</summary>
      <p className="text-sm text-muted-foreground">La legge regionale n. 39 del 2 dicembre 2026 prevede il passaggio da ART-CAL ad ARRICAL.</p>
      <p className="mt-1 text-sm text-muted-foreground">Il testo originario tutela la continuità di atti e contratti. Subentro effettivo e nuove tariffe non verificati.</p>
      <a className={linkClass} href={plan.lawUrl}>Legge regionale 39/2026, artt. 21 e 24 (testo originario)<ExternalLink className="h-4 w-4" aria-hidden="true"/></a>
    </details>
    <p className="mt-3 text-xs text-muted-foreground">Allegato di settembre 2026. Fonti ufficiali consultate il 1 gennaio 2027.</p>
    <div className="flex flex-wrap gap-x-4">
      <a href={plan.decisionUrl} className={linkClass}>Delibera n. 108 (PDF)<ExternalLink className="h-4 w-4" aria-hidden="true"/></a>
      <a href={plan.summaryUrl} className={linkClass}>Sintesi del Piano (PDF)<ExternalLink className="h-4 w-4" aria-hidden="true"/></a>
      <a href={plan.attachmentsUrl} className={linkClass}>Tutti gli allegati ufficiali<ExternalLink className="h-4 w-4" aria-hidden="true"/></a>
    </div>
  </section>;
}
