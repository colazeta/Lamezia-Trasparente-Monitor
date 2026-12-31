import municipalHouseholds from "@/data/lameziaMunicipalHouseholds2025.json";
import {
  LAMEZIA_HOUSEHOLD_COMPOSITION_2023_DATA as data,
  type LameziaHouseholdCompositionRecord,
} from "@/data/lameziaHouseholdComposition2023";
import { Bars, count, Figures, Night, percent, Source } from "./sheet/parts";

function components(key: LameziaHouseholdCompositionRecord["key"]) {
  if (key === "1") return "1 persona";
  if (key === "6+") return "6 o più";
  return `${key} persone`;
}
const date = (value: string) =>
  new Intl.DateTimeFormat("it-IT", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));

export function HouseholdCompositionDatasetCard() {
  const twoOrThree = data.byComponents.filter(({ key }) => key === "2" || key === "3")
    .reduce((sum, row) => sum + row.households, 0);
  return (
    <>
      <div className="ds-pair">
        <Night
          caption={`Famiglie · ${date(data.source.referenceDate)}`}
          value={count(data.totalHouseholds)}
          aside={`${percent(data.indicators.onePersonShare)} ha una sola persona`}
        >
          <Bars
            label="Famiglie di Lamezia Terme per numero di componenti nel 2023"
            rows={data.byComponents.map((row) => ({
              label: components(row.key), value: row.households,
              text: count(row.households), detail: percent(row.share),
            }))}
          />
        </Night>
        <Figures items={[
          { label: "Una persona sola", value: count(data.indicators.onePersonHouseholds), detail: percent(data.indicators.onePersonShare) },
          { label: "Due o tre persone", value: count(twoOrThree), detail: percent((100 * twoOrThree) / data.totalHouseholds) },
          { label: "Cinque persone o più", value: count(data.indicators.fivePlusHouseholds), detail: percent(data.indicators.fivePlusShare) },
        ]} />
      </div>

      <section className="ds-part" aria-labelledby="municipal-households-reference">
        <h2 id="municipal-households-reference">Il conteggio del Comune, {municipalHouseholds.referenceYear}</h2>
        <p>
          <strong className="font-semibold text-foreground">{count(municipalHouseholds.households)} famiglie.</strong>{" "}
          È un’altra fonte e non le divide per componenti. Non è una misura della variazione dal 2023.
        </p>
        <a className="ds-link" href={municipalHouseholds.source.catalogUrl}>
          Fonte: Comune di Lamezia Terme · CSV {municipalHouseholds.source.license}
        </a>
      </section>

      <Source id="lamezia-household-composition-2023"
        from={[{ label: `${data.source.institution}, Censimento permanente 2023`, url: data.source.pageUrl }]}
        also={[
          { label: "Pagina fonte ISTAT", url: data.source.pageUrl },
          { label: "Archivio ufficiale 2023", url: data.source.downloadUrl },
        ]}
      >
        <p>
          Sommiamo le {count(data.quality.includedRows)} sezioni di censimento complete della città.
          I conteggi interi tornano; per l’arrotondamento le quote sommano a 100,1%.
        </p>
        <p>
          “Famiglia anagrafica” non equivale a “nucleo familiare”: il numero di persone non dice
          se ci sono coppie, figli o parenti.
        </p>
        <p>Fonte aggiornata il {date(data.source.sourceUpdateDate)}.</p>
      </Source>
    </>
  );
}
