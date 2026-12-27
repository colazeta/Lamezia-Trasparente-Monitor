# Dated evidence of contract execution

The [Italian open data catalogue](https://dati.gov.it/opendata/api/3/action/package_search?fq=organization%3Aanac&rows=100)
lists the public ANAC datasets used here. The derived execution data in
`data/public/contracts/anac-execution/latest.json` retain the
[CC BY-SA 4.0 licence](https://creativecommons.org/licenses/by-sa/4.0/).
Credit ANAC and indicate the selection, deduplication and exclusions below
when distributing this projection. The licence statement concerns the data.
The [ANAC SIMOG guide](https://simog.anticorruzione.it/AVCP-SimogWeb/help/GuidaSimog_RUP.pdf#page=105)
describes the executive design approval date and the delivery fields.

## Refresh

Run after updating the CIG and award snapshots. Use the same Node environment
as the project and install Info-ZIP `unzip` if missing.

```sh
cd scripts
node --import tsx contracts/anacExecutionSync.ts
node --import tsx --test contracts/anacExecution.test.ts
```

Each run rebuilds the exact CIG set of the public register, checks the
catalogue and reads the base and dated CSV archives from the official ANAC
HTTPS download service. Archive dates refer to releases. An older event may
appear in several updates. Only matching CIGs and selected dates are retained.
The ZIP files and identifying fields of subcontractors stay out of the public
snapshot. For each archive the snapshot preserves the URL, SHA-256 digest and
number of data rows read. The digest identifies the received bytes and allows
independent reproduction when those bytes remain available.

| Dataset | Fields retained as observations |
| --- | --- |
| avvio-contratto | DATA_APPR_PROG_ESE, data_stipula_contratto, data_inizio_effettiva, data_verbale_consegna_definitiva |
| stati-avanzamento | data_emissione_sal |
| subappalti | data_autorizzazione |
| varianti | data_approvazione_variante |
| sospensioni | data_sospensione, data_ripresa |
| fine-contratto | data_effettiva_ultimazione, data_conclusione_anticipata |
| collaudo | data_cert_collaudo, data_regolare_esec |

## Interpretation and checks

Each observation represents one CIG, step and valid calendar day through the
UTC run date. Repeated entries retain the latest matching dated archive as
their citation. Distinct dates of recurring events are preserved. Several
contracts or updates can share a CIG. Counts of observations therefore cannot
be used to count individual documents, awards or subcontractors.

The projection withholds competing dates for the same design approval,
signature, start, definitive delivery, completion or early end. It also
withholds signatures after an end date, progress dates before the recorded
start and post-award steps preceding the award date in ANAC Aggiudicazioni.
Design approval may precede the award. Publication and outcome notice dates
are independent of this comparison. The field `withheld` counts excluded
distinct observations. The list `withheldCigs` supports a neutral notice in
the relevant records. No excluded dates are silently corrected or assigned
to a particular executing contract.

A scheduled end date, an undated record or a free-text reference cannot
establish an event. A SAL date does not demonstrate payment. A certificate
date alone does not establish a successful inspection. A missing event may
reflect coverage, timing, applicability or incomplete data. This dataset
cannot establish compliance, delay or wrongdoing.

An unavailable archive, a changed schema, a conflicting cancellation,
or the loss of previously published observations or archives stops the
refresh before replacement. Inspect the sources and review the diff before
publishing. A successful local run alone does not update the public site.
