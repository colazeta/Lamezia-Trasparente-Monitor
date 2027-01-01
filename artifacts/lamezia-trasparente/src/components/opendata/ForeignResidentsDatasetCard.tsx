import type { CSSProperties } from "react";
import str from "@/data/generated/lameziaIstatStr2026.json";
import strUrl from "@/data/generated/lameziaIstatStr2026.json?url&no-inline";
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
const sourceDate = new Intl.DateTimeFormat("it-IT", { dateStyle: "long", timeZone: "Europe/Rome" });
const reference = sourceDate.format(new Date(str.source.referenceDate));
const checked = sourceDate.format(new Date(str.source.checkedAt));
const linkClass = "inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline";

function IstatStrReference() {
  return (
    <section className="ds-part" aria-labelledby="str-istat-title">
      <h2 id="str-istat-title">Residenti stranieri · ISTAT</h2>
      <p>Al {reference}. Verifica {checked}. Stato definitivo non attestato.</p>
      <Figures items={[
        {label:"Residenti con cittadinanza straniera",value:count(str.total.total)},
        {label:"Maschi",value:count(str.total.male)},
        {label:"Femmine",value:count(str.total.female)},
      ]}/>
      <Values id="str-istat-age-bands" title="Cinque fasce d’età (ISTAT)" caption={`Popolazione straniera ISTAT per sesso e fascia, ${reference}`} head={["Età","Maschi","Femmine","Totale"]} rows={str.ageBands.map(row=>[row.label,count(row.male),count(row.female),count(row.total)])}/>
      <p>Il dato comunale 2025 è distinto: non possiamo calcolare una variazione confrontando le due fonti.</p>
      <div className="flex flex-wrap gap-x-4">
        <a className={linkClass} href={str.source.url}>Fonte ISTAT · STR</a>
        <a className={linkClass} href={strUrl} download="lamezia-istat-str-2026-fasce.json">Dati ISTAT aggregati (JSON)</a>
        <a className={linkClass} href={str.source.licenceUrl}>CC BY 4.0</a>
      </div>
      <details className="mt-2 border-t border-border">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-primary">Metodo e limiti ISTAT</summary>
        <p>Le {str.ageRows} età sono raggruppate in cinque fasce; maschi e femmine quadrano con il totale originale. Istat considera cittadinanza, non luogo di nascita. La risposta non indica data di diffusione né stato di revisione. Il riscontro con il bilancio annuale P03 non è riuscito; non attestiamo che sia definitivo.</p>
      </details>
    </section>
  );
}

export function ForeignResidentsDatasetCard() {
  const { metadata } = LAMEZIA_FOREIGN_RESIDENTS_DATA;
  const senior = summary.total - summary.workingAge - summary.children;
  return (
    <>
      <IstatStrReference />
      <section className="ds-part" aria-labelledby="str-comune-title"><h2 id="str-comune-title">Serie del Comune · {metadata.latest_year}</h2><p>File comunale conservato separatamente, senza confronto diretto con ISTAT.</p></section>
      <div className="ds-pair">
        <Night
          caption={`Residenti stranieri · Comune ${metadata.latest_year}`}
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
