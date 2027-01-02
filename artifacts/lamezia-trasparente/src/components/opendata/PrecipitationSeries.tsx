import { useMemo, useState } from "react";
import {
  summarizePrecipitation,
  type PrecipitationObservation,
} from "@/lib/precipitationSeries";
import { Choice, count, decimal, Night, Steps, TONES, Values } from "./sheet/parts";

const months = [
  "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
  "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre",
];
const mm = (value: number | null) => (value === null ? "Non disponibile" : `${decimal(value)} mm`);

export function PrecipitationSeries({ records, year }: {
  records: readonly PrecipitationObservation[];
  year: number;
}) {
  const summary = useMemo(() => summarizePrecipitation(records, year), [records, year]);
  const [mode, setMode] = useState<"monthly" | "daily">("monthly");
  const [month, setMonth] = useState(() =>
    [...summary].reverse().find((item) => item.observedDays > 0)?.month ?? 1);
  const [day, setDay] = useState<string | null>(null);

  const selected = summary[month - 1]!;
  const monthDays = selected.days;
  const picked = monthDays.find((item) => item.date === day) ??
    monthDays.reduce((best, item) => ((item.millimeters ?? -1) > (best.millimeters ?? -1) ? item : best));
  const observed = summary.reduce((sum, item) => sum + item.observedDays, 0);
  const calendar = summary.reduce((sum, item) => sum + item.days.length, 0);
  const total = summary.reduce((sum, item) => sum + (item.total ?? 0), 0);
  const partial = selected.observedDays > 0 && selected.observedDays < monthDays.length;
  const coverage = (observedDays: number, days: number) =>
    `${observedDays} ${observedDays === 1 ? "giorno" : "giorni"} con dato su ${days}`;
  const dailyMonthTotal = selected.observedDays === 0 ? undefined : partial
    ? `${mm(selected.total)} · ${coverage(selected.observedDays, monthDays.length)}`
    : `${mm(selected.total)} in tutto il mese`;
  const daily = mode === "daily";
  const lower = months[month - 1]!.toLowerCase();

  return (
    <section className="ds-part" aria-labelledby="precipitation-series-title">
      <h2 id="precipitation-series-title">Precipitazioni · {year}</h2>
      <p>
        {mm(observed ? total : null)} · {coverage(observed, calendar)}.
        {observed < calendar ? " Totale parziale." : ""}
      </p>
      <div className="mt-3">
        <Night
          caption={daily ? `${Number(picked.date.slice(-2))} ${lower} ${year}` : `${lower} ${year}`}
          control={
            <Choice label="Risoluzione della serie delle precipitazioni" value={mode} onChange={setMode}
              options={[["monthly", "Mesi"], ["daily", "Giorni"]]} />
          }
          value={mm(daily ? picked.millimeters : selected.total)}
          aside={daily ? dailyMonthTotal
            : partial ? `${selected.observedDays} ${selected.observedDays === 1 ? "giorno" : "giorni"} su ${monthDays.length}`
              : selected.normal !== null ? `Di solito ${mm(selected.normal)}` : undefined}
          legend={daily ? undefined : [
            { label: "Pioggia del mese", tone: TONES[0] },
            { label: "Media 1991–2020", tone: "var(--ds-ink)", line: "dash" },
          ]}
          note="Serie su griglia Open-Meteo, non misure di un pluviometro locale. Un giorno senza dato non è un giorno senza pioggia."
        >
          {daily ? (
            <>
              <label className="ds-month">
                Mese delle precipitazioni
                <select value={month} onChange={(event) => { setMonth(Number(event.target.value)); setDay(null); }}>
                  {months.map((label, index) => <option key={label} value={index + 1}>{label}</option>)}
                </select>
              </label>
              <Steps
                legend="Precipitazioni giornaliere del mese"
                shape="stack" scale={count} selected={picked.date} onSelect={setDay}
                steps={monthDays.map((item) => {
                  const number = Number(item.date.slice(-2));
                  return {
                    key: item.date, short: number === 1 || number % 5 === 0 ? String(number) : "",
                    parts: item.millimeters === null ? null : [item.millimeters],
                    text: `${number} ${lower}: ${mm(item.millimeters)}`,
                  };
                })}
              />
            </>
          ) : (
            <Steps
              legend="Totali mensili delle precipitazioni"
              shape="stack" scale={count} selected={String(month)} onSelect={(key) => setMonth(Number(key))}
              steps={summary.map((item) => ({
                key: String(item.month), short: months[item.month - 1]!.slice(0, 3),
                parts: item.total === null ? null : [item.total], before: item.normal,
                text: `${months[item.month - 1]}: ${mm(item.total)}` +
                  (item.observedDays > 0 && item.observedDays < item.days.length
                    ? `, ${coverage(item.observedDays, item.days.length)}` : "") +
                  (item.normal === null ? "" : `, di solito ${mm(item.normal)}`),
              }))}
            />
          )}
        </Night>
      </div>
      <Values
        title="Pioggia, tutti i mesi"
        caption={`Totali mensili delle precipitazioni, ${year}`}
        head={["Mese", "Pioggia", "Media 1991–2020", "Giorni con dato"]}
        rows={summary.map((item) => [
          months[item.month - 1], mm(item.total), item.normal === null ? "—" : mm(item.normal),
          `${item.observedDays}/${item.days.length}${item.observedDays > 0 && item.observedDays < item.days.length ? " · parziale" : ""}`,
        ])}
      >
        <p>La media usa solo mesi completi. I mesi incompleti non si confrontano.</p>
      </Values>
    </section>
  );
}
