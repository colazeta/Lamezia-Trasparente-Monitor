"""Generate small per-profile series from the archived municipal XML (first round)."""
import csv
import hashlib
import json
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "artifacts/lamezia-trasparente/src/data/generated/councilPreferences2025.json"
SECTIONS = range(1, 79)


def read_sources():
    with (ROOT / "data/processed/source_documents.csv").open(encoding="utf-8-sig") as file:
        return {r["source_doc_id"]: r for r in csv.DictReader(file)}


def extract(sources, context):
    mayor = context["contextType"] == "candidato_sindaco"
    key = "maggioli_2025_sections_mayor_xml" if mayor else context["sourceDocId"]
    source = sources[key]
    raw = (ROOT / source["local_path"]).read_bytes()
    if hashlib.sha256(raw).hexdigest() != source["checksum_sha256"]:
        raise ValueError(f"{key}: checksum inatteso")
    xml = ET.fromstring(raw)
    group, = xml.findall("C0")
    if group.get("NOME") != context.get("listName"):
        raise ValueError(f"{key}: lista inattesa")
    candidate, = (c for c in group.findall("C1") if c.get("NOME") == context["candidateName"])

    def count(block):
        votes, = (v for v in block.findall("V0/V1") if v.get("NUMERO") == candidate.attrib["NUMERO"])
        n = int(votes.attrib["VOTIVALIDI_C1"])
        if n < 0:
            raise ValueError(f"{key}: valore negativo")
        return n

    rows = xml.findall("SV")
    by_number = {int(row.attrib["NUMERO"]): count(row) for row in rows}
    if len(rows) != len(SECTIONS) or sorted(by_number) != list(SECTIONS):
        raise ValueError(f"{key}: sezioni mancanti o duplicate")
    total = count(xml.find("TV"))
    if sum(by_number.values()) != total:
        raise ValueError(f"{key}: totale individuale discordante")
    return {
        "list": context.get("listName"),
        "sourceUrl": source["url"],
        "total": total,
        "votes": [by_number[n] for n in SECTIONS],
    }


def main():
    # Keep one curated mapping of personal identities. Never guess from surname or party.
    config = json.loads(subprocess.check_output([
        "node", "--import", "tsx", "--input-type=module", "-e",
        """import {CURRENT_2025_ELECTORAL_CONTEXT as contexts,
                   INSTITUTIONAL_OFFICIALS as officials}
             from '../lib/db/src/institutional-officials-data.ts';
           console.log(JSON.stringify({contexts, names: Object.fromEntries(
             officials.map(o => [o.slug, o.name]))}));"""
    ], cwd=ROOT / "scripts"))
    sources = read_sources()
    lines = []
    for slug, context in sorted(config["contexts"].items()):
        result = {"slug": slug, "name": config["names"][slug], **extract(sources, context)}
        lines.append(json.dumps(result, ensure_ascii=False, separators=(",", ":")))
    if not lines:
        raise ValueError("Nessuna candidatura")
    OUT.write_text("[\n  " + ",\n  ".join(lines) + "\n]\n", encoding="utf-8")
    print(f"{len(lines)} candidature, {len(SECTIONS)} sezioni ciascuna. Totali verificati.")


if __name__ == "__main__":
    main()
