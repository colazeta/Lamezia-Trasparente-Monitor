"""Filesystem boundary for the offline, single-writer archive (Linux)."""
import base64
import fcntl
import hashlib
import json
import os
import re
import sqlite3
import stat
import tempfile
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.scrypt import Scrypt

BLOCK = 1024 * 1024
MAGIC = b"LT-SEDUTE-VAULT-1\x00"
KEY_MAGIC = b"LT-SEDUTE-KEY-2\x00"
PRODUCTION_MAGIC = MAGIC + b"production-v2\x00"
REPO = Path(__file__).resolve().parents[2]


def require(condition):
    if not condition:
        raise ValueError("Operazione non consentita o dati incompleti")


def now():
    return datetime.now(timezone.utc).replace(microsecond=0)


def encode(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def b64(data):
    return base64.b64encode(data).decode("ascii")


def private(path, directory=False):
    """Refuse shared, symlinked, hardlinked or Git-resident inputs and outputs."""
    path = Path(path).absolute()
    require(path == path.resolve(strict=True) and REPO not in path.parents and path != REPO)
    require(not any((root / ".git").exists() for root in (path, *path.parents)))
    info = path.lstat()
    require(info.st_uid == os.getuid() and not info.st_mode & 0o077)
    if directory:
        require(stat.S_ISDIR(info.st_mode))
    else:
        require(stat.S_ISREG(info.st_mode) and info.st_nlink == 1)
        private(path.parent, directory=True)
    return path


def save(path, data):
    private(path.parent, True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False, suffix=".ltvault") as temp:
        tmp = Path(temp.name)
        try:
            temp.write(data)
            temp.flush()
            os.fsync(temp.fileno())
            os.replace(tmp, path)
            d = os.open(path.parent, os.O_DIRECTORY)
            try:
                os.fsync(d)
            finally:
                os.close(d)
        finally:
            tmp.unlink(missing_ok=True)


def derive(secret, salt):
    require(len(secret) >= 16)
    return Scrypt(salt=salt, length=32, n=2**16, r=8, p=1).derive(secret)


def seal(key, data, domain):
    nonce = os.urandom(12)
    return nonce + AESGCM(key).encrypt(nonce, data, domain)


def unseal(key, blob, domain):
    return AESGCM(key).decrypt(blob[:12], blob[12:], domain)


def _key_domain(production):
    return b"LT-editor-production-v2" if production else b"LT-editor-v1"


def keygen(directory, secret, production=False):
    if production:
        from .activation import environment
        environment(directory)
    path = private(directory, True) / "editor.ltkey"
    key = Ed25519PrivateKey.generate()
    salt = os.urandom(16)
    with os.fdopen(
        os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600), "wb"
    ) as out:
        out.write((KEY_MAGIC if production else b"") + salt +
                  seal(derive(secret, salt), key.private_bytes_raw(), _key_domain(production)))
        out.flush()
        os.fsync(out.fileno())
    return b64(key.public_key().public_bytes_raw())


def unlock(path, secret, production=False):
    if production:
        from .activation import environment
        environment(private(path).parent)
    data = private(path).read_bytes()
    if production:
        require(data.startswith(KEY_MAGIC))
        data = data[len(KEY_MAGIC):]
    return Ed25519PrivateKey.from_private_bytes(
        unseal(derive(secret, data[:16]), data[16:], _key_domain(production))
    )


class Store:
    def __init__(self, base, db, actor):
        self.base = base
        self.db = db
        self.actor = actor
        self.config = self.one("SELECT * FROM config")
        self.added = []
        self.remove = []

    def one(self, sql, *args):
        row = self.db.execute(sql, args).fetchone()
        require(row is not None)
        return dict(row)

    def event(self, action, ref):
        self.db.execute("INSERT INTO events(at,actor,action,object) VALUES(?,?,?,?)",
                        (now().isoformat(), self.actor, action, ref))

    def store_file(self, path, doc):
        path = private(path)
        key = os.urandom(32)
        size = path.stat().st_size
        require(0 < size <= 8 * 1024**3)
        dest = self.base / (doc + ".ltblob")
        digest = hashlib.sha256()
        with path.open("rb") as source, os.fdopen(
            os.open(dest, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "wb"
        ) as out:
            self.added.append(dest)
            for offset in range(0, size, BLOCK):
                part = source.read(min(BLOCK, size - offset))
                require(len(part) == min(BLOCK, size - offset))
                digest.update(part)
                out.write(seal(key, part, f"{doc}:{offset}:{size}".encode()))
            require(not source.read(1))
            out.flush()
            os.fsync(out.fileno())
        return size, digest.hexdigest(), key

    def read_file(self, row, extract=False):
        from .activation import source
        source(self, row)
        doc, size = row["id"], row["size"]
        require(re.fullmatch("[a-f0-9]{32}", doc))
        if extract:
            require(row["format"] in ("txt", "pdf") and size <= 32 * BLOCK)
        digest = hashlib.sha256()
        parts = []
        with private(self.base / (doc + ".ltblob")).open("rb") as stream:
            for offset in range(0, size, BLOCK):
                part = unseal(row["dek"], stream.read(min(BLOCK, size - offset) + 28),
                              f"{doc}:{offset}:{size}".encode())
                digest.update(part)
                if extract:
                    parts.append(part)
            require(not stream.read(1) and digest.hexdigest() == row["sha"])
        self.event("extract" if extract else "verify", doc)
        return b"".join(parts)


@contextmanager
def archive(directory, secret, actor, init=None):
    base = private(directory, True)
    require(re.fullmatch("[A-Za-z0-9_-]{2,40}", actor))
    path = base / "state.ltvault"
    lock = os.open(base, os.O_DIRECTORY)
    db = sqlite3.connect(":memory:")
    db.row_factory = sqlite3.Row
    store = None
    committed = False
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        db.executescript("PRAGMA foreign_keys=ON; PRAGMA temp_store=MEMORY; "
                         "PRAGMA trusted_schema=OFF; PRAGMA secure_delete=ON;")
        from .activation import environment
        if init:
            mode, reviewer_key, authority = init
            if mode == "production":
                environment(base)
            require(not any(base.iterdir()) and len(reviewer_key) == 32)
            require(re.fullmatch("[A-Za-z0-9_/-]{6,80}", authority))
            require((mode == "synthetic") == (authority == "SYNTHETIC"))
            salt = os.urandom(16)
            key = derive(secret, salt)
            db.executescript(Path(__file__).with_name("schema.sql").read_text())
            db.execute("INSERT INTO config VALUES(?,?,?)", init)
        else:
            body = private(path).read_bytes()
            require(body.startswith(MAGIC))
            domain = PRODUCTION_MAGIC if body.startswith(PRODUCTION_MAGIC) else MAGIC
            if domain == PRODUCTION_MAGIC:
                environment(base)
            salt = body[len(domain):len(domain)+16]
            key = derive(secret, salt)
            db.deserialize(unseal(key, body[len(domain)+16:], domain))
        version = db.execute("PRAGMA user_version").fetchone()[0]
        if version == 1:
            db.executescript(Path(__file__).with_name("migration_2.sql").read_text())
        require(db.execute("PRAGMA user_version").fetchone()[0] == 2)
        require(db.execute("PRAGMA foreign_keys").fetchone()[0] == 1)
        store = Store(base, db, actor)
        production = store.config["mode"] == "production"
        domain = PRODUCTION_MAGIC if production else MAGIC
        if production:
            environment(base)
        if not init and version == 1:
            store.event("upgrade-schema", "v2")
        store.event("create" if init else "open", "-")
        yield store
        require(not db.execute("PRAGMA foreign_key_check").fetchall())
        db.commit()
        if production:
            environment(base)
        save(path, domain + salt + seal(key, db.serialize(), domain))
        committed = True
        for stale in store.remove:
            stale.unlink(missing_ok=True)
    finally:
        if store and not committed:
            for created in store.added:
                created.unlink(missing_ok=True)
        db.close()
        os.close(lock)
