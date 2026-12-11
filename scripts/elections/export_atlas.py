"""Export the reviewed public subset of the Lamezia 2025 research package.

Run from the repository root with Python 3.10+ and the standard library:
    python3 scripts/elections/export_atlas.py ../lt
    python3 scripts/elections/export_atlas.py ../lt --check

This exporter checks the existing GIS audit, it does not calculate boundaries.
For a new release review the upstream manifest, source pins and schema first.
"""

import argparse
import csv
import hashlib
import io
import json
import zipfile
from collections import Counter
from decimal import Decimal
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
PUBLIC = REPO / "artifacts/lamezia-trasparente/public/data/elezioni/2025/v01"
SNAPSHOT = Path("integrazione/elezioni/2025/v01")
VERSION = "LT079160-2025-v01"
MASK = Path("dati/geografia/fuori_150m.geojson")
STREETS = Path("dati/stradario/stradario.csv")
# The source manifest pins all inputs except the two additional GIS tables.
PINS = {
    SNAPSHOT / "manifesto.json": "2e3e07fe8682c4bb41594ed6be9e7056013ed947d6225bc83044908e401e895f",
    MASK: "b89d9e19ad9d60f266c82f57cb65b814e16e644193b38c491250708b162c5385",
    STREETS: "d27897ecd332c741a8041abd8ab8fa86638e11ac972f2299910193471afd175d",
}
UNCHANGED = (
    "risultati_2025.csv", "liste_2025.csv", "totali_2025.csv",
    "fonti.csv", "controlli_geometrie.json", "sezioni_2025.zip",
)
AREAS = set(range(1, 78))
AREA_FIELDS = {
    "istat", "versione", "stato", "supporto", "area_kmq", "n_parti", "n_civici", "n_punti",
    "n_odonimi", "n_voci", "tot_voci", "pct_voci", "pct_150m", "pct_vic", "diff_aff", "diff_ball",
}
SUPPORT = {"medio": "medium", "basso": "low", "debole": "low"}
SOURCE = "Voronoi su stradario comunale OTT2020 e ANNCSU 01-12-2026, limite ISTAT 01-01-2025"
NOTE = "Stima sperimentale non certificata. Periodo di validità non accertato. Non estendere ad altre consultazioni."


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def encode(obj):
    return (json.dumps(obj, ensure_ascii=False, allow_nan=False, separators=(",", ":")) + "\n").encode()


def rows(data):
    return list(csv.DictReader(io.StringIO(data.decode("utf-8-sig"))))


def check_votes(files):
    results = rows(files["risultati_2025.csv"])
    total, = rows(files["totali_2025.csv"])
    require(len(results) == 78 and total["sezione"] == "COMUNE", "Sezioni o totale mancanti")
    table = {int(row["sezione"]): row for row in results}
    require(set(table) == AREAS | {78} and table[78]["elettori"] == "0", "Sezione ospedaliera")
    require([int(r["lista"]) for r in rows(files["liste_2025.csv"])] == list(range(1, 15)), "Liste")
    require(len(rows(files["fonti.csv"])) == 16, "Inventario XML incompleto")
    for row in results + [total]:
        for suffix, candidates in (("1", ("murone1", "lomoro1", "bevila1")), ("2", ("murone2", "lomoro2"))):
            require(sum(int(row[k]) for k in candidates) == int(row["validi" + suffix]), "Voti candidati")
        require(sum(int(row[f"l{i:02}"]) for i in range(1, 15)) == int(row["val_liste"]), "Voti liste")
    for key in total:
        if key != "sezione" and not key.startswith(("aff", "primo", "p_")):
            require(sum(int(row[key]) for row in results) == int(total[key]), f"Totale incoerente {key}")
    return table


def check_shape(files, fields):
    # Reject unexpected members, including supplementary point layers.
    with zipfile.ZipFile(io.BytesIO(files["sezioni_2025.zip"])) as archive:
        expected = {f"sezioni_2025.{ext}" for ext in ("shp", "shx", "dbf", "prj", "cpg")}
        require(set(archive.namelist()) == expected and archive.testzip() is None, "Archivio Shapefile")
        dbf = archive.read("sezioni_2025.dbf")
        require(int.from_bytes(dbf[4:8], "little") == 77, "Conteggio DBF")
        end = int.from_bytes(dbf[8:10], "little") - 1
        names = {dbf[i:i + 11].split(b"\0")[0].decode("ascii") for i in range(32, end, 32)}
        require(names == fields, "Campi Shapefile inattesi")
        require(int.from_bytes(archive.read("sezioni_2025.shp")[32:36], "little") == 5, "Attesi poligoni")
    audit = json.loads(files["controlli_geometrie.json"])
    require(audit["versione"] == VERSION, "Versione dei controlli")
    for ext in ("geojson", "zip"):
        qa = audit[ext]
        require(qa["sezioni"] == 77 and qa["topologia_contigua"], f"Topologia {ext}")
        for key in ("non_valide", "vuote", "buchi", "sovrapposizioni_mq", "punti_esterni_alla_sezione"):
            require(qa[key] == 0, f"Controllo {key} non superato")
        require(qa["scoperto_mq"] + qa["esterno_mq"] < .01, "Scarto dal limite comunale")


def enrich(data, table, files):
    collection = json.loads(data)
    # Only the original section-level attributes and explicit metadata are admissible.
    fields = set(table[1]) | AREA_FIELDS
    check_shape(files, fields)
    seen = set()
    for feature in collection["features"]:
        props = feature["properties"]
        number = props["sezione"]
        require(set(props) == fields and props["istat"] == "079160", "Campi GeoJSON inattesi")
        require(props["versione"] == VERSION and props["stato"] == "stimato", "Stato della geometria")
        require(number in AREAS - seen, "Geometria mancante o ripetuta")
        seen.add(number)
        geom = feature["geometry"]
        require(geom["type"] in ("Polygon", "MultiPolygon") and geom["coordinates"], "Geometria")
        for key, value in table[number].items():
            expected = value if key in ("primo1", "primo2") else float(value)
            require(props[key] == expected, f"Sezione {number}, dato incoerente {key}")
        gid = f"{VERSION}-{number:03}"
        confidence = SUPPORT[props["supporto"]]
        feature["id"] = gid
        props.update(
            section_geo_id=gid, section_number=number, municipality_istat_code=props["istat"],
            valid_from_year=None, valid_to_year=None, geometry_source=SOURCE,
            geometry_confidence=confidence, notes=NOTE,
            entity_id=gid, entity_type="electoral_section", title=f"Sezione {number} · Comunali 2025",
            geometry_id=gid, geometry_role="approximate_area", spatial_precision="area",
            spatial_method="inferred_approximation", spatial_confidence=confidence,
            verification_status="needs_review", is_inferred=True, source_label=SOURCE,
            source_dataset=VERSION, public_note=NOTE,
        )
    require(seen == AREAS, "Mancano sezioni territoriali")
    result = encode(collection)
    # Verify decimal equality after serialisation, including every coordinate.
    before, after = (json.loads(s, parse_float=Decimal) for s in (data, result))
    for old, new in zip(before["features"], after["features"], strict=True):
        require(old["geometry"] == new["geometry"], "Coordinate modificate")
        require(old["properties"].items() <= new["properties"].items(), "Proprietà originali modificate")
    return result


def web_method(data):
    text = data.decode().replace("  \n", "\n\n")
    old = next(line for line in text.splitlines() if "quintili" in line)
    text = text.replace(old, "- Le mappe delle liste usano soglie fisse del 2%, 5%, 10% e 15%. "
                        "La rappresentazione non descrive il voto individuale o di un edificio.")
    return text.replace(", nelle tavole PDF sono grigie.", ".").encode()


def export(root):
    sources = {}

    def read(rel, digest):
        data = (root / rel).read_bytes()
        require(sha(data) == digest, f"SHA-256 diverso dalla versione verificata per {rel}")
        sources[rel.as_posix()] = digest
        return data

    pinned = {rel: read(rel, checksum) for rel, checksum in PINS.items()}
    manifest = json.loads(pinned[SNAPSHOT / "manifesto.json"])
    require(manifest["versione"] == VERSION and manifest["istat"] == "079160", "Manifesto sorgente")

    def snapshot(name):
        return read(SNAPSHOT / name, manifest["sha256"][name])

    files = {name: snapshot(name) for name in UNCHANGED}
    table = check_votes(files)
    files["sezioni_2025.geojson"] = enrich(snapshot("sezioni_2025.geojson"), table, files)
    files["metodo.md"] = web_method(snapshot("metodo.md"))
    mask, = json.loads(pinned[MASK])["features"]
    require(mask["type"] == "Feature" and mask["geometry"]["type"] in ("Polygon", "MultiPolygon"), "Maschera")
    require(mask["properties"] == {"stato": "non_attribuito", "raggio_m": 150}, "Proprietà maschera")
    files["fuori_150m.geojson"] = encode(mask)
    original, = json.loads(pinned[MASK], parse_float=Decimal)["features"]
    require(original == json.loads(files["fuori_150m.geojson"], parse_float=Decimal), "Maschera modificata")
    # Keep only municipal street rules. No individual address or polling-location layer.
    streets = [[int(r["sezione"]), r["voce"]] for r in rows(pinned[STREETS])
               if r["territoriale"] == "1" and int(r["sezione"]) in AREAS]
    counts = Counter(n for n, _ in streets)
    require(len(streets) == 1293 and set(counts) == AREAS and all(v.strip() for _, v in streets), "Stradario")
    for f in json.loads(files["sezioni_2025.geojson"])["features"]:
        props = f["properties"]
        require(counts[props["sezione"]] == props["tot_voci"], "Conteggio voci per sezione")
    files["vie.json"] = encode(streets)
    manifest.update(
        voci_stradario=len(streets), soglie_liste_pct=[2, 5, 10, 15],
        fonti_sha256=dict(sorted(sources.items())),
        sha256={k: sha(v) for k, v in sorted(files.items())},
    )
    files["manifesto.json"] = (json.dumps(manifest, ensure_ascii=False, indent=2) + "\n").encode()
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("package", type=Path, help="Cartella del pacchetto completo LT079160-2025-v01")
    parser.add_argument("--check", action="store_true", help="Confronta senza scrivere")
    args = parser.parse_args()
    files = export(args.package)
    if not args.check:
        PUBLIC.mkdir(parents=True, exist_ok=True)
        for name, data in files.items():
            (PUBLIC / name).write_bytes(data)
    require({p.name for p in PUBLIC.iterdir()} == set(files), "Contenuto inatteso nella cartella pubblica")
    for name, data in files.items():
        require((PUBLIC / name).read_bytes() == data, f"Export discordante {name}")
        print(f"{name}: {len(data)} byte")
    print(f"{VERSION}: {len(files)} file, {sum(map(len, files.values()))} byte")


if __name__ == "__main__":
    main()
