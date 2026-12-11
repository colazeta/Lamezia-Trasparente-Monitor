import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const runFixture = (callback, start = "2026-12-03") => {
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
      record_count: (Date.parse("2026-12-04") - Date.parse(start)) / 86_400_000 + 1, generated_at: "2026-12-05T08:30:00Z", source_url: "archive-fixture",
    };
    writeFileSync(meta, JSON.stringify(originalMeta));
    writeFileSync(data, JSON.stringify({
      metadata: {
        generated_at: originalMeta.generated_at, latest_complete_date: originalMeta.latest_data_point,
        source_url: originalMeta.source_url, source_recent_url: "forecast-fixture",
        source_recent_request_count: 1, source_recent_fetch_start_date: "2026-12-03",
      },
      daily: Array.from({ length: originalMeta.record_count }, (_, i) =>
        new Date(Date.parse(start) + i * 86_400_000).toISOString().slice(0, 10)).map(date => ({
        date, tMean: 10, tMin: 5, tMax: 15, precipitation: 0,
      })),
    }));
    const mock = join(dir, "mock-source.mjs");
    writeFileSync(mock, `globalThis.fetch = async (input) => {
      const url = new URL(input);
      const date = url.searchParams.get("end_date");
      if (process.env.FIXTURE_RECONCILIATION && date === "2026-11-29") {
        if (url.hostname !== "archive-api.open-meteo.com" || url.searchParams.get("start_date") !== "2026-11-24" || url.searchParams.get("models") !== "era5_seamless") throw new Error("Unsafe archive range");
        if (process.env.FIXTURE_RECONCILIATION === "denied") return Response.json({}, {status: 503});
        const time = Array.from({length: 6}, (_, i) => "2026-11-" + (24+i));
        const values = v => time.map(() => v);
        const temperature_2m_mean = values(10);
        if (process.env.FIXTURE_RECONCILIATION === "changed") temperature_2m_mean[5] = 11;
        if (process.env.FIXTURE_RECONCILIATION === "incomplete") time[5] = "2026-11-28";
        return Response.json({daily: {time, temperature_2m_mean, temperature_2m_min: values(5),
          temperature_2m_max: values(15), precipitation_sum: values(0)}});
      }
      if (!process.env.FIXTURE_SOURCE_DAY) throw new Error("Unexpected source fetch");
      if (date !== process.env.FIXTURE_SOURCE_DAY) throw new Error("Wrong fixture range");
      const mode = process.env.FIXTURE_RECONCILIATION;
      const isArchive = url.hostname === "archive-api.open-meteo.com";
      const rainfall = mode === "missing-rain" || (mode === "forecast-fallback" && isArchive) ? null
        : mode === "negative-rain" ? -1 : 0;
      const mean = mode === "invalid-temperature-order" ? 16 : 11;
      if (mode === "empty-day") return Response.json({daily: {time: []}});
      return Response.json({daily: {time: [date], temperature_2m_mean: [mean],
        temperature_2m_min: [7], temperature_2m_max: [14], precipitation_sum: [rainfall]}});
    };\n`);
    const run = (requestedEnd, sourceDay = "", mode = "") => execFileSync(process.execPath,
      ["--import", mock, script], { encoding: "utf8", stdio: "pipe", env: {
        ...process.env, LAMEZIA_CLIMATE_START_DATE: start,
        LAMEZIA_CLIMATE_END_DATE: requestedEnd, LAMEZIA_CLIMATE_FULL_REFRESH: "0",
        FIXTURE_SOURCE_DAY: sourceDay, FIXTURE_RECONCILIATION: mode,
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

test("reconciles one verified mature day without relabeling the latest Forecast day", () => runFixture(
  ({ data, meta, run }) => {
    const before = JSON.parse(readFileSync(data, "utf8"));
    assert.match(run("2026-12-04", "", "changed"), /Wrote 17 daily climate records/);
    const after = JSON.parse(readFileSync(data, "utf8"));
    assert.equal(after.daily.length, before.daily.length);
    assert.deepEqual(after.metadata.source_reconciliation_changed_dates, ["2026-11-29"]);
    assert.equal(after.metadata.source_archive_request_count, 1);
    assert.equal(after.metadata.source_recent_url, before.metadata.source_recent_url);
    assert.equal(after.metadata.source_recent_fetch_start_date, "2026-12-03");
    assert.equal(after.daily.find(x => x.date === "2026-11-29").tMean, 11);
    assert.equal(after.daily.at(-1).date, JSON.parse(readFileSync(meta, "utf8")).latest_data_point);
  }, "2026-11-18",
));

for (const mode of ["unchanged", "incomplete", "denied"]) {
  test(`an ${mode} archive check never restamps or deletes any published day`, () => runFixture(
    ({ data, meta, run }) => {
      const before = [data, meta].map(file => readFileSync(file, "utf8"));
      assert.match(run("2026-12-04", "", mode), /no verified data change/);
      assert.deepEqual([data, meta].map(file => readFileSync(file, "utf8")), before);
    }, "2026-11-18",
  ));
}

for (const mode of ["missing-rain", "negative-rain", "invalid-temperature-order", "empty-day", "interior-gap"]) {
  test(`an incomplete refresh (${mode}) preserves the data and its freshness metadata`, () => runFixture(
    ({ data, meta, run }) => {
      const before = [data, meta].map(file => readFileSync(file, "utf8"));
      const target = mode === "interior-gap" ? "2026-12-06" : "2026-12-05";
      assert.throws(() => run(target, target, mode), error => /Climate snapshot incomplete/.test(error.stderr));
      assert.deepEqual([data, meta].map(file => readFileSync(file, "utf8")), before);
    },
  ));
}

test("a complete Forecast day can fill an unavailable Archive day without being labelled ERA5", () => runFixture(
  ({ data, run }) => {
    assert.match(run("2026-12-05", "2026-12-05", "forecast-fallback"), /Wrote 3 daily climate records/);
    const result = JSON.parse(readFileSync(data, "utf8"));
    assert.equal(result.daily.at(-1).precipitation, 0);
    assert.equal(result.metadata.source_recent_fetch_start_date, "2026-12-05");
    assert.equal(result.metadata.source_recent_request_count, 1);
    assert.equal(new URL(result.metadata.source_recent_url).hostname, "api.open-meteo.com");
  },
));
