import { BandoRiuso } from "@/components/beni/BandoRiuso";
import { BeniSullaMappa } from "@/components/beni/BeniSullaMappa";
import { ImmobiliConfiscati } from "@/components/beni/ImmobiliConfiscati";
import { SchedaRiuso } from "@/components/beni/SchedaRiuso";
import { CivicMonitorReturn } from "@/components/CivicMonitorReturn";
import { SectionCover } from "@/components/layout/SectionCover";
import { documentedConfiscatedAssetsRegistry } from "@/data/documentedConfiscatedAssets";
import "./beniConfiscati.css";

/** Prima i beni che hanno riaperto, poi tutti gli altri per destinazione. */
export function BeniConfiscati() {
  return (
    <div className="civic-wrap bc-page" data-tour="beni-list">
      <SectionCover section="beni" title="Beni confiscati alle mafie" />
      <section aria-labelledby="riaperti-title">
        <h2 id="riaperti-title">Riaperti alla città</h2>
        <div className="bc-riaperti">
          {documentedConfiscatedAssetsRegistry.records.map((bene) => (
            <SchedaRiuso key={bene.id} bene={bene} />
          ))}
        </div>
      </section>
      <BandoRiuso />
      <ImmobiliConfiscati />
      <BeniSullaMappa />
      <CivicMonitorReturn percorso="riuso" />
    </div>
  );
}
