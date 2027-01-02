import { notificationDigest } from "./src/lib/notificationDigest";
import { gunzipSync } from "node:zlib";
import { zoneContext } from "./scripts/zone-context";
import { busPoints, nightPoints } from "./src/lib/spatial/atlasPoints";
import { getSpatialLayer } from "./src/lib/spatial/layerRegistry";
import { openDataPreviews } from "./open-data-previews";
import { municipalContractEvents } from "./src/lib/municipalContractEvents";
import { buildJourneys } from "./src/lib/buildJourneys";
import { contractSignals } from "./src/pages/contracts/contractEvidence";
import { alboSubjects, buildContractIndex, CONTRACT_INDEX_PATH, CONTRACT_NEWS_PATH } from "./src/lib/contractIndex";
import { existsSync, readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import supplierSnapshot from "./src/data/generated/incarichimetroAwards.json";
import canonicalSnapshot from "../../data/public/canonical/civic-snapshot.json";
import { publicStudies, index as studyIndex } from "./src/lib/evidenceSource";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

import {
  ALBO_DOCUMENT_PREFIX,
  alboDocumentServingFiles,
  pruneUnallowlistedAlboDocumentFiles,
  readVerifiedAlboDocument,
} from "./albo-document-serving";
import {
  buildStaticContractsDataset,
  STATIC_CONTRACTS_DATA_PATH,
  type AlboPublicSnapshot,
} from "./src/lib/staticContractsDataset";
import {
  buildCanonicalAlboCorpus,
  CANONICAL_ALBO_CORPUS_DATA_PATH,
} from "./src/lib/canonicalAlboCorpus";
import {
  JCITYGOV_ALBO_SNAPSHOT_PATH,
  parseJCityGovAlboSnapshot,
} from "./src/lib/jcitygovAlboSnapshot";
import { validateAnacBdncpSyncSnapshot } from "./src/lib/anacBdncpSync";
import { validateAnacAuthorityDiscoverySnapshot } from "./src/lib/anacAuthorityDiscovery";

import { LAMEZIA_AIR_TRAFFIC_DOWNLOAD } from "./src/data/lameziaAirTraffic";
import { LAMEZIA_AIR_TRAFFIC_DOWNLOAD_PATH } from "./src/data/lameziaAirTrafficDownloadPath";

function serialiseAirportDownload() {
  return `${JSON.stringify(LAMEZIA_AIR_TRAFFIC_DOWNLOAD)}\n`;
}

const rawPort = process.env.PORT ?? "8081";

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const signalsPath = "data/processed/contracts/segnali.json";
const notificationFeedPath = "data/aggiornamenti.json";
function monitorSignals({ register }: ReturnType<typeof readContractIndex>) {
  if (!register.observation) throw Error("Indice delle procedure mancante");
  return JSON.stringify(contractSignals(register.observation.journeys, register.refs, register.generatedAt));
}

const basePath = process.env.BASE_PATH ?? "/";
const repoRoot = path.resolve(import.meta.dirname, "..", "..");
const anacBdncpSnapshotPath = "data/public/contracts/anac-bdncp/latest.json";
const anacAuthoritySnapshotPath =
  "data/public/contracts/anac-authority/latest.json";
const repoPublicDataFiles = [
  "data/processed/territorio/lamezia_confine_comunale.geojson",
  "data/processed/territorio/istat_sezioni_censimento_lamezia.geojson",
  "data/processed/territorio/istat_sezioni_censimento_lamezia.metadata.json",
  "data/processed/territorio/istat_indicator_dictionary.json",
  "data/processed/territorio/beni_confiscati_lamezia.geojson",
  "data/processed/territorio/beni_confiscati_immobili.json",
  "data/processed/territorio/spatial_layer_manifest.json",
  "data/curated/territorio/beni_confiscati_lamezia_pilot.json",
];
const repoPublicDataAliases = [
  {
    publicPath: "data/curated/pnrr/lamezia-pnrr-projects.json",
    sourcePath: "data/public/canonical/pnrr.json",
  },
  {
    publicPath: "data/public/canonical/pnrr.json",
    sourcePath: "data/public/canonical/pnrr.json",
  },
  {
    publicPath: "data/public/canonical/civic-snapshot.json",
    sourcePath: "data/public/canonical/civic-snapshot.json",
  },
] as const;

function readValidatedCurrentAlboSnapshot(): string | null {
  const source = readRepoFile(JCITYGOV_ALBO_SNAPSHOT_PATH);
  if (!source) return null;
  let parsed: ReturnType<typeof parseJCityGovAlboSnapshot>;
  try {
    parsed = parseJCityGovAlboSnapshot(JSON.parse(source.toString("utf8")));
  } catch {
    parsed = null;
  }
  if (!parsed) {
    throw new Error("Invalid aggregate from the current municipal Albo");
  }
  return `${JSON.stringify(parsed)}
`;
}

// Project only the fields needed by the territorial map from the same
// snapshots as the specialist views. Do not ship the routing graph on toggle.
const atlasPointAssets = [
  {
    url: "/data/contesto-zone.json",
    read: () => zoneContext(
      JSON.parse(readFileSync(path.resolve(import.meta.dirname, "public/ciclabilita/accesso.json"), "utf8")).sections,
      JSON.parse(readFileSync(path.resolve(import.meta.dirname, "public/ciclabilita/confronto.json"), "utf8")).segments,
    ),
  },
  {
    url: getSpatialLayer("bus-stops")!.dataPath!,
    read: () => busPoints(JSON.parse(gunzipSync(readFileSync(
      path.resolve(import.meta.dirname, "public/data/mobilita/rete.json.gz"),
    )).toString("utf8"))),
  },
  {
    url: getSpatialLayer("night-priorities")!.dataPath!,
    read: () => nightPoints(JSON.parse(readFileSync(
      path.resolve(import.meta.dirname, "src/components/notte/tratti.json"), "utf8",
    ))),
  },
];

function repoPublicDataPlugin(): Plugin {
  return {
    name: "repo-public-data",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const requestPath = decodeURIComponent(
          request.url?.split("?")[0] ?? "",
        );
        const atlasAsset = atlasPointAssets.find((asset) => asset.url === requestPath);
        if (atlasAsset) {
          response.setHeader("Content-Type", "application/json");
          response.end(JSON.stringify(atlasAsset.read()));
          return;
        }
        const repoFile =
          repoPublicDataFiles.find(
            (candidate) => requestPath === `/${candidate}`,
          ) ?? null;
        const alias =
          repoPublicDataAliases.find(
            (candidate) => requestPath === `/${candidate.publicPath}`,
          ) ?? null;
        const relativePath =
          repoFile ??
          alias?.sourcePath ??
          (requestPath.startsWith(`/${ALBO_DOCUMENT_PREFIX}`) &&
          /\.pdf$/i.test(requestPath)
            ? requestPath.slice(1)
            : null);

        if (requestPath === `/${JCITYGOV_ALBO_SNAPSHOT_PATH}`) {
          const source = readValidatedCurrentAlboSnapshot();
          response.statusCode = source ? 200 : 404;
          response.setHeader("Cache-Control", "no-store");
          response.setHeader("Content-Type", "application/json; charset=utf-8");
          response.end(source ?? "null");
          return;
        }

        if (requestPath === `/${LAMEZIA_AIR_TRAFFIC_DOWNLOAD_PATH}`) {
          response.statusCode = 200;
          response.setHeader("Content-Type", "application/json; charset=utf-8");
          response.end(serialiseAirportDownload());
          return;
        }

        if (
          requestPath === `/${signalsPath}` ||
          requestPath === `/${CONTRACT_INDEX_PATH}` ||
          requestPath === `/${CONTRACT_NEWS_PATH}` ||
          requestPath === `/${notificationFeedPath}`
        ) {
          const contracts = readStaticContractsDataset();
          const index = readContractIndex(contracts);
          response.statusCode = 200;
          response.setHeader("Content-Type", "application/json; charset=utf-8");
          response.end(
            requestPath === `/${notificationFeedPath}`
              ? JSON.stringify(notificationDigest(index, contracts))
              : requestPath === `/${signalsPath}`
                ? monitorSignals(index)
                : JSON.stringify(
                    requestPath === `/${CONTRACT_NEWS_PATH}`
                      ? index.news
                      : index.register,
                  ),
          );
          return;
        }

        if (requestPath === `/${STATIC_CONTRACTS_DATA_PATH}`) {
          response.statusCode = 200;
          response.setHeader("Content-Type", "application/json; charset=utf-8");
          response.end(`${JSON.stringify(readStaticContractsDataset())}\n`);
          return;
        }

        if (requestPath === `/${CANONICAL_ALBO_CORPUS_DATA_PATH}`) {
          response.statusCode = 200;
          response.setHeader("Content-Type", "application/json; charset=utf-8");
          response.end(`${JSON.stringify(readCanonicalAlboCorpus())}\n`);
          return;
        }

        if (!relativePath || relativePath.includes("..")) {
          next();
          return;
        }

        const source = relativePath.startsWith(ALBO_DOCUMENT_PREFIX)
          ? readVerifiedAlboDocument(repoRoot, relativePath)
          : readRepoFile(relativePath);
        if (!source) {
          next();
          return;
        }

        response.statusCode = 200;
        response.setHeader(
          "Content-Type",
          contentTypeFor(alias?.publicPath ?? relativePath),
        );
        response.end(source);
      });
    },
    generateBundle() {
      for (const asset of atlasPointAssets) {
        this.emitFile({ type: "asset", fileName: asset.url.slice(1), source: JSON.stringify(asset.read()) });
      }
      for (const relativePath of [
        ...repoPublicDataFiles,
        ...alboDocumentServingFiles(repoRoot),
      ]) {
        const source = relativePath.startsWith(ALBO_DOCUMENT_PREFIX)
          ? readVerifiedAlboDocument(repoRoot, relativePath)
          : readRepoFile(relativePath);
        if (!source) {
          if (relativePath.startsWith(ALBO_DOCUMENT_PREFIX)) {
            throw new Error(
              `Allow-listed Albo PDF is missing or has an invalid digest: ${relativePath}`,
            );
          }
          continue;
        }

        this.emitFile({
          type: "asset",
          fileName: relativePath,
          source,
        });
      }

      const currentAlboSnapshot = readValidatedCurrentAlboSnapshot();
      if (currentAlboSnapshot) {
        this.emitFile({
          type: "asset",
          fileName: JCITYGOV_ALBO_SNAPSHOT_PATH,
          source: currentAlboSnapshot,
        });
      }

      for (const alias of repoPublicDataAliases) {
        const source = readRepoFile(alias.sourcePath);
        if (!source) {
          throw new Error(
            `Public data distribution source is missing: ${alias.sourcePath}`,
          );
        }
        this.emitFile({
          type: "asset",
          fileName: alias.publicPath,
          source,
        });
      }

      this.emitFile({
        type: "asset",
        fileName: CANONICAL_ALBO_CORPUS_DATA_PATH,
        source: `${JSON.stringify(readCanonicalAlboCorpus())}\n`,
      });

      const contracts = readStaticContractsDataset();
      const index = readContractIndex(contracts);
      this.emitFile({ type: "asset", fileName: signalsPath, source: monitorSignals(index) });
      this.emitFile({ type: "asset", fileName: CONTRACT_INDEX_PATH, source: JSON.stringify(index.register) });
      this.emitFile({ type: "asset", fileName: CONTRACT_NEWS_PATH, source: JSON.stringify(index.news) });
      this.emitFile({
        type: "asset",
        fileName: notificationFeedPath,
        source: `${JSON.stringify(notificationDigest(index, contracts))}\n`,
      });
      this.emitFile({
        type: "asset",
        fileName: STATIC_CONTRACTS_DATA_PATH,
        source: `${JSON.stringify(contracts)}\n`,
      });

      this.emitFile({
        type: "asset",
        fileName: LAMEZIA_AIR_TRAFFIC_DOWNLOAD_PATH,
        source: serialiseAirportDownload(),
      });
    },
    writeBundle(outputOptions) {
      const outputDir = outputOptions.dir
        ? path.resolve(outputOptions.dir)
        : path.resolve(import.meta.dirname, "dist/public");
      pruneUnallowlistedAlboDocumentFiles(repoRoot, outputDir);
    },
  };
}

function readRepoFile(relativePath: string): Buffer | null {
  if (relativePath === "data/public/canonical/pnrr.json")
    return Buffer.from(`${JSON.stringify(canonicalSnapshot.pnrr)}\n`);
  const sourcePath = path.join(repoRoot, relativePath);
  return existsSync(sourcePath) ? readFileSync(sourcePath) : null;
}

function readAlboSnapshot(): AlboPublicSnapshot {
  return canonicalSnapshot.albo as unknown as AlboPublicSnapshot;
}

function readCanonicalAlboCorpus() {
  return buildCanonicalAlboCorpus(readAlboSnapshot());
}

function readContractIndex(contracts: ReturnType<typeof readStaticContractsDataset>) {
  const snapshot = (name:string) => JSON.parse(readFileSync(path.join(repoRoot,"data/public/contracts",name,"latest.json"),"utf8"));
  const details = validateAnacBdncpSyncSnapshot(snapshot("anac-bdncp")).cigDetails;
  const observation = buildJourneys(contracts, snapshot("anac-awards"), snapshot("anac-execution"), details);
  const albo = (name:string) => JSON.parse(readFileSync(path.join(repoRoot,"data/public/albo",name),"utf8"));
  const subjects = alboSubjects(albo("registro.json").records, albo("registro-voci.json").argomenti);
  return buildContractIndex(contracts, observation, details, supplierSnapshot.records, subjects);
}

function readStaticContractsDataset() {
  const snapshot = readAlboSnapshot();
  const anacSource = readRepoFile(anacBdncpSnapshotPath);
  if (!anacSource) {
    throw new Error(
      `ANAC/BDNCP snapshot is required to build contracts: ${anacBdncpSnapshotPath}`,
    );
  }
  const authoritySource = readRepoFile(anacAuthoritySnapshotPath);
  if (!authoritySource) {
    throw new Error(
      `ANAC authority snapshot is required to build contracts: ${anacAuthoritySnapshotPath}`,
    );
  }

  let anacSnapshot;
  let authoritySnapshot;
  try {
    anacSnapshot = validateAnacBdncpSyncSnapshot(
      JSON.parse(anacSource.toString("utf8")),
    );
  } catch (error) {
    throw new Error(
      `ANAC/BDNCP snapshot is not valid: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }
  try {
    authoritySnapshot = validateAnacAuthorityDiscoverySnapshot(
      JSON.parse(authoritySource.toString("utf8")),
    );
  } catch (error) {
    throw new Error(
      `ANAC authority snapshot is not valid: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }

  return buildStaticContractsDataset(snapshot, anacSnapshot, authoritySnapshot, municipalContractEvents(snapshot));
}

function contentTypeFor(filePath: string) {
  if (filePath.endsWith(".pdf")) return "application/pdf";
  return filePath.endsWith(".geojson")
    ? "application/geo+json; charset=utf-8"
    : "application/json; charset=utf-8";
}

// Keep study citations, history and detailed evaluations off the first page.
// Vite fingerprints the files and resolves their URLs against the active base.
function evidenceDirectoryPlugin(): Plugin {
  const source = path.resolve(import.meta.dirname, "src/lib/evidenceSource.ts");
  return {
    name: "civic-study-directory",
    apply: "build",
    load(id) {
      if (id !== source) return;
      const resources = publicStudies.map((study) => {
        const reference = this.emitFile({
          type: "asset",
          name: "intervento.json",
          source: JSON.stringify(study),
        });
        return `[${JSON.stringify(study.id)}, import.meta.ROLLUP_FILE_URL_${reference}]`;
      });
      return `export const index = ${JSON.stringify(studyIndex)};
        export const resources = new Map([${resources.join(",")}]);
        export const localStudy = () => null;`;
    },
  };
}

export default defineConfig({
  base: basePath,
  plugins: [
    openDataPreviews(),
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    repoPublicDataPlugin(),
    evidenceDirectoryPlugin(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(
        import.meta.dirname,
        "..",
        "..",
        "attached_assets",
      ),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    sourcemap: false,
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
