import { useEffect, useRef } from "react";
import { ExternalLink } from "lucide-react";

import { isCurrent } from "@/lib/scadenze";

// «Fine dicembre» è una previsione: passata la data non dice più nulla.
const START_FORECAST_VALIDITY = { until: "2026-12-31" };

export function AirportTerminalWorks({ now = new Date() }: { now?: Date } = {}) {
  const showForecast = isCurrent(START_FORECAST_VALIDITY, now);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // The target may be absent when the browser first opens a shared fragment.
    let frame = 0;
    function reveal() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const target = heading.current;
        if (target && window.location.hash === `#${target.id}`) {
          target.scrollIntoView?.({ block: "start" });
        }
      });
    }
    reveal();
    window.addEventListener("pushState", reveal);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("pushState", reveal); };
  }, []);

  return (
    <section
      aria-labelledby="opendata-airport-terminal-works"
      className="mb-6 border-t border-border py-4 sm:py-5"
    >
      <p className="text-xs font-semibold text-primary">
        Lavori aeroportuali · contratto
      </p>
      <h2
        id="opendata-airport-terminal-works"
        ref={heading}
        tabIndex={-1}
        className="title-block mt-1 scroll-mt-24 text-foreground"
      >
        Aeroporto di Lamezia: aerostazione e impianti
      </h2>
      <p className="mt-2 max-w-prose text-sm leading-6 text-muted-foreground">
        Il <time dateTime="2026-12-03">3 dicembre 2026</time> SACAL ha pubblicato
        l’esito della procedura per aerostazione, sicurezza, digitalizzazione
        e impianti (CIS Volare L1, L2 e L6, CIG BA106C088B).
        L’importo del contratto è <strong className="text-foreground">60.878.340,87 €</strong>,
        esclusi IVA ed eventuali oneri di legge. Non è un importo già pagato.
      </p>
      <p className="mt-2 max-w-prose text-sm leading-6 text-muted-foreground">
        {showForecast && <>
          Il <time dateTime="2026-12-10">10 dicembre 2026</time> il presidente della Regione
          ha indicato fine dicembre per l’avvio del cantiere: è una previsione, non un avvio verificato.{" "}
        </>}
        La consegna dei lavori non è verificata. Nessuna apertura al pubblico è confermata.
        Accessi e parcheggi sono un appalto separato.
      </p>
      <div className="mt-2 flex flex-wrap gap-x-4">
        <a
          className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          href="https://portaleappalti.sacal.it/PortaleAppalti/it/ppgare_esiti_lista.wp?actionPath=%2FExtStr2%2Fdo%2FFrontEnd%2FEsiti%2Fview.action&amp;codice=G02116&amp;currentFrame=7"
        >
          Esito sul portale SACAL
          <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        <a
          className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          href="https://sacal.it/wp-content/uploads/2026/11/Contratto_CISVOLARE_Interventi_L1_L2_L6_.pdf#page=7"
        >
          Importo nel contratto (PDF)
          <ExternalLink aria-hidden="true" className="h-4 w-4 shrink-0" />
        </a>
        {showForecast && <a className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          href="https://www.ansa.it/amp/calabria/notizie/2026/12/10/al-via-a-fine-dicembre-il-cantiere-per-il-nuovo-aeroporto-di-lamezia-terme_2e555f2c-a9db-402d-ba2a-b4a4058ea76e.html">
          Annuncio riportato da ANSA
        </a>}
      </div>
    </section>
  );
}
