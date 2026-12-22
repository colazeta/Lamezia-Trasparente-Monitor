"""Dalla notizia trovata alla scheda. Le uscite di lettura restano private, le schede passano da una PR.

  coda       riunisce gli spogli privati in una lista di lettura, per possibile episodio
  scarta     annota una notizia letta ed esclusa, perché non torni in lista
  scheda     compila e controlla una scheda da una bozza breve, scrive solo con --scrivi
  riepilogo  conteggi pubblicabili di un controllo automatico, senza titoli né collegamenti
"""
import argparse
from collections import Counter
import copy
from datetime import date, datetime, timedelta, timezone
from functools import lru_cache
import json
from pathlib import Path
import re
import secrets
import sys
import time
from urllib.parse import unquote, urlsplit

from archivi import NOTI, STOP
from registro import DATI, EDIZIONE, INIZIO, ROMA, ROOT, VOCI, indice, normalizza, verifica

SCARTI = Path(__file__).with_name("scarti.json")
MOTIVI = {
    "altro-comune": "il fatto è avvenuto altrove",
    "fuori-periodo": "il fatto è anteriore al 2025 o non databile",
    "non-pertinente": "non descrive un episodio di cronaca",
    "gia-in-scheda": "ripete un episodio già descritto senza aggiungere elementi",
    "non-verificabile": "mancano riscontri sufficienti",
}
NOMI = {v["codice"]: v["tipologia"] for v in VOCI}
SRC = DATI.parent
# Parole comuni negli indirizzi degli articoli, poco utili per riconoscere lo stesso fatto.
GENERICHE = STOP | set("""calabria catanzaro cronaca notizie html video foto comune città zona centro via viale
 piazza corso uomo donna persone anno enne denunciato denunciati arrestati arresto operazione controlli sequestro
 sequestrato incendio furto rapina fiamme fuoco vigili squadra mobile guardia finanza procura giudice notte""".split())


def leggi(percorso):
    return json.loads(Path(percorso).read_text(encoding="utf-8"))


def salva(percorso, dati):
    Path(percorso).write_text(json.dumps(dati, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def senza_www(url):
    return url.replace("https://www.", "https://")


def chiave(url):
    return indice(dict(url=url, pubblicata="", gia_citata=False))["chiave"]


def parole(testo):
    return {p for p in normalizza(unquote(testo)).split()
            if len(p) > 3 and not any(c.isdigit() for c in p) and p not in GENERICHE}


# --- Lista di lettura -------------------------------------------------------

def candidati(rss=None, archivi=None, lametino=None, scarti=()):
    """Un solo elenco dai tre spogli privati, senza notizie già citate o già escluse."""
    righe = {}

    def aggiungi(k, **riga):
        if k in scarti or senza_www(riga["url"]) in NOTI:
            return
        # Il collegamento completo dei feed vale più del rinvio tramite ID dell'archivio.
        if k not in righe or not righe[k]["parole"]:
            riga["confronti"] = sorted({*riga["confronti"], *righe.get(k, {}).get("confronti", ())})
            riga["codici"] = riga["codici"] or righe.get(k, {}).get("codici", [])
            righe[k] = dict(chiave=k, **riga)
        else:
            righe[k]["confronti"] = sorted({*righe[k]["confronti"], *riga["confronti"]})

    for r in (archivi or []):
        if not r["gia_citata"]:
            aggiungi(r["chiave"], testata=r["testata"], data=r["pubblicata"], modificata=False,
                     url=f"https://{r['testata']}/?p={int(r['id_post'])}", codici=r["codici"],
                     parole=set(), confronti=r.get("confronti", []))
    for r in (rss or {}).get("da_verificare", []):
        if not r["gia_citata"]:
            aggiungi(chiave(r["url"]), testata=urlsplit(r["url"]).hostname, data=r["pubblicata"], modificata=False,
                     url=r["url"], codici=r["suggerimenti"], parole=parole(urlsplit(r["url"]).path), confronti=[])
    for r in (lametino or {}).get("proposte", []):
        if not r["gia_citata"]:
            aggiungi(r["chiave"], testata=lametino["testata"], data=r["ultima_modifica"], modificata=True,
                     url=r["url"], codici=[], parole=parole(urlsplit(r["url"]).path), confronti=[])
    return sorted(righe.values(), key=lambda r: (r["data"], r["chiave"]), reverse=True)


def raggruppa(righe):
    """Indizi di lettura congiunta. Nessuna fusione: decide chi legge le fonti."""
    capo = {r["chiave"]: r["chiave"] for r in righe}

    def radice(k):
        while capo[k] != k:
            k = capo[k]
        return k

    for i, a in enumerate(righe):
        for altro in a["confronti"]:
            if altro in capo:
                capo[radice(altro)] = radice(a["chiave"])
        for b in righe[i + 1:]:
            distanza = date.fromisoformat(a["data"]) - date.fromisoformat(b["data"])
            if abs(distanza.days) <= 3 and len(a["parole"] & b["parole"]) >= 2:
                capo[radice(b["chiave"])] = radice(a["chiave"])
    gruppi = {}
    for r in righe:
        gruppi.setdefault(radice(r["chiave"]), []).append(r)
    return sorted(gruppi.values(), reverse=True,
                  key=lambda g: (len({senza_www("https://" + r["testata"]) for r in g}) > 1, max(r["data"] for r in g)))


@lru_cache(maxsize=1)
def profili():
    """Parole di ogni scheda: titolo, sintesi e indirizzi delle fonti citate."""
    return [(s, parole(s["evento"]["title"] + " " + s["evento"]["summary"]),
             [(f["url"], parole(urlsplit(f["url"]).path)) for f in s["evento"]["sources"]]) for s in EDIZIONE["schede"]]


def schede_simili(gruppo, soglia=3):
    """Schede di cui il gruppo potrebbe raccontare uno sviluppo."""
    cercate = set().union(*(r["parole"] for r in gruppo))
    ultima = max(r["data"] for r in gruppo)
    propri = {senza_www(r["url"]) for r in gruppo}
    esiti = []
    for scheda, testo, fonti in profili():
        e = scheda["evento"]
        if e["temporal"]["start"] > ultima:
            continue
        note = testo.union(*(p for url, p in fonti if senza_www(url) not in propri))
        comuni = cercate & note
        if len(comuni) >= soglia:
            esiti.append((len(comuni), e["temporal"]["start"], e["title"], e["event_id"]))
    return sorted(esiti, reverse=True)[:2]


def lista(righe):
    gruppi = raggruppa(righe)
    testo = ["# Cronaca · lista di lettura privata", "",
             f"{len(righe)} pubblicazioni in {len(gruppi)} gruppi. Le corrispondenze sono automatiche e vanno verificate "
             "leggendo gli articoli. Non condividere questo file e non metterlo nel repository.", ""]
    sezione = None
    for g in gruppi:
        testate = {senza_www("https://" + r["testata"]) for r in g}
        nuova = "Più testate, si può valutare una scheda" if len(testate) > 1 else "Una sola testata, serve un riscontro"
        if nuova != sezione:
            sezione = nuova
            testo += ["## " + sezione, ""]
        codici = [k for k, _ in Counter(k for r in g for k in r["codici"]).most_common(3)]
        testo.append("### " + max(r["data"] for r in g) + " · " +
                     (", ".join(f"{k} {NOMI[k]}" for k in codici) or "tipologia da leggere"))
        for r in g:
            testo.append(f"- {r['testata']} · {'modificato il ' if r['modificata'] else ''}{r['data']} · {r['url']}")
            testo.append(f"  `{r['chiave']}`")
        for _, giorno, titolo, codice in schede_simili(g):
            testo.append(f"- Forse riguarda una scheda esistente: {titolo}, {giorno} · `{codice}`")
        testo.append("")
    return "\n".join(testo)


# --- Scheda -----------------------------------------------------------------

@lru_cache(maxsize=1)
def testate():
    blocco = re.search(r"testate: Record<string, string> = \{(.*?)\n\};",
                       (SRC / "lib/cronaca.ts").read_text(encoding="utf-8"), re.S)
    return dict(re.findall(r'"([^"]+)": "([^"]+)"', blocco[1]))


@lru_cache(maxsize=1)
def luoghi_ammessi():
    testo = (SRC / "lib/cronacaLuoghi.ts").read_text(encoding="utf-8")
    return {"comune": "Lamezia Terme", **dict(re.findall(r'^  (\w+): \{ id: "[^"]+", nome: "([^"]+)"', testo, re.M))}


def uuid7():
    n = (time.time_ns() // 10**6 << 80) | (7 << 76) | (secrets.randbits(12) << 64) | (2 << 62) | secrets.randbits(62)
    h = f"{n:032x}"
    return "-".join((h[:8], h[8:12], h[12:16], h[16:20], h[20:]))


RISERVATI = (
    (r"\b\d{1,3}\s?-?enn[ei]\b|(?<!pena )(?<!condanna )\bdi \d{1,3} anni\b", "età di una persona"),
    (r"\b[A-Z]\.\s?[A-Z]\.", "iniziali di una persona"),
    (r"\b(?:civico|n\.|numero civico)\s*\d", "numero civico"),
    (r"\b[A-Z]{2}\s?\d{3}\s?[A-Z]{2}\b", "targa"),
    (r"\b(?:\+39\s?)?3\d{2}[\s.]?\d{6,7}\b", "numero di telefono"),
)


def particolari(testo):
    return [nome for regola, nome in RISERVATI if re.search(regola, testo)]


def bozza_da(scheda, luogo):
    """La scheda esistente nel formato breve, pronta da correggere."""
    e, t = scheda["evento"], scheda["evento"]["temporal"]
    stati = {"attempted": True, "completed": False, "unknown": None}
    b = dict(event_id=e["event_id"], titolo=e["title"], descrizione=e["summary"], dal=t["start"], al=t.get("end"),
             continuato=e["event_form"] == "continuous_episode",
             voci=[dict(codice=c, tentativo=stati[o["attempt_status"]]) for c, o in zip(scheda["codici"], e["offences"])],
             luogo=luogo, sviluppi=e.get("procedural_summary"), fase=scheda.get("fase"),
             fonti=[dict(url=f["url"], pubblicata=f["published_at"]) for f in e["sources"]],
             fonti_discordanti=e["quality"]["has_source_conflict"], riservatezza_verificata=False)
    return {k: v for k, v in b.items() if v is not None}


def vicine(bozza, edizione, raccordo):
    """Schede con date, voci o luogo compatibili oppure con un articolo in comune."""
    inizio, fine = date.fromisoformat(bozza["dal"]), date.fromisoformat(bozza.get("al") or bozza["dal"])
    codici = {v["codice"] for v in bozza["voci"]}
    url = {senza_www(f["url"]) for f in bozza["fonti"]}
    esiti = []
    for s in edizione["schede"]:
        e, t = s["evento"], s["evento"]["temporal"]
        if e["event_id"] == bozza.get("event_id"):
            continue
        prossime = (date.fromisoformat(t["start"]) - timedelta(days=2) <= fine
                    and inizio <= date.fromisoformat(t.get("end", t["start"])) + timedelta(days=2))
        luogo = raccordo.get(e["event_id"])
        affini = codici & set(s["codici"]) or (luogo == bozza["luogo"] and luogo != "comune")
        if (prossime and affini) or url & {senza_www(f["url"]) for f in e["sources"]}:
            esiti.append(e)
    return esiti


def componi(bozza, edizione, raccordo, adesso=None):
    """Restituisce edizione e raccordo aggiornati. Un errore elenca tutto ciò che manca."""
    adesso = adesso or datetime.now(timezone.utc)
    oggi = adesso.astimezone(ROMA).date()
    errori = []
    chiavi = {"event_id", "titolo", "descrizione", "dal", "al", "continuato", "voci", "luogo", "sviluppi", "fase",
              "fonti", "fonti_discordanti", "riservatezza_verificata", "distinta_da"}
    obbligatorie = ("titolo", "descrizione", "dal", "voci", "luogo", "fonti")
    if extra := set(bozza) - chiavi:
        errori.append("campi sconosciuti: " + ", ".join(sorted(extra)))
    if mancanti := [k for k in obbligatorie if not bozza.get(k)]:
        raise ValueError("Bozza incompleta\n- mancano: " + ", ".join(mancanti))

    def giorno(valore, nome):
        try:
            return date.fromisoformat(valore)
        except (TypeError, ValueError):
            errori.append(f"{nome}: usare AAAA-MM-GG")

    inizio, fine = giorno(bozza["dal"], "dal"), giorno(bozza["al"], "al") if bozza.get("al") else None
    if inizio and not INIZIO <= inizio <= oggi:
        errori.append("dal: il fatto deve cadere tra il 1° gennaio 2025 e oggi")
    if inizio and fine and not inizio < fine <= oggi:
        errori.append("al: deve seguire l’inizio e non superare oggi")
    voci = [dict(codice=v) if isinstance(v, str) else v for v in bozza["voci"]]
    codici = [v.get("codice") for v in voci]
    if ignoti := [str(c) for c in codici if c not in NOMI]:
        errori.append("voci fuori catalogo: " + ", ".join(ignoti))
    if len(set(codici)) != len(codici):
        errori.append("voci ripetute")
    if bozza["luogo"] not in luoghi_ammessi():
        errori.append("luogo sconosciuto, scegliere fra: " + ", ".join(luoghi_ammessi()))
    sviluppi, fase = bozza.get("sviluppi"), bozza.get("fase")
    fasi = [f["id"] for f in leggi(DATI / "cronacaFasi.json")]
    if bool(sviluppi) != bool(fase) or (fase and fase not in fasi):
        errori.append("sviluppi e fase vanno indicati insieme, fase fra: " + ", ".join(fasi))
    for nome, minimo, massimo in (("titolo", 5, 180), ("descrizione", 10, 500), ("sviluppi", 1, 120)):
        testo = bozza.get(nome) or ""
        if testo and not minimo <= len(testo) <= massimo:
            errori.append(f"{nome}: {len(testo)} caratteri, ammessi {minimo}–{massimo}")
        errori += [f"{nome}: togliere {p}" for p in particolari(testo)]
    if bozza.get("riservatezza_verificata") is not True:
        errori.append("riservatezza_verificata: confermare con true dopo aver riletto testo e collegamenti")

    note = {f["url"]: f for s in edizione["schede"] for f in s["evento"]["sources"]}
    fonti, nomi = [], set()
    for f in bozza["fonti"]:
        u = urlsplit(f.get("url", ""))
        if u.scheme != "https" or u.query or u.fragment or u.netloc not in testate() or not u.path.strip("/"):
            errori.append("fonte non ammessa, serve l’indirizzo https pulito di una testata in elenco: " + f.get("url", ""))
            continue
        nomi.add(testate()[u.netloc])
        uscita = giorno(f.get("pubblicata"), "pubblicata")
        if uscita and inizio and not inizio <= uscita <= oggi:
            errori.append("la fonte precede il fatto o è futura: " + f["url"])
        gia = note.get(f["url"])
        if gia and gia["published_at"] != f.get("pubblicata"):
            errori.append(f"la fonte è già in archivio con data {gia['published_at']}: {f['url']}")
        fonti.append(copy.deepcopy(gia) if gia else dict(
            source_id=uuid7(), source_type="news_agency" if u.netloc == "www.ansa.it" else "press_secondary",
            url=f["url"], published_at=f.get("pubblicata")))
    if len({f["url"] for f in fonti}) != len(fonti):
        errori.append("la stessa fonte compare due volte")
    if len(nomi) < 2:
        errori.append("servono almeno due testate diverse")

    precedente = None
    if bozza.get("event_id"):
        precedente = next((s for s in edizione["schede"] if s["evento"]["event_id"] == bozza["event_id"]), None)
        if not precedente:
            errori.append("event_id non presente in archivio")
    if not errori:
        dichiarate = set(bozza.get("distinta_da", []))
        errori += [f"possibile doppione di «{e['title']}» del {e['temporal']['start']}. Se è un altro fatto, "
                   f"aggiungere {e['event_id']} a distinta_da" for e in vicine(dict(bozza, voci=voci), edizione, raccordo)
                   if e["event_id"] not in dichiarate]
    if errori:
        raise ValueError("Scheda da completare\n- " + "\n- ".join(errori))

    stati = {True: "attempted", False: "completed", None: "unknown"}
    vecchie = {c: o["offence_instance_id"] for c, o in zip(precedente["codici"], precedente["evento"]["offences"])} \
        if precedente else {}
    evento = dict(
        event_id=bozza.get("event_id") or uuid7(), schema_version="1.0-draft.1", record_status="published",
        event_form="continuous_episode" if bozza.get("continuato") else "discrete",
        title=bozza["titolo"].strip(), summary=bozza["descrizione"].strip(),
        **(dict(procedural_summary=sviluppi.strip()) if sviluppi else {}),
        temporal=dict(start=bozza["dal"], **(dict(end=bozza["al"]) if fine else {}),
                      precision="bounded_interval" if fine else "exact_date"),
        privacy_tier="suppressed",
        locations=[dict(role="occurrence", municipality="Lamezia Terme", precision="municipality",
                        sensitivity="unknown", privacy_transform="suppressed", geometry=None)],
        offences=[dict(offence_instance_id=vecchie.get(v["codice"]) or uuid7(), classification_basis="behavioural_manual",
                       attempt_status=stati[v.get("tentativo")]) for v in voci],
        sources=fonti,
        quality=dict(source_count=len(fonti), has_source_conflict=bool(bozza.get("fonti_discordanti")),
                     classification_pending=True, privacy_review="passed"),
        updated_at=adesso.astimezone(timezone.utc).isoformat(timespec="seconds"))
    scheda = dict(codici=codici, **(dict(fase=fase) if fase else {}), evento=evento)
    schede = [scheda if s is precedente else s for s in edizione["schede"]] + ([] if precedente else [scheda])
    nuova, luoghi = dict(edizione, schede=schede), {**raccordo, evento["event_id"]: bozza["luogo"]}
    verifica(edizione=nuova, luoghi=luoghi)
    return nuova, luoghi, scheda


# --- Riepilogo pubblico -----------------------------------------------------

def riepilogo(feed=None, archivi=None, spoglio=None, lametino=None, scarti=()):
    """Markdown per la pagina del controllo su GitHub. Solo testate, date e conteggi."""
    righe, da_leggere, muti = [], set(), []

    def conta(voci, campo):
        attese = [v for v in voci if not v["gia_citata"] and v["chiave"] not in scarti]
        da_leggere.update(v["chiave"] for v in attese)
        ultima = max((v[campo] for v in attese), default="")
        return len(attese), "/".join(reversed(ultima.split("-"))) or "—"

    if feed is not None:
        for testata, esito in feed["canali"].items():
            n, ultima = conta([v for v in feed["da_verificare"] if v["testata"] == testata], "pubblicata")
            righe.append((testata, "ultime notizie", "letto" if esito == "ok" else f"non letto ({esito})", n, ultima))
            muti += [testata] if esito != "ok" else []
    for v in (spoglio or {}).get("verifiche", []):
        n, ultima = conta([r for r in archivi or [] if r["testata"] == v["testata"]
                           and r["pubblicata"].startswith(v["mese"])], "pubblicata")
        completo = v["stato"] != "parziale"
        esito = f"{v['lette']} articoli letti" if completo else f"incompleto ({', '.join(v['errori']) or 'pagine mancanti'})"
        righe.append((v["testata"], v["mese"], esito, n, ultima))
        muti += [v["testata"] + " " + v["mese"]] if not completo else []
    if lametino is not None:
        n, ultima = conta(lametino["proposte"], "ultima_modifica")
        righe.append((lametino["testata"], "mappa del sito", f"{lametino['url_distinti']} pagine", n, ultima + " (modifica)"))
    if not righe:
        return "## Cronaca di Lamezia · controllo fonti\n\nNessun esito da leggere in questa esecuzione.\n"
    n = len(da_leggere)
    testo = ["## Cronaca di Lamezia · controllo fonti", "",
             f"**{n} {'pubblicazione' if n == 1 else 'pubblicazioni'} da leggere.** Sono segnalazioni automatiche su parole chiave, "
             "non episodi accertati. Una nota ripresa da più testate conta più volte.", ""]
    if muti:
        testo += ["⚠️ Copertura incompleta: " + ", ".join(muti) + ". Dove la lettura manca, zero non significa assenza di notizie.", ""]
    testo += ["| Testata | Finestra | Esito | Da leggere | Più recente |", "| --- | --- | --- | ---: | --- |"]
    testo += [f"| {' | '.join(str(c).replace('|', '/') for c in r)} |" for r in righe]
    if n:
        testo += ["", "Per leggerle, in locale: istruzioni in `docs/cronaca.md`, «Dalla notizia alla scheda»."]
    return "\n".join(testo) + "\n"


def se_esiste(percorso):
    return leggi(percorso) if percorso and Path(percorso).is_file() and Path(percorso).stat().st_size else None


def fuori_dal_progetto(percorso):
    if percorso.resolve().is_relative_to(ROOT):
        raise ValueError("La lista contiene collegamenti da non pubblicare: indicare un percorso esterno al progetto")
    return percorso


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="comando", required=True)
    c = sub.add_parser("coda", help="Lista di lettura privata")
    c.add_argument("--rss", type=Path, help="Uscita di registro.py --rss")
    c.add_argument("--archivi", type=Path, help="revisione.json di archivi.py --privato")
    c.add_argument("--lametino", type=Path, help="Uscita di lametino.py --privato")
    c.add_argument("--out", type=Path, required=True, help="File Markdown fuori dal progetto")
    c = sub.add_parser("scarta", help="Esclude una notizia già letta")
    c.add_argument("notizia", help="Indirizzo dell'articolo o chiave cand_…")
    c.add_argument("--motivo", choices=MOTIVI, required=True)
    c = sub.add_parser("scheda", help="Compila o aggiorna una scheda")
    c.add_argument("bozza", type=Path, nargs="?")
    c.add_argument("--da", metavar="EVENT_ID", help="Stampa la bozza di una scheda esistente")
    c.add_argument("--scrivi", action="store_true", help="Aggiorna cronaca.json e cronacaLuoghi.json")
    c = sub.add_parser("riepilogo", help="Conteggi pubblicabili in Markdown")
    c.add_argument("--feed", type=Path)
    c.add_argument("--archivi", type=Path, metavar="CARTELLA")
    a = p.parse_args(argv)
    scarti = leggi(SCARTI)

    if a.comando == "coda":
        righe = candidati(se_esiste(a.rss), se_esiste(a.archivi), se_esiste(a.lametino), scarti)
        fuori_dal_progetto(a.out).write_text(lista(righe), encoding="utf-8")
        print(f"{len(righe)} pubblicazioni da leggere in {a.out}")
    elif a.comando == "scarta":
        diretta = re.fullmatch(r"cand_[0-9a-f]{64}", a.notizia)
        if not diretta and not re.fullmatch(r"https://[^/?#]+/[^?#]+", a.notizia):
            raise ValueError("Indicare la chiave cand_… oppure l’indirizzo https completo dell’articolo")
        k = a.notizia if diretta else chiave(a.notizia)
        scarti[k] = dict(motivo=a.motivo, il=datetime.now(ROMA).date().isoformat())
        salva(SCARTI, dict(sorted(scarti.items())))
        print(f"Esclusa: {MOTIVI[a.motivo]}")
    elif a.comando == "scheda":
        raccordo = leggi(DATI / "cronacaLuoghi.json")
        if a.da:
            scheda = next((s for s in EDIZIONE["schede"] if s["evento"]["event_id"] == a.da), None)
            if not scheda:
                raise ValueError("event_id non presente in archivio")
            print(json.dumps(bozza_da(scheda, raccordo[a.da]), ensure_ascii=False, indent=2))
            return
        if not a.bozza:
            p.error("indicare una bozza oppure --da EVENT_ID")
        edizione, luoghi, scheda = componi(leggi(a.bozza), EDIZIONE, raccordo)
        if a.scrivi:
            salva(DATI / "cronaca.json", edizione)
            salva(DATI / "cronacaLuoghi.json", luoghi)
            print("Scheda registrata: " + scheda["evento"]["event_id"])
        else:
            print(json.dumps(scheda, ensure_ascii=False, indent=2))
            print("Prova superata. Aggiungere --scrivi per registrarla.", file=sys.stderr)
    else:
        cartella = a.archivi or Path("/nonexistent")
        print(riepilogo(se_esiste(a.feed), se_esiste(cartella / "indice.json"), se_esiste(cartella / "cronacaSpoglio.json"),
                        se_esiste(cartella / "lametino.json"), scarti))


if __name__ == "__main__":
    try:
        main()
    except ValueError as exc:
        sys.exit(str(exc))
