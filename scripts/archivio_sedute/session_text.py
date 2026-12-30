"""Private transcript draft -> text of one sitting, ready to be read and signed.

python -m scripts.archivio_sedute.session_text prepara SCHEDA FUORI --parte GIORNO=BOZZA
python -m scripts.archivio_sedute.session_text firma testo.json --chiave editor.ltkey

Offline. Reads the drafts of tools/whisperx, never audio or voices. A name comes
only from words: the chair gives the floor to a person and thanks the same one.
Votes are never read from speech. Passages that may expose third parties leave
a gap until somebody has read them. Nothing here publishes.
"""
import argparse
import datetime
import hashlib
import json
import os
from pathlib import Path
import re
import unicodedata

from .council_reader import private_export
from .privacy import _IDENTIFIERS, detect

FORMAT = "lt-seduta-1"
DOMAIN = b"LT-seduta-v1\x00"
BLOCK = 700
LONGEST = 45 * 60 * 1000
NEVER = {"reserved", "illegible"}
CHAIR = "presidenza"


def need(condition, message):
    if not condition:
        raise ValueError(message)


def fold(text):
    text = unicodedata.normalize("NFD", text.casefold())
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in text if not unicodedata.combining(c))).strip()


UNITS = ("zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici "
         "quattordici quindici sedici diciassette diciotto diciannove venti").split()
ORDINALS = "primo secondo terzo quarto quinto sesto settimo ottavo nono decimo".split()
NUMBERS = {w: i for i, w in enumerate(UNITS)} | {w: i + 1 for i, w in enumerate(ORDINALS)}
for tens, base in (("venti", 20), ("trenta", 30), ("quaranta", 40)):
    NUMBERS[tens] = base
    for i, unit in enumerate(UNITS[1:10], 1):
        NUMBERS[(tens[:-1] if unit in ("uno", "otto") else tens) + unit] = base + i


def number(word):
    return int(word) if word.isdigit() else NUMBERS.get(word)


# On folded text: no accents, no punctuation, one space.
ROLE = r"(?:il |la |l |al |alla |all |a |ai )?(?:nostro |nostra )?(?:signor |signora )?"
OFFICE = r"(?:consiglier[ea]|capogruppo|assessor[ea]|assessora|vicesindaco|vicesindaca|sindaco|sindaca|dottor|dottoressa|avvocat[oa])"
GIVE = re.compile(r"\b(?:la parola|parola|prego|ha chiesto (?:di (?:parlare|intervenire)|la parola)|"
                  r"interviene|puo intervenire|a lei)\b (?P<after>.*)")
THANK = re.compile(r"\b(?:grazie|ringrazio|ringraziamo)\b (?P<after>.*)")
WHO = re.compile(r"^" + ROLE + r"(?P<office>" + OFFICE + r")? ?(?P<names>.*)")
MOVE = re.compile(r"\b(?:passiamo|procediamo|andiamo|iniziamo|cominciamo|apriamo|trattiamo|"
                  r"riprendiamo|discutiamo|siamo|punto)\b")
LISTED = r"(?:all|dell) ordine del giorno"
POINT = re.compile(r"\b(?:punto numero (?P<a>\w+)|punto (?P<b>\w+) " + LISTED + r"|(?P<c>\w+) punto "
                   + LISTED + r"|numero (?P<d>\w+) " + LISTED + r")\b")
PROPOSAL = re.compile(r"\bproposta (?:numero |n )?(?P<n>\d{1,3} \d{3}|\d{2,5})\b")


class People:
    """The council of that day. Shared surnames need the first name too."""

    def __init__(self, rows):
        self.rows = []
        for row in rows:
            given, *rest = fold(row["name"]).split()
            need(rest and re.fullmatch(r"[a-z]+(?:-[a-z]+)+", row["slug"]), "Persona non valida")
            self.rows.append(dict(row, words=[given, *rest], given=given))
        need(len({r["slug"] for r in self.rows}) == len(self.rows), "Persona ripetuta")
        self.surnames = {w for r in self.rows for w in r["words"][1:]}

    def named(self, after, office=None):
        """One person, or nobody. Never the most likely one."""
        heard = after.split()[:5]
        found = []
        for row in self.rows:
            words = row["words"]
            # The surname is what follows the first name, or its last word.
            for tail in range(1, len(words)):
                surname = words[tail:]
                size = len(surname)
                if any(heard[i:i + size] == surname and i <= 2 for i in range(len(heard))):
                    twins = [r for r in self.rows if r["words"][-size:] == surname]
                    if len(twins) == 1 or row["given"] in heard:
                        found.append(row["slug"])
                    break
        found = sorted(set(found))
        if len(found) == 1:
            return found[0]
        if not found and office in ("sindaco", "sindaca"):
            mayors = [r["slug"] for r in self.rows if r.get("role") == "sindaco"]
            return mayors[0] if len(mayors) == 1 else None
        return None


def cue(rule, sentence, people):
    """(matched, person) for the chair's formula. A formula without a clear name
    still closes the previous speech."""
    match = rule.search(sentence)
    if not match:
        return False, None
    rest = WHO.match(match["after"])
    person = people.named(rest["names"], rest["office"])
    return bool(person or rest["office"]), person


def sentences(draft):
    """WhisperX counts seconds, the caption draft milliseconds."""
    unit = 1 if draft.get("timingUnit") == "ms" else 1000
    last = -1
    rows = []
    need(draft.get("segments"), "Bozza senza testo")
    for segment in draft["segments"]:
        ms = round(segment["start"] * unit)
        need(last <= ms <= 86400000, "Tempi non ordinati")
        last = ms
        for piece in re.split(r"(?<=[.!?])\s+", segment["text"].strip()):
            if piece:
                rows.append((ms, piece))
    return rows


def voices(rows, people):
    """Two agreeing formulas of the chair around a speech give it a name.
    Every formula cuts the text, so that voices are not run together."""
    marks = [None] * len(rows)
    cuts = set()
    start = who = None
    for i, (ms, text) in enumerate(rows):
        plain = fold(text)
        gives, given = cue(GIVE, plain, people)
        thanks, thanked = cue(THANK, plain, people)
        if thanks and who and thanked == who and i > start and ms - rows[start][0] <= LONGEST:
            for j in range(start, i):
                marks[j] = (who, CHAIR)
            marks[start - 1] = marks[i] = (CHAIR, CHAIR)
        if thanks or gives:
            cuts |= {i, i + 1}
            # Inside a speech anybody can thank a colleague. It proves nothing
            # about who is talking: the name is given up, not stretched.
            start, who = (i + 1, given) if gives and given else (None, None)
    return marks, cuts


def points(rows, marks, agenda):
    """Where each point starts. The chair's words, or the minute set by hand."""
    starts = {}
    by_hand = {p["key"]: p["from"] for p in agenda if p.get("from") is not None}
    for key, ms in by_hand.items():
        at = next((i for i, (t, _) in enumerate(rows) if t >= ms), None)
        need(at is not None, "Minuto oltre la fine: punto " + key)
        starts[at] = key
    heard = []
    for i, (ms, text) in enumerate(rows):
        if marks[i] and marks[i][0] != CHAIR:
            continue
        plain = fold(text)
        if not MOVE.search(plain):
            continue
        keys = {p["key"] for m in PROPOSAL.finditer(plain) for p in agenda
                if p.get("proposal") == int(m["n"].replace(" ", ""))}
        for m in POINT.finditer(plain):
            keys.add(str(number(next(filter(None, m.groups())))))
        heard.append((i, ms, keys & {p["key"] for p in agenda}))
    taken = set(by_hand)
    for i, ms, keys in heard:
        # Two points in a sentence, or three within a minute, are being listed.
        near = set().union(*(k for _, t, k in heard if abs(t - ms) <= 60000))
        if len(keys) == 1 and len(near) < 3 and not keys <= taken and i not in starts:
            starts[i], = keys
            taken |= keys
    return starts


COMMON = set(fold("""
Lamezia Terme Comune Consiglio Comunale Giunta Regione Calabria Provincia Catanzaro Nicastro Sambiase
Sant Santa San Eufemia Italia Stato Corte Conti Cassazione Costituzionale Tribunale Procura Repubblica
Ministero Interno Economia Finanze Assessorato Generale Dirigente Ufficio Settore Commissione
Conferenza Capigruppo Collegio Revisori Ordine Giorno Testo Unico Codice Legge Decreto Legislativo
Regolamento Bilancio Previsione Rendiconto Piano Programma Triennale Opere Pubbliche Lavori Pubblici
Polizia Locale Municipale Carabinieri Vigili Fuoco Protezione Civile Multiservizi Sacal Aeroporto Asp
Fratelli Forza Partito Democratico Lega Movimento Stelle Azione Viva Unione Europea Pnrr Tari Imu
Irpef Via Viale Piazza Corso Rione Quartiere Teatro Stadio Cimitero Scuola Istituto Ospedale Parco
Fondo Cassa Depositi Prestiti Gazzetta Ufficiale Gruppo Misto
""").split())
# A title or the first word of a sentence, next to the surname of a listed person.
BESIDE = set(fold("""
Presidente Sindaco Vicesindaco Vicesindaca Assessore Assessora Consigliere Consigliera Capogruppo
Segretario Segretaria Signori Colleghi Collega Buongiorno Grazie Prego Allora Anche Ancora Come Quando
Quindi Perche Ma Se Non E Il La Lo Le Gli Un Una Poi Ora Oggi Bene Ecco Dunque
""").split())
PAIR = re.compile(r"\b([A-ZÀ-Ý][a-zà-ÿ']+)\s+([A-ZÀ-Ý][a-zà-ÿ']+)\b")


def risks(text, people):
    """Kinds that ask for a reader. A person nobody elected counts as one."""
    try:
        kinds = {f["kind"] for f in detect(text)}
    except ValueError:
        return {"illegible"}
    if re.search(r"[<>@]|https?:", text, re.I):
        kinds.add("illegible")
    for pair in PAIR.findall(text):
        words = [fold(w) for w in pair]
        if not (any(w in COMMON for w in words)
                or all(w in BESIDE or w in people.surnames for w in words)
                or any(set(words) <= set(r["words"]) for r in people.rows)):
            kinds.add("third_party")
    return kinds


def blocks(rows, marks, starts, cuts):
    """Sentences of one voice on one point, in blocks a phone can show."""
    out = []
    for i, (ms, text) in enumerate(rows):
        last = out[-1] if out else None
        if (last and i not in starts and i not in cuts and last["mark"] == marks[i]
                and len(last["text"]) + len(text) < BLOCK):
            last["text"] += " " + text
        else:
            out.append(dict(ms=ms, text=text, mark=marks[i], point=starts.get(i)))
    return out


def reread(block, note, people):
    """Apply what a reader decided. Risky words need the reason too."""
    text = note.get("text", block["text"]).strip()
    who = note.get("who", block["mark"][0] if block["mark"] else None)
    need(who is None or who == CHAIR or who in {r["slug"] for r in people.rows},
         "Voce non in elenco: " + note["id"])
    kinds = risks(text, people)
    need(not kinds & NEVER and not any(rule.search(text) for rule in _IDENTIFIERS),
         "Passaggio non pubblicabile: " + note["id"])
    if kinds:
        need(re.fullmatch(r"[A-Z0-9-]{2,20}", note.get("reason", "")),
             "Manca il codice della motivazione: " + note["id"])
    changed = "who" in note
    by = None if who is None else "rilettura" if changed or not block["mark"] else block["mark"][1]
    return dict(ms=block["ms"], who=who, by=by, text=text, read=True)


def part(day, video, draft, people, agenda, notes):
    rows = sentences(draft)
    marks, cuts = voices(rows, people)
    starts = points(rows, marks, agenda)
    for i, key in starts.items():
        if marks[i] is None and not any(p["key"] == key and "from" in p for p in agenda):
            marks[i] = (CHAIR, CHAIR)
    titles = {p["key"]: p for p in agenda}
    chapters = []
    waiting = []
    for block in blocks(rows, marks, starts, cuts):
        if block["point"] or not chapters:
            item = titles.get(block["point"])
            chapters.append(dict(
                key=block["point"] or "apertura",
                title=item["title"] if item else "Apertura dei lavori" if starts else "Tutta la seduta",
                act=item.get("act") if item else None, turns=[]))
        uid = hashlib.sha256(f"{day} {block['ms']} {block['text']}".encode()).hexdigest()[:12]
        turns = chapters[-1]["turns"]
        note = notes.pop(uid, None)
        if note and note.get("ok") is True:
            turns.append(reread(block, note, people))
            continue
        kinds = risks(block["text"], people)
        if kinds:
            waiting.append(dict(id=uid, day=day, ms=block["ms"], why=sorted(kinds),
                                who=block["mark"][0] if block["mark"] else None, text=block["text"]))
            # The gap says that something is missing, not what or whose it is.
            if not turns or turns[-1]["text"] is not None:
                turns.append(dict(ms=block["ms"], who=None, by=None, text=None, read=False))
            continue
        who, by = block["mark"] or (None, None)
        turns.append(dict(ms=block["ms"], who=who, by=by, text=block["text"], read=False))
    return dict(day=day, video=video, chapters=chapters), waiting


def prepare(card, drafts, notes=(), today=None, years=5):
    """The document to sign and, apart, the passages somebody has to read."""
    today = today or datetime.date.today()
    need(1 <= years <= 10, "Durata tra uno e dieci anni")
    need(re.fullmatch(r"(?:albo|editorial)-[a-z0-9-]{1,135}", card["session"]), "Seduta non valida")
    people = People(card["people"])
    videos = {d["day"]: d["video"] for d in card["days"]}
    need(drafts and set(drafts) <= set(videos), "Giorno non in elenco")
    agenda = card["agenda"]
    need(len({p["key"] for p in agenda}) == len(agenda), "Punto ripetuto")
    for item in agenda:
        need(re.fullmatch(r"[a-z0-9-]{1,40}", item["key"]) and item["key"] != "apertura"
             and 0 < len(item["title"]) <= 300, "Punto non valido")
        need(not detect(item["title"]) or item.get("ok") is True,
             "Titolo da rileggere: punto " + item["key"])
    left = {n["id"]: n for n in notes}
    need(len(left) == len(list(notes)), "Rilettura ripetuta")
    days = []
    waiting = []
    makers = set()
    for day in sorted(drafts):
        done, gaps = part(day, videos[day], drafts[day], people, agenda, left)
        days.append(done)
        waiting += gaps
        maker = drafts[day].get("processor")
        makers.add(f"WhisperX {maker['version']} {maker['model']}" if maker else "sottotitoli automatici")
    # A note that finds no passage means the draft changed: stop, do not lose it.
    need(not left, "Riletture senza passaggio: " + ", ".join(sorted(left)))
    until = today.replace(year=today.year + years, **({"day": 28} if (today.month, today.day) == (2, 29) else {}))
    spoke = {t["who"] for d in days for c in d["chapters"] for t in c["turns"]}
    return dict(format=FORMAT, session=card["session"], maker=" e ".join(sorted(makers)),
                updated=today.isoformat(), until=until.isoformat() + "T00:00:00+00:00",
                people=[[r["slug"], r["name"]] for r in people.rows if r["slug"] in spoke],
                days=days), waiting


def pack(document, key):
    """Signed envelope. The Worker refuses anything else."""
    need(document.get("format") == FORMAT, "Documento non riconosciuto")
    from .vault import b64, encode
    payload = encode(document)
    raw = encode(dict(payload=payload, signature=b64(key.sign(DOMAIN + payload.encode())))).encode()
    need(len(raw) <= 4194304, "Testo troppo lungo")
    return raw


def count(document):
    turns = [t for d in document["days"] for c in d["chapters"] for t in c["turns"]]
    return dict(passaggi=len(turns), riletti=sum(t["read"] for t in turns),
                con_nome=sum(t["who"] not in (None, CHAIR) for t in turns),
                in_attesa=sum(t["text"] is None for t in turns),
                punti=sum(len(d["chapters"]) for d in document["days"]), fino=document["until"][:10])


def main():
    cli = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = cli.add_subparsers(dest="command", required=True)
    one = commands.add_parser("prepara")
    one.add_argument("scheda", type=Path)
    one.add_argument("fuori", type=Path)
    one.add_argument("--parte", action="append", required=True, metavar="GIORNO=BOZZA")
    one.add_argument("--rilettura", type=Path)
    one.add_argument("--anni", type=int, default=5)
    two = commands.add_parser("firma")
    two.add_argument("testo", type=Path)
    two.add_argument("--chiave", type=Path, required=True)
    args = cli.parse_args()
    os.umask(0o077)

    def read(path):
        return json.loads(path.read_text(encoding="utf-8"))

    if args.command == "prepara":
        drafts = {}
        for value in args.parte:
            day, _, path = value.partition("=")
            need(day not in drafts, "Giorno ripetuto")
            drafts[day] = read(Path(path))
        document, waiting = prepare(read(args.scheda), drafts,
                                    read(args.rilettura) if args.rilettura else [], years=args.anni)
        args.fuori.mkdir(mode=0o700)
        for name, value in (("testo.json", document), ("da-rileggere.json", waiting)):
            private_export(args.fuori / name, json.dumps(value, ensure_ascii=False, indent=1).encode())
        print(json.dumps(count(document)))
        return
    from .__main__ import confirm, password
    from .vault import unlock
    document = read(args.testo)
    print(json.dumps(dict(count(document), seduta=document["session"])))
    confirm("HO LETTO")
    key = unlock(args.chiave, password("Passphrase della chiave"), True)
    private_export(args.testo.with_suffix(".ltrelease"), pack(document, key))


if __name__ == "__main__":
    main()
