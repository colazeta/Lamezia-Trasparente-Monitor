import type { Journeys } from "@/lib/contractJourney";
import { formatDate } from "./contractValues";

// Andamento delle determine raccolte. Sta tra le fonti: riguarda la copertura, non i contratti.
export function ContractPulse({
  journeys,
  observed,
}: {
  journeys: Journeys;
  observed: string;
}) {
  const acts = Object.values(journeys)
    .flatMap((journey) => journey.acts ?? [])
    .filter((act) => act.provider === "jcitygov");
  const latest = acts.flatMap((act) => act.date ?? []).sort().at(-1);
  const published = acts.flatMap((act) => act.published ?? []).sort().at(-1);
  const end = Date.parse(observed.slice(0, 10));
  if (!latest || !Number.isFinite(end)) return null;
  const days = Array.from({ length: 14 }, (_, i) => {
    const day = new Date(end - (13 - i) * 86400000).toISOString().slice(0, 10);
    const numbers = acts.filter((act) => act.date === day).map((act) => act.number);
    return { day, count: new Set(numbers).size };
  });
  const peak = Math.max(1, ...days.map(({ count }) => count));
  return (
    <figure className="contract-pulse">
      <figcaption>
        Determine raccolte negli ultimi 14 giorni. La più recente è del{" "}
        {formatDate(latest)}
        {published && <>, l’ultima pubblicazione del {formatDate(published)}</>}.
      </figcaption>
      <ol>
        {days.map(({ day, count }) => (
          <li key={day} title={formatDate(day, "short") + " · " + count}>
            <span className="sr-only">
              {formatDate(day, "short")}: {count}
            </span>
            <i
              aria-hidden="true"
              style={{ height: Math.max(4, (count * 100) / peak) + "%" }}
            />
          </li>
        ))}
      </ol>
    </figure>
  );
}
