# AGENTS.md

## Project identity

Lamezia Trasparente Monitor is a civic transparency platform for the Municipality of Lamezia Terme. It aggregates, explains and makes public-interest administrative information easier to navigate. The project must remain factual, cautious, document-based and non-accusatory.

The repository is a monorepo with a public web app, a mobile app, an API server, shared API contracts and generated client/validation packages. Treat the API contract and database schema as architectural sources of truth.

## Non-negotiable civic safeguards

- Do not present indicators as evidence of wrongdoing, corruption, favouritism, mafia infiltration or individual responsibility.
- Use cautious language: prefer terms such as `indicator`, `signal`, `pattern`, `recurrence`, `data gap`, `monitoring need`, `transparency issue`, `verification required`.
- Avoid accusatory, journalistic or sensational wording.
- Preserve legal notes, methodological caveats and source limitations.
- Do not add personal allegations or infer intent from administrative data.
- Do not introduce external data sources without documenting source, update logic, limitations and lawful/public-use assumptions.

## Scope control

- Keep every change strictly scoped to the GitHub issue being addressed.
- Prefer small, reviewable pull requests.
- Do not perform broad refactoring unless the issue explicitly asks for it.
- If an issue is ambiguous, unsafe or too broad, stop and comment with a precise blocker list instead of guessing.
- Do not edit generated files manually. Update the relevant source file and regenerate when required.

## Repository-specific implementation rules

- Use `pnpm`, not `npm` or `yarn`.
- Root validation commands are:
  - `pnpm run typecheck`
  - `pnpm run build`
- The OpenAPI contract under `lib/api-spec/openapi.yaml` is the source of truth for generated API packages.
- Database schema and migrations live under `lib/db` and must remain consistent with API/server changes.
- Public-facing pages must preserve accessibility, metadata quality and mobile readability.
- UI changes should preserve the project tone: civic, explanatory, transparent, non-partisan and non-accusatory.
- Public captions follow `docs/leggerezza.md`: at most 20 visible words, one limit beside the number, no internal jargon, no label announcing that a field is empty. Never drop a safeguard to make a text shorter. Review with `node scripts/check-leggerezza.mjs`.
- New or changed screens follow `docs/interfaccia.md`: no coloured side bars, badges only for exceptions, whole rows clickable, one loading skeleton, no layout shift, no stacked dialogs.
- Every time-bound notice, forecast or Albo link carries an expiry that matches its content: see `docs/scadenze.md`.
- A pull request that adds or rethinks a public section adds its line to `/novita`: see `docs/novita.md`. Fixes and data refreshes do not.

## Pull request requirements

Every pull request should include:

1. the issue reference;
2. a concise summary of changes;
3. the files or modules touched;
4. validation commands run and their result;
5. screenshots or notes when UI changed;
6. residual limitations or follow-up needs;
7. a note on whether legal/methodological/copy safeguards were affected.

## Review priorities

Flag as high priority:

- broken typecheck or build;
- public routes without metadata or accessibility coverage;
- copy that implies misconduct without evidence;
- missing methodological caveats for indicators or dashboards;
- hard-coded data presented as official or complete;
- changes that weaken source traceability;
- broad refactoring unrelated to the issue;
- generated files edited manually.

## Codex operating rule

When invoked from an issue, Codex must create a dedicated branch named `codex/<issue-number>-<slug>`, commit changes there, and open a pull request targeting `main`. Delivery without a pull request is not a completed implementation state. Codex must not close the issue directly. The issue may be closed only after review confirms that the acceptance criteria are met and no follow-up issue is required.

## Same-response materialization contract

Codex must materialize its work in the same final response. Delayed materialization is not accepted.

Every final Codex response must contain exactly one of these outcomes:

1. **GitHub PR materialized**
   - PR URL
   - PR number
   - remote branch
   - full commit SHA
   - GitHub verification performed
   - issue linkage
   - scope check with changed files
2. **Fallback materializable output**
   - complete unified diff directly applicable from `main`; or
   - complete small file-content bundle, only when safe from truncation
3. **Explicit technical blocker**
   - exact reason why no PR, branch, commit, complete diff or complete file bundle can be provided.

A plain Summary is not an outcome. `created PR via make_pr` is not an outcome unless the public GitHub PR URL or number is included and verifiable. A short SHA, local branch, internal task link, or GitHub `blob` link that cannot pass repository verification is not an outcome.

If Codex cannot create a public PR, it must prefer a complete unified diff in the same response under `Materialization`. Use full file contents only for small bundles that can be provided completely. If it cannot provide either a PR or a complete fallback, it must report a blocker and must not claim success.

Required final section:

```text
## Materialization

- PR URL:
- PR number:
- Remote branch:
- Full commit SHA:
- GitHub verification:
- Issue linkage:
- Scope check:
- If no PR exists: provide a complete unified diff directly applicable from main. Use structured file blocks only for small complete bundles.
```

## Fallback hierarchy

Fallbacks must follow this order:

```text
PR verified > complete unified diff > complete small file bundle > explicit blocker > failed output
```

### Preferred fallback: complete unified diff

```diff
--- a/path/to/file.ts
+++ b/path/to/file.ts
@@
<complete hunks directly applicable from main>
```

### Secondary fallback: structured file bundle

Use exactly one block per file only when the whole bundle is small enough to be safely complete:

```text
FILE: path/from/repository/root.ts
ACTION: create|replace|delete
BEGIN_FILE
<complete file content, no omissions>
END_FILE
```

Fallback rules:

- no ellipses;
- no `(truncated)` markers;
- no omitted imports, omitted tests or partial snippets;
- no prose inside file blocks;
- include every modified file;
- do not use full-file fallback for long multi-file changes if truncation is likely;
- if the fallback would be too long to provide completely, report a blocker instead of sending a partial fallback.

A final response without the `Materialization` section and a verifiable PR, complete unified diff, complete small file bundle or explicit blocker must be triaged as `output-without-PR` or `invalid-output`, must not count as an active slot, and must not be treated as completed work.

See also: `docs/automation/codex-materialization-by-design.md` and `docs/automation/codex-pr-materialization.md`.

For other development tools, apply the same civic, validation and review rules. See [CI](.github/workflows/ci.yml) for the full execution sequence including `pnpm -r --if-present run test`, [architecture](docs/architecture/README.md) for integrations and [deployment](docs/frontend-deployment.md) for service boundaries. The Codex-specific delivery format above remains unchanged.

## Handover between development tools

Start from current main. Read the issue and check open PRs for overlapping work before editing. If your tool does not discover this file, explicitly include it in the task. Keep durable decisions in the repository and link the relevant issue. A private conversation is not a prerequisite.

Use this handover in the PR and update it when the head changes:

- Goal, issue, acceptance test and exclusions.
- Base and tested head SHA, changed paths, decision and rationale.
- Commands actually run, outcomes, skipped checks and reasons. Link CI runs for this head. Never infer success from an empty run list.
- Remaining risk, rollback procedure and next action. For external jobs record trigger, time zone, inputs, outputs, required permission names and duplicate prevention. Never include secret values or private records.
- After merge record the integrated SHA and main CI link. For public changes verify the deployed revision and the affected user journey separately. Mark missing evidence as unverified. For regressions use a reviewed revert PR and assess any persistent side effects separately.

To rehearse a switch, give a second tool only the repository and issue in a clean workspace. Start read-only, reproduce a relevant test and compare the expected result before granting write access. Keep one active scheduler per job.

## Decision continuity and delivery

Reuse existing civic IDs, approved designs and coordination records. Verify the affected route after deployment when authorised.

Use existing project records to check scope, validity and superseding decisions before asking again. Record material changes once, with their source and exceptions, in the appropriate existing record. Keep private evidence private. Coordinate ongoing work and reuse current evidence. A discretionary precaution does not create a standing requirement.

Complete and verify the highest-value authorised work within the assigned role. Preserve mandatory checks, review independence and release limits. Distinguish preparation, validation and actual delivery. After two stalled cycles, change approach or advance independent work. Group unresolved decisions with evidence, impact and a recommendation. This guidance grants no additional permissions.
