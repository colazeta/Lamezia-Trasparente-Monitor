import type { CSSProperties } from "react";
import {
  LAMEZIA_FOREIGN_RESIDENTS_DATA,
  LAMEZIA_FOREIGN_RESIDENTS_LATEST_RECORDS as records,
  LAMEZIA_FOREIGN_RESIDENTS_SUMMARY as summary,
} from "@/data/lameziaForeignResidents";
import { count, Figures, Night, percent, Source, TONES, Values } from "./sheet/parts";

const ageLabel = (value: string) =>
  value.replace(/^0(\d)-0?(\d+)$/, "$1–$2").replace("-", "–").replace("piu", "più");
const max = Math.max(...records.flatMap(({ male, female }) => [male, female]));
const share = (value: number) => percent(100 * value);

export function ForeignResidentsDatasetCard() {
  const { metadata } = LAMEZIA_FOREIGN_RESIDENTS_DATA;
  const senior = summary.total - summary.workingAge - summary.children;
  return (
    <>
      <div className="ds-pair">
        <Night
          caption={`Residenti stranieri · ${metadata.latest_year}`}
          value={count(summary.total)}
          aside={`${share(summary.female_share)} donne`}
          legend={[{ label: "Maschi", tone: TONES[1] }, { label: "Femmine", tone: TONES[0] }]}
        >
          <ul className="ds-ages" aria-label={`Residenti stranieri per età e sesso, ${metadata.latest_year}`}>
            {records.map((row) => (
              <li key={row.age_class}>
                <span>
                  <i style={{ width: `${(74 * row.male) / max}%`, "--tone": TONES[1] } as CSSProperties} />
                  <small><span className="sr-only">Maschi </span>{count(row.male)}</small>
                </span>
                <b>{ageLabel(row.age_class)}</b>
                <span>
                  <i style={{ width: `${(74 * row.female) / max}%`, "--tone": TONES[0] } as CSSProperties} />
                  <small><span className="sr-only">Femmine </span>{count(row.female)}</small>
                </span>
              </li>
            ))}
          </ul>
        </Night>
        <Figures items={[
          { label: "Tra 15 e 64 anni", value: count(summary.workingAge), detail: share(summary.working_age_share) },
          { label: "Fino a 14 anni", value: count(summary.children), detail: share(summary.children_share) },
          { label: "Dai 65 anni", value: count(senior), detail: share(senior / summary.total) },
          { label: "Età più numerosa", value: ageLabel(summary.largest_age_class.age_class),
            detail: `${count(summary.largest_age_class.total)} persone` },
        ]} />
      </div>

      <Values
        title="Tutte le età"
        caption={`Residenti stranieri per classe d’età e sesso, ${metadata.latest_year}`}
        head={["Età", "Maschi", "Femmine", "Totale"]}
        rows={records.map((row) => [ageLabel(row.age_class), count(row.male), count(row.female), count(row.total)])}
      />

      <Source id="lamezia-foreign-residents-age-sex"
        from={[{ label: "Comune di Lamezia Terme, Open Data", url: metadata.source_catalog_url }]}
        licence={{ label: metadata.license_title.match(/CC [A-Z-]+ [\d.]+/)?.[0] ?? metadata.license_title }}
        also={[
          { label: "Portale Open Data comunale", url: metadata.source_catalog_url },
          { label: "CSV originale", url: metadata.source_csv_url },
        ]}
      >
        <p>{metadata.caveat}</p>
        <p>Quote e totali li calcoliamo noi sul file del Comune.</p>
      </Source>
    </>
  );
}
