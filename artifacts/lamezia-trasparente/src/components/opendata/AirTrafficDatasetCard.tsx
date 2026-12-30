import { useState } from "react";
import {
  LAMEZIA_AIR_TRAFFIC_DATA,
  LAMEZIA_AIR_TRAFFIC_LATEST_YEAR,
  LAMEZIA_AIR_TRAFFIC_YEARS,
  getLameziaAirTrafficAnnualMetrics,
  getLameziaAirTrafficRecordsForYear,
  getLameziaAirTrafficYearComparison,
  type LameziaAirTrafficMonthlyRecord,
} from "@/data/lameziaAirTraffic";
import {
  count, decimal, delta, Figures, Night, percent, Source, Steps, TONES, Values, YearSelect,
} from "./sheet/parts";

const ENAC = "https://www.enac.gov.it/aeroporti/statistiche/dashboarddatiditraffico/";
const monthFormat = new Intl.DateTimeFormat("it-IT", { month: "long", timeZone: "UTC" });
const monthName = (month: number) => monthFormat.format(new Date(Date.UTC(2000, month - 1, 1)));
// La fonte dà le variazioni come frazioni: 0,254 è +25,4%.
const change100 = (value: number) => `${delta(100 * value)}%`;

function parts({ passengers }: LameziaAirTrafficMonthlyRecord) {
  if (passengers.total === null) return null;
  const national = passengers.national ?? 0;
  const international = passengers.international ?? 0;
  // Transiti diretti e quote non attribuite: restano visibili, non si perdono nel totale.
  return [national, international, 0, Math.max(0, passengers.total - national - international)];
}

export function AirTrafficDatasetCard() {
  const [year, setYear] = useState(LAMEZIA_AIR_TRAFFIC_LATEST_YEAR);
  const [picked, setPicked] = useState<number | null>(null);
  const { metadata } = LAMEZIA_AIR_TRAFFIC_DATA;
  const records = getLameziaAirTrafficRecordsForYear(year);
  const previous = new Map(getLameziaAirTrafficRecordsForYear(year - 1).map((row) => [row.month_number, row]));
  const totals = getLameziaAirTrafficAnnualMetrics(year);
  const comparison = getLameziaAirTrafficYearComparison(year);
  const selected = records.find((row) => row.month_number === picked) ?? records.at(-1);
  if (!selected || !totals) return null;

  const before = previous.get(selected.month_number)?.passengers.total ?? null;
  const whole = records.length === 12;
  const span = whole ? `nel ${year}` : `da gennaio a ${monthName(records.at(-1)!.month_number)}`;
  const change = (value: number | null | undefined) =>
    value == null ? undefined : `${change100(value)} sul ${year - 1}`;
  const others = records.some((row) => (parts(row)?.[3] ?? 0) > 0);

  return (
    <>
      <Night
        caption={<time dateTime={selected.month}>Passeggeri · {monthName(selected.month_number)} {year}</time>}
        control={
          <YearSelect label="Anno del dataset sul traffico aeroportuale" years={LAMEZIA_AIR_TRAFFIC_YEARS}
            value={year} onChange={(next) => { setYear(next); setPicked(null); }} />
        }
        value={count(selected.passengers.total)}
        aside={before !== null && selected.passengers.total_yoy_pct !== null
          ? `${change100(selected.passengers.total_yoy_pct)} su ${monthName(selected.month_number)} ${year - 1}`
          : undefined}
        legend={[
          { label: "Nazionali", tone: TONES[0] },
          { label: "Internazionali", tone: TONES[1] },
          ...(others ? [{ label: "Transiti e altri", tone: TONES[3] }] : []),
          ...(previous.size ? [{ label: `Totale ${year - 1}`, tone: "var(--ds-ink)", line: "dash" as const }] : []),
        ]}
        note={<a href={metadata.source_url}>{metadata.source}</a>}
      >
        <Steps
          legend={`Passeggeri per mese, ${year}`}
          shape="stack"
          scale={count}
          selected={selected.month}
          onSelect={(key) => setPicked(Number(key.slice(5)))}
          steps={Array.from({ length: 12 }, (_, index) => {
            const record = records.find((row) => row.month_number === index + 1);
            const same = previous.get(index + 1)?.passengers.total ?? null;
            return {
              key: record?.month ?? `${year}-${index + 1}-manca`,
              short: monthName(index + 1).slice(0, 3),
              parts: record ? parts(record) : null,
              before: record ? same : null,
              text: `${monthName(index + 1)} ${year}: ${count(record?.passengers.total)} passeggeri` +
                (same === null ? "" : `; ${count(same)} nello stesso mese del ${year - 1}`),
            };
          })}
        />
      </Night>

      <section className="ds-part" aria-labelledby="airport-month">
        <h2 id="airport-month">A {monthName(selected.month_number)}</h2>
        <Figures items={[
          { label: "Voli", value: count(selected.movements.total), detail: "Decolli e atterraggi" },
          { label: "Merci", value: `${decimal(selected.cargo_tons.total)} t` },
          { label: "Passeggeri per volo",
            value: selected.movements.total ? count((selected.passengers.total ?? 0) / selected.movements.total) : "n.d.",
            detail: "Media, calcolata da noi" },
        ]} />
      </section>

      <section className="ds-part" aria-labelledby="airport-year">
        <h2 id="airport-year">{whole ? `Tutto il ${year}` : `Il ${year}, ${span}`}</h2>
        <Figures items={[
          { label: "Passeggeri", value: count(totals.passengers_total), detail: change(comparison?.passengers_yoy_pct) },
          { label: "Voli", value: count(totals.movements_total), detail: change(comparison?.movements_yoy_pct) },
          { label: "Merci", value: `${decimal(totals.cargo_tons_total)} t`, detail: change(comparison?.cargo_tons_yoy_pct) },
          { label: "Verso o dall’estero", value: percent(100 * (totals.international_passenger_share ?? NaN)),
            detail: `${count(totals.international_passengers_total)} passeggeri` },
          { label: "Mese più affollato", value: monthName(Number(totals.busiest_month.slice(5))),
            detail: `${count(totals.busiest_month_passengers)} passeggeri` },
        ]} />
      </section>

      <Values
        title={`Tutti i mesi del ${year}`}
        caption={`Passeggeri per mese · ${year}`}
        head={["Mese", "Passeggeri", `Sul ${year - 1}`, "Voli"]}
        rows={[...records].reverse().map((row) => [
          <time key="month" dateTime={row.month}>{monthName(row.month_number)}</time>,
          count(row.passengers.total),
          previous.has(row.month_number) && row.passengers.total_yoy_pct !== null
            ? change100(row.passengers.total_yoy_pct) : "n.d.",
          count(row.movements.total),
        ])}
      >
        <p>n.d. = dato non disponibile. Non vuol dire zero.</p>
      </Values>

      <Source id="lamezia-air-traffic-monthly"
        from={[{ label: metadata.source.replace(/^Fonte: /, ""), url: metadata.source_url }]}
        also={[{ label: "Dati ufficiali ENAC", url: ENAC }]}
      >
        <p>{metadata.caveat}</p>
        <p>
          Il confronto usa gli stessi mesi dell’anno prima. La variazione del mese è quella
          della fonte, i totali dell’anno li sommiamo noi. Le statistiche ENAC sono un’altra
          fonte: non sono usate per prolungare il grafico Assaeroporti.
        </p>
        <p>{metadata.licence_or_terms_note}</p>
      </Source>
    </>
  );
}
