# Contracts ingestion

This directory contains the source acquisition, normalisation and QA layers used to enrich the civic contract dossiers with public procurement data.

Current source-backed layers include:

- ANAC/BDNCP CIG acquisition for the monitored contract perimeter;
- ANAC `Aggiudicazioni` enrichment for award outcome fields and reported tenderer counts;
- OCDS Cardinal readiness checks that remain gated until their minimum source fields are available;
- ANAC `Partecipanti` and `Aggiudicatari` operator-identity ingestion, kept as separate datasets and relations;
- fixture-based and dry-run utilities retained for parser and source-discovery validation.

The operator sync is available through:

```bash
pnpm run contracts:anac-operators-sync
```

It discovers the official ANAC dataset resources through CKAN, falls back only to the canonical ANAC HTTPS archive path, streams the CSV, keeps only tracked CIGs and writes separate snapshots under:

- `data/public/contracts/anac-participants/latest.json`
- `data/public/contracts/anac-awardees/latest.json`

Operator identity rules are intentionally conservative: a valid source-backed fiscal identifier can form an `operatorKey`; a company name alone cannot. Participant and awardee roles are never merged, and group membership/role information is retained when published by ANAC.

See `docs/contracts/anac-operator-identity.md` for the detailed contract, provenance and limitations.

Out of scope for these scripts:

- no scraping of dynamic ANAC pages;
- no inference of absent operator identifiers, bids, bid prices or bid statuses;
- no automatic equivalence between the local `Contract.supplier` field and an ANAC awardee;
- no public risk score derived from operator recurrence;
- no claim that CIG-level open data complete the procurement or public-works lifecycle.

New source integrations should preserve source provenance, fail closed on incompatible schemas, keep missing values explicit and avoid presenting screening signals or descriptive recurrence as evidence of wrongdoing.

## Municipal CIG register

The existing ANAC BDNCP sync workflow checks the tracked CIGs and then runs
`pnpm contracts:anac-authority-sync` twice a day. The latter discovers procedures
independently of the historical Albo, matching the contracting authority's tax
identifier `00301390795` against public procurement data released for reuse by
[ANAC](https://dati.anticorruzione.it/opendata/dataset/cig).
It reads only official HTTPS archives, preferring CSV resources in the catalogue.
For missing catalogue entries it also tries the official monthly download
`https://dati.anticorruzione.it/opendata/download/dataset/cig/filesystem/YYYYMM01-cig_csv.zip`
through the current month, carrying the refresh window across New Year.
An update file may contain older procedures. A missing file, unavailable catalogue
or unsuccessful acquisition cannot certify a year or erase previously acquired CIGs.
The initial catch-up used 12 attempted months for the municipality and nine
successful archives for the tracked CIGs. Normal runs revisit recent archives
and use the remaining per-run allowance for gaps.

Each CIG retains the archive URL, period and acquisition time. The public projection
links the municipal acts by exact CIG and shows the value of the lot separately
from awards and expenditure. The register and the three home links are generated
from the same dataset during the web build. The authority scan excludes names and
identifiers of individual tenderers as dedicated fields. Check free-text subjects
for extraneous personal information before publication.

A successful scan with material changes proposes the two validated snapshots
on a dedicated `data/refresh-anac-census-*` branch. A failed PR request leaves
the proposal for review. Check the run, its diff against main, municipality,
coverage, fiscal identifiers, titles and test results before opening or merging
the corresponding PR. Preserve the last valid data if verification fails.
Never replace the register with an older diagnostic snapshot.
