"""LMS, edizione verificata il 18 dicembre 2026. Non inferire orari fuori tabella."""

import hashlib
import json
import re
import sys
import urllib.request
from pathlib import Path

import fitz

HERE = Path(__file__).resolve().parent
BASE = "https://www.lameziamultiservizi.it/wp-content/uploads/"


def table(path):
    # Alcune schede contengono solo tracciati. Impronte dei glifi per questa
    # specifica versione, mai riutilizzate automaticamente su un PDF modificato.
    def glyph(d):
        n = len(d["items"])
        if n == 39:
            return "1" if d["items"][0][0] == "c" else "4"
        return {
            36: "0",
            52: "2",
            73: "3",
            50: "5",
            60: "6",
            26: "7",
            56: "8",
            54: "9",
            32: ":",
        }.get(n, "?")

    cells = []
    with fitz.open(path) as doc:
        page = doc[0]
        if page.get_text():
            for x, y, x1, _, t, *_ in page.get_text("words"):
                if re.fullmatch(r"\d\d:\d\d", t):
                    cells.append([(x + x1) / 2, y, t])
        else:
            ds = page.get_drawings()
            for i, d in enumerate(ds):
                if len(d["items"]) != 32:
                    continue
                t = "".join(glyph(x) for x in ds[i - 2 : i + 3])
                r = d["rect"]
                if re.fullmatch(r"\d\d:\d\d", t) and r.width < 2:
                    cells.append([r.x0, r.y0, t])

    def cluster(k):
        rows = []
        for c in sorted(cells, key=lambda a: a[k]):
            if not rows or abs(c[k] - rows[-1][-1][k]) > 3:
                rows.append([])
            rows[-1].append(c)
        return [sum(c[k] for c in row) / len(row) for row in rows]

    def idx(a, z):
        return min(range(len(a)), key=lambda i: abs(a[i] - z))

    xs, ys = cluster(0), cluster(1)
    rows = [["-"] * len(xs) for _ in ys]
    for x, y, t in cells:
        a = rows[idx(ys, y)]
        j = idx(xs, x)
        if a[j] != "-":
            raise ValueError((path, x, y, t))
        a[j] = t
    return rows


def extract(folder):
    folder.mkdir(exist_ok=True, parents=True)
    data = {}
    for filename, digest in json.loads((HERE / "schede.json").read_text()).items():
        path = folder / filename
        if not path.exists():
            urllib.request.urlretrieve(BASE + filename, path)
        if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError(f"Verificare nuova scheda {filename} prima di aggiornare")
        data[re.search(r"(\d+(-BIS)?)\.", filename)[1]] = table(path)
    return data


def timetable(rows):
    # I/E = feriale invernale/estivo, F/D = festivo ordinario invernale/estivo
    trips = []

    def block(line, days, keys, start, columns):
        for col in columns:
            stops = []
            offset = 0
            for i, key in enumerate(keys.split(), start):
                cell = rows[line][i][col]
                if cell == "-":
                    continue
                h, m = map(int, cell.split(":"))
                if h >= 24 or m >= 60:
                    raise ValueError(cell)
                if line == "10" and h == 0 and stops and stops[-1][1] // 60 == 23:
                    offset = 1440
                t = h * 60 + m + offset
                if stops and t <= stops[-1][1]:
                    raise ValueError((line, days, col, i, key, stops[-1], t))
                stops.append([key, t])
            if len(stops) < 2:
                raise ValueError((line, start, col, stops))
            trips.append([line, days, stops])

    one = "polo nicotera piave mazzini borelli colombo moro osp comune savutano piazza stadio moro terminal"
    block("1", "I", "terminal moro " + one, 0, range(14))
    block("1", "E", "terminal " + one, 0, range(14, 26))
    block("1", "FD", "terminal " + one, 0, range(26, 32))
    two = "terminal polo nicastro vittoria gronchi murat foderaro bizantini bruzia "
    block(
        "211", "I", two + "savutano comune madonnina miceli moro terminal", 0, range(11)
    )
    block("211", "E", two + "madonnina miceli moro terminal", 0, range(11, 22))
    for day, cols in [("I", range(11)), ("E", range(11, 21))]:
        block(
            "3",
            day,
            "terminal polo nicastro progresso scarpino guiscardo murat3 raffaele rotatoria scina progresso vinci terminal",
            0,
            cols,
        )
    for day, cols in [("I", range(10)), ("E", range(10, 20)), ("FD", range(20, 24))]:
        extra = "lido " if day == "I" else ""
        block(
            "4",
            day,
            "terminal moro osp comune piscina piazza cimitero vetere marinella "
            + extra
            + "bruno europa fs",
            0,
            cols,
        )
        block(
            "4",
            day,
            "fs bruno "
            + extra
            + "marinella vetere cimitero piazza piscina comune osp moro terminal",
            13,
            cols,
        )
    five = "terminal moro stadio osp piazza cimitero "
    back = "pietro nucleo azienda fs bruno cimitero "
    block(
        "5",
        "I",
        five + "bruno ginepri europa mare fs azienda nucleo pietro",
        0,
        range(10),
    )
    block("5", "I", back + "piazza osp stadio moro borelli terminal", 14, range(10))
    summer = [10, 12, 15, 16, 17, 18, 19, 20]  # colonne di testo nelle note escluse
    block("5", "E", five + "caronte bruno mare fs azienda nucleo pietro", 0, summer)
    block(
        "5",
        "E",
        back + "caronte cimitero piazza osp stadio moro borelli terminal",
        14,
        summer,
    )
    for day, first in [("I", 0), ("E", 1)]:
        block(
            "6",
            day,
            "terminal mazzini conforti normanni magola fronti bivioz zangarona cimnico indipendenza mazzini terminal",
            0,
            range(first * 6, first * 6 + 6),
        )
        cols = range(first * 9, first * 9 + 9)
        block(
            "8",
            day,
            "terminal mazzini pieta stadio canneto palazzetto agip piazza kennedy cimitero caronte terme",
            0,
            cols,
        )
        block(
            "8",
            day,
            "terme caronte cimitero kennedy piazza agip palazzetto canneto stadio pieta borelli terminal",
            12,
            cols,
        )
        cols = range(first * 2, first * 2 + 2)
        block("9", day, "terminal moro piazza gasperi gabella acqua caria", 0, cols)
        block("9", day, "caria acqua gabella gasperi piazza moro terminal", 7, cols)
    block(
        "10",
        "ED",
        "terminal mazzini piazza cimitero vetere marinella mare europa fs europa ginepri marinella vetere cimitero piazza stadio borelli terminal",
        0,
        range(9),
    )
    for days, cols in [("IE", range(12)), ("FD", range(12, 15))]:
        block(
            "12",
            days,
            "terminal polo nicotera piave mazzini borelli stadio canneto piazza savutano comune osp barbuto reillo miceli moro terminal",
            0,
            cols,
        )
    head = "terminal moro piazza dicembre "
    block(
        "13",
        "I",
        head + "fredda mitoio terme berchet piazza moro terminal",
        0,
        range(2),
    )
    block(
        "13",
        "E",
        head + "mina fredda mitoio terme mina berchet piazza moro terminal",
        0,
        [2, 3],
    )
    block("14", "I", head + "terme bivioa mina piazza moro terminal", 0, range(2))
    for days, cols in [("I", range(5)), ("E", [6, 7, 9, 10])]:
        block(
            "15",
            days,
            "terminal moro adda mazzini duca lazio bella mille borelli colombo terminal",
            0,
            cols,
        )
    block(
        "17",
        "I",
        "terminal moro muretto crozzano maria bucolia borelli terminal",
        0,
        range(2),
    )
    block(
        "17",
        "E",
        "terminal duca bella crozzano maria bucolia mercuri borelli terminal",
        0,
        [3, 5],
    )
    block(
        "17-BIS",
        "I",
        "borelli terminal serra annunziata mercuri zito casturi spina borelli terminal",
        0,
        range(2),
    )
    block(
        "18",
        "I",
        head
        + "miglierina cantarelle serracastagna schieno vsup vinf terme berchet piazza",
        1,
        [1, 2],
    )
    for i in range(1, 37):
        for j, names in [(0, ["air", "fs"]), (2, ["fs", "air"])]:
            pair = rows["90"][i][j : j + 2]
            if j == 2 and pair == ["07:50", "-"]:
                # LINEA90.pdf, quinta riga: 08:00 nel livello grafico (verifica visiva).
                pair = ["07:50", "08:00"]
            times = [int(t[:2]) * 60 + int(t[-2:]) for t in pair]
            if not times[0] < times[1]:
                raise ValueError(pair)
            via_sirio = (j == 0 and times[0] == 975) or (
                j == 2 and times[0] in {470, 770, 890, 920, 950, 1010, 1130}
            )
            trips.append(["90", "IE" if via_sirio else "IEFD", list(zip(names, times))])
    block("91", "IE", "fs ss18 inail pietro", 0, range(7))
    block("91", "IE", "pietro inail ss18 fs", 4, range(7))
    return trips


if __name__ == "__main__":
    trips = timetable(extract(Path(sys.argv[1])))
    Path(sys.argv[2]).write_text(json.dumps(trips, separators=(",", ":")) + "\n")
