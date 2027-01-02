import { useEffect, useState } from "react";
import { SectionCover } from "@/components/layout/SectionCover";
import { ExternalLink } from "lucide-react";

import {
  CivicServiceAgenda,
  CivicServiceNotices,
  visibleServices,
} from "@/components/CivicServiceNotices";
import { nextRomeDayBoundary } from "@/lib/scadenze";
import { PIAO_CONSULTATION_END } from "@/lib/piao/consultazione";
import { SCHOOL_ONLINE_BOUNDS } from "@/lib/schoolEnrollment";
import { PageMeta } from "@/components/seo/PageMeta";
import "@/components/layout/civicDirectory.css";

/** `/avvisi`: domande, contributi e orari degli uffici, finché valgono. */
export function Avvisi({ now }: { now?: Date } = {}) {
  const [clock, setClock] = useState(() => new Date());
  // Refresh open notices exactly at the local day boundary or a stated hourly cutoff.
  // A supplied date keeps previews/tests deterministic.
  useEffect(() => {
    if (now) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    function refresh() {
      if (timer !== undefined) clearTimeout(timer);
      const current = new Date();
      setClock(current);
      const nowMs = current.getTime();
      const futureBounds = [PIAO_CONSULTATION_END, ...SCHOOL_ONLINE_BOUNDS].filter(bound => bound > nowMs);
      const next = Math.min(nextRomeDayBoundary(current), ...futureBounds);
      timer = setTimeout(refresh, next - nowMs);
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
  const at = now ?? clock;
  return (
    <div className="civic-wrap civic-directory">
      <PageMeta
        title="Avvisi del Comune di Lamezia Terme"
        description="Avvisi del Comune di Lamezia Terme e aggiornamenti normativi di interesse locale, con date e fonti."
        path="/avvisi"
      />
      <SectionCover section="oggi" title="Avvisi">
        <p>
          Avvisi selezionati dal sito del Comune e aggiornamenti normativi di interesse locale, con date e fonti.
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
