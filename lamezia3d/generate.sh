#!/bin/bash
# Keep the latest accepted snapshot untouched. Only promote a checked new directory.
set -euo pipefail
raw=$(realpath -m "${1:?cache}")
out=$(realpath -m "${2:?new output directory}")
cd "$(dirname "$0")"
mkdir -p "$raw"
mkdir "$out"
url=https://www.istat.it/storage/cartografia/confini_amministrativi/non_generalizzati/2026/Limiti01012026.zip
if ! test -f "$raw/limiti.zip"; then
  curl -fsSL "$url" -o "$raw/limiti.part"
  mv "$raw/limiti.part" "$raw/limiti.zip"
fi
echo "a9075f8d839dcb2b409099703da7bdd37cc214f8967fa7372b32305875ad046f  $raw/limiti.zip" | sha256sum -c -
python boundary.py "$raw/limiti.zip" "$out/boundary.geojson"
python terrain.py "$raw/tinitaly-1.1.tif" "$out"
python buildings.py --fetch "$raw"
python buildings.py "$raw/calabria.parquet" "$out" "$raw/122010132.gz" "$raw/122010133.gz"
python model.py "$out"
python sections.py "$out"
python atlas.py "$out"
LAMEZIA_OUTPUT="$out" python -m unittest -v test_buildings
python validate.py "$out"
curl -fsSL https://raw.githubusercontent.com/Community-Data-License-Agreements/Releases/main/CDLA-Permissive-2.0.txt -o "$out/CDLA-Permissive-2.0.txt"
sh web/prepare.sh "$out"
python routes.py "$raw/routes-osm.json" "$out" || echo 'Reti OSM indisponibili, acquisizione da riprendere' >&2
