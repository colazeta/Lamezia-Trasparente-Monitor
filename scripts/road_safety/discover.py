"""Audit the curated incident register and find review candidates in cached XML.

Only URLs from the three local outlets are considered. No crawling of article
pages, copying of stories, automatic merging or writing to the public dataset.
"""

import argparse
import json
import re
import sys
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree

REPORTS = (
    Path(__file__).resolve().parents[2]
    / "artifacts/lamezia-trasparente/src/components/atlas/roads/reports.json"
)
HOSTS = {"www.lametino.it", "www.lameziaterme.it", "cityonelamezia.it"}
EVENT = re.compile(
    r"incident[ei]|scontr[oa]|tamponament|travolt|investit|ribalt|impatt|fuori-strada|"
    r"sinistro|cappott|finisce-(contro|fuori)|perde-il-controllo|sbanda|schianta|"
    r"centauro|ciclista|pedone|falciat|nessun-ferito|illesi|illeso"
)
PLACE = re.compile(
    r"-(via(le)?|corso|piazza|incrocio|rotonda|contrada|localita|traversa|lungomare|"
    r"piazzale|rione|sambiase|nicastro|sant-?eufemia|rotatoria|semaforo|giarre|"
    r"savutan[oa]|ginepri|cafaron[e]|marinella|capizzaglie|pontile|quartiere|bivio|"
    r"scalo|aeroporto|stazione|centro|complanare|strisce|ospedale|cimitero|"
    r"strada-comunale|pista-ciclabile|attraversamento|lamezia|lametin[oa])-"
)
EXCLUDE = re.compile(
    r"calcio|serie-[a-d]-|alto-impatto|basket|investitor|motogp|incidente-probatorio"
)


def valid_url(url):
    address = urlsplit(url)
    return (
        address.scheme == "https"
        and address.netloc in HOSTS
        and not address.query
        and not address.fragment
    )


def candidate(url):
    if not valid_url(url):
        return False
    slug = (
        "-"
        + urlsplit(url).path.rstrip("/").split("/")[-1].removesuffix(".html").lower()
        + "-"
    )
    return bool(EVENT.search(slug) and PLACE.search(slug) and not EXCLUDE.search(slug))


def audit(records):
    seen_ids, seen_urls, signatures = set(), set(), defaultdict(list)
    for record in records:
        key = record["id"]
        if not re.fullmatch(r"CL-\d+", key) or key in seen_ids:
            raise ValueError(f"{key}: invalid or duplicate ID")
        if record["outcome"] not in {"F", "M", "D", "U"} or not record["links"]:
            raise ValueError(f"{key}: missing evidence or invalid outcome")
        if set(record) - {"id", "month", "place", "kind", "outcome", "links", "note"}:
            raise ValueError(f"{key}: unexpected fields")
        date.fromisoformat(record["month"] + "-01")
        if not record["place"].strip() or not record["kind"].strip():
            raise ValueError(f"{key}: missing location or type")
        seen_ids.add(key)
        for link in record["links"]:
            if not valid_url(link) or link.rstrip("/") in seen_urls:
                raise ValueError(f"{key}: invalid or duplicate reference")
            seen_urls.add(link.rstrip("/"))
        signatures[
            record["month"], record["place"].casefold(), record["kind"].casefold()
        ].append(key)
    for keys in signatures.values():
        if len(keys) > 1:
            print("Review possible duplicates", keys, file=sys.stderr)
    return seen_urls


def discover(folder, since, until, used):
    files = sorted(folder.glob("*.xml"))
    if not files:
        raise ValueError("No sitemap XML files")
    candidates = {}
    seen = set()
    for path in files:
        # Keep memory bounded for large publisher sitemaps.
        for _, tag in ElementTree.iterparse(path):
            if tag.tag.rsplit("}", 1)[-1] != "url":
                continue
            url = tag.findtext("{*}loc", "").strip()
            stamp = tag.findtext("{*}lastmod", "")[:10]
            tag.clear()
            if not valid_url(url):
                continue
            key = url.rstrip("/")
            seen.add(key)
            if (
                (stamp and not since <= stamp <= until)
                or key in used
                or not candidate(url)
            ):
                continue
            if key not in candidates or candidates[key]["lastmod"] < stamp:
                candidates[key] = {
                    "lastmod": stamp,
                    "url": url,
                    "status": "needs-review",
                }
    if not seen:
        raise ValueError(
            "No URLs for the three outlets. Use article sitemaps, not just indexes."
        )
    print(
        "XML files:",
        len(files),
        "Unique URLs:",
        len(seen),
        "Register URLs in cache:",
        len(used & seen),
        "Candidates:",
        len(candidates),
        file=sys.stderr,
    )
    return sorted(
        candidates.values(), key=lambda row: (row["lastmod"], row["url"]), reverse=True
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--discover", type=Path, help="Local directory with cached article sitemaps"
    )
    parser.add_argument("--since", type=date.fromisoformat, default=date(2023, 1, 1))
    parser.add_argument("--until", type=date.fromisoformat, default=date.today())
    args = parser.parse_args()
    reports = json.loads(REPORTS.read_text(encoding="utf-8"))
    used = audit(reports)
    print(
        "Episodes:",
        len(reports),
        "References:",
        len(used),
        dict(Counter(r["outcome"] for r in reports)),
        file=sys.stderr,
    )
    if args.discover:
        if args.since > args.until:
            parser.error("--since must be on or before --until")
        for item in discover(
            args.discover, args.since.isoformat(), args.until.isoformat(), used
        ):
            print(json.dumps(item, ensure_ascii=False))
