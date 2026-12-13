"""Private acquisition and request tracking. Never copy a manifest wholesale."""
import re
import uuid
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

from .vault import now, require

DOCUMENTS = {"notice", "agenda", "minutes", "transcript", "audio", "video",
             "motion", "question", "interpellation", "resolution", "attachment"}
ORIGINS = {"official", "technical", "automatic", "editorial"}
STATES = {"draft": {"sent"}, "sent": {"suspended", "partial", "received", "refused", "review"},
          "suspended": {"sent", "partial", "received", "refused"},
          "partial": {"received", "review", "closed"}, "received": {"closed"},
          "refused": {"review", "closed"}, "review": {"received", "refused", "closed"},
          "closed": set()}


def ref(value):
    require(isinstance(value, str) and re.fullmatch(r"[a-zA-Z0-9_./-]{3,100}", value))
    return value


def sync(store, rows):
    require(type(rows) is list and rows)
    seen = set()
    store.db.execute("UPDATE sessions SET current=0")
    production = store.config["mode"] == "production"
    for r in rows:
        require(set(r) == {"id", "organ", "date", "notice", "url", "hash", "status",
                           "agenda", "recording", "minutes"})
        require(r["id"] not in seen and re.fullmatch(r"[a-z0-9-]{5,140}", r["id"]))
        require(r["id"].startswith("albo-" if production else "synthetic-"))
        require(re.fullmatch(r"[a-f0-9]{64}", r["hash"]))
        require(r["url"].startswith(("https://albo.tinnvision.cloud/",
                "https://lameziaterme.trasparenza-valutazione-merito.it/",
                "https://www.comune.lamezia-terme.cz.it/") if production else "https://example.invalid/"))
        if r["date"] is not None:
            require(date.fromisoformat(r["date"]).isoformat() == r["date"])
        seen.add(r["id"])
        store.db.execute("""
          INSERT INTO sessions VALUES(:id,:organ,:date,:notice,:url,:hash,:status,:agenda,:recording,:minutes,1)
          ON CONFLICT(id) DO UPDATE SET organ=excluded.organ,date=excluded.date,notice=excluded.notice,
          url=excluded.url,hash=excluded.hash,status=excluded.status,agenda=excluded.agenda,
          recording=excluded.recording,minutes=excluded.minutes,current=1
        """, r)
    store.event("sync", str(len(rows)))


def inventory(store):
    result = []
    for r in store.db.execute("SELECT * FROM sessions WHERE current=1 ORDER BY date DESC,id"):
        rows = store.db.execute("SELECT id,kind,expires FROM documents WHERE session=?", (r["id"],))
        held = [dict(d) for d in rows if d["expires"] > now().isoformat()]
        result.append({**dict(r), "local": held, "not_acquired": sorted(
            {"minutes", "transcript", "audio", "video"}.difference(d["kind"] for d in held))})
    return result


def track(store, change):
    """Update an administrative status only. No message is sent."""
    require(set(change) == {"id", "reference", "state", "due", "targets"})
    key, state, due = ref(change["id"]), change["state"], change["due"]
    ref(change["reference"])
    if due is not None:
        require(date.fromisoformat(due).isoformat() == due)
    old = store.db.execute("SELECT state FROM requests WHERE id=?", (key,)).fetchone()
    require(state in STATES[old[0]] if old else state == "draft")
    require(due or state not in {"sent", "review"})
    if old and store.config["mode"] == "production":
        targets = store.db.execute("SELECT session,kind FROM requested WHERE request=?", (key,))
        require(sorted(map(tuple, change["targets"])) == sorted(map(tuple, targets)))
    require(type(change["targets"]) is list and (change["targets"] or key.startswith("CIG-")))
    stamp = now()
    store.db.execute("""
        INSERT INTO requests VALUES(?,?,?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET reference=excluded.reference,state=excluded.state,
        updated=excluded.updated,due=excluded.due,expires=excluded.expires
    """, (key, change["reference"], state, stamp.isoformat(), due,
          (stamp + timedelta(days=365)).isoformat()))
    store.db.execute("DELETE FROM requested WHERE request=?", (key,))
    for session, kind in change["targets"]:
        require(kind in DOCUMENTS)
        store.db.execute("INSERT INTO requested VALUES(?,?,?)", (key, session, kind))
    store.event("request-" + state, key)


def requests(store):
    return [{**dict(r), "overdue": bool(r["due"] and r["due"] < now().date().isoformat()
             and r["state"] in {"sent", "review"}),
             "targets": [tuple(t) for t in store.db.execute(
                 "SELECT session,kind FROM requested WHERE request=?", (r["id"],))]}
            for r in store.db.execute("SELECT * FROM requests ORDER BY due")]


def ingest(store, inbox, rows):
    """One transaction. Only opaque names; never store the received filename."""
    require(type(rows) is list and 0 < len(rows) <= 500)
    ids = []
    for r in rows:
        require(set(r) == {"file", "session", "kind", "origin", "visibility", "provenance",
                           "basis", "received", "days", "request", "parent", "sha256"})
        require(re.fullmatch(r"[A-Za-z0-9_-]{1,64}\.(txt|pdf|wav|mp3|m4a|mp4|webm|mov|p7m|docx|odt)", r["file"]))
        fmt = r["file"].split(".")[-1]
        require(r["kind"] in DOCUMENTS and r["origin"] in ORIGINS)
        require(r["visibility"] in {"public", "mixed", "reserved", "unknown"})
        require(type(r["days"]) is int and 1 <= r["days"] <= 90)
        if fmt in {"wav", "mp3", "m4a", "mp4", "webm", "mov"} or r["kind"] in {"audio","video"}:
            require((r["kind"] == "audio" and fmt in {"wav","mp3","m4a","mp4"}) or
                    (r["kind"] == "video" and fmt in {"mp4","webm","mov"}))
        s = store.one("SELECT * FROM sessions WHERE id=? AND current=1", r["session"])
        if r["request"] is not None:
            store.one("SELECT * FROM requested WHERE request=? AND session=? AND kind=?",
                      r["request"], s["id"], r["kind"])
        stamp = datetime.fromisoformat(r["received"])
        require(stamp.tzinfo is not None)
        stamp = stamp.astimezone(timezone.utc).replace(microsecond=0)
        expiry = (stamp + timedelta(days=r["days"])).isoformat()
        require(stamp <= now() and expiry > now().isoformat())
        from .activation import admission
        clearance = admission(store, r, stamp, Path(inbox))
        if clearance:
            expiry = min(expiry, clearance["until"])
        if r["parent"] is not None:
            parent = store.one("SELECT * FROM documents WHERE id=? AND session=? AND parent IS NULL",
                               r["parent"], s["id"])
            require(parent["expires"] > now().isoformat())
            if clearance:
                require(parent["clearance"] == clearance["code"])
            expiry = min(expiry, parent["expires"])
            if parent["visibility"] != "public":
                require(r["visibility"] != "public")
        doc = uuid.uuid4().hex
        size, digest, key = store.store_file(Path(inbox) / r["file"], doc)
        require(r["sha256"] == digest)
        store.db.execute("INSERT INTO documents VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)", (
            doc, s["id"], r["kind"], r["origin"], fmt, r["visibility"], stamp.isoformat(),
            ref(r["provenance"]), ref(r["basis"]), r["parent"], r["request"], expiry,
            size, digest, key, s["hash"], clearance and clearance["code"]))
        if clearance:
            from .kit import PILOT_ID
            if r["request"] == PILOT_ID:
                from .editorial import extract
                # Check all pages before the encrypted transaction can commit.
                extract(store, store.one("SELECT * FROM documents WHERE id=?", doc), 1)
        store.event("ingest", doc)
        ids.append(doc)
    return ids
