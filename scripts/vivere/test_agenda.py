from unittest import TestCase
from bs4 import BeautifulSoup
from agenda import ama, event, hints, host, key, municipal, published, scan, summary, tip, validate


def html(s):
    return BeautifulSoup(s, "lxml")


URL = "https://example.org/a"
PLACES = {"tip": {"name": "Sala", "area": "Nicastro", "municipal": "123"}}
SHOW = """<main><h1>Titolo</h1>
<li><span class="tip-k">Quando</span><span>6 Febbraio 2027 · ore 21:00 7 Febbraio 2027 · ore 18:00 e 21:00</span></li>
<li><span class="tip-k">Dove</span><span>TIP Teatro · Lamezia Terme</span></li></main>"""


class AgendaTests(TestCase):
    def test_repliche(self):
        rows = tip(URL, html(SHOW), "cinema")
        self.assertEqual([e["start"] for e in rows],
                         ["2027-02-06T21:00", "2027-02-07T18:00", "2027-02-07T21:00"])
        self.assertEqual(len(set(e["id"] for e in rows)), 3)
        self.assertEqual(rows[1]["cost"], "unknown")
        with self.assertRaises(ValueError):
            tip(URL, html(SHOW.replace("Titolo", "Rinviato")), "cinema")
        with self.assertRaises(ValueError):
            tip(URL, html(SHOW.replace("Lamezia Terme", "Catanzaro")), "cinema")

    def test_municipal(self):
        def section(anchor, body):
            return f'<div><div><div><a id="{anchor}">Comune</a><h2>{anchor}</h2></div></div>{body}</div>'
        s = ('<main><h1 class="to-read">Spettacolo</h1>Data inizio : 4 marzo 2027 Data fine: 4 marzo 2027 '
             'Tipo di evento: Spettacolo teatrale Argomenti: teatro' +
             section("date-e-orari", "21:00 - Inizio 22:00 - Fine") +
             section("luogo", '<a href="/it/vivere/123">Sala</a>') +
             section("costo", "gratuito") + "</main>")
        result = municipal(URL, html(s), PLACES)[0]
        self.assertEqual(result["start"], "2027-03-04T21:00")
        self.assertEqual(result["cost"], "free")
        for changed in ("fine: 7 marzo", "fine: 4 aprile"):
            with self.assertRaises(ValueError):
                municipal(URL, html(s.replace("fine: 4 marzo", changed)), PLACES)
        with self.assertRaises(ValueError):
            municipal(URL, html(s.replace("/123", "/222")), PLACES)

    def test_ama_start(self):
        s = """<script type="application/ld+json">{"@type":"TheaterEvent","name":"Prova",
        "startDate":"2027-01-05T21:00:00events_start_date_timezone",
        "location":{"name":"Teatro Grandinetti Comunale","address":"Lamezia Terme"}}</script>
        <article>Dettagli evento 5 Gennaio | 21:00 &gt; 22:30</article>"""
        self.assertEqual(ama(URL, html(s), "teatro", "2027-01-05T21:00")[0]["end"], "2027-01-05T22:30")
        with self.assertRaises(ValueError):
            ama(URL, html(s), "teatro", "2027-01-06T21:00")

    def test_discovery_only(self):
        xml = '<rss><item><title>Concerto rinviato</title><link>https://example.org/a</link></item></rss>'
        data = {"places": PLACES, "events": []}
        src = {"parser": "rss", "name": "esempio", "url": URL}
        report = scan(data, lambda _: BeautifulSoup(xml, "xml"), "2026-12-01", [src])
        self.assertTrue(report["leads"][0]["alert"])
        self.assertEqual(report["additions"], [])
        self.assertEqual(data["events"], [])

    def test_refresh(self):
        src = {"parser": "cinema", "name": "esempio", "url": "https://example.org/list"}
        index = html('<div class="tip-cin-film"><a href="/a">Titolo</a></div>')
        def fetch(url):
            return index if url == src["url"] else html(SHOW)
        data = {"places": PLACES, "events": []}
        data["events"] = scan(data, fetch, "2026-12-01", [src])["additions"]
        self.assertEqual(len(data["events"]), 3)
        same = scan(data, fetch, "2026-12-02", [src])
        self.assertFalse(same["additions"] or same["review"])
        data["events"][0]["start"] = "2027-02-06T20:00"
        changed = scan(data, fetch, "2026-12-03", [src])
        self.assertEqual(changed["review"][0]["change"]["start"], "2027-02-06T21:00")
        self.assertEqual(data["events"][0]["start"], "2027-02-06T20:00")
        failed = scan(data, lambda _: 1 / 0, "2026-12-03", [src])
        self.assertTrue(failed["sources"]["esempio"]["error"])
        self.assertEqual(len(data["events"]), 3)

    def test_cinema_archive_only_is_a_confirmed_empty_program(self):
        src = {"parser": "cinema", "name": "TIP Teatro", "url": "https://example.org/cinema/"}
        card = """<article class="tip-riga is-passato"><span class="tip-riga-cat tip-cat-cinema">Cinema</span>
        <span class="tip-riga-stato">Archivio</span><h2><a href="/past">Film passato</a></h2></article>"""
        index = f'<h1>Cinema al TIP Teatro</h1><div id="lista" class="tip-blog-lista">{card}</div>'
        future = event(URL, "Film già in agenda", "Cinema", "tip", "2027-02-07T18:00")
        data = {"places": PLACES, "events": [future]}
        fetched = []
        def fetch(url):
            fetched.append(url)
            return html(index)
        result = scan(data, fetch, "2027-01-01", [src])
        stats = result["sources"][src["name"]]
        self.assertEqual(stats["archive_cards"], 1)
        self.assertNotIn("warning", stats)
        self.assertEqual(fetched, [src["url"]])
        self.assertFalse(result["additions"])
        self.assertEqual(data["events"], [future])
        self.assertTrue(any(x.get("id") == future["id"] for x in result["review"]))
        body = summary(result, data)
        self.assertIn("Fonti raggiunte: 1 su 1", body)
        self.assertIn("Fonti con soli appuntamenti in archivio", body)
        self.assertNotIn("Fonti da controllare", body)

    def test_cinema_empty_program_stays_unknown_with_incomplete_or_mixed_markup(self):
        src = {"parser": "cinema", "name": "TIP Teatro", "url": URL}
        card = """<article class="tip-riga is-passato"><span class="tip-riga-cat tip-cat-cinema">Cinema</span>
        <span class="tip-riga-stato">Archivio</span><h2><a href="/past">Film passato</a></h2></article>"""
        def wrap(content):
            return f'<h1>Cinema al TIP Teatro</h1><div id="lista" class="tip-blog-lista">{content}</div>'
        for page in [wrap(""), wrap(card.replace("Archivio", "In programma")),
                     wrap(card.replace("is-passato", "is-futuro")),
                     wrap(card + card.replace("Archivio", "In programma")),
                     wrap(card.replace("tip-cat-cinema", "tip-cat-ricrii")),
                     wrap(card).replace("Cinema al TIP Teatro", "Altra pagina"),
                     wrap(card) + '<div class="tip-cin-film">Programma incompleto</div>']:
            with self.subTest(page=page):
                result = scan({"places": PLACES, "events": []}, lambda _: html(page), "2027-01-01", [src])
                stats = result["sources"][src["name"]]
                self.assertIn("warning", stats)
                self.assertNotIn("archive_cards", stats)
                self.assertIn("Fonti da controllare", summary(result, {"places": PLACES, "events": []}))

    def test_cinema_program_links_take_priority_over_archive_cards(self):
        src = {"parser": "cinema", "name": "TIP Teatro", "url": "https://example.org/cinema/"}
        listing = html("""<h1>Cinema al TIP Teatro</h1>
        <div class="tip-cin-film"><a href="/a">Film futuro</a></div>
        <div id="lista" class="tip-blog-lista"><article class="tip-riga is-passato">
        <span class="tip-riga-cat tip-cat-cinema">Cinema</span><span class="tip-riga-stato">Archivio</span>
        <h2><a href="/past">Film passato</a></h2></article></div>""")
        result = scan({"places": PLACES, "events": []},
                      lambda url: listing if url == src["url"] else html(SHOW),
                      "2027-01-01", [src])
        self.assertEqual(len(result["additions"]), 3)
        self.assertNotIn("archive_cards", result["sources"][src["name"]])
        self.assertNotIn("warning", result["sources"][src["name"]])

    def test_validation(self):
        e = event(URL, "Titolo", "Cinema", "tip", "2027-02-07T18:00", checked="2026-12-18")
        self.assertEqual(e["id"], key(URL))
        for bad in [dict(e, end="2027-02-07T17:00"), dict(e, start="2027-02-30T12:00"),
                    dict(e, sources=[]), dict(e, place="missing"), dict(e, booking="javascript:test()")]:
            with self.assertRaises(ValueError):
                validate({"places": PLACES, "events": [bad]})
        with self.assertRaises(ValueError):
            validate({"places": PLACES, "events": [e, dict(e, id="bis")]})
        with self.assertRaises(ValueError):
            host("http://example.org")

    def test_summary(self):
        data = {"places": {"tip": {"name": "Sala", "area": "Nicastro"}}, "events": [
            event(URL, "Titolo", "Cinema", "tip", "2027-02-06T21:00")]}
        result = dict(date="2027-01-01", sources={"a": {"links": 1}, "b": {"error": "Timeout"}},
                      additions=data["events"], review=[dict(url=URL, id="x", change={"start": "1"})],
                      leads=[dict(source="a", title="[Concerto](x) rinviato", url=URL, alert=True)])
        body = summary(result, data)
        self.assertIn("Appuntamenti nuovi: 1 ·", body)
        self.assertIn("Fonti raggiunte: 1 su 2", body)
        self.assertIn("- [Concerto (x) rinviato](https://example.org/a) · a", body)
        self.assertIn("cambia start", body)
        self.assertIn("## Sedi senza posizione\n\n- Sala", body)

    def test_hints(self):
        page = html("<article>Lamezia Terme, sabato 2 gennaio alle ore 17.30 nella Sala. "
                    "Il 12 dicembre 2026 si era tenuto il primo incontro, il 31 febbraio no.</article>")
        found = hints(page, "2026-12-23", PLACES)
        self.assertEqual(found, dict(days=["2027-01-02"], hours=["17:30"], places=["tip"], lamezia=True))
        self.assertEqual(published("https://example.org/a/2026/12/11/titolo/1/"), "2026-12-11")
        self.assertEqual(published("https://example.org/x/2026_12_23/titolo"), "2026-12-23")
        self.assertIsNone(published("https://example.org/titolo-2026.html"))

    def test_leads(self):
        listing = html('''<main><a href="/n/2026/12/01/vecchia/">Vecchia</a>
        <a href="/n/2026/12/20/nuova/">Nuova</a><a href="/n/2026/12/20/nuova/#comment">Commenta</a></main>''')
        src = {"parser": "links", "name": "esempio", "url": "https://example.org/n/", "selector": "main a[href]"}
        page = html("<article>A Lamezia il 27 dicembre</article>")
        report = scan({"places": PLACES, "events": []}, lambda u: listing if u == src["url"] else page,
                      "2026-12-23", [src, dict(src, name="doppione")])
        self.assertEqual([x["title"] for x in report["leads"]], ["Nuova"])
        self.assertEqual(report["leads"][0]["days"], ["2026-12-27"])
