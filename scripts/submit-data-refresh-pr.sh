#!/usr/bin/env bash
# A proposed snapshot is not a publication. Preserve protected-main checks.
set -euo pipefail
kind="$1"
title="$2"
shift 2
case "$kind" in atlante|albo|jcitygov|jcitygov-delibere|jcitygov-registro|pnrr|anac|civic|climate|opendata) ;; *) echo "Unsupported refresh kind" >&2; exit 1 ;; esac
: "${GH_TOKEN:?GitHub token required}"
: "${GITHUB_REPOSITORY:?Repository required}"
: "${GITHUB_RUN_ID:?Workflow run required}"
exact_recovery=false
case "$kind" in atlante|opendata|climate|pnrr|anac|jcitygov-delibere|jcitygov-registro) exact_recovery=true ;; esac
prefix="data/refresh-${kind}-"
delivery_note=""

for snapshot_path in "$@"; do
  case "$kind:$snapshot_path" in
    atlante:artifacts/lamezia-trasparente/src/components/atlas/changes/barriere.json|atlante:artifacts/lamezia-trasparente/src/components/atlas/changes/rifiuti.json|atlante:artifacts/lamezia-trasparente/src/components/atlas/changes/scuole.json|atlante:artifacts/lamezia-trasparente/src/components/atlas/changes/archeologia.json) ;;
    jcitygov:data/public/albo/jcitygov-current.json) ;;
    jcitygov-delibere:data/public/albo/delibere-jcitygov.json) ;;
    jcitygov-registro:data/public/albo/registro.json) ;;
    opendata:artifacts/lamezia-trasparente/src/data/generated/lameziaDemographicTrend.json|opendata:artifacts/lamezia-trasparente/src/data/generated/lameziaForeignResidentsAgeSex.json|opendata:artifacts/lamezia-trasparente/src/data/generated/lameziaFamiliesChildren.json|opendata:artifacts/lamezia-trasparente/src/data/generated/lameziaOpenDataSeriesStatus.json|opendata:artifacts/lamezia-trasparente/src/data/generated/lameziaIstatResidentsReference.json|climate:artifacts/lamezia-trasparente/src/data/generated/lameziaClimateDaily.json|climate:artifacts/lamezia-trasparente/src/data/generated/lameziaClimateDaily.metadata.json|climate:artifacts/lamezia-trasparente/src/data/generated/lameziaOpenDataSeriesStatus.json|albo:data/public/albo|albo:data/public/albo/*|pnrr:artifacts/lamezia-trasparente/src/data/generated/lameziaPnrrProjects.json|anac:data/public/contracts/anac-bdncp/latest.json|anac:data/public/contracts/anac-authority/latest.json|civic:data/public/canonical/civic-snapshot.json|civic:artifacts/lamezia-trasparente/src/data/generated/canonicalAlboSupport.json|civic:architecture/current-data-inventory.json) ;;
    *) echo "Unexpected refresh path: $snapshot_path" >&2; exit 1 ;;
  esac
done

if [[ "$kind" == "jcitygov" ]]; then
  node --input-type=module -e 'import { requireSafeSnapshot } from "./scripts/albo-jcitygov-current.mjs"; import { readFileSync } from "node:fs"; try { const snapshot = JSON.parse(readFileSync("./data/public/albo/jcitygov-current.json", "utf8")); requireSafeSnapshot(snapshot); const elapsed = Date.now() - Date.parse(snapshot.observedAt); if (elapsed < 0 || elapsed >= 86400000) process.exit(1); } catch { process.exit(1); }' ||
    { echo "Invalid or stale JCityGov current aggregate" >&2; exit 1; }
fi
if [[ "$kind" == "jcitygov-delibere" ]]; then
  [[ "$#" == 1 && "$1" == "data/public/albo/delibere-jcitygov.json" ]] || exit 1
  node scripts/delibere-jcitygov.mjs --validate
  # Only an append-only, fresh observation can enter this review queue.
  git show "HEAD:$1" | node --input-type=module -e '
    import { readFileSync } from "node:fs";
    import { appendObserved, requireSafeIndex } from "./scripts/delibere-jcitygov.mjs";
    import { isDeepStrictEqual } from "node:util";
    try {
      const prior = requireSafeIndex(JSON.parse(readFileSync(0, "utf8")));
      const next = requireSafeIndex(JSON.parse(readFileSync(process.argv[1], "utf8")));
      const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(new Date());
      const added = next.records.filter(r => r.observedOn === today);
      if (!isDeepStrictEqual(next, appendObserved(prior, added))) process.exit(1);
    } catch { process.exit(1); }' "$1" || { echo "Invalid delibere increment" >&2; exit 1; }
fi
if [[ "$kind" == "jcitygov-registro" ]]; then
  [[ "$#" == 1 ]] || exit 1
  node scripts/albo-registro.mjs --validate
  # Il registro cresce soltanto: nessun numero già pubblicato può sparire.
  git show "HEAD:$1" | node --input-type=module -e '
    import { readFileSync } from "node:fs";
    const numbers = (text) => JSON.parse(text).records.map((r) => r.number);
    const next = new Set(numbers(readFileSync(process.argv[1], "utf8")));
    if (numbers(readFileSync(0, "utf8")).some((n) => !next.has(n))) process.exit(1);
  ' "$1" || { echo "Il registro perderebbe atti già pubblicati" >&2; exit 1; }
fi
git add -- "$@"
if [[ "$kind" == "jcitygov" ]]; then
  staged_paths="$(git diff --cached --name-only)"
  if [[ -n "$staged_paths" && "$staged_paths" != "data/public/albo/jcitygov-current.json" ]]; then
    echo "Unexpected staged paths in isolated JCityGov refresh" >&2
    exit 1
  fi
fi
if [[ "$exact_recovery" == "true" ]]; then
  # Stage only files checked by the current acquisition. Reject unrelated
  # content already staged, including data requiring a separate review.
  while IFS= read -r -d '' staged_path; do
    allowed=false
    for snapshot_path in "$@"; do
      if [[ "$staged_path" == "$snapshot_path" ]]; then allowed=true; break; fi
    done
    if [[ "$allowed" != "true" ]]; then
      if [[ "$kind" == "opendata" ]]; then
        echo "Unexpected staged path in isolated Open Data refresh" >&2
      else
        echo "Unexpected staged path in isolated $kind refresh" >&2
      fi
      exit 1
    fi
  done < <(git diff --cached --name-only -z)
fi
if git diff --cached --quiet; then
  echo "No $kind snapshot changes to propose."
  exit 0
fi
# One pending proposal per source family bounds the queue during review.
# Do not overwrite a reviewed head; the next run reacquires after merge.
if [[ "$kind" == "anac" ]]; then
  # The acquisition validates both schemas. Require a successful scan in this
  # run for the municipality, even if another archive was unavailable.
  authority="data/public/contracts/anac-authority/latest.json"
  tracked="data/public/contracts/anac-bdncp/latest.json"
  previous="$(git show "HEAD:$authority" | jq -r '.lastSuccessAt // ""')"
  if ! git show ":$authority" | jq -e --arg previous "$previous" '
      .lastSuccessAt as $at |
      (.status == "current" or .status == "degraded") and
      ($at != null and $at > $previous and $at == .lastAttemptAt and $at == .generatedAt) and
      .targetAuthority.taxId == "00301390795" and (.records | length > 0) and
      any(.consultedArchives[]; .retrievedAt == $at and .recordsScanned > 0)
    ' >/dev/null; then
    # A failed archive scan can coincide with valid point API corrections.
    # Commit only a verified projection on HEAD. Never stage stale census data.
    if ! git show ":$authority" | jq -e '.status == "stale" and .failureCategory == "source-unavailable"' >/dev/null ||
       ! blob="$(cd scripts && node --import tsx contracts/anacDetailsOnly.ts | git hash-object -w --stdin)" ||
       ! git cat-file blob "$blob" | jq -es 'length == 1 and (.[0].cigDetails.records | length > 0)' >/dev/null; then
      echo "::error::No successful new ANAC authority scan or verified CIG changes. Retaining the published census." >&2
      exit 1
    fi
    git restore --staged -- "$authority"
    git update-index --cacheinfo "100644,$blob,$tracked"
    title="ANAC · schede CIG puntuali, censimento comunale invariato"
    echo "::warning::ANAC monthly scan failed. Only verified CIG changes are eligible."
    delivery_note=$'\n## Human Decision Ledger\nMonthly ANAC archives unavailable. Review only point API changes. Census and archive dates remain unchanged.'
  fi
  # Acquisition timestamps change twice a day even when coverage and every
  # procurement field are identical. Keep them intact in the proposed files.
  anac_content_key() {
    for path in "$authority" "$tracked"; do
      git show "$1:$path" | jq -cS 'del(.generatedAt, .lastAttemptAt, .lastSuccessAt,
        .consultedArchives[].retrievedAt, .records[].acquiredAt)' | git hash-object --stdin || return 1
    done
  }
  published="$(anac_content_key HEAD)"
  proposed="$(anac_content_key "")"
  if [[ "$published" == "$proposed" ]]; then
    echo "ANAC check complete. Only observation timestamps changed."
    exit 0
  fi
  # The retired numeric series includes draft acquisition diagnostics.
  # Preserve those and all old branches. Keep active reviews and new drafts blocking.
  prefix="data/refresh-anac-census-"
  pending_url="$(gh pr list --repo "$GITHUB_REPOSITORY" --state open --limit 1000 \
    --json headRefName,isDraft,url --jq '[.[] | select(.headRefName | startswith("data/refresh-anac-"))
      | select(.isDraft != true or (.headRefName | test("^data/refresh-anac-[0-9]+-[0-9]+$") | not))][0].url // empty')"
elif [[ "$kind" == "jcitygov" ]]; then
  # The three JCityGov feeds have independent queues and all need manual review.
  pending_url="$(gh pr list --repo "$GITHUB_REPOSITORY" --state open --limit 1000 \
    --json headRefName,url --jq '[.[] | select(.headRefName | startswith("data/refresh-jcitygov-"))
      | select(.headRefName | test("^data/refresh-jcitygov-(delibere|registro)-") | not)][0].url // empty')"
elif [[ "$kind" == "jcitygov-delibere" || "$kind" == "jcitygov-registro" ]]; then
  # The normal 30-PR page can hide an older proposal in the separate queue.
  open_prs="$(gh pr list --repo "$GITHUB_REPOSITORY" --state open --limit 1000 \
    --json headRefName,url)"
  pending_url="$(jq -er --arg prefix "$prefix" '
    if type != "array" then error("invalid open PR listing") else
      ([.[] | select(.headRefName | startswith($prefix))][0].url
        // (if length >= 1000 then error("open PR listing may be incomplete") else "" end))
    end' <<< "$open_prs")"
else
  pending_url="$(gh pr list --repo "$GITHUB_REPOSITORY" --state open --json headRefName,url --jq ".[] | select(.headRefName | startswith(\"data/refresh-${kind}-\")) | .url" | head -n 1)"
fi
if [[ -n "$pending_url" ]]; then
  echo "::notice::Pending $kind proposal: $pending_url. No new PR; source will be reacquired after review."
  if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
    printf '### Refresh awaiting review\n\nPending PR: %s\n\nNo new snapshot was published.\n' "$pending_url" >> "$GITHUB_STEP_SUMMARY"
  fi
  exit 0
fi
# A pushed branch can survive a failed PR-creation attempt. Recover that exact
# proposal before writing another branch, without overwriting its source evidence.
remote_refs="$(git ls-remote --heads origin "refs/heads/${prefix}*")"
# Three-dot recovery needs main's history if Actions checked out one commit.
# Fetch only when a JCityGov candidate exists, not for successful no-op checks.
if [[ "$kind" == "jcitygov" && -n "$remote_refs" &&
      "$(git rev-parse --is-shallow-repository)" == "true" ]]; then
  git fetch --no-tags --unshallow origin main
fi
branch=""
# Path checks on this run do not validate older preserved snapshots.
# Recover an orphan only on the same base with the exact tree checked in
# this run. Preserve different candidates without reproposing them.
if [[ "$exact_recovery" == "true" ]]; then
  reviewed_base="$(git rev-parse HEAD)"
  reviewed_tree="$(git write-tree)"
fi
while IFS= read -r candidate; do
  [[ -n "$candidate" ]] || continue
  candidate="${candidate#refs/heads/}"
  if [[ "$kind" == "jcitygov" ]]; then
    [[ "$candidate" == data/refresh-jcitygov-delibere-* || "$candidate" == data/refresh-jcitygov-registro-* ]] && continue
    git fetch --no-tags origin "refs/heads/$candidate"
    if ! candidate_paths="$(git diff --name-only HEAD...FETCH_HEAD)"; then
      echo "::error::JCityGov recovery could not verify the candidate's changed paths; no new branch was created." >&2
      exit 1
    fi
    if [[ "$candidate_paths" != "data/public/albo/jcitygov-current.json" ]]; then
      echo "::warning::JCityGov proposal not eligible for recovery; unexpected paths"
      continue
    fi
    if ! git show "FETCH_HEAD:data/public/albo/jcitygov-current.json" |
       node --input-type=module -e 'import { sameRecentObservedSnapshot } from "./scripts/albo-jcitygov-current.mjs"; import { readFileSync } from "node:fs"; try { const recovered = JSON.parse(readFileSync(0, "utf8")); const fresh = JSON.parse(readFileSync("./data/public/albo/jcitygov-current.json", "utf8")); if (!sameRecentObservedSnapshot(fresh, recovered)) process.exit(1); } catch { process.exit(1); }'; then
      echo "::warning::JCityGov proposal not eligible for recovery; invalid, stale or changed aggregate snapshot"
      continue
    fi
  fi
  prior_prs="$(gh pr list --repo "$GITHUB_REPOSITORY" --state all --head "$candidate" --json number --jq 'length')"
  if [[ "$prior_prs" != "0" ]]; then continue; fi
  if [[ "$exact_recovery" == "true" ]]; then
    git fetch --no-tags --depth=2 origin "refs/heads/$candidate"
    candidate_base="$(git rev-parse FETCH_HEAD^ 2>/dev/null || true)"
    candidate_tree="$(git rev-parse 'FETCH_HEAD^{tree}')"
    if [[ "$candidate_base" != "$reviewed_base" || "$candidate_tree" != "$reviewed_tree" ]]; then
      if [[ "$kind" == "anac" ]]; then
        # A separate PR may have incorporated this census and since advanced
        # again. Keep the orphan intact and never propose an older subset.
        if { git show "FETCH_HEAD:$authority"; git show "HEAD:$authority"; } |
          jq -se '.[0] as $old | .[1] as $main |
            length == 2 and $old.targetAuthority.taxId == $main.targetAuthority.taxId and
            $old.lastSuccessAt != null and $main.lastSuccessAt >= $old.lastSuccessAt and
            ($old.completedPeriods - $main.completedPeriods | length == 0) and
            ([$old.records[].cig] - [$main.records[].cig] | length == 0)' >/dev/null; then
          continue
        fi
        # Main may also publish newer point CIG details without a new census
        # date. Skip an orphan only if its authority, coverage and records match
        # main apart from observation times, and main covers every CIG detail
        # with an observation at least as recent. Run diagnostics may differ.
        if { git show "FETCH_HEAD:$authority"; git show "HEAD:$authority";
             git show "FETCH_HEAD:$tracked"; git show "HEAD:$tracked"; } |
          jq -se 'def facts: {taxId: .targetAuthority.taxId, completedPeriods, completedYears,
              records: [.records[] | del(.acquiredAt)]};
            def archives: [.consultedArchives[]? |
              {period, year, url, recordsScanned, matchedRecords}];
            def details: [.cigDetails.records[]?];
            (.[0]) as $oldAuthority | (.[1]) as $mainAuthority |
            (.[2]) as $oldTracked | (.[3]) as $mainTracked |
            ($oldTracked | details) as $oldDetails |
            ($mainTracked | details | map({key: .cig, value: .}) | from_entries) as $mainDetails |
            (length == 4) and (($oldAuthority | facts) == ($mainAuthority | facts)) and
            (($oldTracked | facts | .records) == ($mainTracked | facts | .records)) and
            ((($oldAuthority | archives) - ($mainAuthority | archives) | length) == 0) and
            (($oldTracked | archives) | length > 0) and
            ((($oldTracked | archives) - ($mainTracked | archives) | length) == 0) and
            ($oldDetails | length > 0) and
            all($oldDetails[];
              . as $old | ($mainDetails[.cig]) as $main |
              ($main != null) and ($old.acquiredAt != null) and
              ($main.acquiredAt != null) and ($main.acquiredAt >= $old.acquiredAt) and
              (($old | del(.acquiredAt, .cig)) as $oldFacts |
               ($main | del(.acquiredAt, .cig)) as $mainFacts |
               all($oldFacts | to_entries[];
                 . as $field | ($mainFacts | has($field.key)) and
                 ($mainFacts[$field.key] == $field.value))))' >/dev/null; then
          echo "::notice::Preserving an ANAC orphan already covered by main: $candidate"
          continue
        fi
        echo "::error::Different ANAC delivery still pending. No new branch created. Review https://github.com/$GITHUB_REPOSITORY/compare/main...$candidate" >&2
        exit 1
      fi
      if [[ "$kind" == "opendata" ]]; then
        echo "::notice::Preserving a different Open Data orphan without proposing it: $candidate"
      else
        echo "::notice::Preserving a different $kind orphan without proposing it: $candidate"
      fi
      continue
    fi
  fi
  branch="$candidate"
  break
done < <(printf '%s\n' "$remote_refs" | awk '{print $2}' | sort -r)
if [[ -n "$branch" ]]; then
  echo "::notice::Recovering preserved $kind proposal branch: $branch"
else
  git config user.name "github-actions[bot]"
  git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
  branch="${prefix}${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT:-1}"
  git switch -c "$branch"
  git commit -m "$title"
  git push origin "HEAD:refs/heads/$branch"
fi
body_file="$(mktemp)"
trap 'rm -f "$body_file"' EXIT
issue_number=1649
if [[ "$kind" == "atlante" ]]; then issue_number=2507; fi
if [[ "$kind" == "jcitygov-delibere" ]]; then issue_number=768; fi
if [[ "$kind" == "civic" ]]; then issue_number=1655; fi
if [[ "$kind" == "climate" || "$kind" == "opendata" ]]; then issue_number=1803; fi
cat > "$body_file" <<EOF
Related to #$issue_number.$delivery_note

Proposes the generated $kind snapshot; it is not yet published. Source metadata,
coverage limitations, degraded acquisition states and privacy gates are preserved.
Run: https://github.com/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID

Validation: the acquisition workflow completed its preceding checks; CI,
PR hook guard and static fallback smoke are explicitly dispatched for this head.
Review the source changes and required checks before merging. No protected-main bypass.
EOF
if [[ "$kind" == "jcitygov-delibere" ]]; then
  cat >> "$body_file" <<'EOF'

## Human Decision Ledger
Review new references against the municipal register before merging.
The cumulative index covers observed decisions only. No raw titles or attachments.
EOF
fi
if ! pr_url="$(gh pr create --repo "$GITHUB_REPOSITORY" --base main --head "$branch" --title "$title" --body-file "$body_file")"; then
  compare_url="https://github.com/$GITHUB_REPOSITORY/compare/main...$branch"
  echo "::error::PR creation failed; the proposal remains on $branch. Check the repository Actions PR-creation policy."
  if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
    printf '### Refresh delivery blocked\n\nPreserved branch: `%s`\n\nReview: %s\n\nNo snapshot was published and main was not modified.\n' "$branch" "$compare_url" >> "$GITHUB_STEP_SUMMARY"
  fi
  exit 1
fi
pr_number="${pr_url##*/}"
[[ "$pr_number" =~ ^[0-9]+$ ]] || { echo "Invalid PR response" >&2; exit 1; }
# GITHUB_TOKEN writes do not trigger ordinary push/pull_request workflows.
# workflow_dispatch is the supported exception; request checks explicitly.
gh workflow run ci.yml --repo "$GITHUB_REPOSITORY" --ref "$branch"
gh workflow run hook-guard.yml --repo "$GITHUB_REPOSITORY" --ref "$branch" -f "pr_number=$pr_number"
gh workflow run v0-static-fallback-smoke.yml --repo "$GITHUB_REPOSITORY" --ref "$branch"
# Keep JCityGov aggregate, delibere and register proposals in ordinary review. The established paths
# for other sources still rely on GitHub required checks and reviews.
if [[ "$kind" != "jcitygov" && "$kind" != "jcitygov-delibere" && "$kind" != "jcitygov-registro" ]] && ! gh pr merge "$pr_number" --repo "$GITHUB_REPOSITORY" --auto --squash; then
  echo "::warning::Auto-merge could not be armed; proposal remains open for review: $pr_url"
fi
if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
  printf '### Snapshot proposed, not published\n\nPR: %s\n\nMerge and deployment verification remain required.\n' "$pr_url" >> "$GITHUB_STEP_SUMMARY"
fi
echo "$pr_url"
