import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const runFixture = (callback) => {
  const dir = mkdtempSync(join(tmpdir(), "lamezia-climate-cutoff-"));
  try {
    const script = join(dir, "scripts/build-lamezia-climate-data.mjs");
    mkdirSync(join(dir, "scripts/climate"), { recursive: true });
    copyFileSync(new URL("../build-lamezia-climate-data.mjs", import.meta.url), script);
    copyFileSync(new URL("./lameziaClimateCore.mjs", import.meta.url),
      join(dir, "scripts/climate/lameziaClimateCore.mjs"));
    const generated = join(dir, "artifacts/lamezia-trasparente/src/data/generated");
    mkdirSync(generated, { recursive: true });
    const data = join(generated, "lameziaClimateDaily.json");
    const meta = join(generated, "lameziaClimateDaily.metadata.json");
    const originalMeta = {
      schema_version: 1, dataset_id: "lamezia-climate-daily", latest_data_point: "2026-12-04",
      record_count: 2, generated_at: "2026-12-05T08:30:00Z", source_url: "archive-fixture",
    };
    writeFileSync(meta, JSON.stringify(originalMeta));
    writeFileSync(data, JSON.stringify({
      metadata: {
        generated_at: originalMeta.generated_at, latest_complete_date: originalMeta.latest_data_point,
        source_url: originalMeta.source_url, source_recent_url: "forecast-fixture",
        source_recent_request_count: 1,
      },
      daily: ["2026-12-03", "2026-12-04"].map(date => ({
        date, tMean: 10, tMin: 5, tMax: 15, precipitation: 0,
      })),
    }));
    const mock = join(dir, "mock-source.mjs");
    writeFileSync(mock, `globalThis.fetch = async (input) => {
      if (!process.env.FIXTURE_SOURCE_DAY) throw new Error("Unexpected source fetch");
      const date = new URL(input).searchParams.get("end_date");
      if (date !== process.env.FIXTURE_SOURCE_DAY) throw new Error("Wrong fixture range");
      return Response.json({daily: {time: [date], temperature_2m_mean: [11],
        temperature_2m_min: [7], temperature_2m_max: [14], precipitation_sum: [0]}});
    };\n`);
    const run = (requestedEnd, sourceDay = "") => execFileSync(process.execPath,
      ["--import", mock, script], { encoding: "utf8", stdio: "pipe", env: {
        ...process.env, LAMEZIA_CLIMATE_START_DATE: "2026-12-03",
        LAMEZIA_CLIMATE_END_DATE: requestedEnd, LAMEZIA_CLIMATE_FULL_REFRESH: "0",
        FIXTURE_SOURCE_DAY: sourceDay,
      } });
    callback({ data, meta, run });
  } finally { rmSync(dir, { recursive: true, force: true }); }
};

test("an already covered day preserves both files and does not check the source", () => runFixture(
  ({ data, meta, run }) => {
    const before = [data, meta].map(file => readFileSync(file, "utf8"));
    assert.match(run("2026-12-04"), /retained unchanged without contacting the source/);
    assert.deepEqual([data, meta].map(file => readFileSync(file, "utf8")), before);
  },
));

test("an inconsistent existing sidecar is reported and not rewritten", () => runFixture(
  ({ data, meta, run }) => {
    writeFileSync(meta, "{}");
    const before = [data, meta].map(file => readFileSync(file, "utf8"));
    assert.throws(() => run("2026-12-04"), error => /snapshot or metadata is inconsistent/.test(error.stderr));
    assert.deepEqual([data, meta].map(file => readFileSync(file, "utf8")), before);
  },
));

test("a genuinely new complete day still builds both files", () => runFixture(
  ({ data, meta, run }) => {
    assert.match(run("2026-12-05", "2026-12-05"), /Wrote 3 daily climate records/);
    const result = JSON.parse(readFileSync(data, "utf8"));
    const updated = JSON.parse(readFileSync(meta, "utf8"));
    assert.equal(result.daily.at(-1).date, "2026-12-05");
    assert.equal(result.metadata.source_archive_request_count, 1);
    assert.equal(updated.latest_data_point, "2026-12-05");
    assert.equal(updated.generated_at, result.metadata.generated_at);
  },
));
