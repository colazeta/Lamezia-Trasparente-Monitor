"""Publish no files. Prepare checked official series for review in a separate directory."""
import argparse
import csv
from hashlib import sha256
import io
import json
from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import urlopen

from build_context import SOURCES, rows

# Only the optional live FOI update requires xlrd.
FOI_ROOT = "https://rivaluta.istat.it/Rivaluta/Widget/"
ECB_KEY = "MIR.M.IT.B.A2C.A.C.A.2250.EUR.N"

def get(url):
    with urlopen(url, timeout=60) as response:
        payload = response.read(4_000_000)
    if len(payload) >= 4_000_000:
        raise ValueError(f"Oversized response for {url}")
    return payload

def foi_url():
    text = get(FOI_ROOT + "populateTavoleAction.action").decode("latin-1")
    def field(name):
        return re.search(f'name="{name}" value="([a-zA-Z0-9]+)"', text).group(1)
    month, year = field("ultimoMese"), field("ultimoAnno")
    return FOI_ROOT + "TavoleStream.action?" + urlencode(dict(meseA=month, annoA=year, tav=7, ultimoAnno=year, ultimoMese=month))

def foi(raw):
    import xlrd
    sheet = xlrd.open_workbook(file_contents=raw).sheet_by_index(0)
    if "senza tabacchi" not in sheet.name or sheet.ncols != 14:
        raise ValueError("Check FOI schema")
    labels = [str(x) for x in sheet.col_values(0)]
    if not all(any(phrase in x for x in labels) for phrase in ("1,3730", "1,0710", "1,2140")):
        raise ValueError("Check FOI conversion factors")
    if any(re.match("Base (20[3-9]|202[6-9])", x) for x in labels):
        raise ValueError("New reference period, review FOI conversion")
    for i, label in enumerate(labels):
        if re.fullmatch("20[0-9][0-9]", label):
            yield sheet.row_values(i)

def interest(raw):
    issues = {r["period"]: r["issue"] for r in rows("taeg.csv")}
    for row in csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))):
        if row["KEY"] != ECB_KEY or row["UNIT"] != "PCPA":
            raise ValueError("Unexpected ECB series")
        year, month = row["TIME_PERIOD"].split("-")
        if month in ("06", "12") and row["OBS_STATUS"] == "A":
            period = f"{year}-S{int(month)//6}"
            yield [period, format(float(row["OBS_VALUE"]), ".2f"), issues.get(period, "ECB")]

def ipab(raw):
    indexes = {}
    for r in csv.DictReader(io.StringIO(raw.decode("utf-8-sig"))):
        area = r["REF_AREA"]
        if area not in ("IT", "ITFG") or r["PURCHASES_DWELLINGS"] != "ALL" or r["MEASURE"] != "4":
            continue
        if (r["FREQ"],r["DATA_TYPE"]) not in (("A","106"),("Q","105")):
            continue
        bucket = indexes.setdefault(r["TIME_PERIOD"], {})
        if area in bucket:
            raise ValueError(f"Duplicate IPAB observation {r}")
        bucket[area] = (float(r["OBS_VALUE"]), r["OBS_STATUS"])
    for k in sorted(indexes):
        if "ITFG" not in indexes[k] and k.endswith(("-Q1", "-Q3")):
            print("Waiting for the subnational release", k)
            continue
        it, sts_it = indexes[k]["IT"]
        sud, sts_sud = indexes[k]["ITFG"]
        if k == "2025" and (it != 100 or sud != 100):
            raise ValueError("Check reference year")
        yield [k,it,sud,sts_it,sts_sud]

def transform(outputs):
    yield "foi.csv", list(next(rows("foi.csv")).keys()), list(foi(outputs["foi"]))
    yield "taeg.csv", ["period","taeg_pct","issue"], list(interest(outputs["taeg"]))
    yield "ipab.csv", ["period","it_2025","sud_isole_2025","it_status","sud_status"], list(ipab(outputs["ipab"]))

def stage(target, outputs, urls):
    target.mkdir(exist_ok=False, parents=True)
    metadata = {k:dict(url=urls[k], sha256=sha256(v).hexdigest()) for k,v in outputs.items()}
    for name, fields, records in transform(outputs):
        if not records or len(records) != len(set(str(row[0]) for row in records)):
            raise ValueError(f"Empty or repeated records for {name}")
        old = {r[fields[0]]:list(r.values()) for r in rows(name)} if (Path(__file__).parent/name).exists() else {}
        new = {str(r[0]):list(map(str,r)) for r in records}
        if old.keys() - new.keys():
            raise ValueError(f"Missing periods in {name}")
        with (target/name).open("x", encoding="utf-8", newline="") as out:
            writer = csv.writer(out, lineterminator="\n")
            writer.writerow(fields)
            writer.writerows(records)
        print(name, "new", sorted(new.keys()-old.keys()), "changed", [k for k in old if old[k]!=new[k]])
    (target/"release.json").write_text(json.dumps(metadata, indent=2)+"\n", encoding="utf-8")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("target", type=Path, help="New candidate directory. The checked-in files remain intact.")
    args = parser.parse_args()
    urls = dict(foi=foi_url(), taeg=SOURCES["taegApi"], ipab=SOURCES["ipabApi"])
    stage(args.target, {k:get(u) for k,u in urls.items()}, urls)
