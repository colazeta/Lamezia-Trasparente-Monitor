#!/bin/bash
# New output only. Keep the approved baseline and manual edits separate.
set -euo pipefail
input=$(realpath "${1:?original snapshot}")
dest=$(realpath -m "${2:?new output directory}")
cd "$(dirname "$0")"
mkdir "$dest"
python validate.py "$input"
python foundations.py "$input" "$dest/model"
python check_foundations.py "$dest/model"
python reconcile.py "$input" "$dest/reconciliation"
python review.py "$input" "$dest/model" "$dest/reconciliation"
LAMEZIA_OUTPUT="$input" LAMEZIA_RECONCILIATION="$dest/reconciliation" python -m unittest -v
touch "$dest/VERIFIED"
