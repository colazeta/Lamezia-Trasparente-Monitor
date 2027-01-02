"""Metadata-only discovery from the official SNPA annual-report category.
A catalog card is evidence of a candidate edition, never an accepted dataset.
"""
from datetime import datetime, timezone
from html.parser import HTMLParser
from urllib.parse import urlsplit
import json
import re
import argparse
from urllib.request import build_opener, HTTPRedirectHandler
from pathlib import Path

CATALOG = "https://www.snpambiente.it/category/notizie/temi/suolo/consumo-di-suolo/"
RETAINED = Path(__file__).resolve().parents[2] / "artifacts/lamezia-trasparente/src/data/suolo-snpa.json"
TITLE = re.compile(r"^Consumo di suolo,.+\. Edizione (20\d\d)$", re.I)
REPORT = re.compile(r"^Report Ambientali SNPA n\. (\d+)/(20\d\d)\b", re.I)
FIELDS = ("card-title", "card-date", "card-body")


class Cards(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.rows = []
        self.card = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        cls = set(attrs.get("class", "").split())
        if tag == "div":
            self.stack.append(cls)
            if "card-content" in cls and any("article-list" in x for x in self.stack):
                if self.card is not None:
                    raise ValueError("Nested cards")
                self.card = {f: [] for f in FIELDS}
                self.card["links"] = []
        if tag == "a" and self.card is not None and "read-more" in cls:
            self.card["links"].append(attrs.get("href", ""))

    def handle_data(self, data):
        if self.card is not None:
            for field in FIELDS:
                if any(field in x for x in self.stack):
                    self.card[field].append(data)

    def handle_endtag(self, tag):
        if tag == "div" and self.stack:
            cls = self.stack.pop()
            if "card-content" in cls and self.card is not None:
                self.rows.append(self.card)
                self.card = None


def normalized(parts):
    return " ".join(" ".join(parts).split())


def discover(html, retained):
    reader = Cards()
    reader.feed(html)
    reader.close()
    candidates = {}
    for card in reader.rows:
        title = normalized(card["card-title"])
        body = normalized(card["card-body"])
        m = TITLE.fullmatch(title)
        report = REPORT.match(body)
        if not m or not report:
            continue
        year = int(m.group(1))
        if year != int(report.group(2)):
            raise ValueError("Report year mismatch")
        if len(card["links"]) != 1:
            raise ValueError("Ambiguous report link")
        url = card["links"][0]
        u = urlsplit(url)
        if not (u.scheme == "https" and u.netloc == "www.snpambiente.it"
                and u.path.startswith("/pubblicazioni/report-snpa/consumo-di-suolo-")
                and u.path.endswith(f"edizione-{year}/")
                and not (u.query or u.fragment)):
            raise ValueError("Unexpected report URL")
        published = datetime.strptime(normalized(card["card-date"]), "%d/%m/%Y").date()
        if published.year != year:
            raise ValueError("Publication year mismatch")
        row = dict(edition=year,report=int(report.group(1)),published_on=published.isoformat(),url=url)
        if year in candidates and candidates[year] != row:
            raise ValueError("Conflicting editions")
        candidates[year] = row
    if reader.card is not None or not candidates:
        raise ValueError("Incomplete or unrecognized catalog")
    visible = sorted(candidates.values(),key=lambda x:x["edition"],reverse=True)
    latest = visible[0]["edition"]
    if latest < retained:
        raise ValueError("Retained edition not visible; freshness unknown")
    return dict(catalog=CATALOG,retained_edition=retained,scope="visible_catalog_page_only",
                status="new_candidate" if latest>retained else "retained_latest_visible",
                latest_visible_edition=latest,visible_reports=visible,
                content_verified=False,publish=False)


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def read_catalog():
    # One bounded official metadata request, no redirect, alternate route or retry.
    with build_opener(NoRedirect()).open(CATALOG, timeout=20) as response:
        if response.status != 200 or response.geturl() != CATALOG:
            raise ValueError("Unexpected catalog response")
        raw = response.read(2_000_001)
    if not raw or len(raw) > 2_000_000:
        raise ValueError("Catalog size")
    return raw.decode("utf-8")


def retained_edition(path=RETAINED):
    doc = json.loads(path.read_text(encoding="utf-8"))
    edition = doc.get("edition")
    if (type(edition) is not int or not 2000 <= edition <= 2100
            or doc.get("code") != "079160" or doc.get("year") != edition - 1):
        raise ValueError("Unrecognized retained edition")
    return edition


def check_catalog(retained, receipt, fetch_catalog=read_catalog, *, source_mode="official_catalog_live"):
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    if retained is None:
        result = dict(catalog=CATALOG, retained_edition=None, scope="visible_catalog_page_only",
                      status="unavailable", reason="retained_snapshot_invalid", content_verified=False, publish=False)
    else:
        result = read_and_discover(retained, fetch_catalog)
    result["checked_at"] = stamp
    result["source_mode"] = source_mode
    # The receipt is metadata only, never raw page content or a network exception.
    with receipt.open("x", encoding="utf-8") as file:
        json.dump(result, file, ensure_ascii=False, indent=2, allow_nan=False)
        file.write("\n")
    print("SNPA catalog:", result["status"])
    return 0 if result["status"] == "retained_latest_visible" else 1


def read_and_discover(retained, fetch_catalog):
    try:
        html = fetch_catalog()
    except Exception:
        result = dict(catalog=CATALOG, retained_edition=retained, scope="visible_catalog_page_only",
                      status="unavailable", reason="source_unavailable", content_verified=False, publish=False)
    else:
        try:
            result = discover(html, retained)
        except (ValueError, TypeError):
            result = dict(catalog=CATALOG, retained_edition=retained, scope="visible_catalog_page_only",
                          status="unavailable", reason="unrecognized_catalog", content_verified=False, publish=False)
    return result


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--receipt", required=True, type=Path)
    cli.add_argument("--catalog", type=Path, help="Local captured HTML (offline review only)")
    args = cli.parse_args()
    try:
        retained = retained_edition()
    except (OSError, ValueError, TypeError):
        retained = None
    fetch_catalog = (lambda: args.catalog.read_text(encoding="utf-8")) if args.catalog else read_catalog
    mode = "offline_fixture" if args.catalog else "official_catalog_live"
    raise SystemExit(check_catalog(retained, args.receipt, fetch_catalog, source_mode=mode))
