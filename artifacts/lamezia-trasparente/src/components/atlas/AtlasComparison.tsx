import { useUnitWords } from "./censusUnit";
import { ChevronDown, Pin, PinOff, X } from "lucide-react";
import {
  buildAtlanteDistribution,
  formatAtlanteValue,
  getSectionId,
  getSectionPublicLabel,
  readIndicatorValue,
  type AtlanteFeature,
  type AtlanteIndicatorDefinition as Indicator,
} from "@/data/atlanteTerritoriale";

type ComparisonProps = {
  active: Indicator;
  selected: AtlanteFeature;
  pinned: AtlanteFeature[];
  onToggle: (id: string) => void;
  onSelect: (id: string) => void;
  official: boolean;
  indicators: Indicator[];
};

export function AtlasComparison({
  active,
  selected,
  pinned,
  onToggle,
  onSelect,
  indicators,
  official,
}: ComparisonProps) {
  const id = getSectionId(selected);
  const included = pinned.some((f) => getSectionId(f) === id);
  const group = included ? pinned : [...pinned, selected];
  const values = group.map((f) => readIndicatorValue(f, active));
  const max = Math.max(0, ...values.map((v) => Math.abs(v ?? 0)));
  const summary = buildAtlanteDistribution(values);
  const signed = active.id.startsWith("variazione-");
  const isCount = active.valueKind === "conteggio";
  const Icon = included ? PinOff : Pin;
  const words = useUnitWords();
  return (
    <div className="mt-3 text-xs">
      <button
        disabled={!included && pinned.length === 3}
        type="button"
        className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-2 text-[13px] font-semibold disabled:opacity-60 ${included ? "bg-accent text-accent-foreground hover:bg-muted" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}
        onClick={() => onToggle(id)}
      >
        <Icon className="size-4" aria-hidden />
        {included
          ? "Rimuovi dal confronto"
          : pinned.length === 3
            ? `Tre ${words.many} fissate`
            : "Fissa per il confronto"}
      </button>
      {pinned.length > 0 && (
        <div
          aria-label={`Confronto tra ${words.many}`}
          role="region"
          className="mt-3 border-b border-border pb-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold">Confronto</h3>
            <span className="text-muted-foreground" role="status">
              {pinned.length} di 3 fissate
            </span>
          </div>
          {group.length === 1 ? (
            <p className="mt-1 text-muted-foreground">
              Scegli un’altra {words.one} sulla mappa o cercala qui sotto.
            </p>
          ) : (
            <>
              {group.map((f, i) => {
                const key = getSectionId(f);
                const label = getSectionPublicLabel(f);
                const value = values[i];
                const negative = value !== null && value < 0;
                const width =
                  value !== null && max > 0
                    ? (Math.abs(value) / max) * (signed ? 50 : 100)
                    : 0;
                return (
                  <div key={key} className="mt-1 flex items-center gap-1">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-1">
                        {key === id ? (
                          <span className="flex min-h-9 items-center font-semibold">
                            {label} · attiva
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="min-h-9 text-left font-semibold text-primary hover:underline"
                            aria-label={"Mostra sulla mappa " + label}
                            onClick={() => onSelect(key)}
                          >
                            {label}
                          </button>
                        )}
                        <span
                          className={
                            value === null
                              ? "text-muted-foreground"
                              : "font-semibold"
                          }
                        >
                          {formatAtlanteValue(value, active.unitLabel)}
                        </span>
                      </div>
                      <div
                        aria-hidden
                        className="relative my-1 h-1.5 rounded-full bg-muted"
                      >
                        {value !== null && (
                          <span
                            className={`absolute h-full rounded-full ${negative ? "bg-chart-2" : "bg-primary"}`}
                            style={{
                              left:
                                (signed ? 50 - (negative ? width : 0) : 0) +
                                "%",
                              width: width + "%",
                            }}
                          />
                        )}
                        {signed && (
                          <span className="absolute -top-0.5 left-1/2 h-2.5 w-px bg-foreground/60" />
                        )}
                      </div>
                    </div>
                    <div className="w-10 shrink-0">
                      {i < pinned.length && (
                        <button
                          type="button"
                          className="grid size-10 place-items-center rounded-full text-muted-foreground hover:bg-muted"
                          aria-label={"Sgancia " + label}
                          onClick={() => onToggle(key)}
                        >
                          <X className="size-4" aria-hidden />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {signed && (
                <p className="mt-2 text-muted-foreground">
                  Lo zero è al centro. I cali sono a sinistra, gli aumenti a
                  destra.
                </p>
              )}
              <p className="mt-2 flex flex-wrap justify-between gap-x-2 gap-y-1">
                <span>
                  Con dato {summary.availableCount} su {group.length}
                </span>
                <span>
                  {isCount ? "Somma osservata" : `Mediana tra ${words.many}`}{" "}
                  <strong>
                    {formatAtlanteValue(
                      isCount ? summary.sum : summary.median,
                      active.unitLabel,
                    )}
                  </strong>
                </span>
              </p>
              <details className="group mt-2">
                <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-lg bg-accent px-3 font-semibold text-accent-foreground [&::-webkit-details-marker]:hidden">
                  Confronta tutti gli indicatori
                  <ChevronDown
                    className="size-4 shrink-0 group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <div
                  className="mt-2 max-h-72 overflow-auto"
                  role="region"
                  aria-label="Tabella comparativa"
                  tabIndex={0}
                >
                  <table className="w-full border-separate border-spacing-0 text-right">
                    <caption className="mb-2 text-left text-muted-foreground">
                      Colonne per numero di sezione. Il trattino indica un dato
                      assente o non calcolabile.
                    </caption>
                    <thead>
                      <tr>
                        <th
                          scope="col"
                          className="sticky top-0 left-0 z-10 bg-muted px-1 py-2 text-left"
                        >
                          Indicatore
                        </th>
                        {group.map((f) => (
                          <th
                            className="sticky top-0 bg-muted px-2 py-2"
                            key={getSectionId(f)}
                            scope="col"
                            title={getSectionId(f)}
                          >
                            {getSectionId(f).slice(-4)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {indicators.map((def) => (
                        <tr key={def.id}>
                          <th
                            scope="row"
                            className="sticky left-0 min-w-28 border-b border-border bg-card px-1 py-2 text-left font-medium"
                          >
                            {def.label}
                            {official && !def.period ? " · 2023" : ""}
                            <span className="block text-muted-foreground">
                              {def.unitLabel}
                            </span>
                          </th>
                          {group.map((f) => (
                            <td
                              className="border-b border-border px-2"
                              key={getSectionId(f)}
                            >
                              {readIndicatorValue(f, def)?.toLocaleString(
                                "it-IT",
                                { maximumFractionDigits: 2 },
                              ) ?? "—"}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </>
          )}
        </div>
      )}
    </div>
  );
}
