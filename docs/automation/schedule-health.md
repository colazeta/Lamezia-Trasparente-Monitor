# Automation ownership and recovery • #2590

Use [production.json](../../artifacts/lamezia-trasparente/src/config/production.json) for public links and production checks. Verify the origin before reporting a release. Keep third-party sources separate. Cloudflare Pages uses the project in wrangler.toml. Manual runs use the same target as main.

Use #2413 for the shared dashboard. UX coordination owns the dashboard, procurement follow-up, research downloads (#2523) and performance (#2581). Treat closed #1951 as historical context. Resume unfinished items against current issues and PRs.

| External work | Boundary |
|---|---|
| Agenda and news | Check vivere-agenda proposals before writing. Cronaca Actions supplies monitoring artifacts. Keep the two editorial PRs separate. |
| Housing | Separate listing discovery from the monthly benchmark. |
| Language | Check #2351 and distinguish attested forms from readings to review. |
| Civic calendar | #2246 owns recurring dates. Link one-off agenda events instead of duplicating them. |
| Municipal safeguards | #537 owns the local review. Keep other municipalities outside this queue. |
| Proposals | Check existing proposals and link supporting studies by ID. |
| Council sessions | Own agenda, recordings and context. Link administrative acts by ID. |
| Municipal evidence | Own study records. Reuse the same source ID across proposals. |

Check the latest ANAC and Open Data runs before retrying. Separate unavailable endpoints from successful scans without changes. Preserve last verified caches and continue unaffected sources.

## Coordination between schedulers

Read the current main revision, the last checkpoint and all relevant open PRs before writing. Run `python3 scripts/schedule_health.py` from the repository root with authenticated gh, or supply the Actions runs JSON with `--stdin`. The report recognises the block-style triggers used here. It samples up to five runs per file from the last 100 scheduled events. Missing means unobserved, never healthy. Check individual runs for infrequent schedules. A declared concurrency group is not a cross-system lock.

1. Resume a pending review or failed delivery before starting equivalent work. Prioritise regressions and missing releases. Continue independent work when blocked.
2. Identify work by source, scope, revision or fingerprint, and destination. Compare open PR files, active runs and the last integrated revision. Reuse an equivalent PR. Recheck immediately before publishing. Do not mix independent changes in one PR or overwrite another worker's branch.
3. For transient failures use at most one retry per unchanged input in a cycle after checking the upstream service. For refusal, ambiguous evidence or repeat failure, keep the last verified version and record the reason. Never clear a failed check to make a run green.
4. Record material changes on the existing tracker. Include UTC time, scope, last verified revision, run/PR link, next action and blocker. Distinguish no change, queued, failed, merged and verified live. Never paste source rows, secrets or private logs. Suppress duplicate notifications. Keep the existing head-specific merge and publication checks.

## Scheduled Actions at initial review

Cron expressions use UTC. Check current workflow files for changes.

- [albo-ingestion.yml](../../.github/workflows/albo-ingestion.yml) `10 8-20 * * *`
- [albo-registro.yml](../../.github/workflows/albo-registro.yml) `41 7,13,19 * * *`
- [anac-bdncp-sync.yml](../../.github/workflows/anac-bdncp-sync.yml) `40 5,17 * * *`
- [atlante-fonti.yml](../../.github/workflows/atlante-fonti.yml) `15 5 * * 1`
- [carburanti.yml](../../.github/workflows/carburanti.yml) `37 10,15 * * *`
- [contracts-albo.yml](../../.github/workflows/contracts-albo.yml) `23 9,16 * * *`
- [cronaca-lamezia.yml](../../.github/workflows/cronaca-lamezia.yml) `37 */3 * * *`, `17 3 * * *`
- [database-source-sync.yml](../../.github/workflows/database-source-sync.yml) `35 20 * * *`
- [delibere-ingestion.yml](../../.github/workflows/delibere-ingestion.yml) `37 17 * * *`
- [lamezia-climate-data.yml](../../.github/workflows/lamezia-climate-data.yml) `15 5 * * *`
- [lamezia-opendata-series.yml](../../.github/workflows/lamezia-opendata-series.yml) `10 6 * * *`
- [lamezia-pnrr-static-data.yml](../../.github/workflows/lamezia-pnrr-static-data.yml) `17 */6 * * *`
- [lumera-push-health.yml](../../.github/workflows/lumera-push-health.yml) `17 * * * *`
- [osservatorio-ambiente.yml](../../.github/workflows/osservatorio-ambiente.yml) `7,17,27,37,47,57 * * * *`
- [public-screenshots.yml](../../.github/workflows/public-screenshots.yml) `17 4 * * 1`
- [source-health.yml](../../.github/workflows/source-health.yml) `20 */3 * * *`
- [vivere-agenda.yml](../../.github/workflows/vivere-agenda.yml) `17 1 */2 * *`
