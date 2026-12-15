import { useMemo, useState } from "react";
import {
  summarizePrecipitation,
  type PrecipitationObservation,
} from "@/lib/precipitationSeries";

const months = [
  "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
  "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre",
];
const number = new Intl.NumberFormat("it-IT", { maximumFractionDigits: 1 });
const mm = (value: number | null) =>
  value === null ? "Non disponibile" : `${number.format(value)} mm`;

function Bar({ value, maximum, reference = false }: {
  value: number | null;
  maximum: number;
  reference?: boolean;
}) {
  return (
    <div aria-hidden="true" data-precipitation-track={reference ? "normal" : "observed"} className="h-2.5 overflow-hidden rounded-sm bg-muted">
      {value !== null ? (
        <div
          className={`h-full rounded-sm ${reference ? "bg-muted-foreground" : "bg-primary"}`}
          style={{ width: `${Math.min(100, value / maximum * 100)}%` }}
        />
      ) : null}
    </div>
  );
}

export function PrecipitationSeries({
  records,
  year,
}: {
  records: readonly PrecipitationObservation[];
  year: number;
}) {
  const summary = useMemo(() => summarizePrecipitation(records, year), [records, year]);
  const [mode, setMode] = useState<"monthly" | "daily">("monthly");
  const [month, setMonth] = useState(() =>
    [...summary].reverse().find((item) => item.observedDays > 0)?.month ?? 1,
  );
  const selected = summary[month - 1];
  const observedDays = summary.reduce((sum, item) => sum + item.observedDays, 0);
  const calendarDays = summary.reduce((sum, item) => sum + item.days.length, 0);
  const total = observedDays > 0
    ? summary.reduce((sum, item) => sum + (item.total ?? 0), 0)
    : null;
  const monthlyMax = Math.max(1, ...summary.flatMap((item) =>
    [item.total ?? 0, item.normal ?? 0],
  ));
  const dailyMax = Math.max(1, ...selected.days.map((day) => day.millimeters ?? 0));

  return (
    <section aria-labelledby="precipitation-series-title" className="mt-6 border-t border-border pt-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="precipitation-series-title" className="text-xl font-display font-semibold text-foreground">
            Precipitazioni · {year}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {mm(total)} nei {observedDays} giorni con dato su {calendarDays}.
            {observedDays < calendarDays ? " Totale parziale." : ""}
          </p>
        </div>
        <div role="group" aria-label="Risoluzione della serie delle precipitazioni" className="flex rounded-lg border border-border p-1">
          <button type="button" aria-pressed={mode === "monthly"}
            className={`min-h-11 rounded-md px-3 text-sm font-medium ${mode === "monthly" ? "bg-primary text-primary-foreground" : "text-foreground"}`}
            onClick={() => setMode("monthly")}>Mensile</button>
          <button type="button" aria-pressed={mode === "daily"}
            className={`min-h-11 rounded-md px-3 text-sm font-medium ${mode === "daily" ? "bg-primary text-primary-foreground" : "text-foreground"}`}
            onClick={() => setMode("daily")}>Giornaliera</button>
        </div>
      </div>
      {mode === "monthly" ? (
        <>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            Scala comune: 0–{mm(monthlyMax)}. Normale 1991–2020: media dei 30 totali mensili completi.
            Nessun confronto con mesi incompleti.
          </p>
          <ul aria-label="Totali mensili delle precipitazioni" className="mt-3 divide-y divide-border">
            {summary.map((item) => (
              <li key={item.month} className="grid gap-1 py-3 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-3">
                <div>
                  <span className="text-sm font-semibold text-foreground">{months[item.month - 1]}</span>
                  <span className="block text-xs text-muted-foreground">
                    {item.observedDays}/{item.days.length} giorni
                    {item.observedDays > 0 && item.observedDays < item.days.length ? " · parziale" : ""}
                  </span>
                </div>
                <div className="min-w-0 space-y-2">
                  <div className="grid grid-cols-[minmax(0,1fr)_8.5rem] items-center gap-2">
                    <Bar value={item.total} maximum={monthlyMax} />
                    <span className="text-right text-xs tabular-nums text-foreground">{mm(item.total)}</span>
                  </div>
                  {item.normal !== null ? (
                    <div className="grid grid-cols-[minmax(0,1fr)_8.5rem] items-center gap-2">
                      <Bar value={item.normal} maximum={monthlyMax} reference />
                      <span className="text-right text-xs tabular-nums text-muted-foreground">Normale {mm(item.normal)}</span>
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <label className="mt-3 grid w-fit gap-1 text-sm font-medium">
            Mese delle precipitazioni
            <select className="min-h-11 rounded-md border border-input bg-background px-3"
              value={month} onChange={(event) => setMonth(Number(event.target.value))}>
              {months.map((label, index) => <option key={label} value={index + 1}>{label}</option>)}
            </select>
          </label>
          <p className="mt-2 text-sm text-muted-foreground">
            {months[month - 1]}: {mm(selected.total)} · {selected.observedDays}/{selected.days.length} giorni con dato.
          </p>
          <ul aria-label="Precipitazioni giornaliere del mese" className="mt-3 divide-y divide-border">
            {selected.days.map((day) => (
              <li key={day.date} className="grid grid-cols-[2rem_minmax(0,1fr)_7rem] items-center gap-2 py-2 text-sm">
                <time dateTime={day.date}>{Number(day.date.slice(-2))}</time>
                <Bar value={day.millimeters} maximum={dailyMax} />
                <span className="text-right tabular-nums">{mm(day.millimeters)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        Fonte: serie su griglia Open-Meteo (ERA5 e dati recenti Forecast, ove presenti),
        non misure di un pluviometro locale. Zero mm indica un giorno con dato pari a zero;
        un dato mancante non viene stimato.
      </p>
    </section>
  );
}
