"""One reviewed passage at a time. Never serialise a source file to the web."""
import json
import re
import resource
import subprocess
import uuid
from datetime import timedelta

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

from . import activation
from .intake import DOCUMENTS, ref
from .privacy import POLICY_VERSION, MARKER, detect, redact
from .vault import BLOCK, b64, encode, now, require, sha

KINDS = DOCUMENTS | {"speech", "present", "absent", "vote", "pledge"}
CHECKS = {"institutional", "public_segment", "attribution", "context", "accuracy",
          "minimisation", "legal_basis", "reuse", "internal_search", "redactions",
          "indirect_identification", "no_individual_vote", "links", "notice_given",
          "public_statistics", "source_rights", "identity_search"}
EDITABLE = {"source", "topic", "person", "context", "page", "start", "end", "related",
            "offset", "length"}


def _limits():
    resource.setrlimit(resource.RLIMIT_CPU, (15, 15))
    resource.setrlimit(resource.RLIMIT_AS, (512 * BLOCK, 512 * BLOCK))
    resource.setrlimit(resource.RLIMIT_FSIZE, (0, 0))
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))


def _pilot_pdf(data):
    # Reject common metadata channels and interactive documents. The PDF
    # itself is never served. This is not a forensic check of the binary.
    result = subprocess.run(
        ["/usr/bin/pdfinfo", "-enc", "UTF-8", "-"], input=data,
        capture_output=True, check=True, timeout=20, cwd="/", preexec_fn=_limits,
        env={"LANG": "C", "HOME": "/nonexistent"})
    require(not result.stderr and len(result.stdout) < 65536)
    info = {}
    for line in result.stdout.decode().splitlines():
        field, sep, value = line.partition(":")
        require(sep and field not in info)
        info[field] = value.strip()
    for label in ("Author", "Title", "Subject", "Keywords"):
        require(not info.get(label))
    for label in ("Metadata Stream", "Custom Metadata", "UserProperties", "JavaScript", "Encrypted"):
        require(info.get(label) == "no")
    require(info.get("Form") == "none")


def extract(store, doc, page):
    """No OCR, author properties, annotations, attachments or command line filenames."""
    require(doc["visibility"] == "public" and doc["expires"] > now().isoformat())
    pilot = store.config["mode"] == "production" and doc["request"] == activation.PILOT_ID
    data = store.read_file(doc, extract=True)
    if doc["format"] == "pdf":
        require(data.startswith(b"%PDF-") and type(page) is int and page >= 1)
        if pilot:
            _pilot_pdf(data)
        result = subprocess.run(
            ["/usr/bin/pdftotext", "-enc", "UTF-8", "-", "-"],
            input=data, capture_output=True, check=True, timeout=20, cwd="/",
            preexec_fn=_limits, env={"LANG": "C.UTF-8", "HOME": "/nonexistent"})
        require(not result.stderr and len(result.stdout) <= 8 * BLOCK)
        data = result.stdout
    else:
        require(page is None or (type(page) is int and page >= 1))
    text = data.decode("utf-8-sig").replace("\r\n", "\n").replace("\r", "\n")
    require(len(text) <= 2_000_000 and (pilot or MARKER not in text))
    pages = text.split("\f")
    if pages[-1] == "":
        pages.pop()
    require(pages and (page is not None or len(pages) == 1) and (page or 1) <= len(pages))
    findings = detect("\n".join(pages))
    if pilot:
        require(not findings)
    require(not any(f["kind"] == "reserved" for f in findings))
    body = pages[(page or 1)-1]
    require(body.strip())
    return body


def _safe(value, maximum):
    require(type(value) is str and 0 < len(value) <= maximum and value == value.strip())
    require(not detect(value) and not re.search(r"[<>]|(?:data|javascript):", value, re.I))
    require("\n" not in value and "\r" not in value and "\t" not in value and MARKER not in value)


def _build(store, uid, doc_id, kind, meta, manual):
    require(kind in KINDS and set(meta) == EDITABLE)
    doc = store.one("SELECT * FROM documents WHERE id=?", doc_id)
    s = store.one("SELECT * FROM sessions WHERE id=? AND current=1", doc["session"])
    require(s["hash"] == doc["source_hash"] and s["date"] and s["date"] <= now().date().isoformat())
    authority = activation.source(store, doc)
    if authority and doc["request"] == activation.PILOT_ID:
        require(kind == "minutes" and meta["person"] is None and not meta["related"])
        require(meta["start"] is None and meta["end"] is None and meta["length"] <= 2000)
    parent = None
    if doc["parent"]:
        parent = store.one("SELECT * FROM documents WHERE id=?", doc["parent"])
        require(parent["visibility"] == "public" and parent["source_hash"] == s["hash"]
                and parent["expires"] > now().isoformat())
        store.read_file(parent)
    for k, limit in (("topic", 120), ("source", 140), ("context", 500)):
        _safe(meta[k], limit)
    person = meta["person"]
    if person is not None:
        _safe(person, 80)
        require(kind in {"speech", "present", "absent", "pledge", "motion", "question", "interpellation"})
    if kind in {"absent", "present"}:
        require(person is not None)
    if kind in {"present", "absent", "vote", "minutes"}:
        require(doc["origin"] == "official")
    if kind in DOCUMENTS and kind not in {"audio", "video"}:
        require(kind == doc["kind"])
    if kind in {"audio", "video"}:
        require(parent and parent["kind"] == kind)
    start, end = meta["start"], meta["end"]
    if start is not None or end is not None:
        require(type(start) is int and type(end) is int and 0 <= start < end <= 86400)
    if parent and parent["kind"] in {"audio", "video"}:
        require(start is not None)
    related = meta["related"]
    require(type(related) is list and len(set(related)) == len(related) <= 50)
    for target in related:
        require(target != uid and re.fullmatch("[0-9a-f]{32}", target))
        store.one("SELECT id FROM items WHERE id=? AND state='approved'", target)
    body = extract(store, doc, meta["page"])
    offset, length = meta["offset"], meta["length"]
    require(type(offset) is int and type(length) is int and offset >= 0 and
            0 < length <= 32000 and offset + length <= len(body))
    # Scan before slicing. Selection must not separate an identifier from its context.
    spans = []
    for finding in detect(body):
        left = max(finding["start"], offset)
        right = min(finding["end"], offset + length)
        if left < right:
            spans.append({"start": left-offset, "end": right-offset, "kind": "manual"})
    selected = body[offset:offset+length]
    require(type(manual) is list and all(f["kind"] == "manual" for f in manual))
    masks = detect(selected) + spans + manual
    clean = redact(selected, masks).strip()
    require(re.search(r"\w", clean.replace(MARKER, "")) and not re.search(r"[<>]", clean))
    item = {key: meta[key] for key in EDITABLE - {"offset", "length"}}
    item.update(id=uid, session=s["id"], organ=s["organ"], date=s["date"],
                kind=kind, origin=doc["origin"], text=clean)
    # Reject copying removed values back into another public field.
    public_text = "\n".join([clean, meta["topic"], meta["context"], meta["source"], person or ""])
    require(not detect(public_text))
    for mask in masks:
        removed = selected[mask["start"]:mask["end"]].strip().casefold()
        require(not removed or removed not in public_text.casefold())
    proof = dict(item=item, document=doc_id, hash=doc["sha"], parent=parent and parent["sha"],
                 received=doc["received"], expires=doc["expires"], basis=doc["basis"],
                 ref=doc["provenance"], authority=store.config["authority"], mode=store.config["mode"],
                 session=s, policy=POLICY_VERSION, masks=masks, offset=offset, length=length)
    if authority:
        proof.update(clearance=authority, request=doc["request"])
    return item, masks, sha(encode(proof).encode())


def prepare(store, proposal):
    require(set(proposal) == {"document", "kind", "metadata", "manual"})
    uid = uuid.uuid4().hex
    meta, doc, kind = proposal["metadata"], proposal["document"], proposal["kind"]
    item, masks, digest = _build(store, uid, doc, kind, meta, proposal["manual"])
    store.db.execute("INSERT INTO items VALUES(?,?,?,?,?,?,?,'pending')", (
        uid, doc, kind, encode(meta), encode({"all": masks, "manual": proposal["manual"]}),
        digest, POLICY_VERSION))
    store.db.executemany("INSERT INTO links VALUES(?,?)", [(uid, t) for t in item["related"]])
    store.event("prepare", uid)
    return {"item": item, "digest": digest, "masks": masks}


def preview(store, uid):
    row = store.one("SELECT * FROM items WHERE id=? AND state IN ('pending','approved')", uid)
    require(row["policy"] == POLICY_VERSION)
    saved = json.loads(row["spans"])
    item, masks, digest = _build(store, uid, row["document"], row["kind"],
                                 json.loads(row["metadata"]), saved["manual"])
    require(digest == row["digest"] and masks == saved["all"])
    require(set(item["related"]) == {r[0] for r in store.db.execute(
        "SELECT target FROM links WHERE item=?", (uid,))})
    return {"item": item, "digest": digest, "masks": masks}


def _decision_bytes(record):
    fields = ("item", "digest", "actor", "action", "reason", "at", "until", "checks")
    return b"LT-decision-v1\x00" + encode({k: record[k] for k in fields}).encode()


def _decision(store, uid, action, reason, checks=None, until=None, key=None):
    row = store.one("SELECT * FROM items WHERE id=?", uid)
    record = dict(item=uid, digest=row["digest"], actor=store.actor, action=action,
                  reason=ref(reason), at=now().isoformat(), until=until, checks=encode(checks),
                  signature=None)
    if key:
        require(key.public_key().public_bytes_raw() == store.config["reviewer_key"])
        record["signature"] = key.sign(_decision_bytes(record))
    store.db.execute("UPDATE items SET state=? WHERE id=?", (action, uid))
    store.db.execute("""
        INSERT INTO decisions(item,digest,actor,action,reason,at,until,checks,signature)
        VALUES(:item,:digest,:actor,:action,:reason,:at,:until,:checks,:signature)
    """, record)
    store.event(action, uid)


def approve(store, key, decision):
    require(set(decision) == {"item", "digest", "checks", "reason", "days"})
    uid, checks = decision["item"], decision["checks"]
    require(set(checks) == CHECKS and all(v is True for v in checks.values()))
    require(type(decision["days"]) is int and 0 < decision["days"] <= 90)
    doc = store.one("""SELECT d.expires FROM documents d JOIN items i ON i.document=d.id
                       WHERE i.id=? AND i.state='pending'""", uid)
    require(preview(store, uid)["digest"] == decision["digest"])
    until = min(doc["expires"], (now()+timedelta(days=decision["days"])).isoformat())
    _decision(store, uid, "approved", decision["reason"], checks, until, key)


def withdraw(store, uid, reason, reject=False):
    row = store.one("SELECT state FROM items WHERE id=?", uid)
    require(row["state"] in ({"pending"} if reject else {"approved", "pending"}))
    affected = list(store.db.execute("""
        WITH RECURSIVE invalid(id) AS (
          SELECT ? UNION SELECT item FROM links JOIN invalid ON target=invalid.id
        ) SELECT id FROM invalid JOIN items USING(id) WHERE state IN ('approved','pending')
    """, (uid,)))
    for (item,) in affected:
        _decision(store, item, "rejected" if reject else "withdrawn", reason)
    return len(affected)


def purge(store, delete=None):
    instant = now()
    ts = instant.isoformat()
    for (uid,) in list(store.db.execute("""
        SELECT i.id FROM items i JOIN decisions d ON d.item=i.id
        WHERE i.state='approved' AND d.action='approved' AND d.until<=?""", (ts,))):
        if store.one("SELECT state FROM items WHERE id=?", uid)["state"] == "approved":
            withdraw(store, uid, "expired")
    if delete is not None:
        store.one("SELECT id FROM documents WHERE id=?", delete)
    docs = list(store.db.execute("""
        SELECT id FROM documents WHERE expires<=? OR id=? OR parent=? ORDER BY parent IS NULL
    """, (ts, delete, delete)))
    for (doc,) in docs:
        for (uid,) in list(store.db.execute(
                "SELECT id FROM items WHERE document=? AND state IN ('approved','pending')", (doc,))):
            if store.one("SELECT state FROM items WHERE id=?", uid)["state"] in {"approved", "pending"}:
                withdraw(store, uid, "erasure")
        store.db.execute("DELETE FROM documents WHERE id=?", (doc,))
        store.event("erase", doc)
    # Remove orphan encrypted chunks after committing the destruction of their keys.
    known = {r[0] for r in store.db.execute("SELECT id FROM documents")}
    store.remove.extend(p for p in store.base.glob("*.ltblob") if p.stem not in known)
    store.db.execute("DELETE FROM requests WHERE expires<=?", (ts,))
    cutoff = (instant-timedelta(days=365)).isoformat()
    store.db.execute("DELETE FROM authorisations WHERE at<=? AND NOT EXISTS "
                     "(SELECT 1 FROM documents WHERE clearance=authorisations.code)", (cutoff,))
    for table in ("events", "decisions"):
        store.db.execute(f"DELETE FROM {table} WHERE at<=?", (cutoff,))
    return len(docs)


def release(store, key):
    """All-or-nothing snapshot. No stored search index or per-document public object."""
    require(key.public_key().public_bytes_raw() == store.config["reviewer_key"])
    verifier = Ed25519PublicKey.from_public_bytes(store.config["reviewer_key"])
    expiry = (now()+timedelta(hours=24)).isoformat()
    items = []
    for (uid,) in store.db.execute("SELECT id FROM items WHERE state='approved' ORDER BY id"):
        d = store.one("SELECT * FROM decisions WHERE item=? ORDER BY id DESC LIMIT 1", uid)
        require(d["action"] == "approved" and d["until"] > now().isoformat())
        verifier.verify(d["signature"], _decision_bytes(d))
        checked = preview(store, uid)
        require(d["digest"] == checked["digest"])
        expiry = min(expiry, d["until"])
        if store.config["mode"] == "production":
            expiry = min(expiry, activation.web_expiry(store, uid))
        items.append(checked["item"])
    require(expiry > now().isoformat())
    payload = encode(dict(version=1, mode=store.config["mode"], expires=expiry, items=items))
    signature = key.sign(b"LT-edition-v1\x00" + payload.encode())
    result = encode(dict(payload=payload, signature=b64(signature))).encode()
    require(len(result) <= 4 * BLOCK)
    store.event("release", sha(result))
    return result
