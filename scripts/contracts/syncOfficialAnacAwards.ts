import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  open,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { validateAnacBdncpSyncSnapshot } from "../../artifacts/lamezia-trasparente/src/lib/anacBdncpSync";
import { municipalContractEvents } from "../../artifacts/lamezia-trasparente/src/lib/municipalContractEvents";
import {
  buildStaticContractsDataset,
  type AlboPublicSnapshot,
} from "../../artifacts/lamezia-trasparente/src/lib/staticContractsDataset";
import { ANAC_CKAN_PACKAGE_SHOW_URL } from "./anacCkanDiscovery";
import {
  LAMEZIA_CONTRACTING_AUTHORITY_TAX_ID,
  validateAnacAuthorityDiscoverySnapshot,
} from "../../artifacts/lamezia-trasparente/src/lib/anacAuthorityDiscovery";
import {
  ANAC_AWARDS_BASE,
  buildAnacAwardsSnapshot,
  mergeAwardsArchives,
  sameAwardsContent,
  selectAwardsArchives,
  type AnacAwardsSnapshot,
  type AnacAwardArchive,
  type ParsedAnacAwardsCsv,
} from "./anacAwards";
import { AnacAwardsCsvMatcher } from "./anacAwardsStreaming";

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(import.meta.dirname, "..", "..");
const civicSnapshotPath = path.join(
  repoRoot,
  "data/public/canonical/civic-snapshot.json",
);
const procurementPath = path.join(
  repoRoot,
  "data/public/contracts/anac-bdncp/latest.json",
);
const outputPath = path.join(
  repoRoot,
  "data/public/contracts/anac-awards/latest.json",
);
const authorityPath = path.join(
  repoRoot,
  "data/public/contracts/anac-authority/latest.json",
);
const nationalCatalogue =
  "https://dati.gov.it/opendata/api/3/action/package_show";
const maxArchiveBytes = 1_000_000_000;
const maxCkanBytes = 5 * 1024 * 1024;
const userAgent =
  "Mozilla/5.0 (compatible; Lamezia-Trasparente-Monitor/1.0; +https://lamezia-trasparente.pages.dev/metodologia)";

async function main(): Promise<void> {
  const acquiredAt = new Date().toISOString();
  const procurement = validateAnacBdncpSyncSnapshot(
    JSON.parse(await readFile(procurementPath, "utf8")) as unknown,
  );
  const authority = validateAnacAuthorityDiscoverySnapshot(
    JSON.parse(await readFile(authorityPath, "utf8")) as unknown,
  );
  if (
    authority.targetAuthority.taxId !== LAMEZIA_CONTRACTING_AUTHORITY_TAX_ID
  ) {
    throw new Error("Unexpected contracting authority");
  }
  // A new Albo CIG may predate the next BDNCP cache refresh.
  const { albo } = JSON.parse(await readFile(civicSnapshotPath, "utf8")) as {
    albo: AlboPublicSnapshot;
  };
  const contracts = buildStaticContractsDataset(
    albo,
    procurement,
    authority,
    municipalContractEvents(albo),
  );
  const tracked = new Set(
    contracts.contracts.flatMap(({ cig }) =>
      cig && /^[A-Z0-9]{10}$/.test(cig) ? [cig] : [],
    ),
  );
  if (!tracked.size) throw new Error("Empty municipal perimeter");
  const urls = await discoverAwardsArchives();
  const tempDirectory = await mkdtemp(
    path.join(tmpdir(), "lamezia-anac-awards-"),
  );
  const archivePath = path.join(tempDirectory, "aggiudicazioni_csv.zip");
  try {
    const consultedArchives: AnacAwardArchive[] = [];
    const scans: ParsedAnacAwardsCsv[] = [];
    for (const url of urls) {
      const sha256 = await downloadArchive(url, archivePath);
      const scan = await parseArchive(archivePath, tracked, url, acquiredAt);
      scans.push(scan);
      consultedArchives.push({
        url,
        sha256,
        recordsScanned: scan.recordsScanned,
        matchedCigs: scan.records.length,
      });
      console.log(
        `ANAC ${path.basename(url)}: ${scan.recordsScanned} righe, ${scan.records.length} CIG locali.`,
      );
    }
    const snapshot = buildAnacAwardsSnapshot({
      generatedAt: acquiredAt,
      trackedCigs: [...tracked],
      archiveUrl: ANAC_AWARDS_BASE,
      parsed: mergeAwardsArchives(scans),
      consultedArchives,
    });
    const previous = await readFile(outputPath, "utf8").catch(
      (error: NodeJS.ErrnoException) => {
        if (error.code !== "ENOENT") throw error;
        return null;
      },
    );
    if (previous) {
      const prior: AnacAwardsSnapshot = JSON.parse(previous);
      // A stale catalogue may drop a delta but still match the CIG on an older
      // baseline. Never silently roll back to those earlier field values.
      const priorBase = prior.consultedArchives?.find(
        (item) => item.url === ANAC_AWARDS_BASE,
      );
      if (
        priorBase?.sha256 === consultedArchives[0].sha256 &&
        prior.consultedArchives.some((archive) => !urls.includes(archive.url))
      ) {
        throw new Error(
          "Previously published ANAC updates missing from catalogue",
        );
      }
      const fresh = new Set(snapshot.records.map((record) => record.cig));
      if (
        prior.records.some(
          (record) => tracked.has(record.cig) && !fresh.has(record.cig),
        )
      ) {
        throw new Error(
          "Previous ANAC awards missing from the new extract, review required",
        );
      }
      if (sameAwardsContent(prior, snapshot)) {
        console.log("ANAC Aggiudicazioni: estratto invariato.");
        return;
      }
    }
    await writeJsonAtomically(outputPath, snapshot);
    console.log(
      `ANAC Aggiudicazioni: ${snapshot.records.length}/${tracked.size} CIG locali collegati, ${snapshot.recordsScanned} righe consultate.`,
    );
  } finally {
    await rm(tempDirectory, { recursive: true, force: true });
  }
}

async function discoverAwardsArchives(): Promise<string[]> {
  for (const api of [ANAC_CKAN_PACKAGE_SHOW_URL, nationalCatalogue]) {
    const url = new URL(api);
    url.searchParams.set("id", "aggiudicazioni");
    try {
      const response = await fetch(url, {
        headers: { Accept: "application/json", "User-Agent": userAgent },
        signal: AbortSignal.timeout(20_000),
      });
      const endpoint = new URL(response.url);
      if (
        !response.ok ||
        endpoint.protocol !== "https:" ||
        ![url.hostname, "www.dati.gov.it"].includes(endpoint.hostname) ||
        Number(response.headers.get("content-length")) > maxCkanBytes
      ) {
        await response.body?.cancel();
        continue;
      }
      const text = await response.text();
      if (Buffer.byteLength(text, "utf8") > maxCkanBytes) continue;
      const urls = selectAwardsArchives(JSON.parse(text));
      if (urls.length) return urls;
    } catch {
      console.warn(
        `ANAC Aggiudicazioni: catalogo ${url.hostname} non disponibile.`,
      );
    }
  }
  // An isolated base extract would omit all subsequent updates.
  throw new Error(
    "No usable ANAC Aggiudicazioni catalogue, retaining previous extract",
  );
}

async function downloadArchive(
  url: string,
  destination: string,
): Promise<string> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/zip, application/octet-stream;q=0.9, */*;q=0.1",
      "User-Agent": userAgent,
    },
    signal: AbortSignal.timeout(600_000),
  });
  if (!response.ok || !response.body)
    throw new Error(
      `ANAC Aggiudicazioni download failed: HTTP ${response.status}`,
    );
  if (response.url !== url) throw new Error("Unexpected ANAC archive redirect");
  const declared = Number(response.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxArchiveBytes) {
    await response.body.cancel();
    throw new Error("ANAC Aggiudicazioni archive exceeds size cap");
  }
  const file = await open(destination, "w");
  const reader = response.body.getReader();
  const digest = createHash("sha256");
  let bytes = 0;
  let signature = Buffer.alloc(0);
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const buffer = Buffer.from(value);
      bytes += buffer.length;
      if (bytes > maxArchiveBytes)
        throw new Error("ANAC Aggiudicazioni archive exceeds size cap");
      if (signature.length < 4)
        signature = Buffer.concat([signature, buffer]).subarray(0, 4);
      digest.update(buffer);
      await file.writeFile(buffer);
    }
  } finally {
    reader.releaseLock();
    await file.close();
  }
  if (signature.length < 2 || signature[0] !== 0x50 || signature[1] !== 0x4b)
    throw new Error("ANAC Aggiudicazioni response is not a ZIP archive");
  return digest.digest("hex");
}

async function parseArchive(
  archivePath: string,
  trackedCigs: ReadonlySet<string>,
  url: string,
  acquiredAt: string,
) {
  const { stdout } = await execFileAsync("unzip", ["-Z1", archivePath], {
    maxBuffer: 2 * 1024 * 1024,
    encoding: "utf8",
  });
  const csvEntries = stdout
    .split(/\r?\n/u)
    .map((entry) => entry.trim())
    .filter(
      (entry) =>
        entry && !entry.startsWith("__MACOSX/") && /\.csv$/iu.test(entry),
    );
  if (
    csvEntries.length !== 1 ||
    csvEntries[0] !== path.basename(url).replace(/\.zip$/u, ".csv")
  ) {
    throw new Error("Unexpected ANAC Aggiudicazioni ZIP entries");
  }
  const csvEntry = csvEntries[0];
  const matcher = new AnacAwardsCsvMatcher(
    trackedCigs,
    { url, acquiredAt },
    true,
  );
  const decoder = new TextDecoder("utf-8", { fatal: true });
  await new Promise<void>((resolve, reject) => {
    const child = spawn("unzip", ["-p", archivePath, csvEntry], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stderr = "";
    let expanded = 0;
    child.stdout.on("data", (chunk: Buffer) => {
      try {
        expanded += chunk.length;
        if (expanded > 2_000_000_000)
          throw new Error("ANAC Aggiudicazioni CSV exceeds size cap");
        matcher.push(decoder.decode(chunk, { stream: true }));
      } catch (error) {
        child.kill("SIGKILL");
        reject(error);
      }
    });
    child.stderr.on("data", (chunk: Buffer) => {
      if (stderr.length < 4096) stderr += chunk.toString("utf8");
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`unzip exited with ${code}: ${stderr.slice(0, 200)}`));
        return;
      }
      try {
        matcher.push(decoder.decode());
        resolve();
      } catch (error) {
        reject(error);
      }
    });
  });
  return matcher.finish();
}

async function writeJsonAtomically(
  filePath: string,
  value: unknown,
): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  const temporaryPath = `${filePath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temporaryPath, filePath);
}

await main();
