import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ChartColumn,
  ChevronDown,
  ChevronRight,
  Layers,
  MapPin,
  Search,
  X,
} from "lucide-react";
import {
  ATLANTE_INDICATOR_CATEGORIES,
  formatAtlanteValue,
  getSectionId,
  getSectionPublicLabel,
  readIndicatorValue,
  type AtlanteDistributionSummary,
  type AtlanteFeature,
  type AtlanteIndicatorDefinition,
} from "@/data/atlanteTerritoriale";
import { zonePrefix } from "@/lib/spatial/censusZones";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { AtlasComparison } from "./AtlasComparison";
import { locality } from "./AtlasSearch";
import { inUnit, useUnitWords } from "./censusUnit";

type AreaProps = {
  civic?: ReactNode;
  activeIndicator: AtlanteIndicatorDefinition;
  availableIndicators: AtlanteIndicatorDefinition[];
  official: boolean;
  feature: AtlanteFeature;
  pinned: AtlanteFeature[];
  onToggle: (id: string) => void;
  features: AtlanteFeature[];
  onClose: () => void;
  onSectionSelect: (sectionId: string) => void;
  onIndicatorSelect: (id: string) => void;
  summary: AtlanteDistributionSummary;
};

function profileValue(value: number | null, unit: string) {
  return value === null
    ? "Dato non disponibile"
    : formatAtlanteValue(value, unit);
}

const rowStyle =
  "flex min-h-12 cursor-pointer list-none items-center gap-2.5 text-[13px] font-semibold [&::-webkit-details-marker]:hidden";
const chevronStyle =
  "ml-auto size-4 shrink-0 text-muted-foreground group-open:rotate-180";

export function AreaDetail({
  civic,
  official,
  pinned,
  onToggle,
  activeIndicator,
  availableIndicators,
  feature,
  features,
  onClose,
  onSectionSelect,
  onIndicatorSelect,
  summary,
}: AreaProps) {
  const sectionId = getSectionId(feature);
  const words = useUnitWords();
  const isZone = sectionId.startsWith(zonePrefix);
  const name = isZone ? undefined : locality(feature);
  const value = readIndicatorValue(feature, activeIndicator);
  const unit = activeIndicator.unitLabel;
  const heading = useRef<HTMLHeadingElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const label = (indicator: AtlanteIndicatorDefinition) =>
    indicator.label + (official && !indicator.period ? " · 2023" : "");

  // A new selection can originate from a keyboard event on a map polygon.
  // Leave the viewport in place and make Close the next keyboard stop.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [sectionId]);

  useEffect(() => {
    const viewport = content.current;
    if (!viewport) return;
    const reveal = (event: Event) => {
      const item = event.target;
      if (!(item instanceof HTMLDetailsElement) || !item.open) return;
      const map = viewport.closest<HTMLElement>(".atlas-frame");
      if (map && map.getBoundingClientRect().top < 0)
        map.scrollIntoView?.({ block: "start" });
      viewport.scrollTop +=
        item.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
    };
    viewport.addEventListener("toggle", reveal, true);
    return () => viewport.removeEventListener("toggle", reveal, true);
  }, [sectionId]);

  function drawIndicator(id: string) {
    onIndicatorSelect(id);
    if (content.current) content.current.scrollTop = 0;
    heading.current?.focus({ preventScroll: true });
  }

  return (
    <aside
      aria-label="Dettaglio area Atlante"
      className="atlas-detail flex flex-col overflow-hidden rounded-[var(--corner-sheet)] border border-border bg-card text-foreground shadow-lg"
    >
      <div className="flex shrink-0 items-center gap-2.5 border-b border-border px-4 py-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
          <MapPin aria-hidden className="size-[18px]" />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            ref={heading}
            tabIndex={-1}
            className="font-display text-[17px] font-bold leading-tight tracking-tight outline-none"
          >
            {getSectionPublicLabel(feature)}
          </h2>
          <p className="mt-1 text-xs leading-4 text-muted-foreground">
            {name && name + " · "}
            <span className="whitespace-nowrap">
              {isZone ? (
                <a
                  className="font-semibold text-primary underline underline-offset-4"
                  href={withPublicBasePath(
                    `/zone/${sectionId.slice(zonePrefix.length)}`,
                  )}
                >
                  Pagina della zona
                </a>
              ) : (
                (official ? "ISTAT " : "Esempio ") + sectionId
              )}
            </span>
          </p>
        </div>
        <button
          aria-label="Chiudi dettaglio area"
          title="Torna alla mappa"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-muted hover:bg-accent hover:text-accent-foreground"
          onClick={onClose}
          type="button"
        >
          <X className="size-[18px]" aria-hidden />
        </button>
      </div>
      <div
        key={sectionId}
        ref={content}
        className="min-h-0 overflow-y-auto overscroll-contain px-4 pb-2 text-xs tabular-nums"
      >
        <div aria-live="polite" className="pt-4">
          <p className="text-[13px] font-medium text-muted-foreground">
            {label(activeIndicator)}
          </p>
          <p
            className={`mt-1 font-display font-bold leading-tight tracking-tight ${value === null ? "text-xl" : "text-[26px] text-primary"}`}
          >
            {profileValue(value, unit)}
          </p>
          <p className="mt-1.5 leading-[1.5] text-muted-foreground">
            {inUnit(activeIndicator.publicHint, words.one)}
            {value === 0 && " Zero è un valore reale, non un dato mancante."}
          </p>
          <p className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-xl bg-muted px-3 py-2.5">
            <span>
              Mediana di {summary.availableCount} {words.many} con dato
            </span>
            <strong>{profileValue(summary.median, unit)}</strong>
          </p>
        </div>

        {civic}
        <AtlasComparison
          active={activeIndicator}
          indicators={availableIndicators}
          selected={feature}
          pinned={pinned}
          official={official}
          onToggle={onToggle}
          onSelect={onSectionSelect}
        />

        <div className="mt-3 divide-y divide-border">
          <AreaSearch
            activeIndicator={activeIndicator}
            features={features}
            onSectionSelect={onSectionSelect}
          />
          {availableIndicators.length > 1 && (
            <details className="group">
              <summary className={rowStyle}>
                <Layers className="size-4 text-primary" aria-hidden />
                Altri indicatori
                <span className="text-xs font-normal text-muted-foreground">
                  {availableIndicators.length - 1}
                </span>
                <ChevronDown className={chevronStyle} aria-hidden />
              </summary>
              <p className="mb-1 text-muted-foreground">
                Scegli una voce per visualizzarla sulla mappa.
              </p>
              {ATLANTE_INDICATOR_CATEGORIES.map((category) => {
                const members = availableIndicators.filter(
                  (d) =>
                    d.categoryId === category.id && d.id !== activeIndicator.id,
                );
                return (
                  members.length > 0 && (
                    <div key={category.id} className="my-3">
                      <h3 className="rounded-lg bg-muted px-2 py-1.5 font-semibold">
                        {category.label}
                      </h3>
                      {members.map((indicator) => {
                        const indicatorValue = readIndicatorValue(
                          feature,
                          indicator,
                        );
                        return (
                          <button
                            key={indicator.id}
                            type="button"
                            className="flex min-h-11 w-full items-center gap-2 rounded-lg px-1.5 py-2 text-left hover:bg-accent hover:text-accent-foreground"
                            onClick={() => drawIndicator(indicator.id)}
                          >
                            <span className="flex-1">{label(indicator)}</span>
                            <span className="max-w-[40%] text-right font-semibold">
                              {indicatorValue === null ? (
                                <abbr title="Dato non disponibile">n.d.</abbr>
                              ) : (
                                profileValue(
                                  indicatorValue,
                                  indicator.unitLabel,
                                )
                              )}
                            </span>
                            <ChevronRight
                              className="size-3.5 shrink-0 text-muted-foreground"
                              aria-hidden
                            />
                          </button>
                        );
                      })}
                    </div>
                  )
                );
              })}
            </details>
          )}
          <details className="group">
            <summary className={rowStyle}>
              <ChartColumn className="size-4 text-primary" aria-hidden />
              Distribuzione tra {words.many}
              <ChevronDown className={chevronStyle} aria-hidden />
            </summary>
            <dl className="mb-3 grid grid-cols-2 gap-3 rounded-xl bg-muted p-3">
              {[
                [
                  "Con dato",
                  summary.availableCount.toLocaleString("it-IT", { useGrouping: "always" }),
                ],
                ["Senza dato", summary.missingCount.toLocaleString("it-IT", { useGrouping: "always" })],
                ["Minimo", profileValue(summary.min, unit)],
                ["Massimo", profileValue(summary.max, unit)],
              ].map(([label, amount]) => (
                <div key={label}>
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 font-semibold">{amount}</dd>
                </div>
              ))}
            </dl>
          </details>
        </div>
      </div>
    </aside>
  );
}

function normalize(value: string) {
  return value.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function AreaSearch({
  activeIndicator,
  features,
  onSectionSelect,
}: Pick<AreaProps, "activeIndicator" | "features" | "onSectionSelect">) {
  const words = useUnitWords();
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const text = normalize(query);
  const matches = text
    ? features.filter((feature) =>
        /^\d+$/.test(text)
          ? getSectionId(feature).endsWith(text)
          : normalize(
              getSectionPublicLabel(feature) + " " + (locality(feature) ?? ""),
            ).includes(text),
      )
    : [];

  return (
    <details
      className="group"
      onToggle={(e) => {
        if (e.currentTarget.open) input.current?.focus();
      }}
    >
      <summary className={rowStyle}>
        <Search className="size-4 text-primary" aria-hidden />
        Cerca un’area
        <ChevronDown className={chevronStyle} aria-hidden />
      </summary>
      <label className="block pb-2">
        <span className="sr-only">
          {words.many === "zone" ? "Cerca zona" : "Cerca sezione censuaria"}
        </span>
        <input
          ref={input}
          className="h-11 w-full rounded-xl bg-muted px-3 text-base sm:text-sm"
          onChange={(e) => setQuery(e.target.value)}
          placeholder={words.many === "zone" ? "Nome" : "Zona o codice"}
          type="search"
          value={query}
          onKeyDown={(e) => {
            if (e.key === "Escape" && query) {
              e.stopPropagation();
              setQuery("");
            }
            if (e.key === "Enter" && matches.length === 1) {
              onSectionSelect(getSectionId(matches[0]));
            }
          }}
        />
      </label>
      {text && (
        <div className="mb-3 max-h-48 overflow-y-auto">
          <p role="status" className="px-1 py-1 text-muted-foreground">
            {matches.length
              ? "Risultati · " + matches.length
              : "Nessuna area trovata."}
          </p>
          {matches.map((feature) => (
            <button
              type="button"
              key={getSectionId(feature)}
              aria-label={`Seleziona ${getSectionPublicLabel(feature)}`}
              onClick={() => onSectionSelect(getSectionId(feature))}
              className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-1 py-2 text-left hover:bg-muted"
            >
              <span className="font-semibold">
                {getSectionPublicLabel(feature)}
              </span>
              <span className="max-w-[44%] text-right text-muted-foreground">
                {profileValue(
                  readIndicatorValue(feature, activeIndicator),
                  activeIndicator.unitLabel,
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </details>
  );
}
