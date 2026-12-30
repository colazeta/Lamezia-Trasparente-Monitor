import { useState } from "react";
import { inUnit, useUnitWords } from "./censusUnit";
import {
  BriefcaseBusiness,
  Building2,
  Car,
  ChevronDown,
  ChevronRight,
  Earth,
  GraduationCap,
  House,
  MapPinned,
  Users,
  UsersRound,
  Info,
  Check,
  ArrowUpRight,
} from "lucide-react";
import {
  type AtlanteDistributionSummary,
  type AtlanteIndicatorDefinition as Indicator,
} from "@/data/atlanteTerritoriale";
import { atlasTimeline } from "@/lib/spatial/atlasView";

const themes = [
  ["popolazione", "Popolazione", Users],
  ["densita", "Densità", MapPinned],
  ["eta", "Fasce d’età", UsersRound],
  ["famiglie", "Famiglie", House],
  ["abitazioni", "Abitazioni ed edifici", Building2],
  ["lavoro", "Lavoro", BriefcaseBusiness],
  ["istruzione", "Istruzione", GraduationCap],
  ["cittadinanza", "Cittadinanza", Earth],
  ["mobilita-auto", "Automobili", Car],
] as const;

export function AtlasPicker({
  indicator,
  indicators,
  official,
  choose,
}: {
  indicator: Indicator;
  indicators: Indicator[];
  official: boolean;
  choose: (id: string) => void;
}) {
  const label = (item: Indicator) =>
    item.label + (official && !item.period ? " · 2023" : "");
  return (
    <div className="atlas-picker">
      <span aria-hidden>{label(indicator)}</span>
      <ChevronDown aria-hidden size={18} />
      <select
        className="atlas-select"
        aria-label="Indicatore della mappa censuaria"
        value={indicator.id}
        onChange={(e) => choose(e.target.value)}
      >
        {[...new Set(indicators.map((i) => i.categoryLabel))].map((group) => (
          <optgroup key={group} label={group}>
            {indicators
              .filter((i) => i.categoryLabel === group)
              .map((i) => (
                <option key={i.id} value={i.id}>
                  {label(i)}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
}

export function AtlasIndicatorMenu({
  indicator,
  indicators,
  summary,
  official,
  choose,
  increases,
}: {
  indicator: Indicator;
  indicators: Indicator[];
  summary: AtlanteDistributionSummary;
  official: boolean;
  choose: (id: string) => void;
  increases: number;
}) {
  const words = useUnitWords();
  const [expanded, setExpanded] = useState("");
  const timeline = atlasTimeline(indicator.id);
  const canCompare =
    timeline.measures.includes(indicator.id) &&
    timeline.measures.every((id) => indicators.some((item) => item.id === id));
  const isChange = indicator.id.startsWith("variazione-");
  const sum = indicator.valueKind === "conteggio" && !isChange;
  const number = sum ? summary.sum : summary.median;
  const unit = indicator.unitLabel;
  const total = summary.totalCount || 1;
  return (
    <>
      <div className="atlas-indicator">
        <AtlasPicker
          indicator={indicator}
          indicators={indicators}
          official={official}
          choose={choose}
        />
        {canCompare && (
          <div
            className="atlas-years"
            role="group"
            aria-label={"Confronto temporale · " + timeline.title}
          >
            {[1, 0, 2].map((idx) => {
              const id = timeline.measures[idx];
              return (
                <button
                  type="button"
                  key={id}
                  aria-pressed={id === indicator.id}
                  onClick={() => choose(id)}
                >
                  {["2023", "2021", "Variazione"][idx]}
                </button>
              );
            })}
          </div>
        )}
        <div className="atlas-figure" aria-live="polite" aria-atomic="true">
          {isChange ? (
            <div className="atlas-movement">
              {[
                [increases, "In aumento"],
                [
                  summary.availableCount - increases - summary.zeroCount,
                  "In calo",
                ],
                [summary.zeroCount, "Invariate"],
              ].map(([value, title]) => (
                <span key={title}>
                  <b>{value}</b>
                  {title}
                </span>
              ))}
            </div>
          ) : (
            <>
              <div className="atlas-amount">
                <b>
                  {number?.toLocaleString("it-IT", {
                    maximumFractionDigits: unit === "%" ? 1 : 2,
                  }) ?? "—"}
                </b>{" "}
                {number !== null && unit}
              </div>
              <div>
                {sum
                  ? `Totale nelle ${words.many} con dato`
                  : `Mediana delle ${words.many} con dato`}
              </div>
            </>
          )}
          <div className="atlas-track" aria-hidden>
            <span
              style={{
                width: (100 * summary.availableCount) / total + "%",
              }}
            />
          </div>
          <div className="atlas-coverage">
            <span>{summary.availableCount} con dato</span>
            <span>di cui {summary.zeroCount} a zero</span>
            <span>{summary.missingCount} senza dato</span>
          </div>
        </div>
        <details className="atlas-read" key={indicator.id}>
          <summary>
            <Info size={15} aria-hidden /> Come leggere la mappa{" "}
            <ChevronDown size={15} aria-hidden />
          </summary>
          <p>{inUnit(indicator.publicHint, words.one)}</p>
          <p>
            Le {summary.zeroCount} {words.many} a zero sono incluse tra le{" "}
            {summary.availableCount} con dato. In grigio quelle senza dato.
          </p>
          {canCompare && !isChange && (
            <p>
              La scala cambia con l’anno. Scegli «Variazione» per confrontare le
              stesse {words.many}.
            </p>
          )}
          <p>
            I nomi sono quelli delle zone della città, ognuna fatta di sezioni
            ISTAT intere.
          </p>
        </details>
      </div>
      <div className="atlas-themes">
        <h3 className="atlas-kicker">
          Esplora per tema <span>{indicators.length} indicatori</span>
        </h3>
        {themes.map(([id, title, Icon]) => {
          const group = indicators.filter((i) => i.categoryId === id);
          if (!group.length) return null;
          const open = expanded === id;
          const current = indicator.categoryId === id;
          return (
            <div key={id} className="atlas-group" data-current={current}>
              <button
                type="button"
                className="atlas-theme-row"
                aria-expanded={group.length > 1 ? open : undefined}
                onClick={(e) => {
                  if (group.length === 1) {
                    choose(group[0].id);
                    return;
                  }
                  setExpanded(open ? "" : id);
                  const row = e.currentTarget;
                  if (!open)
                    requestAnimationFrame(() =>
                      row.parentElement?.scrollIntoView?.({ block: "nearest" }),
                    );
                }}
              >
                <Icon size={18} aria-hidden />
                {title}
                {group.length === 1 ? (
                  <ArrowUpRight size={16} aria-hidden />
                ) : (
                  <>
                    <span>{group.length}</span>
                    {open ? (
                      <ChevronDown size={16} aria-hidden />
                    ) : (
                      <ChevronRight size={16} aria-hidden />
                    )}
                  </>
                )}
              </button>
              {open && group.length > 1 && (
                <div className="atlas-subitems">
                  {group.map((i) => (
                    <button
                      type="button"
                      key={i.id}
                      aria-pressed={i.id === indicator.id}
                      onClick={() => {
                        setExpanded("");
                        choose(i.id);
                      }}
                    >
                      {i.label}
                      {official && !i.period ? " · 2023" : ""}
                      {i.id === indicator.id && <Check size={16} aria-hidden />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
