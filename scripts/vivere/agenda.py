"""Vivere Lamezia. Legge fonti pubbliche e prepara una proposta separata dal sito."""
import argparse
import hashlib
import json
import re
import time
from datetime import date, datetime, timedelta
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from zoneinfo import ZoneInfo

from luoghi import check_place, registry, review as review_places

HERE = Path(__file__).resolve().parent
DATA = HERE.parents[1] / "artifacts/lamezia-trasparente/src/data/vivere.json"
SOURCES = json.loads((HERE / "fonti.json").read_text())
MONTHS = "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre".split()
CATEGORIES = {"Teatro", "Cinema", "Musica", "Libri", "Arte", "Natura", "Laboratori",
              "Sport", "Tradizioni", "Incontri"}
ALERT = re.compile(r"\b(?:annullat[oaie]|sospes[oaie]|rinviat[oaie]|spostat[oaie]|rimandat[oaie]|"
                   r"posticipat[oaie]|variazione|rettifica|sold out|esaurit[oi]|cambio (?:orario|data|sede))\b", re.I)
TOPIC = re.compile(r"teatr|spettacol|libro|libreria|cinema|proiezion|mostr[ae]\b|arte\b|concerto|musica|"
                   r"festival|laboratori|museo|visita|escursion|trekking|passeggiat|cammino|sport|partita|"
                   r"bambin|famigli|natale|presep|carnevale|rassegna|cultur|incontro|sagra|danza|poesi", re.I)
DAY = r"\d{1,2} [A-Za-z]+ \d{4}"
CLOCK = r"(?:[01]\d|2[0-3]):[0-5]\d"
STAMP = re.compile(r"/(20\d\d)[/_](\d\d)[/_](\d\d)(?=[/_]|$)")
MENTION = re.compile(r"\b([0-3]?\d)°?\s+(" + "|".join(MONTHS) + r")(?:\s+(20\d\d))?\b", re.I)
HOUR = re.compile(r"\bore\s+([01]?\d|2[0-3])(?:[:.,]([0-5]\d))?\b", re.I)
RECENT = 14  # giorni entro cui una notizia può annunciare qualcosa di nuovo


def day(value):
    d, m, y = value.lower().split()
    month = next(i for i, name in enumerate(MONTHS, 1) if m in (name, name[:3]))
    return date(int(y), month, int(d)).isoformat()


def text(node):
    return " ".join(node.stripped_strings) if node else ""


def host(url):
    parsed = urlsplit(url)
    if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.port:
        raise ValueError("collegamento non valido")
    return parsed.hostname.removeprefix("www.")


def key(url, slot=0):
    return hashlib.sha256(f"{url}#{slot}".encode()).hexdigest()[:16]


def event(url, title, category, place, start, cost="unknown", slot=0, **extra):
    return dict(id=key(url, slot), title=title, category=category, place=place, start=start,
                cost=cost, sources=[url], **{k: v for k, v in extra.items() if v})


def municipal(url, soup, places):
    main = soup.select_one("main")
    body = text(main)

    def section(anchor):
        item = main.select_one("a#" + anchor)
        return " ".join(list(item.parent.parent.parent.stripped_strings)[2:]) if item else ""

    title = text(main.select_one("h1.to-read"))
    dates = re.search(rf"Data inizio\s*:\s*({DAY})\s+Data fine\s*:\s*({DAY})", body)
    times = re.findall(CLOCK, section("date-e-orari"))
    detail = section("cos-")
    if not dates or dates[1] != dates[2] or len(times) != 2 or times[0] == "00:00":
        raise ValueError("programma o intervallo da scomporre")
    if ALERT.search(title + " " + detail) or len(set(re.findall(CLOCK, detail)) - set(times)):
        raise ValueError("possibile variazione o altri orari nella descrizione")
    link = main.select_one("#luogo")
    link = link.parent.parent.parent.select_one('a[href*="/vivere/"]') if link else None
    venue = link["href"].rsplit("/", 1)[-1] if link else ""
    place = next((p for p, v in places.items() if venue and v.get("municipal") == venue), None)
    if not place:
        raise ValueError("verificare sede e indirizzo")
    kind = body.partition("Tipo di evento:")[2].partition("Argomenti:")[0].strip().lower()
    categories = {"spettacolo teatrale": "Teatro", "manifestazione musicale": "Musica",
                  "presentazione libro": "Libri", "raduno sportivo": "Sport",
                  "spettacolo di danza": "Teatro", "dibattito/dialogo pubblico": "Incontri",
                  "mostra": "Arte", "concerto": "Musica", "proiezione cinematografica": "Cinema"}
    category = categories.get(kind)
    if not category:
        raise ValueError("verificare tipologia e apertura al pubblico")
    raw = section("costo").casefold()
    if "prenot" in raw or "iscrizion" in raw:
        raise ValueError("controllare le condizioni di accesso")
    cost = ("free" if raw in ("gratuito", "evento gratuito", "ingresso gratuito", "gratuita")
            else "paid" if "a pagamento" in raw or "acquista" in raw else "unknown")
    start = day(dates[1]) + "T"
    return [event(url, title, category, place, start + times[0], cost,
                  end=start + times[1] if times[1] not in ("23:59", "00:00") else None)]


def ama(url, soup, kind, expected):
    # I metadati possono avere un suffisso di fuso malformato. Fa fede l'orario locale visibile.
    data = next(d for tag in soup.select('script[type="application/ld+json"]')
                if isinstance(d := json.loads(tag.string), dict) and d.get("@type", "").endswith("Event"))
    where = data["location"]
    place = {"Teatro Grandinetti Comunale": "grandinetti",
             "Foyer del Teatro Grandinetti Comunale": "foyer"}.get(where["name"])
    visible = text(soup.select_one("article") or soup)
    dt = re.search(rf"Dettagli evento\s+(\d{{1,2}} [A-Za-z]+(?: \d{{4}})?)\s*\|\s*({CLOCK})\s*>\s*({CLOCK})", visible)
    if not place or "Lamezia Terme" not in str(where["address"]) or not dt:
        raise ValueError("sede o orario da confermare")
    start = day(dt[1] if len(dt[1].split()) == 3 else dt[1] + " " + expected[:4]) + "T" + dt[2]
    if (start != expected or start != data["startDate"][:16] or ALERT.search(visible)
            or re.search("Cancelled|Postponed|Rescheduled", data.get("eventStatus", ""))):
        raise ValueError("possibile cambio di programma")
    ticket = soup.select_one('a[href^="https://www.liveticket.it/"]')
    return [event(url, data["name"], "Musica" if kind == "musica" else "Teatro", place,
                  start, "paid" if ticket or "Acquista biglietto" in visible else "unknown",
                  end=start[:11] + dt[3], series="AMA Calabria")]


def tip(url, soup, kind):
    main = soup.select_one("main")
    fields = {text(k): text(k.find_next_sibling()) for k in main.select(".tip-k")}
    if fields.get("Dove") != "TIP Teatro · Lamezia Terme" or ALERT.search(text(main)):
        raise ValueError("verificare sede o avvisi")
    dates = re.findall(rf"({DAY})\s*·\s*ore\s*((?:{CLOCK})(?: e {CLOCK})*)", fields["Quando"])
    pairs = [(day(d), h) for d, hour in dates for h in re.findall(CLOCK, hour)]
    if not pairs or len(pairs) != len(re.findall(CLOCK, fields["Quando"])):
        raise ValueError("controllare le repliche")
    ticket = main.select_one('a[href^="https://www.diyticket.it/events/"]')
    return [event(url, text(main.select_one("h1")), "Cinema" if kind == "cinema" else "Teatro",
                  "tip", d + "T" + h, "paid" if ticket else "unknown", slot=i,
                  booking=ticket["href"] if ticket else None)
            for i, (d, h) in enumerate(pairs)]


def identity(e):
    return (re.sub(r"[\W_]", "", e["title"].casefold()), e["start"], e["place"])


def validate(data):
    ids, seen = set(), set()
    for venue, v in data["places"].items():
        if not v.get("name") or not v.get("area"):
            raise ValueError(venue)
        if "point" in v:
            lat, lon = v["point"]
            if not (38.84 < lat < 39.08 and 16.12 < lon < 16.43 and host(v["geoSource"])):
                raise ValueError(venue)
        check_place(venue, v)
    for e in data["events"]:
        try:
            if not re.fullmatch(r"[a-z0-9-]+", e["id"]) or e["id"] in ids or identity(e) in seen:
                raise ValueError("doppione")
            if e["category"] not in CATEGORIES or e["place"] not in data["places"] or not e["title"].strip():
                raise ValueError("scheda incompleta")
            if e["cost"] not in ("free", "paid", "unknown") or e.get("status", "scheduled") not in (
                    "scheduled", "cancelled", "postponed", "soldout", "changed"):
                raise ValueError("stato o costo")
            if not e["sources"]:
                raise ValueError("fonte mancante")
            for link in e["sources"] + ([e["booking"]] if e.get("booking") else []):
                host(link)
            date.fromisoformat(e["checked"])
            for dt in {e["start"], e.get("end", e["start"])}:
                if not re.fullmatch(rf"\d{{4}}-\d\d-\d\d(?:T{CLOCK})?", dt):
                    raise ValueError("data o ora")
                datetime.fromisoformat(dt)
            if "end" in e and (e["end"] <= e["start"] or len(e["end"]) != len(e["start"])):
                raise ValueError("intervallo incoerente")
        except (KeyError, ValueError) as err:
            raise ValueError(f"{e.get('id')} · {err}") from err
        seen.add(identity(e))
        ids.add(e["id"])


def published(url, item=None):
    """Giorno di pubblicazione, se la fonte lo dichiara nel feed o nell'indirizzo."""
    try:
        if item is not None and item.pubDate:
            return parsedate_to_datetime(text(item.pubDate)).date().isoformat()
        found = STAMP.search(url)
        return date(*map(int, found.groups())).isoformat() if found else None
    except (TypeError, ValueError):
        return None


def hints(doc, today, places):
    """Giorni futuri, orari e sedi note citati da una notizia. Solo dati, nessun testo."""
    # Molte testate usano «article» anche per i richiami: conta quello col titolo della pagina.
    blocks = [b for b in doc.select("article, main") if b.select_one("h1")] or doc.select("article, main")
    body = text(min((b for b in blocks if len(text(b)) > 400), key=lambda b: len(text(b)), default=None)
                or (blocks or [doc])[0])
    now, days = date.fromisoformat(today), set()
    for d, m, y in MENTION.findall(body):
        month = MONTHS.index(m.lower()) + 1
        for year in [int(y)] if y else [now.year, now.year + 1]:
            try:
                when = date(year, month, int(d))
            except ValueError:
                continue
            if now < when <= now + timedelta(days=300):
                days.add(when.isoformat())
    low = body.casefold()
    return dict(days=sorted(days),
                hours=sorted({f"{int(h):02d}:{m or '00'}" for h, m in HOUR.findall(body)}),
                places=sorted(k for k, v in places.items() if v["name"].casefold() in low),
                lamezia="lamezia" in low)


class Fetch:
    def __init__(self):
        self.cache = {}
        self.last = {}

    def __call__(self, url):
        import requests
        from bs4 import BeautifulSoup
        if url in self.cache:
            return self.cache[url]
        original = url
        domain = host(url)
        if domain not in {host(s["url"]) for s in SOURCES}:
            raise ValueError("dominio non registrato")
        for _ in range(4):
            time.sleep(max(0, self.last.get(domain, 0) + 1 - time.monotonic()))
            self.last[domain] = time.monotonic()
            with requests.get(url, timeout=(10, 25), stream=True, allow_redirects=False,
                              headers={"User-Agent": "LameziaTrasparente/1.0 (+https://lamezia-trasparente.pages.dev/vivere-lamezia/)"}) as r:
                if r.is_redirect:
                    url = urljoin(url, r.headers["Location"])
                    if host(url) != domain:
                        raise ValueError("redirect fuori dominio")
                    continue
                r.raise_for_status()
                buf = bytearray()
                for block in r.iter_content(32768):
                    buf.extend(block)
                    if len(buf) > 3_000_000:
                        raise ValueError("risorsa troppo grande")
                if not buf:
                    raise ValueError("risposta vuota")
                self.cache[original] = BeautifulSoup(buf.decode("utf-8"), "xml" if b"<rss" in buf[:1024] else "lxml")
                return self.cache[original]
        raise ValueError("troppi redirect")


def tip_cinema_archive_count(soup):
    """Recognise the source's archive-only cinema listing, never a blank page."""
    if (text(soup.select_one("h1")) != "Cinema al TIP Teatro"
            or soup.select(".tip-cin-film")):
        return 0
    cards = soup.select("#lista.tip-blog-lista article.tip-riga")
    badges = soup.select(".tip-riga-stato")
    if not cards or len(badges) != len(cards):
        return 0
    if not all("is-passato" in card.get("class", [])
               and text(card.select_one(".tip-riga-stato")) == "Archivio"
               and text(card.select_one(".tip-riga-cat.tip-cat-cinema")) == "Cinema"
               and card.select_one("h2 a[href]") for card in cards):
        return 0
    return len(cards)


def targets(source, fetch, today, stats):
    url, kind = source["url"], source["parser"]
    soup = fetch(url)
    oldest = (date.fromisoformat(today) - timedelta(days=RECENT)).isoformat()
    if kind == "rss":
        if not soup.select("item"):
            raise ValueError("feed senza articoli")
        for item in soup.select("item")[:80]:
            title = text(item.title)
            if (published(text(item.link), item) or today) < oldest:
                continue
            if TOPIC.search(title) or ALERT.search(title) or "Lamezia" in source["name"] and "cultura/" in text(item.link):
                yield text(item.link), title, ""
    elif kind == "comune":
        pages = [url]
        for page in pages:
            doc = fetch(page)
            for a in doc.select("main a[href]"):
                href = urljoin(url, a["href"])
                if host_safe(href) != host(url):
                    continue
                path = urlsplit(href)
                if re.fullmatch(r"/it/eventi/[^/]+", path.path):
                    yield href, text(a), ""
                elif (path.path == "/it/eventi" and re.fullmatch(r"page=[1-9]\d?", path.query)
                      and path.query != "page=1" and href not in pages and len(pages) < 12):
                    pages.append(href)
    elif kind in ("teatro", "musica"):
        for a in soup.select("a[href]:has(.event-title)"):
            if text(a.select_one(".event-city")) == "Lamezia Terme":
                start = day(text(a.select_one(".event-date"))) + "T" + text(a.select_one(".event-start-time"))
                if start[:10] >= today:
                    yield urljoin(url, a["href"]), text(a.select_one(".event-title")), start
    else:
        selector = {"cinema": ".tip-cin-film a[href]", "ricrii": ".tip-ev-prog a.t[href]"}.get(kind, source.get("selector"))
        if kind == "cinema" and (archive_count := tip_cinema_archive_count(soup)):
            stats["archive_cards"] = archive_count
        for a in soup.select(selector):
            href = urljoin(url, a.get("href", "")).split("#")[0]
            if (a.get("href") and "#" not in a["href"] and text(a)
                    and (published(href) or today) >= oldest):
                yield href, text(a), ""


def host_safe(url):
    try:
        return host(url)
    except ValueError:
        return None


def scan(data, fetch, today, sources=SOURCES):
    events = data["events"]
    by_id = {e["id"]: e for e in events}
    by_key = {identity(e): e for e in events}
    reviewed = {u for e in events for u in e["sources"]}
    results, candidates, review, leads, visited = {}, [], [], [], set()
    told = set()
    for src in sources:
        name, kind = src["name"], src["parser"]
        stats = results[name] = dict(links=0, parsed=0, errors=0)
        try:
            seen = set()
            for url, title, start in targets(src, fetch, today, stats):
                if url in seen or host_safe(url) != host(src["url"]):
                    continue
                seen.add(url)
                stats["links"] += 1
                if kind in ("rss", "links"):
                    same = re.sub(r"[\W_]", "", title.casefold())[:80]
                    if (url not in reviewed or ALERT.search(title)) and not {url, same} & told:
                        told |= {url, same}
                        leads.append(dict(source=name, title=title[:170], url=url, alert=bool(ALERT.search(title))))
                    continue
                if url in visited or stats["links"] > 180:
                    continue
                visited.add(url)
                try:
                    doc = fetch(url)
                    if kind == "comune":
                        rows = municipal(url, doc, data["places"])
                    elif kind in ("teatro", "musica"):
                        rows = ama(url, doc, kind, start)
                    else:
                        rows = tip(url, doc, kind)
                    for e in rows:
                        if e["start"][:10] < today:
                            continue
                        e["checked"] = today
                        validate({"places": data["places"], "events": [e]})
                        stats["parsed"] += 1
                        previous = by_id.get(e["id"])
                        duplicate = by_key.get(identity(e))
                        if previous:
                            fields = ("title", "category", "place", "start", "end", "cost", "booking")
                            diff = {k: e.get(k) for k in fields if e.get(k) != previous.get(k)}
                            # Le verifiche manuali sanno più della scheda: contano solo le smentite.
                            if identity(e) == identity(previous):
                                diff.pop("title", None)
                            if e["cost"] == "unknown":
                                diff.pop("cost", None)
                            if not previous.get("end") or kind == "comune":
                                diff.pop("end", None)
                            if diff:
                                review.append(dict(url=url, id=e["id"], change=diff))
                        elif duplicate or url in reviewed:
                            review.append(dict(url=url, title=title, reason="fonte già presente o doppione",
                                               known=True, candidate=e))
                        else:
                            candidates.append(e)
                            by_key[identity(e)] = e
                except (ValueError, StopIteration, KeyError, TypeError, AttributeError) as err:
                    review.append(dict(url=url, title=title, reason=str(err) or "formato cambiato",
                                       known=url in reviewed))
                except Exception as err:
                    stats["errors"] += 1
                    review.append(dict(url=url, reason=type(err).__name__))
            if not stats["links"] and not stats.get("archive_cards") and kind not in ("rss", "links"):
                stats["warning"] = "Fonte senza schede in programma o layout cambiato"
        except Exception as err:
            stats["error"] = type(err).__name__
        print(name, stats, flush=True)
    for lead in leads[:120]:
        try:
            lead.update(hints(fetch(lead["url"]), today, data["places"]))
        except Exception as err:
            lead["unread"] = type(err).__name__
    for e in events:
        if e.get("end", e["start"])[:10] >= today and e["sources"][0] not in visited:
            review.append(dict(id=e["id"], url=e["sources"][0], known=True,
                               reason="verificare fonte esterna o scheda non più in elenco"))
    return dict(date=today, sources=results, additions=candidates, review=review, leads=leads)


def summary(result, data):
    """Riepilogo leggibile: prima le novità, poi che cosa resta da leggere."""
    def line(url, label, note=""):
        label = re.sub(r"[\[\]<>|`@]", " ", label).strip() or "senza titolo"
        return f"- [{label}]({url})" + (f" · {note}" if note else "")

    today = result["date"]
    down = [n for n, s in result["sources"].items() if "error" in s or s.get("warning")]
    alerts = [x for x in result["leads"] if x["alert"]]
    # Restano nel file completo le notizie senza una data futura o fuori da Lamezia.
    ahead = [x for x in result["leads"] if not x["alert"] and x.get("days") and x.get("lamezia")]
    unread = [x for x in result["leads"] if not x["alert"] and "unread" in x]
    titles = {e["id"]: e["title"] for e in data["events"]}

    def signs(x):
        named = [data["places"][k]["name"] for k in x.get("places", [])]
        return " · ".join(filter(None, [x["source"], ", ".join(x.get("days", [])[:6]),
                                        ", ".join(x.get("hours", [])[:4]), ", ".join(named[:3])]))

    # Molte date dello stesso programma rimandano a una sola pagina.
    again = {}
    for x in result["review"]:
        if "change" not in x:
            again.setdefault((x["url"], x["reason"], x.get("known", False)), []).append(x.get("title") or titles.get(x.get("id")) or x["url"])
    missing = sorted({data["places"][e["place"]]["name"] for e in data["events"]
                      if (e.get("end") or e["start"])[:10] >= today
                      and "point" not in data["places"][e["place"]]})
    out = [f"# Vivere Lamezia · controllo del {today}", "",
           f"Appuntamenti nuovi: {len(result['additions'])} · Schede da rivedere: {sum(not x.get('known') for x in result['review'])} · "
           f"Notizie con date future: {len(ahead)} su {len(result['leads'])} · "
           f"Fonti raggiunte: {len(result['sources']) - len(down)} su {len(result['sources'])}"]
    for title, rows in (
            ("Nuovi appuntamenti", [line(e["sources"][0], e["title"], f"{e['start']} · {data['places'][e['place']]['name']}")
                                    for e in result["additions"]]),
            ("Possibili variazioni", [line(x["url"], x["title"], signs(x)) for x in alerts]
             + [line(x["url"], titles.get(x["id"], x["id"]), "cambia " + ", ".join(x["change"])) for x in result["review"] if "change" in x]),
            ("Notizie da leggere", [line(x["url"], x["title"], signs(x)) for x in ahead]),
            ("Notizie non aperte", [line(x["url"], x["title"], x["source"]) for x in unread]),
            ("Da rivedere", [line(url, names[0], reason) for (url, reason, known), names in again.items() if not known]),
            ("Già in agenda, da ricontrollare alla fonte", [
                line(url, names[0] + (f" (+{len(names) - 1})" if len(names) > 1 else ""))
                for url, names in {url: names for (url, _, known), names in again.items() if known}.items()]),
            ("Sedi senza posizione", ["- " + name for name in missing]),
            ("Fonti con soli appuntamenti in archivio", [
                f"- {name} · {s['archive_cards']} schede in archivio; nessuna in programma nella pagina"
                for name, s in result["sources"].items() if s.get("archive_cards")]),
            ("Fonti da controllare", ["- " + name for name in down])):
        if rows:
            out += ["", "## " + title, ""] + rows
    return "\n".join(out) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="directory esterna per esito e proposta, senza pubblicazione")
    parser.add_argument("--data", type=Path, default=DATA)
    args = parser.parse_args()
    data = json.loads(args.data.read_text())
    validate(data)
    print(len(data["events"]), "appuntamenti validati")
    if not args.out:
        return
    today = datetime.now(ZoneInfo("Europe/Rome")).date().isoformat()
    result = scan(data, Fetch(), today)
    result["positions"] = review_places(data["places"], registry())
    args.out.mkdir(parents=True, exist_ok=True)
    (args.out / "riepilogo.md").write_text(summary(result, data))
    (args.out / "controlli.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    draft = dict(data, events=sorted(data["events"] + result["additions"], key=lambda e: (e["start"], e["id"])))
    validate(draft)
    (args.out / "proposta.json").write_text(json.dumps(draft, ensure_ascii=False, indent=2) + "\n")
    if all("error" in s for s in result["sources"].values()):
        raise SystemExit("Nessuna fonte raggiungibile. Conservare la versione pubblicata.")


if __name__ == "__main__":
    main()
