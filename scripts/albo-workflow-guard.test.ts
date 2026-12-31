import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const workflow = readFileSync(
  new URL("../.github/workflows/albo-ingestion.yml", import.meta.url),
  "utf8",
);
const deploySmokeWorkflow = readFileSync(
  new URL("../.github/workflows/deploy-smoke.yml", import.meta.url),
  "utf8",
);
const pagesStaticFallbackWorkflow = readFileSync(
  new URL("../.github/workflows/pages-static-fallback.yml", import.meta.url),
  "utf8",
);

function stagedPathsFromGitAddBlocks(contents: string) {
  const paths: string[] = [];
  let inGitAdd = false;

  function addArgs(args: string) {
    const cleaned = args.replace(/\\$/, "").trim();
    if (!cleaned || cleaned === "\\") return;

    for (const path of cleaned.split(/\s+/)) {
      paths.push(path.replace(/^["']|["']$/g, ""));
    }
  }

  for (const line of contents.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (trimmed.startsWith("git add")) {
      inGitAdd = true;
      addArgs(trimmed.replace(/^git add\s*/, ""));
      if (!trimmed.endsWith("\\")) {
        inGitAdd = false;
      }
      continue;
    }

    if (!inGitAdd) continue;
    if (!trimmed || /^(if|then|fi|git|echo)\b/.test(trimmed)) {
      inGitAdd = false;
      continue;
    }

    addArgs(trimmed);
    if (!trimmed.endsWith("\\")) {
      inGitAdd = false;
    }
  }

  return paths;
}

test("Albo schedule agrees with the Rome runtime window in winter and summer", () => {
  assert.match(workflow, /schedule:\s*(?:#[^\n]*\n\s*)*- cron: "10 8-20 \* \* \*"\s+timezone: "Europe\/Rome"/);
  assert.match(workflow, /rome_hour="\$\(TZ=Europe\/Rome date \+%H\)"/);
  assert.match(workflow, /"\$rome_hour" -ge 8.*"\$rome_hour" -le 20/);
  assert.match(workflow, /if: steps\.rome_window\.outputs\.should_run == 'true'/);
});

test("Albo ingestion workflow stages only public-safe Albo outputs", () => {
  const refreshArguments = workflow.match(
    /bash scripts\/submit-data-refresh-pr\.sh jcitygov\s*\n\s*"[^"\n]+"\s*\n\s*([^\n]+)/,
  );
  const stagedPaths = [
    ...stagedPathsFromGitAddBlocks(workflow),
    ...(refreshArguments?.[1].trim().split(/\s+/) ?? []),
  ];
  const forbiddenPrefixes = ["data/snapshots/albo", "data/processed/albo"];

  assert.ok(
    stagedPaths.some((path) => path === "data/public/albo/jcitygov-current.json"),
    "workflow should stage only the isolated public aggregate snapshot",
  );

  for (const path of stagedPaths) {
    assert.ok(
      !forbiddenPrefixes.some(
        (prefix) => path === prefix || path.startsWith(`${prefix}/`),
      ),
      `workflow must not stage non-minimised Albo artifact path: ${path}`,
    );
  }
  assert.ok(refreshArguments, "Albo refresh should use the protected-main PR delivery helper");
  assert.deepEqual(stagedPaths, ["data/public/albo/jcitygov-current.json"]);
  assert.match(workflow, /node scripts\/albo-jcitygov-current\.mjs/);
  assert.doesNotMatch(workflow, /albo:fetch|sanitise:albo|tinnvision|data\/albo\/latest/);
  assert.doesNotMatch(workflow, /git push/, "Albo workflow must not write directly to protected main");
});

test("Albo public output commits are eligible for frontend rebuilds", () => {
  assert.ok(
    !workflow.includes("[skip ci]"),
    "Albo output commits must not skip CI/deploy; the frontend embeds public Albo data at build time",
  );

  for (const [name, contents] of [
    ["deploy smoke", deploySmokeWorkflow],
    ["GitHub Pages static fallback", pagesStaticFallbackWorkflow],
  ] as const) {
    assert.match(
      contents,
      /data\/public\/albo\/\*\*/,
      `${name} workflow should rebuild when public Albo outputs change`,
    );
  }
});

test("JCityGov refresh branches stay manual even when shared auto-merge scans main pushes", () => {
  const trustWorkflow = readFileSync(
    new URL("../.github/workflows/trusted-auto-merge.yml", import.meta.url),
    "utf8",
  );
  const [eventJob, refreshJob] = trustWorkflow.split("  refresh-open-trusted-prs:");
  assert.ok(eventJob && refreshJob);
  for (const [definition, ref, exit] of [
    [eventJob, '$HEAD_REF', "exit 0"],
    [refreshJob, '$branch', "continue"],
  ] as const) {
    const precondition = 'if [[ "' + ref + '" == data/refresh-jcitygov-* ]]; then';
    const start = definition.indexOf(precondition);
    const trusted = definition.indexOf("if ! trusted_branch");
    assert.ok(start >= 0 && trusted > start, "branch exclusion must take precedence over trusted families and labels");
    const block = definition.slice(start).split("\n          fi")[0].split("\n              fi")[0];
    assert.match(block, /--disable-auto/);
    assert.ok(block.includes(exit));
  }
});

test("Albo preserves a validated observation even while a proposal awaits review", () => {
  const acquire = workflow.indexOf("node scripts/albo-jcitygov-current.mjs | tee");
  const receipt = workflow.indexOf("node scripts/albo-aggregate-receipt.mjs");
  const upload = workflow.indexOf("uses: actions/upload-artifact@v4");
  const propose = workflow.indexOf("bash scripts/submit-data-refresh-pr.sh jcitygov");
  assert.ok(acquire >= 0 && acquire < receipt && receipt < upload && upload < propose);
  const artifact = workflow.slice(upload, propose);
  assert.match(artifact, /name: albo-aggregate-observation/);
  assert.match(artifact, /path: \$\{\{ runner.temp \}\}\/albo-aggregate-observation.json/);
  assert.match(artifact, /if-no-files-found: error/);
  assert.doesNotMatch(artifact, /path:.*data\/|path:.*\.\*|path:.*\.csv/);
});
