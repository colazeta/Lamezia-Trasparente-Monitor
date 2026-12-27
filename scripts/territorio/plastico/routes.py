"""Reproject existing vetted cycleways and indicative works separately."""

import json
import shapely as s
from model import OUT, project, points, municipality, parts

source = json.loads((OUT.parent / "ciclabilita/rete.geojson").read_text())
rows = []
for f in source["features"]:
    attrs = f["properties"]
    k = attrs["categoria"]
    if k not in ("pista_mappata_osm", "progetto_ricostruito_indicativo"):
        continue
    line = s.transform(s.geometry.shape(f["geometry"]), project, interleaved=False)
    for part in parts(line.intersection(municipality()), 1):
        rows.append(
            [
                "bike" if k == "pista_mappata_osm" else "proposal",
                attrs["id"],
                points(part),
                attrs["nome"],
                "",
                0,
                [],
                {},
            ]
        )
(OUT / "routes.json").write_text(
    json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + "\n"
)
