import {
  LAMEZIA_FAMILIES_CHILDREN_DATA,
  LAMEZIA_FAMILIES_CHILDREN_SUMMARY as summary,
} from "@/data/lameziaFamiliesChildren";
import { Bars, count, Figures, Night, percent, Source } from "./sheet/parts";

const children = (label: string) =>
  label === "1" ? "1 figlio" : `${label.replace("piu", "più")} figli`;
const share = (families: number) => percent((100 * families) / summary.total);

export function FamiliesChildrenDatasetCard() {
  const { metadata, family_children: records } = LAMEZIA_FAMILIES_CHILDREN_DATA;
  return (
    <>
      <div className="ds-pair">
        <Night
          caption="Famiglie con figli"
          value={count(summary.total)}
          aside="Anno non indicato dal Comune"
          note="Il file non conta le famiglie senza figli: non è il totale delle famiglie."
        >
          <Bars
            label="Famiglie per numero di figli a Lamezia Terme"
            rows={records.map((row) => ({
              label: children(row.children_count_label), value: row.families,
              text: count(row.families), detail: share(row.families),
            }))}
          />
        </Night>
        <Figures items={[
          { label: "Un figlio", value: count(summary.one_child), detail: share(summary.one_child) },
          { label: "Due figli", value: count(summary.two_children), detail: share(summary.two_children) },
          { label: "Tre figli o più", value: count(summary.three_or_more), detail: share(summary.three_or_more) },
        ]} />
      </div>

      <Source id="lamezia-families-children"
        from={[{ label: "Comune di Lamezia Terme, Open Data", url: metadata.source_catalog_url }]}
        licence={{ label: metadata.license_title.match(/CC [A-Z-]+ [\d.]+/)?.[0] ?? metadata.license_title }}
        also={[
          { label: "Portale Open Data comunale", url: metadata.source_catalog_url },
          { label: "CSV originale", url: metadata.source_csv_url },
        ]}
      >
        <p>{metadata.caveat}</p>
        <p>
          Per il totale delle famiglie il riferimento è ISTAT, che le conta per numero di
          componenti. I due totali non si confrontano.
        </p>
      </Source>
    </>
  );
}
