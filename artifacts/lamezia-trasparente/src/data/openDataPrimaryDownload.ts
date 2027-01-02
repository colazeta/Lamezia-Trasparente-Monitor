import { withPublicBasePath } from "@/lib/publicBasePath";
import istatResidents from "./generated/lameziaIstatResidentsReference.json";
import istatResidentsUrl from "./generated/lameziaIstatResidentsReference.json?url&no-inline";
import { LAMEZIA_AIR_TRAFFIC_DOWNLOAD_PATH } from "./lameziaAirTrafficDownloadPath";
import climateDataUrl from "./generated/lameziaClimateDaily.json?url&no-inline";
import familiesChildrenDataUrl from "./generated/lameziaFamiliesChildren.json?url&no-inline";
import foreignResidentsDataUrl from "./generated/lameziaForeignResidentsAgeSex.json?url&no-inline";
import foreignMunicipal from "./generated/lameziaForeignResidentsAgeSex.json";
import householdCompositionDataUrl from "../../../api-server/src/data/lameziaHouseholdComposition2023.json?url&no-inline";
import type {
  OpenDataDatasetFormat,
  OpenDataThemeDataset,
} from "@/data/openDataDatasetRegistry";

export interface OpenDataPrimaryDownload {
  url: string;
  downloadName: string;
  format: OpenDataDatasetFormat;
  scope?: string;
}

// Only the annual totals in this extract are available even without a backend.
// Their coverage differs from the longer series served by the demographic API.
const residentYears = istatResidents.observations.map(({ year }) => year);
const SPECIALIST_DOWNLOADS: Record<string, OpenDataPrimaryDownload> = {
  "lamezia-climate-daily": {
    url: climateDataUrl,
    downloadName: "lamezia-clima-giornaliero.json",
    format: "JSON",
  },
  "lamezia-air-traffic-monthly": {
    url: `${import.meta.env.BASE_URL}${LAMEZIA_AIR_TRAFFIC_DOWNLOAD_PATH}`,
    downloadName: "lamezia-traffico-aeroportuale-mensile.json",
    format: "JSON",
  },
  "lamezia-demographic-trend": {
    url: istatResidentsUrl,
    downloadName: "lamezia-popolazione-residente.json",
    format: "JSON",
    scope: `Residenti al 1° gennaio · estratto ISTAT ${Math.min(...residentYears)}–${Math.max(...residentYears)}`,
  },
  "lamezia-household-composition-2023": {
    url: householdCompositionDataUrl,
    downloadName: "lamezia-famiglie-componenti-2023.json",
    format: "JSON",
  },
  "lamezia-foreign-residents-age-sex": {
    url: foreignResidentsDataUrl,
    downloadName: "lamezia-stranieri-eta-sesso.json",
    format: "JSON",
    scope: `Comune · ${foreignMunicipal.metadata.latest_year}`,
  },
  "lamezia-families-children": {
    url: familiesChildrenDataUrl,
    downloadName: "lamezia-famiglie-numero-figli.json",
    format: "JSON",
  },
};

// Paths in the repository registry are relative to the public site root.
// Vite asset imports and external URLs already include their own base.
export function resolveOpenDataDistributionUrl(url: string) {
  return url.startsWith("/data/") || url.startsWith("/ricerca/")
    ? withPublicBasePath(url as `/${string}`)
    : url;
}

export function researchFile(id: string, format: "csv" | "zip" | "xlsx") {
  return withPublicBasePath(`/ricerca/${id}/${id}.${format}`);
}

export function getOpenDataDownloads(
  dataset: OpenDataThemeDataset,
): OpenDataPrimaryDownload[] {
  if (dataset.distributions?.length) {
    return dataset.distributions
      .filter((file) => !file.metadataOnly)
      .map((distribution) => ({
        url: resolveOpenDataDistributionUrl(distribution.url),
        downloadName:
          distribution.downloadName ??
          `${dataset.id}.${extensionFor(distribution.format)}`,
        format: distribution.format,
      }));
  }

  const download = SPECIALIST_DOWNLOADS[dataset.id];
  if (download && dataset.formats.includes("ZIP")) {
    return [download, ...(["CSV", "XLSX", "ZIP"] as const).map((format) => {
      const ext = format.toLowerCase() as "csv" | "xlsx" | "zip";
      return { url: researchFile(dataset.id, ext), downloadName: dataset.id + "." + ext,
        format, scope: download.scope };
    })];
  }
  return download ? [download] : [];
}

export function getOpenDataPrimaryDownload(
  dataset: OpenDataThemeDataset,
): OpenDataPrimaryDownload | null {
  return getOpenDataDownloads(dataset)[0] ?? null;
}

function extensionFor(format: OpenDataDatasetFormat) {
  if (format === "GeoJSON") return "geojson";
  if (format === "CSV") return "csv";
  return "json";
}
