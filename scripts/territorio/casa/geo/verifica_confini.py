"""Confronto con due distribuzioni secondarie dei perimetri della stessa fonte OMI."""
import argparse
import io
import xml.etree.ElementTree as ET
from pathlib import Path
from zipfile import ZipFile

import shapely as sh
from geografie import clean, digest, download, encoded, json, metric, shape, write

KMZ = ("https://raw.githubusercontent.com/ondata/quotazioni-immobiliari-agenzia-entrate/"
       "33bd87b935c77e761a84df6ce1e7dd9d844a7750/kmz/Provincia%2520di%2520CATANZARO%25202018-2.kmz")
AGID = "https://cruscotto-italia.dati.gov.it/data/"


def ring(node):
    coords = node.find(".//{*}coordinates").text.strip()
    return [tuple(map(float, c.split(",")[:2])) for c in coords.split()]


def read_kmz(data):
    if digest(data) != "ccb0e92815a1ce6166ab4bee4620b9389ca191e3848468457f718cb0aa0c9905":
        raise ValueError("Il KMZ onData non corrisponde alla revisione attesa")
    with ZipFile(io.BytesIO(data)) as archive:
        item, = (n for n in archive.namelist() if "LAMEZIA TERME 2018-2.kml" in n)
        root = ET.fromstring(archive.read(item))
    result = {}
    for mark in root.findall(".//{*}Placemark"):
        zone = mark.find('.//{*}Data[@name="CODZONA"]/{*}value').text
        polygons = [sh.Polygon(ring(p.find("{*}outerBoundaryIs")), [ring(r) for r in p.findall("{*}innerBoundaryIs")])
                    for p in mark.findall(".//{*}Polygon")]
        result[zone] = metric(clean(sh.MultiPolygon(polygons)))
    return result


def read_geo(data):
    return {f["properties"]["zona"]: metric(clean(shape(f["geometry"]))) for f in data["features"]}


def verify(args):
    addresses = {"CZ_20182.kmz": KMZ, "agid.geojson": AGID + "omi_full/079160.geojson",
                 "agid_meta.json": AGID + "omi/079160.json"}
    payloads = {}
    for name, address in addresses.items():
        path = args.cache / name
        if not path.exists():
            write(path, download(address))
        payloads[name] = path.read_bytes()
    agid = json.loads(payloads["agid.geojson"])
    meta = json.loads(payloads["agid_meta.json"])
    if (agid["_generated_at"] != meta["_generated_at"] or meta["codcom"] != "M208"
            or agid["_istat"] != "079160" or agid["_license"] != "CC-BY 4.0"):
        raise ValueError("Controllare l'allineamento temporale e la licenza Cruscotto Italia")
    s = meta["_data_period"].replace("/", "")
    results = {"sources": addresses, "hashes": {k: digest(v) for k, v in payloads.items()},
               "generated_agid": meta["_generated_at"], "periods": {}}
    for sem, reference, cutoff in [("20182", read_kmz(payloads["CZ_20182.kmz"]), 0.99999), (s, read_geo(agid), .99)]:
        data = read_geo(json.loads((args.out / f"{sem}.geojson").read_bytes()))
        if data.keys() != reference.keys():
            raise ValueError(f"Elenco zone discordante {sem}")
        iou = {k: round(v.intersection(reference[k]).area / v.union(reference[k]).area, 8)
               for k, v in sorted(data.items())}
        if min(iou.values()) < cutoff:
            raise ValueError(f"Geometrie discordanti {sem}")
        results["periods"][sem] = iou
        print(sem, len(iou), "IoU minimo", min(iou.values()))
    write(args.out / "controlli.json", encoded(results))


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--cache", type=Path, default=Path("raw"))
    cli.add_argument("--out", type=Path, default=Path("out"))
    verify(cli.parse_args())
