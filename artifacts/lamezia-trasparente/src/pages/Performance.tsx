import {
  useListPerformanceCategories,
  useListPerformanceFeedStatus,
} from "@workspace/api-client-react";
import { format } from "date-fns";
import { it } from "date-fns/locale";

import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { PerformanceIndicatorExplorer } from "@/components/performance/PerformanceIndicatorExplorer";
import { PerformanceObjectives } from "@/components/performance/PerformanceObjectives";
import { PerformanceProcessChainPanel } from "@/components/performance/PerformanceProcessChainPanel";
import { PerformanceSources } from "@/components/performance/PerformanceSources";
import { getPerformanceRegistryStats } from "@/data/performanceObjectiveRegistry";
import "./performance.css";

/**
 * `/performance`: prima ciò che è verificato, poi ciò che manca.
 *
 * Le schede con gli indicatori si aprono solo quando ce ne sono: un elenco
 * vuoto si dice con una parola, non con una fila di zeri.
 */
export function Performance() {
  const {
    data: categories,
    isLoading,
    isError,
  } = useListPerformanceCategories();
  const { data: feedStatus } = useListPerformanceFeedStatus();
  const stats = getPerformanceRegistryStats();

  const indicators = (categories ?? []).flatMap(
    (category) => category.indicators,
  );
  const updatedAt = (feedStatus ?? [])
    .map((feed) => Date.parse(feed.lastUpdatedAt ?? ""))
    .filter((time) => !Number.isNaN(time));

  const missing = [
    !isLoading && indicators.length === 0
      ? [
          "Indicatori",
          isError ? "Al momento non disponibili qui" : "Nessuno pubblicato qui",
        ]
      : null,
    stats.withTarget === 0
      ? ["Valori da raggiungere", "Il 3 settembre 2026 il piano che li contiene non si scaricava"]
      : null,
    stats.withOivValidation === 0
      ? ["Validazione OIV", "È il controllo dell’organismo indipendente di valutazione"]
      : null,
  ].filter((entry) => entry !== null);

  return (
    <CivicDirectory
      section="Chi governa"
      title="Risultati del Comune"
      description="Obiettivi, passaggi e documenti che li dimostrano. Non assegna un voto al Comune."
      related={{ href: "/metodologia", label: "Come leggere i numeri" }}
    >
      <nav
        aria-label="Sezioni dei risultati del Comune"
        className="mb-6 flex flex-wrap gap-x-5 border-b border-border text-sm font-semibold text-primary [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a:hover]:underline"
      >
        <a href="#ris-obiettivi">Obiettivi</a>
        <a href="#ris-percorso">Ciclo 2024</a>
        {missing.length > 0 && <a href="#ris-manca">Che cosa manca</a>}
        <a href="#ris-documenti">Documenti</a>
        {indicators.length > 0 && <a href="#ris-indicatori">Indicatori</a>}
      </nav>
      <div className="ris [&_h2]:scroll-mt-28">
        <PerformanceObjectives />
        <PerformanceProcessChainPanel />

        {missing.length > 0 ? (
          <section className="ris-part" aria-labelledby="ris-manca">
            <h2 id="ris-manca">Che cosa manca</h2>
            <p className="ris-note">
              I campi mancanti restano vuoti: non valgono zero.
            </p>
            <dl className="ris-missing">
              {missing.map(([label, reason]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{reason}</dd>
                </div>
              ))}
            </dl>
          </section>
        ) : null}

        <div id="ris-documenti" className="scroll-mt-28"><PerformanceSources /></div>

        {indicators.length > 0 ? (
          <>
            <section className="ris-part" aria-labelledby="ris-indicatori">
              <h2 id="ris-indicatori">
                {indicators.length === 1
                  ? "1 indicatore"
                  : `${indicators.length} indicatori`}
              </h2>
              <p className="ris-note">
                Un indicatore di contesto non dimostra da solo un obiettivo
                raggiunto.
                {updatedAt.length > 0
                  ? ` Aggiornati il ${format(Math.max(...updatedAt), "d MMMM yyyy", { locale: it })}.`
                  : ""}
              </p>
              <div className="ris-coverage">
                <CoverageBar
                  label="Con un valore"
                  value={indicators.filter((entry) => entry.latestValue).length}
                  total={indicators.length}
                />
                <CoverageBar
                  label="Con più anni"
                  value={
                    indicators.filter(
                      (entry) => (entry.recentValues ?? []).length >= 2,
                    ).length
                  }
                  total={indicators.length}
                />
                <CoverageBar
                  label="Con la fonte"
                  value={indicators.filter((entry) => entry.source?.trim()).length}
                  total={indicators.length}
                />
              </div>
            </section>
            <PerformanceIndicatorExplorer
              categories={categories}
              isLoading={isLoading}
            />
          </>
        ) : null}
      </div>
    </CivicDirectory>
  );
}

function CoverageBar({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
}) {
  const percentage = Math.round((value / total) * 100);

  return (
    <div>
      <p>
        <span>{label}</span>
        <span>
          {value} su {total}
        </span>
      </p>
      <div
        className="ris-bar"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >
        <i style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
