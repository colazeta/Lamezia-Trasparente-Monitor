"""Purpose-limited, signed permissions inside the private archive.

Evidence values are private file references, never the evidence itself. The
human mandate and legal assessment cannot be inferred from the signature.
"""
import json
from datetime import timedelta

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

from . import workstation
from .intake import ref
from .kit import PILOT_ID, TARGETS
from .vault import BLOCK, encode, now, private, require, sha

RECEIVE = {
    "controller": "G01 titolare, ruoli e recapito verificato",
    "register": "G02–G03 informativa, destinatari e registro",
    "necessity": "G04 finalità, base, alternative e bilanciamento",
    "risk": "G05 valutazione di impatto conclusa, nessun rischio alto irrisolto",
    "minimisation": "G06 perimetro ammesso e verifica di esclusioni, terzi e artt. 9–10",
    "security": "G08 postazione e host cifrati, custodia, recupero, tempi e canale di consegna",
}
WEB = {
    "disclosure": "Titolo della diffusione e diritti di riuso per questa esatta copia",
    "notice": "Informativa effettiva, diritti e canale presidiato",
    "search": "Ricerca interna, aggregazione e rischio di identificazione indiretta",
    "provider": "Fornitori, trasferimenti e limiti del servizio gratuito verificati",
    "rollback": "Prova di revoca, scadenze e gestione degli incidenti",
}


def environment(directory):
    checks = workstation.check(directory)
    require(checks and all(checks.values()))


def _targets(store, request):
    rows = store.db.execute("""
        SELECT s.id,s.date,s.organ,s.notice,s.url,s.hash,s.current,r.kind
        FROM requested r JOIN sessions s ON s.id=r.session
        WHERE r.request=? ORDER BY s.id,r.kind""", (request,))
    targets = [dict(r) for r in rows]
    require(targets and all(t["date"] and t["date"] <= now().date().isoformat()
                            and t["current"] == 1 for t in targets))
    if request == PILOT_ID or any(t["id"] in TARGETS for t in targets):
        require(request == PILOT_ID and all(t["id"] in TARGETS for t in targets))
        for t in targets:
            require(t["kind"] == "minutes" and all(t[k] == TARGETS[t["id"]][k]
                    for k in ("date", "organ", "notice", "url", "hash")))
    return targets


def scope(store, phase, target):
    require(store.config["mode"] == "production")
    if phase == "receive":
        state = store.one("SELECT state FROM requests WHERE id=?", target)["state"]
        require(state in {"draft", "sent", "suspended", "partial", "received", "closed"})
        return _targets(store, target)
    require(phase == "web")
    return store.one("""SELECT i.digest, d.clearance, d.expires, d.id AS source, s.status
        FROM items i JOIN documents d ON d.id=i.document JOIN sessions s ON s.id=d.session
        WHERE i.id=? AND i.state='approved' AND s.current=1 AND s.status='svolta'""", target)


def _signed(store, record):
    body = {k: record[k] for k in ("code", "phase", "target", "actor", "at", "until", "scope", "evidence")}
    return b"LT-clearance-v1\x00" + encode([store.config["authority"], body]).encode()


def grant(store, key, phase, target, code, evidence, days):
    limits = scope(store, phase, target)
    require(key.public_key().public_bytes_raw() == store.config["reviewer_key"])
    require(type(days) is int and 1 <= days <= (90 if phase == "receive" else 1))
    require(type(evidence) is dict and evidence.keys() == (RECEIVE if phase == "receive" else WEB).keys())
    for value in evidence.values():
        ref(value)
    at = now()
    until = (at + timedelta(days=days)).isoformat()
    if phase == "web":
        from .editorial import preview
        require(preview(store, target)["digest"] == limits["digest"])
        decision = store.one("""SELECT until FROM decisions WHERE item=? AND action='approved'
                                ORDER BY id DESC LIMIT 1""", target)
        until = min(until, decision["until"], limits["expires"])
        require(until > at.isoformat())
    record = dict(code=ref(code), phase=phase, target=target, at=at.isoformat(), actor=store.actor,
                  until=until, evidence=encode(evidence), scope=encode(limits))
    record["signature"] = key.sign(_signed(store, record))
    store.db.execute("""INSERT INTO authorisations VALUES(:code,:phase,:target,:scope,:actor,
                       :at,:until,:evidence,:signature,NULL,NULL)""", record)
    store.event("authorise-" + phase, code)
    return until


def _check(store, phase, target, code):
    row = store.one("""SELECT * FROM authorisations WHERE phase=? AND target=? AND code=?
                     AND revoked IS NULL""", phase, target, code)
    require(row["at"] <= now().isoformat() < row["until"])
    require(row["scope"] == encode(scope(store, phase, target)))
    Ed25519PublicKey.from_public_bytes(store.config["reviewer_key"]).verify(
        row["signature"], _signed(store, row))
    return row


def admission(store, row, stamp, inbox):
    if store.config["mode"] == "synthetic":
        return None
    environment(inbox)
    request = row["request"]
    require(request and not request.startswith("CIG-"))
    state = store.one("SELECT state FROM requests WHERE id=?", request)["state"]
    require(state in {"received", "partial"})
    clearance = _check(store, "receive", request, row["basis"])
    require(clearance["at"] <= stamp.isoformat())
    require(row["visibility"] == "public")
    require(any(t["id"] == row["session"] and t["kind"] == row["kind"]
                for t in json.loads(clearance["scope"])))
    if request == PILOT_ID:
        require(not store.db.execute("SELECT id FROM documents WHERE session=? AND request=?",
                                     (row["session"], request)).fetchone())
        require(row["kind"] == "minutes" and row["origin"] == "official" and not row["parent"])
        require(row["file"].endswith((".txt", ".pdf")) and row["days"] <= 30)
        require(private(inbox / row["file"]).stat().st_size <= 32 * BLOCK)
    return clearance


def source(store, document):
    if store.config["mode"] == "production":
        require(document["clearance"] and document["basis"] == document["clearance"])
        row = _check(store, "receive", document["request"], document["clearance"])
        require(row["at"] <= document["received"] and document["expires"] <= row["until"])
        require(any(t["id"] == document["session"] and t["kind"] == document["kind"]
                    and t["hash"] == document["source_hash"] for t in json.loads(row["scope"])))
        return sha(row["signature"])


def web_expiry(store, item):
    code = store.one("""SELECT code FROM authorisations WHERE phase='web' AND target=?
                        ORDER BY rowid DESC LIMIT 1""", item)["code"]
    return _check(store, "web", item, code)["until"]


def revoke(store, code, reason):
    from .editorial import withdraw
    row = store.one("SELECT * FROM authorisations WHERE code=? AND revoked IS NULL", code)
    store.db.execute("UPDATE authorisations SET revoked=?,reason=? WHERE code=?",
                     (now().isoformat(), ref(reason), code))
    if row["phase"] == "receive":
        ids = store.db.execute("""SELECT items.id FROM items JOIN documents ON document=documents.id
                                  WHERE clearance=?""", (code,))
    else:
        ids = [(row["target"],)]
    count = 0
    for (item,) in list(ids):
        if store.one("SELECT state FROM items WHERE id=?", item)["state"] in {"approved", "pending"}:
            count += withdraw(store, item, reason)
    store.event("revoke", code)
    return count


def status(store):
    require(store.config["mode"] == "production")
    result = []
    for row in store.db.execute("SELECT * FROM authorisations ORDER BY rowid"):
        try:
            _check(store, row["phase"], row["target"], row["code"])
            state = "valida"
        except Exception:
            state = "bloccata"
        result.append({k: row[k] for k in ("code","phase","target","until","revoked")} | {"state": state})
    return {"autorizzazioni": result, "senza_autorizzazione": "bloccato",
            "pratiche": [dict(row) for row in store.db.execute("SELECT id,state,due FROM requests")],
            "copie_senza_via_libera_web": [item for (item,) in store.db.execute(
                "SELECT id FROM items WHERE state='approved'") if not _has_web(store, item)]}


def _has_web(store, item):
    try:
        web_expiry(store, item)
        return True
    except Exception:
        return False
