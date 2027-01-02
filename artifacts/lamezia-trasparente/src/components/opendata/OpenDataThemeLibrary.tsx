import {
  BedDouble,
  Building2,
  ChartNoAxesCombined,
  ChevronDown,
  CalendarDays,
  CheckCircle2,
  CloudSun,
  Database,
  ExternalLink,
  FileJson,
  Plane,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";

import {
  LAMEZIA_OPEN_DATA_SERIES,
  LAMEZIA_OPEN_DATA_SERIES_STATUS_SUMMARY,
} from "@/data/lameziaOpenDataSeriesStatus";
import {
  buildOpenDataCatalogStatistics,
  type OpenDataCatalogDistributionItem,
} from "@/data/openDataDatasetRegistry";
import {
  OPEN_DATA_THEME_LIBRARY,
  type OpenDataThemeCategory,
} from "@/data/opendataThemeCategories";

import { d7bSnapshotPeriodLabel, d7bSnapshotEdition, d7bSnapshotVerifiedAt, d7bSnapshotReleaseUrl } from "@/data/monthlyD7bSnapshot";
import strEvidence from "@/data/generated/lameziaIstatStr2026.json";

const sourceDateFormatter = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long",
  timeZone: "Europe/Rome",
});

const THEME_ICONS: Record<string, ReactNode> = {
  "climate-territory": <CloudSun className="h-4 w-4" />,
  "mobility-connections": <Plane className="h-4 w-4" />,
  "tourism-stays": <BedDouble className="h-4 w-4" />,
  "investments-pnrr": <ChartNoAxesCombined className="h-4 w-4" />,
  "assets-confiscated-property": <Building2 className="h-4 w-4" />,
  "population-society": <Users className="h-4 w-4" />,
};

export const statusDatasetButtonId = (id: string) => `opendata-status-open-${id}`;

interface OpenDataThemeLibraryProps {
  filtersAbove?: boolean;
  selectedThemeId: string | null;
  onSelectTheme: (themeId: string | null) => void;
  onOpenStatusDataset?: (datasetId: string) => void;
  statusOpen?: boolean;
  onStatusToggle?: (open: boolean) => void;
}

export function ThemeFilters({ selectedThemeId, onSelectTheme }: OpenDataThemeLibraryProps) {
  const publishedThemes = [...OPEN_DATA_THEME_LIBRARY]
    .filter((theme) => theme.datasets.length > 0)
    .sort((a, b) => b.datasets.length - a.datasets.length);
  const total = publishedThemes.reduce((sum, theme) => sum + theme.datasets.length, 1);
  return (
    <section aria-labelledby="opendata-theme-library-title" className="od-themes">
      <h2 id="opendata-theme-library-title" tabIndex={-1}>
        Esplora i dati
      </h2>
      <div className="od-topics" role="group" aria-label="Filtri per tema Open Data">
        <ThemeFilterButton
          count={total}
          icon={<Database className="h-4 w-4" />}
          isSelected={selectedThemeId === null}
          label="Tutti"
          accessibleLabel="Tutti i dataset"
          onSelect={() => onSelectTheme(null)}
        />
        {publishedThemes.map((theme) => (
          <ThemeFilterButton
            accessibleLabel={theme.label}
            count={theme.datasets.length + Number(theme.id === "mobility-connections")}
            icon={THEME_ICONS[theme.id] ?? <Database className="h-4 w-4" />}
            isSelected={selectedThemeId === theme.id}
            key={theme.id}
            label={theme.shortLabel}
            onSelect={() => onSelectTheme(theme.id)}
          />
        ))}
      </div>

    </section>
  );
}

export function OpenDataThemeLibrary({
  filtersAbove,
  selectedThemeId,
  onSelectTheme,
  onOpenStatusDataset,
  statusOpen,
  onStatusToggle,
}: OpenDataThemeLibraryProps) {
  const publishedThemes = [...OPEN_DATA_THEME_LIBRARY]
    .filter((theme) => theme.datasets.length > 0)
    .sort((a, b) => b.datasets.length - a.datasets.length);
  return (
    <section className="od-themes" aria-label="Fonti e statistiche">
      {!filtersAbove && <ThemeFilters selectedThemeId={selectedThemeId} onSelectTheme={onSelectTheme} />}
      <details
        className="od-freshness"
        id="opendata-series-status"
        open={statusOpen}
        onToggle={(event) => onStatusToggle?.(event.currentTarget.open)}
      >
        <summary>
          <span>Aggiornamento e fonti</span>
          <ChevronDown size={16} aria-hidden="true" />
        </summary>
        <p className="py-2 text-sm text-muted-foreground">
          {LAMEZIA_OPEN_DATA_SERIES_STATUS_SUMMARY.total} dataset con stato
          documentato · {LAMEZIA_OPEN_DATA_SERIES_STATUS_SUMMARY.automated} con
          controllo automatico previsto
        </p>
        <div className="divide-y divide-border">
          {LAMEZIA_OPEN_DATA_SERIES.map((series) => {
            const modifiedAt = series.source_modified_at;
            const parsedDate = modifiedAt ? new Date(modifiedAt) : null;
            const hasSourceDate = parsedDate && Number.isFinite(parsedDate.getTime());
            const materialisedAt = series.materialised_at;
            const copyDate = materialisedAt ? new Date(materialisedAt) : null;
            const hasCopyDate = copyDate && Number.isFinite(copyDate.getTime());
            return (
              <div
                className="min-w-0 py-3"
                key={series.id}
              >
                <p className="text-sm font-semibold text-foreground">
                  {series.label}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {series.id === "lamezia-demographic-trend" ? "Residenti al 1° gennaio: " : series.id === "lamezia-foreign-residents-age-sex" ? "Fonte comunale: " : "Ultimo dato: "}{series.latest_observation_label}
                </p>
                {series.id === "lamezia-demographic-trend" && (
                  <>
                    <p className="mt-1 text-xs text-muted-foreground">{d7bSnapshotPeriodLabel}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Edizione {d7bSnapshotEdition}; copia verificata {d7bSnapshotVerifiedAt}. Non è il servizio corrente.</p>
                  </>
                )}
                {series.id === "lamezia-foreign-residents-age-sex" && (
                  <>
                    <p className="mt-1 text-xs text-muted-foreground">ISTAT: {sourceDateFormatter.format(new Date(strEvidence.source.referenceDate))}. Verifica {sourceDateFormatter.format(new Date(strEvidence.source.checkedAt))}.</p>
                    <p className="mt-1 text-xs text-muted-foreground">Fonte separata; stato definitivo non attestato. Nessuna variazione desunta.</p>
                  </>
                )}
                {series.id === "lamezia-air-traffic-monthly" && (
                  <p className="mt-1 text-xs text-muted-foreground">{series.source}</p>
                )}
                {series.latest_observation_note && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {series.latest_observation_note}
                  </p>
                )}
                {hasSourceDate && modifiedAt && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Ultima modifica della fonte:{" "}
                    <time dateTime={modifiedAt}>
                      {sourceDateFormatter.format(parsedDate)}
                    </time>
                  </p>
                )}
                {hasCopyDate && materialisedAt && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Copia del portale documentata il{" "}
                    <time dateTime={materialisedAt}>
                      {sourceDateFormatter.format(copyDate)}
                    </time>
                  </p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  {series.id === "lamezia-demographic-trend" ? "Estratto annuale · " : ""}
                  {series.source_cadence_label} ·{" "}
                  {series.automation_status_label}
                </p>
                <div className="mt-1 flex flex-wrap gap-x-3">
                  {onOpenStatusDataset && publishedThemes.some((theme) =>
                    theme.datasets.some((dataset) => dataset.id === series.id)
                  ) && (
                    <button
                      aria-label={`Apri dataset: ${series.label}`}
                      className="inline-flex min-h-11 items-center rounded-sm text-xs font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                      id={statusDatasetButtonId(series.id)}
                      onClick={() => onOpenStatusDataset(series.id)}
                      type="button"
                    >
                      Apri dataset
                    </button>
                  )}
                  {series.id === "lamezia-demographic-trend" && (
                    <a className="inline-flex min-h-11 items-center gap-1 rounded-sm text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" href={d7bSnapshotReleaseUrl} rel="noreferrer" target="_blank">
                      Diffusione bilancio mensile ISTAT <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  )}
                  {series.id === "lamezia-foreign-residents-age-sex" && (
                    <a className="inline-flex min-h-11 items-center gap-1 rounded-sm text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" href={strEvidence.source.url} rel="noreferrer" target="_blank">Fonte ISTAT STR <ExternalLink size={12} aria-hidden="true" /></a>
                  )}
                  {(series.source_links ?? [
                    { label: "Fonte ufficiale", url: series.source_url },
                  ]).map(({ label, url }) => (
                    <a
                      className="inline-flex min-h-11 items-center gap-1 rounded-sm text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                      href={url}
                      key={url}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {label}
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <p className="py-2 text-xs leading-5 text-muted-foreground">
          “Ultimo dato” indica il periodo mostrato sul portale, che può essere
          precedente a quello disponibile nella fonte. La data della copia indica
          quando il file è stato preparato o verificato, non quando è cambiata la fonte o
          quando la fonte è stata controllata l’ultima volta.
        </p>
      </details>
    </section>
  );
}

export function OpenDataCatalogOverview() {
  const catalogStats = buildOpenDataCatalogStatistics();

  return (
    <section aria-labelledby="opendata-catalog-statistics-title" className="od-figures">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="title-section mt-2 text-foreground" id="opendata-catalog-statistics-title">
            Una vista unica sui dataset pubblicati
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            Ogni dataset è contato una sola volta, anche quando compare in più
            grafici o confronti.
          </p>
        </div>
        <span className="text-sm text-muted-foreground">
          {catalogStats.documentedStatusDatasets}/{catalogStats.totalDatasets}{" "}
          con stato documentato
        </span>
      </div>

      <details className="mt-2">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-primary hover:underline">
          Vedi distribuzione per tema, fonte e formato
        </summary>
        <dl className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <CatalogStat
            icon={<Database className="h-4 w-4" />}
            label="Dataset"
            value={catalogStats.totalDatasets}
          />
          <CatalogStat
            icon={<FileJson className="h-4 w-4" />}
            label="Famiglie"
            value={catalogStats.totalFamilies}
          />
          <CatalogStat
            icon={<Users className="h-4 w-4" />}
            label="Temi"
            value={catalogStats.publishedThemes}
          />
          <CatalogStat
            icon={<ExternalLink className="h-4 w-4" />}
            label="Fonti"
            value={catalogStats.totalSources}
          />
          <CatalogStat
            icon={<CalendarDays className="h-4 w-4" />}
            label="Copertura"
            value={catalogStats.temporalCoverage.label}
          />
          <CatalogStat
            icon={<CheckCircle2 className="h-4 w-4" />}
            label="Metadati"
            value={`${catalogStats.metadataCompletenessPct}%`}
          />
        </dl>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>
            {catalogStats.automatedDatasets} dataset con controlli automatici previsti
          </span>
          <span>
            {catalogStats.recentlyUpdated.length} con copia documentata negli ultimi{" "}
            {catalogStats.recentWindowDays} giorni
          </span>
          <span>
            {catalogStats.missingMetadataFields} campi dei metadati ancora da
            completare
          </span>
        </div>

        <div className="mt-3 grid gap-5 md:grid-cols-3">
          <DistributionBlock
            items={catalogStats.byTheme}
            title="Per tema"
            total={catalogStats.totalDatasets}
          />
          <DistributionBlock
            items={catalogStats.bySource}
            title="Per fonte"
            total={catalogStats.totalDatasets}
          />
          <DistributionBlock
            items={catalogStats.byFormat}
            title="Per formato"
            total={catalogStats.totalDatasets}
          />
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          La completezza indica quanti campi del catalogo sono compilati.
          Uno stesso dataset può offrire più formati. L’API è un servizio di
          consultazione, mentre CSV, JSON e GeoJSON sono file scaricabili.
        </p>
      </details>
    </section>
  );
}

function CatalogStat({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="py-2">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        {icon}
        {label}
      </dt>
      <dd className="mt-1 font-display text-xl font-bold tabular-nums text-foreground">
        {value}
      </dd>
    </div>
  );
}

function DistributionBlock({
  items,
  title,
  total,
}: {
  items: OpenDataCatalogDistributionItem[];
  title: string;
  total: number;
}) {
  return (
    <div>
      <h3 className="text-xs font-semibold text-muted-foreground">
        {title}
      </h3>
      <ul className="mt-2 space-y-2">
        {items.map((item) => {
          const percentage = total > 0 ? (item.count / total) * 100 : 0;
          return (
            <li key={item.id}>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-foreground">{item.label}</span>
                <span className="tabular-nums text-muted-foreground">
                  {item.count}
                </span>
              </div>
              <div
                aria-label={`${item.label}: ${item.count} dataset`}
                aria-valuemax={total}
                aria-valuemin={0}
                aria-valuenow={item.count}
                className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted"
                role="progressbar"
              >
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ThemeFilterButton({
  accessibleLabel,
  count,
  icon,
  isSelected,
  label,
  onSelect,
}: {
  accessibleLabel?: string;
  count: number;
  icon: ReactNode;
  isSelected: boolean;
  label: string;
  onSelect: () => void;
}) {
  return (
    <button
      aria-label={`${accessibleLabel ?? label}: ${count} dataset`}
      aria-pressed={isSelected}
      className="od-topic"
      onClick={onSelect}
      type="button"
    >
      <span className="od-symbol" aria-hidden="true">{icon}</span>
      <span>{label === "Mobilita" ? "Mobilità" : label}</span>
      <span className="od-amount">{count}</span>
    </button>
  );
}
