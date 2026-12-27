"""Rigenera gli estratti per Lamezia. Scritture atomiche indipendenti per fonte."""

import argparse
import csv
import hashlib
import io
import json
import re
import subprocess
import sys
import tempfile
from collections import Counter
from datetime import date
from pathlib import Path
from urllib.request import urlopen
from xml.etree import ElementTree as ET
from zipfile import ZipFile

from bs4 import BeautifulSoup
import edifici_mim
from pyproj import Transformer
from shapely import make_valid, set_precision, transform
from shapely.geometry import shape, mapping


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "artifacts/lamezia-trasparente/src/components/atlas/changes"
CODE = "079160"
BASE = "https://sinacloud.isprambiente.it/"
CLC = BASE + "arcgisina/rest/services/corine_land_cover/CorineLandCover/MapServer/"
COAST = BASE + "arcgisadv/rest/services/coste/Assetto_costiero_anno_"
QUERY = "/query?geometry=16.20,38.84,16.38,39.04&geometryType=esriGeometryEnvelope&inSR=4326&outSR=4326&outFields=*&f=geojson"
WFS = "https://gna.cultura.gov.it/ogc/wfs?service=WFS&version=1.1.0&request=GetFeature&typeName=ms:MOSI_"
TYPES = ["multipoint", "multilinea", "multipolygon"]
URL = {
    **edifici_mim.URL,
    "ru": "https://www.catasto-rifiuti.isprambiente.it/index.php?aa=2024&nomecom=Lamezia+Terme&nomeprov=Catanzaro&nomereg=Calabria&pg=detComune&providb=079&regid=18079160&regidb=18",
    "cg": "https://www.catasto-rifiuti.isprambiente.it/index.php?aa=2025&comune=18079160&comuned=Lamezia+Terme&nomeprov=Catanzaro&p=1&pg=detcosticomuneproc&prov=079&reg1=Calabria&regid=18&regid2=18",
    "quake": "https://emidius.mi.ingv.it/CPTI15-DBMI15/query_eq/eq_info/16380327_1505_000_info.htm",
    "lav": "https://esploradati.istat.it/databrowser/DWL/PERMPOP/MATPEN/matrix_pendoLAVORO_2021.zip",
    "names": "https://www.istat.it/storage/codici-unita-amministrative/Elenco-comuni-italiani.csv",
    "dash": "https://cruscotto-italia.dati.gov.it/data/dashboard/079160.json",
    "mare": "https://www.arpacal.it/allegati/report%20balneazione%20con%20elenco%20classificazione%20delle%20acque%20di%20balneazione%202025.pdf",
    "arpa": "https://www.arpacal.it/allegati/Classificazione__acque_di_balneazione2023.pdf",
    "2006": COAST + "2006/FeatureServer/0" + QUERY,
    "dyn": COAST + "2020/FeatureServer/1" + QUERY,
    **{f"change{i}": CLC + str(i) + QUERY for i in range(4)},
    **{
        t: WFS + t + "&srsName=EPSG:4326&bbox=38.83,16.18,39.04,16.42,EPSG:4326"
        for t in TYPES
    },
}


def require(condition, label):
    if not condition:
        raise ValueError(label)


def rows(raw):
    for row in BeautifulSoup(
        raw.decode("utf-8-sig", errors="replace"), "html.parser"
    ).select("tr"):
        yield [
            cell.get_text(strip=True) for cell in row.find_all("td", recursive=False)
        ]


def number(v):
    return float(v.replace(".", "").replace(",", "."))


def waste(get):
    costs = {}
    for r in rows(get("cg")):
        if r and r[0] == "Lamezia Terme":
            require(len(r) == 13 and r[2] == "1" and r[1] not in costs, "costi")
            costs[r[1]] = (int(number(r[3])), number(r[-1]))
    data = []
    for r in rows(get("ru")):
        if len(r) > 1 and r[1] == "Comune di Lamezia Terme":
            yr, _, pop, rd, total, percent, _, _ = r
            costPop, cost = costs.get(yr, (None, None))
            require(
                abs(number(rd) / number(total) * 100 - number(percent)) < 0.006,
                "percentuale",
            )
            data.append(
                dict(
                    year=int(yr),
                    residents=int(number(pop)),
                    separate=number(rd),
                    total=number(total),
                    share=number(percent),
                    cost=cost,
                    costResidents=costPop,
                )
            )
    require(
        data and max(costs) == str(max(x["year"] for x in data)), "anni non allineati"
    )
    return sorted(data, key=lambda x: -x["year"])


def jobs(get):
    names = {
        r[4]: r[6]
        for r in csv.reader(io.StringIO(get("names").decode("cp1252")), delimiter=";")
    }
    require(names[CODE] == "Lamezia Terme", "codice ISTAT")
    flows = {}
    with ZipFile(io.BytesIO(get("lav"))) as z:
        info = z.getinfo("matrix_pendoLAVORO_2021.txt")
        require(info.file_size < 40_000_000, "dimensione ISTAT")
        for r in csv.DictReader(
            io.TextIOWrapper(z.open(info), encoding="utf-8-sig"), delimiter="\t"
        ):
            a, b = r["Procom_res"], r["Procom_lav"]
            if CODE not in (a, b):
                continue
            other = b if a == CODE else a
            row = flows.setdefault(
                other,
                dict(code=other, name=names[other], incoming=0, outgoing=0, internal=0),
            )
            field = "internal" if a == b else "incoming" if b == CODE else "outgoing"
            require(not row[field] and int(r["Pendolari"]) > 0, "flusso non valido")
            row[field] = int(r["Pendolari"])
    return sorted(flows.values(), key=lambda x: x["code"])


def schools(get):
    db = json.loads(get("dash"))
    require(db["anagrafica"]["istat_code"] == CODE, "scuole di altro comune")
    s = db["scuole"]
    data = [
        dict(
            code=r["codice_scuola"],
            name=r["denominazione"],
            address=r["indirizzo"] or "",
            kind=r["tipologia"],
        )
        for r in s["scuole"]
    ]
    require(
        len(data) == s["kpi"]["n_scuole"] and "DS0400SCUANAGRAFESTAT" in s["_source"],
        "anagrafe",
    )
    return dict(
        year=s["anno_scolastico"],
        asOf=s["data_estrazione"],
        rows=sorted(data, key=lambda x: x["code"]),
    )


def quakes(get):
    keys = {"IT_64844", "IT_64847", "IT_64874", "IT_64876"}
    return [
        dict(id=r[2], name=r[3], lat=float(r[5]), lon=float(r[6]), mcs=int(r[7]))
        for r in rows(get("quake"))
        if len(r) == 8 and r[2] in keys
    ]


def archaeology(get):
    groups = Counter()
    seen = set()
    for kind in TYPES:
        tree = ET.fromstring(get(kind))
        require(
            tree.tag.endswith("}FeatureCollection")
            and tree.find(".//{*}Exception") is None,
            "WFS",
        )
        features = tree.findall(".//{*}MOSI_" + kind)
        require(0 < len(features) < 1000, "GNA troncato")
        for f in features:
            if f.findtext("{*}LCC") != "Lamezia Terme" or f.findtext("{*}LCP") != "CZ":
                continue
            key = f.findtext("{*}ACCC")
            require(key and key not in seen, "identificativo GNA")
            seen.add(key)
            groups[f.findtext("{*}OGD_MACRO_value").capitalize()] += 1
    return [dict(category=k, count=v) for k, v in sorted(groups.items())]


def bathing(get):
    # No republication of the underlying PDF tables. Check identity and totals.
    summary = []
    for year, src in [(2023, "arpa"), (2025, "mare")]:
        text = subprocess.run(
            ["pdftotext", "-layout", "-", "-"],
            input=get(src),
            capture_output=True,
            check=True,
        ).stdout.decode()
        values = {}
        for line in text.splitlines():
            if "IT018079160" not in line:
                continue
            code, one, two = line.split()[-3:]
            length, quality = (one, two) if year == 2025 else (two, one)
            require(
                "LAMEZIA TERME" in line
                and code not in values
                and quality in ("E", "ECCELLENTE"),
                "riesaminare classificazione",
            )
            values[code] = int(length)
        require(
            set(values) == {f"IT01807916000{i}" for i in range(1, 10)},
            "tratti incompleti",
        )
        summary.append(
            dict(year=year, excellent=len(values), metres=sum(values.values()))
        )
    return summary


def features(raw):
    d = json.loads(raw)
    require(
        d["type"] == "FeatureCollection"
        and not d.get("exceededTransferLimit")
        and 0 < len(d["features"]) < 1000,
        "risposta GIS incompleta",
    )
    return d["features"]


def coast(get):
    result = []
    for src, year in [("2006", 2006), ("dyn", 2020)]:
        for f in features(get(src)):
            p = f["properties"]
            if str(p["cod_istat"]) != "18079160" or p["descrizion"] != "Bassa":
                continue
            g = shape(f["geometry"])
            require(
                g.geom_type in ["LineString", "MultiLineString"] and g.is_valid,
                "linea di costa",
            )
            for line in getattr(g, "geoms", [g]):
                result.append(
                    dict(
                        year=year,
                        kind=p["modifica_2006_2020"] if year == 2020 else "Riva 2006",
                        points=[[round(y, 6), round(x, 6)] for x, y in line.coords],
                    )
                )
    return sorted(result, key=lambda r: (r["year"], r["points"]))


def olives(get):
    boundary = ROOT / "data/processed/territorio/lamezia_confine_comunale.geojson"
    area = shape(json.loads(boundary.read_text())["features"][0]["geometry"])
    project = Transformer.from_crs(4326, 3035, always_xy=True).transform
    changes = []
    for i, period in enumerate(["2012–2018", "2006–2012", "2000–2006", "1990–2000"]):
        for f in features(get("change" + str(i))):
            a, b = f["properties"]["change"].split("-")
            if "223" not in (a, b) or a == b:
                continue
            g = make_valid(shape(f["geometry"])).intersection(area)
            ha = transform(g, project, interleaved=False).area / 10000
            if ha < 0.005:
                continue
            changes.append(
                dict(
                    period=period,
                    before=a,
                    after=b,
                    ha=round(ha, 2),
                    geometry=mapping(set_precision(g, 0.000001)),
                )
            )
    return sorted(
        changes, key=lambda r: (r["period"], r["before"], r["after"], r["ha"])
    )


BUILD = {
    "rifiuti": waste,
    "pendolari": jobs,
    "scuole": schools,
    "barriere": edifici_mim.build,
    "sisma": quakes,
    "archeologia": archaeology,
    "balneazione": bathing,
    "costa": coast,
    "oliveti": olives,
}


def validate(key, data, previous=None):
    if key == "rifiuti":
        require(
            [r["year"] for r in data] == list(range(data[0]["year"], 2009, -1))
            and data[0]["year"] >= 2025,
            "serie incompleta",
        )
        require(
            all(
                0 < r["share"] < 100 and (r["cost"] or r["year"] in (2010, 2018))
                for r in data
            ),
            "mancano costi",
        )
    elif key == "pendolari":
        require(
            len(data) >= 252 and sum(r["internal"] for r in data) > 0, "flussi mancanti"
        )
    elif key == "scuole":
        require(
            len(data["rows"]) == len({r["code"] for r in data["rows"]}) >= 60,
            "codici scuola",
        )
        require(
            all(
                re.fullmatch(r"CZ[A-Z0-9]{8}", r["code"]) and r["name"]
                for r in data["rows"]
            ),
            "codice o nome",
        )
        require(not previous or data["asOf"] >= previous["asOf"], "anagrafe obsoleta")
        require(
            not previous or len(data["rows"]) >= len(previous["rows"]),
            "calo di copertura da verificare",
        )
    elif key == "barriere":
        edifici_mim.validate(data)
    elif key == "sisma":
        require(len(data) == len({r["id"] for r in data}) == 4, "località")
    elif key == "archeologia":
        require(sum(r["count"] for r in data) >= 80, "copertura GNA ridotta")
        counts = {r["category"]: r["count"] for r in data}
        require(
            all(counts.get(r["category"], 0) >= r["count"] for r in (previous or [])),
            "verificare revisioni GNA",
        )
    elif key == "balneazione":
        require(
            len(data) == 2 and all(r["metres"] == 9031 for r in data), "tratti variati"
        )
    elif key == "costa":
        require(
            {r["year"] for r in data} == {2006, 2020}
            and all(
                38.83 < y < 39.05 and 16.18 < x < 16.38
                for r in data
                for y, x in r["points"]
            ),
            "coordinate costa",
        )
    elif key == "oliveti":
        require(
            len(data) >= 9
            and all("223" in (r["before"], r["after"]) and r["ha"] > 0 for r in data),
            "transizioni",
        )
    if previous and key not in ("scuole", "rifiuti", "archeologia"):
        require(
            data == previous,
            "revisione di edizione storica, verificare prima di sostituire",
        )
    if previous and key == "rifiuti":
        require(
            data[-len(previous) :] == previous,
            "rettifica storica, verificare i consuntivi",
        )


def refresh(key, cache=None):
    sources = []

    def get(name):
        url = URL[name]
        if cache:
            raw = (cache / name).read_bytes()
            if name in edifici_mim.URL:
                url = edifici_mim.COPIES[name]
                if (
                    hashlib.sha256(raw.replace(b"\r\n", b"\n")).hexdigest()
                    != edifici_mim.DIGEST[name]
                ):
                    raise ValueError("Cache MIM non verificata")
        elif name in edifici_mim.URL:
            raw, url = edifici_mim.fetch(name)
        else:
            with urlopen(URL[name], timeout=60) as response:
                raw = response.read(40_000_001)
            require(len(raw) <= 40_000_000, "fonte troppo grande")
        source = dict(url=url, sha256=hashlib.sha256(raw).hexdigest())
        if name in edifici_mim.URL:
            source["originalUrl"] = URL[name]
        sources.append(source)
        return raw

    path = OUT / (key + ".json")
    old = json.loads(path.read_text()) if path.exists() else {}
    data = json.loads(json.dumps(BUILD[key](get), allow_nan=False))
    validate(key, data, old.get("data"))
    metadata = edifici_mim.provenance() if key == "barriere" else None
    if old.get("data") == data and (metadata is None or old.get("method") == metadata):
        print(key, "invariato")
        return
    snapshot = dict(
        code=CODE, acquired=date.today().isoformat(), sources=sources, data=data
    )
    if metadata is not None:
        snapshot["method"] = metadata
    with tempfile.NamedTemporaryFile("w", dir=OUT, delete=False) as t:
        json.dump(
            snapshot, t, ensure_ascii=False, separators=(",", ":"), allow_nan=False
        )
        t.write("\n")
    Path(t.name).replace(path)
    print(key, "aggiornato")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--cache", type=Path)
    parser.add_argument("--source", action="append", choices=BUILD)
    args = parser.parse_args()
    failed = []
    for key in args.source or BUILD:
        try:
            refresh(key, args.cache)
        except Exception as e:
            print(key, "conservata versione precedente:", e, file=sys.stderr)
            failed.append(key)
    sys.exit(bool(failed))
