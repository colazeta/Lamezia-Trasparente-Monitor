import { execFile, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { once } from "node:events";
import {
  mkdir,
  mkdtemp,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { validateAnacAuthorityDiscoverySnapshot } from "../../artifacts/lamezia-trasparente/src/lib/anacAuthorityDiscovery";
import { validateAnacBdncpSyncSnapshot } from "../../artifacts/lamezia-trasparente/src/lib/anacBdncpSync";
import { municipalContractEvents } from "../../artifacts/lamezia-trasparente/src/lib/municipalContractEvents";
import { buildStaticContractsDataset } from "../../artifacts/lamezia-trasparente/src/lib/staticContractsDataset";
import type { AnacAwardsSnapshot } from "./anacAwards";
import {
  catalog,
  executionSources,
  reconcileExecution,
  scanExecutionCsv,
  type Archive,
  type Evidence,
} from "./anacExecution";

const root = resolve(import.meta.dirname, "../../data/public");
const output = join(root, "contracts/anac-execution");
const latest = join(output, "latest.json");
const read = async (path: string) =>
  JSON.parse(await readFile(join(root, path), "utf8"));

async function download(url: string, limit: number) {
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(240000),
  });
  if (
    !response.ok ||
    !response.body ||
    Number(response.headers.get("content-length")) > limit
  )
    throw Error(
      "ANAC resource unavailable or too large: " +
        url +
        " (" +
        response.status +
        ")",
    );
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = response.body.getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw Error("ANAC download exceeded limit: " + url);
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

async function scan(
  source: Archive,
  dir: string,
  tracked: Set<string>,
  asOf: string,
) {
  const file = join(dir, source.member + ".zip");
  const body = await download(source.url, 100_000_000);
  const sha256 = createHash("sha256").update(body).digest("hex");
  await writeFile(file, body, { flag: "wx", mode: 0o600 });
  const entries = await promisify(execFile)("unzip", ["-Z1", file]);
  if (entries.stdout.trim() !== source.member)
    throw Error("Unexpected ZIP contents: " + source.url);
  // No files are extracted. A nonzero unzip exit (including CRC failure)
  // invalidates this entire run, even if some matching rows were readable.
  const child = spawn("unzip", ["-p", file, source.member], {
    stdio: ["ignore", "pipe", "ignore"],
    timeout: 180000,
  });
  const closed = once(child, "close");
  try {
    const result = await scanExecutionCsv(
      source,
      child.stdout.setEncoding("utf8"),
      tracked,
      asOf,
    );
    if ((await closed)[0] !== 0) throw Error("Invalid ZIP: " + source.url);
    return {
      archive: { url: source.url, sha256, rows: result.rows },
      records: result.records,
    };
  } finally {
    if (child.exitCode === null) child.kill();
    await closed;
    await rm(file, { force: true });
  }
}

async function main() {
  const asOf = new Date().toISOString().slice(0, 10);
  const authority = validateAnacAuthorityDiscoverySnapshot(
    await read("contracts/anac-authority/latest.json"),
  );
  const awards: AnacAwardsSnapshot = await read(
    "contracts/anac-awards/latest.json",
  );
  if (
    awards.schemaVersion !== "anac-awards.v1" ||
    !awards.records.length ||
    new Set(awards.records.map((a) => a.cig)).size !== awards.records.length
  )
    throw Error("Invalid ANAC award snapshot");
  const awardDates = new Map(
    awards.records.flatMap((a) =>
      a.awardDate ? [[a.cig, a.awardDate] as const] : [],
    ),
  );
  const { albo } = await read("canonical/civic-snapshot.json");
  const contracts = buildStaticContractsDataset(
    albo,
    validateAnacBdncpSyncSnapshot(
      await read("contracts/anac-bdncp/latest.json"),
    ),
    authority,
    municipalContractEvents(albo),
  );
  const tracked = new Set(
    contracts.contracts.flatMap(({ cig }) =>
      cig && /^[A-Z0-9]{10}$/.test(cig) ? [cig] : [],
    ),
  );
  if (!tracked.size || authority.targetAuthority.taxId !== "00301390795")
    throw Error("Invalid municipal perimeter");
  const previous = await readFile(latest, "utf8").catch(
    (err: NodeJS.ErrnoException) => {
      if (err.code !== "ENOENT") throw err;
      return null;
    },
  );
  const sources = executionSources(
    JSON.parse((await download(catalog, 12_000_000)).toString("utf8")),
    asOf,
  );
  const dir = await mkdtemp(join(tmpdir(), "lt-anac-execution-"));
  const scanned: Awaited<ReturnType<typeof scan>>[] = [];
  try {
    for (let i = 0; i < sources.length; i += 4) {
      const batch = await Promise.allSettled(
        sources.slice(i, i + 4).map((s) => scan(s, dir, tracked, asOf)),
      );
      for (const entry of batch) {
        if (entry.status === "rejected") throw entry.reason;
        scanned.push(entry.value);
      }
      console.log("ANAC archives checked", scanned.length, "/", sources.length);
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }

  const { records, withheld, withheldCigs } = reconcileExecution(
    scanned.flatMap((x) => x.records),
    awardDates,
  );
  const cancelled = new Set(
    [...authority.records, ...awards.records]
      .filter((x) =>
        /ANNULLAT|REVOCAT|DESERT|NON AGGIUDICAT/i.test(x.outcome ?? ""),
      )
      .map((x) => x.cig),
  );
  if (!records.length || records.some((e) => cancelled.has(e.cig)))
    throw Error(
      "No execution observations or conflict with ANAC outcome. Review required.",
    );
  const snapshot = {
    schemaVersion: "anac-execution.v1",
    generatedAt: new Date().toISOString(),
    source: {
      publisher: "ANAC",
      catalogUrl: catalog,
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      transformation:
        "Selezione dei CIG del registro e delle sole date documentate, con deduplicazione.",
    },
    trackedCigs: tracked.size,
    archives: scanned.map((x) => x.archive),
    withheld,
    withheldCigs,
    records,
    limitations: [
      "Copertura parziale. Le date riguardano il CIG e non identificano necessariamente lo stesso contratto esecutivo.",
      "Le date mancanti non indicano inattività o omissioni. Le date discordanti trattenute richiedono verifica.",
      "Lo stato di avanzamento non prova un pagamento. La data del certificato non ne attesta l'esito.",
    ],
  };
  if (previous) {
    const old = JSON.parse(previous);
    if (
      old.archives.some(
        (a: { url: string }) => !snapshot.archives.some((b) => a.url === b.url),
      ) ||
      old.records.some(
        (e: Evidence) =>
          !records.some(
            (r) => r.cig === e.cig && r.kind === e.kind && r.date === e.date,
          ),
      )
    )
      throw Error(
        "Previously documented archive or evidence missing. Review before replacement.",
      );
    if (
      JSON.stringify({ ...snapshot, generatedAt: old.generatedAt }) ===
      JSON.stringify(old)
    )
      return;
  }
  await mkdir(output, { recursive: true });
  const file = join(output, "snapshot-" + process.pid + ".tmp");
  await writeFile(file, JSON.stringify(snapshot, null, 2) + "\n", {
    flag: "wx",
  });
  await rename(file, latest);
  console.log(
    "ANAC execution observations",
    records.length,
    "CIG",
    new Set(records.map((e) => e.cig)).size,
  );
}

await main();
