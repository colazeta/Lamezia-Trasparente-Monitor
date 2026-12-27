#!/usr/bin/env bash
set -euo pipefail
dir=scripts/territorio/plastico
dest=artifacts/lamezia-trasparente/public/plastico
temp=$(mktemp -d)
trap 'rm -rf "$temp"' EXIT
base=https://download.geofabrik.de/europe/italy/sud-latest.osm.pbf
if [[ -n ${1:-} ]]; then
  pbf="$(realpath "$1")"
else
  pbf=$temp/sud.osm.pbf
  curl -fsSL --retry 3 "$base.md5" -o "$temp/checksum"
  curl -fsSL --retry 3 "$base" -o "$pbf"
  [[ "$(md5sum "$pbf" |cut -d' ' -f1)" == "$(cut -d' ' -f1 "$temp/checksum")" ]]
fi
cp "$dest/audit.json" "$temp/old.json"
(cd "$temp" && osmconvert "$pbf" -b=16.15,38.79,16.45,39.10 --complete-ways --complete-multipolygons --hash-memory=350 -o=city.osm.pbf)
python "$dir/extract.py" "$temp/city.osm.pbf" "$temp/local" "$pbf"
python "$dir/model.py" "$temp/local"
python "$dir/check.py" "$temp/old.json"
if cmp -s "$dest/city.json.gz" <(git show "HEAD:$dest/city.json.gz"); then
  cp "$temp/old.json" "$dest/audit.json"
fi
