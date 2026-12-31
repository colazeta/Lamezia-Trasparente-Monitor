import { useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import data from "@/data/lameziaTouristStays2025.json";
import { TOURISM_DISCLOSURE_PROPOSAL_URL } from "@/data/tourismDataContext";
import { count, decimal, Figures, Night, percent, Source, Steps, TONES, Values } from "./sheet/parts";

const month = new Intl.DateTimeFormat("it-IT", { month: "long", timeZone: "UTC" });
const monthName = (period: string) => month.format(new Date(`${period}-01T00:00:00Z`));
const methodology =
  "https://esploradati.istat.it/RefMeta/template/GenericMetadataTemplate.html?BaseUrlMDA=https%3A%2F%2Fesploradati.istat.it%2FMETADATA_API&lang=it&metadataSetId=MS_ISTAT_TOPMETA2&nodeId=DW&reportId=DCSC_TUR_C1";

const peak = data.months.reduce((best, row) => (row.nights > best.nights ? row : best));
const summer = data.months.slice(5, 9).reduce((sum, row) => sum + row.nights, 0);

export function TouristStaysDatasetCard() {
  const [selected, setSelected] = useState(peak);
  return (
    <>
      <Night
        caption={`${monthName(selected.period)} ${data.year}`}
        value={count(selected.nights)}
        unit="notti"
        aside={`${count(selected.arrivals)} arrivi`}
        legend={[{ label: "Notti", tone: TONES[0] }, { label: "Arrivi", tone: TONES[1] }]}
      >
        <Steps
          legend="Confronta arrivi e pernottamenti per mese"
          shape="group"
          scale={count}
          selected={selected.period}
          onSelect={(key) => setSelected(data.months.find((row) => row.period === key) ?? peak)}
          steps={data.months.map((row) => ({
            key: row.period,
            short: monthName(row.period).slice(0, 3),
            parts: [row.nights, row.arrivals],
            text: `${monthName(row.period)}, ${count(row.arrivals)} arrivi, ${count(row.nights)} notti`,
          }))}
        />
      </Night>

      <section className="ds-part" aria-labelledby="tourist-stays-heading">
        <h2 id="tourist-stays-heading">Tutto il {data.year}</h2>
        <p>
          Dal 2025 Istat conta anche gli affitti privati senza impresa: i totali non sono
          direttamente confrontabili con gli anni precedenti.
        </p>
        <Figures items={[
          { label: "Arrivi", value: count(data.totals.arrivals), detail: "Registrazioni, anche ripetute" },
          { label: "Pernottamenti", value: count(data.totals.nights), detail: "Le «presenze» di Istat" },
          { label: "Durata media", value: `${decimal(data.totals.nights / data.totals.arrivals)} notti`, detail: "Notti per ogni arrivo" },
          { label: "Tra giugno e settembre", value: percent((100 * summer) / data.totals.nights), detail: "Delle notti dell’anno" },
        ]} />
        <p className="mt-4">Il dataset è di Istat, non dell’Osservatorio comunale.</p>
        <Link id="tourism-stays-to-dossier" className="ds-link" href={TOURISM_DISCLOSURE_PROPOSAL_URL}>
          Vedi la richiesta di dati pubblici sul turismo <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <Values
        title="Tutti i mesi"
        caption={`Arrivi e pernottamenti per mese, Lamezia Terme, ${data.year}`}
        head={["Mese", "Arrivi", "Notti"]}
        rows={data.months.map((row) => [monthName(row.period), count(row.arrivals), count(row.nights)])}
      />

      <Source id="lamezia-tourist-stays-2025"
        from={[{ label: "Istat, Movimento dei clienti negli esercizi ricettivi", url: data.source.url }]}
        licence={{ label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" }}
        also={[
          { label: "File originale Istat (ZIP)", url: data.source.url },
          { label: "Nota metodologica Istat", url: methodology },
        ]}
      >
        <p>File Istat del 15 luglio 2026, verificato il 9 dicembre 2026.</p>
      </Source>
    </>
  );
}
