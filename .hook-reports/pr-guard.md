<!-- ltm-hook-guard -->
## Hook guard — Lamezia Trasparente Monitor

**Status:** PASSED WITH WARNINGS  
**Cost posture:** zero-spend policy checked; executable workflows must use standard `ubuntu-latest` runners only.  
**Human action:** Review warnings before merge; the hook is advisory for these items in the v0 phase.

### Changed files inspected
- No changed files detected by the hook.

### Warnings
- PR does not clearly reference an issue number.
- PR body does not contain a `Human Decision Ledger` section.

### Notes
- Zero-cost workflow policy checked across 27 workflow file(s).

### Human Decision Ledger

- **Decision:** REVIEW MANUALE
- **Reason:** No hard blocker, but metadata/checklist warnings remain.
- **Validation:** this hook checks PR metadata, changed-file hygiene, secret patterns, conflict markers, civic source/limitations signalling and workflow runner policy.
- **Residual risk:** this hook does not certify factual accuracy, legal safety, deploy success, or completeness of civic data.
