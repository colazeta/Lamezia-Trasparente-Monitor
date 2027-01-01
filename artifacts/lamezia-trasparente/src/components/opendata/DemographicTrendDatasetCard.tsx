import { PopulationHistoryPanel } from "@/components/demographics/PopulationHistoryPanel";
import { PopulationStructurePanel } from "@/components/demographics/PopulationStructurePanel";
import { PopulationCitizenshipPanel } from "@/components/demographics/PopulationCitizenshipPanel";
import { PopulationBirthCountryPanel } from "@/components/demographics/PopulationBirthCountryPanel";
import { PopulationHouseholdsPanel } from "@/components/demographics/PopulationHouseholdsPanel";
import { ChangeDriversPanel } from "@/components/demographics/ChangeDriversPanel";
import { d7bSnapshotEdition, d7bSnapshotPeriod, d7bSnapshotVerifiedAt, d7bSnapshotReleaseUrl, monthlyD7bSnapshot } from "@/data/monthlyD7bSnapshot";
import { apiUrl } from "@/lib/apiBaseUrl";
import { count, delta, Figures, Source } from "./sheet/parts";

const API = [
  ["Popolazione", "/api/demographics/series/population-resident-jan1"],
  ["Cittadinanza", "/api/demographics/citizenship"],
  ["Paese di nascita", "/api/demographics/birthplace"],
  ["Famiglie", "/api/demographics/households"],
  ["Bilancio", "/api/demographics/change-drivers?granularity=annual"],
] as const;

const months = monthlyD7bSnapshot.current;
type Flow = "births" | "deaths" | "naturalBalance" | "internalIn" | "internalOut" | "internalBalance"
  | "foreignIn" | "foreignOut" | "foreignBalance" | "observedChange";
const sum = (flow: Flow) => months.reduce((total, month) => total + (month[flow] ?? 0), 0);

/** Il bilancio dei mesi già pubblicati: chi arriva, chi parte, chi nasce. */
function Balance() {
  const total = sum("observedChange");
  return (
    <section className="ds-part" aria-labelledby="perche-cambia-titolo">
      <h2 id="perche-cambia-titolo">Perché cambia</h2>
      <p>
        {d7bSnapshotPeriod}. Dati provvisori ISTAT del {d7bSnapshotEdition},
        copia verificata il {d7bSnapshotVerifiedAt}. La popolazione iniziale di gennaio è definitiva.
      </p>
      <Figures items={[
        { label: "In tutto", value: delta(total), detail: total < 0 ? "Residenti in meno" : "Residenti in più" },
        { label: "Nati e morti", value: delta(sum("naturalBalance")), detail: `${count(sum("births"))} nati, ${count(sum("deaths"))} morti` },
        { label: "Altri comuni", value: delta(sum("internalBalance")), detail: `${count(sum("internalIn"))} arrivi, ${count(sum("internalOut"))} partenze` },
        { label: "Estero", value: delta(sum("foreignBalance")), detail: `${count(sum("foreignIn"))} arrivi, ${count(sum("foreignOut"))} partenze` },
      ]} />
      <div className="ds-links">
        <a className="ds-link" href={monthlyD7bSnapshot.source.url}>Fonte ISTAT · CC BY 4.0</a>
        <a className="ds-link" href={d7bSnapshotReleaseUrl}>Diffusione ISTAT</a>
      </div>
    </section>
  );
}

export function DemographicTrendDatasetCard() {
  return (
    <>
      <PopulationHistoryPanel />
      <PopulationStructurePanel />
      <Balance />
      <ChangeDriversPanel quiet />
      <PopulationCitizenshipPanel />
      <PopulationBirthCountryPanel />
      <PopulationHouseholdsPanel />

      <Source id="lamezia-demographic-trend"
        from={[{ label: "ISTAT, demo.istat.it", url: "https://demo.istat.it/" }]}
        licence={{ label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" }}
        also={API.map(([label, path]) => ({ label: `API ${label.toLowerCase()}`, url: apiUrl(path) }))}
      >
        <p>
          Se ISTAT corregge un anno conserviamo anche il valore precedente. Il file comunale sui
          figli resta a parte: non indica l’anno né le famiglie senza figli.
        </p>
      </Source>
    </>
  );
}
