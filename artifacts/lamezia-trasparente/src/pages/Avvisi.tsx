import { SectionCover } from "@/components/layout/SectionCover";
import { ExternalLink } from "lucide-react";

import {
  CivicServiceAgenda,
  CivicServiceNotices,
  visibleServices,
} from "@/components/CivicServiceNotices";
import { PageMeta } from "@/components/seo/PageMeta";
import "@/components/layout/civicDirectory.css";

/** `/avvisi`: domande, contributi e orari degli uffici, finché valgono. */
export function Avvisi({ now }: { now?: Date } = {}) {
  const at = now ?? new Date();
  return (
    <div className="civic-wrap civic-directory">
      <PageMeta
        title="Avvisi del Comune di Lamezia Terme"
        description="Domande, contributi e orari degli uffici comunali di Lamezia Terme, con le date e i moduli."
        path="/avvisi"
      />
      <SectionCover section="oggi" title="Avvisi">
        <p>
          Domande, contributi e orari degli uffici comunali. Ne riportiamo
          alcuni.
        </p>
      </SectionCover>
      {visibleServices(at).length > 0 ? (
        <>
          <CivicServiceAgenda now={at} />
          <CivicServiceNotices now={at} />
        </>
      ) : (
        <p className="mt-6">Nessun avviso in questo momento.</p>
      )}
      <a
        className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-primary"
        href="https://www.comune.lamezia-terme.cz.it/it/news"
      >
        Tutti gli avvisi sul sito del Comune
        <ExternalLink aria-hidden="true" size={18} />
      </a>
    </div>
  );
}
