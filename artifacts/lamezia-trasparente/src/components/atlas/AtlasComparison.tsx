import {
  formatAtlanteValue,
  getSectionId,
  getSectionPublicLabel,
  readIndicatorValue,
  type AtlanteFeature,
  type AtlanteIndicatorDefinition,
  buildAtlanteDistribution,
} from "@/data/atlanteTerritoriale";
import { X } from "lucide-react";

type Indicator = AtlanteIndicatorDefinition;

export function AtlasComparison({
  active,
  selected,
  pinned,
  onToggle,
  indicators,
}: {
  active: Indicator;
  selected: AtlanteFeature;
  pinned: AtlanteFeature[];
  onToggle: (id: string) => void;
  indicators: Indicator[];
}) {
  const id = getSectionId(selected);
  const included = pinned.some((f) => getSectionId(f) === id);
  const group = included ? pinned : [...pinned, selected];
  const values = group.map((f) => readIndicatorValue(f, active));
  const max = Math.max(1, ...values.map((v) => Math.abs(v ?? 0)));
  const summary = buildAtlanteDistribution(values);
  return (
    <div className="mt-3 text-xs">
      <button
        disabled={!included && pinned.length === 3}
        type="button"
        className="min-h-10 w-full rounded-lg bg-primary px-2 font-semibold text-primary-foreground disabled:opacity-60"
        onClick={() => onToggle(id)}
      >
        {included
          ? "Rimuovi dal confronto"
          : pinned.length === 3
            ? "Tre sezioni fissate"
            : "Fissa per il confronto"}
      </button>
      {pinned.length > 0 && (
        <div
          aria-label="Confronto tra sezioni"
          role="region"
          className="mt-2 space-y-1"
        >
          <p className="leading-5 text-muted-foreground">
            Scegli un’altra sezione sulla mappa o nella ricerca. Puoi mantenerne
            fino a tre, oltre a quella attiva.
          </p>
          {group.map((f, i) => {
            const key = getSectionId(f);
            const value = values[i];
            return (
              <div key={key} className="flex items-center gap-1">
                <div className="flex-1">
                  <div className="flex flex-wrap justify-between gap-1">
                    <span>{getSectionPublicLabel(f)}</span>
                    <b>{formatAtlanteValue(value, active.unitLabel)}</b>
                  </div>
                  <div aria-hidden className="my-1 h-1.5 rounded bg-muted">
                    {value !== null && (
                      <div
                        className="h-full rounded"
                        style={{
                          width: (Math.abs(value) / max) * 100 + "%",
                          background:
                            value < 0
                              ? "hsl(var(--chart-2))"
                              : "hsl(var(--chart-3))",
                        }}
                      />
                    )}
                  </div>
                </div>
                {i < pinned.length && (
                  <button
                    type="button"
                    className="p-2"
                    aria-label={"Sgancia " + getSectionPublicLabel(f)}
                    onClick={() => onToggle(key)}
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>
            );
          })}
          <p className="leading-5">
            Con dato {summary.availableCount} su {group.length}.{" "}
            {active.valueKind === "conteggio"
              ? "Somma osservata"
              : "Mediana tra sezioni"}{" "}
            ·{" "}
            {formatAtlanteValue(
              active.valueKind === "conteggio" ? summary.sum : summary.median,
              active.unitLabel,
            )}
            .
          </p>
          {active.id.startsWith("variazione-") && (
            <p>
              La lunghezza mostra l’entità della variazione in valore assoluto.
              Leggi il segno per la direzione.
            </p>
          )}
          {group.length > 1 && (
            <details>
              <summary className="cursor-pointer py-2 font-semibold text-primary">
                Confronta tutti gli indicatori
              </summary>
              <div className="overflow-auto">
                <table className="w-full text-right tabular-nums">
                  <caption className="mb-1 text-left">
                    Colonne per numero di sezione. Il trattino indica un dato
                    assente o non calcolabile.
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col" className="text-left">
                        Indicatore
                      </th>
                      {group.map((f) => (
                        <th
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
                      <tr key={def.id} className="border-t border-border">
                        <th scope="row" className="py-2 text-left font-medium">
                          {def.label}
                          {def.period ? "" : " · 2023"}
                          <span className="block text-muted-foreground">
                            {def.unitLabel}
                          </span>
                        </th>
                        {group.map((f) => (
                          <td className="pl-1" key={getSectionId(f)}>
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
          )}
        </div>
      )}
    </div>
  );
}
