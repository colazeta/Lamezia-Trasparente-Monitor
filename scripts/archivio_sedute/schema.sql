-- Schema privato v1, aperto esclusivamente in :memory: (SQLite >= 3.37).
-- Il collegamento con il sito è la chiave delle schede v0, non un id Postgres.
PRAGMA user_version=1;
CREATE TABLE config (
    mode TEXT PRIMARY KEY CHECK(mode IN ('synthetic','production')),
    reviewer_key BLOB NOT NULL,
    authority TEXT NOT NULL
) STRICT;
CREATE TABLE sessions (
    id TEXT PRIMARY KEY, organ TEXT NOT NULL CHECK(organ IN ('council','commission')),
    date TEXT, notice TEXT NOT NULL, url TEXT NOT NULL, hash TEXT NOT NULL,
    status TEXT NOT NULL, agenda TEXT NOT NULL, recording TEXT NOT NULL, minutes TEXT NOT NULL,
    current INTEGER NOT NULL DEFAULT 1
) STRICT;
CREATE TABLE requests (
    id TEXT PRIMARY KEY, reference TEXT NOT NULL, state TEXT NOT NULL, updated TEXT NOT NULL,
    due TEXT, expires TEXT NOT NULL
) STRICT;
CREATE TABLE requested (
    request TEXT REFERENCES requests ON DELETE CASCADE,
    session TEXT REFERENCES sessions, kind TEXT, PRIMARY KEY(request,session,kind)
) STRICT;
CREATE TABLE documents (
    id TEXT PRIMARY KEY, session TEXT NOT NULL REFERENCES sessions,
    kind TEXT NOT NULL, origin TEXT NOT NULL, format TEXT NOT NULL, visibility TEXT NOT NULL,
    received TEXT NOT NULL, provenance TEXT NOT NULL, basis TEXT NOT NULL,
    parent TEXT REFERENCES documents ON DELETE CASCADE, request TEXT REFERENCES requests ON DELETE SET NULL, expires TEXT NOT NULL,
    size INTEGER NOT NULL, sha TEXT NOT NULL, dek BLOB NOT NULL, source_hash TEXT NOT NULL,
    UNIQUE (session,sha,kind)
) STRICT;
CREATE TABLE items (
    id TEXT PRIMARY KEY, document TEXT NOT NULL REFERENCES documents ON DELETE CASCADE,
    kind TEXT NOT NULL, metadata TEXT NOT NULL, spans TEXT NOT NULL,
    digest TEXT NOT NULL, policy TEXT NOT NULL,
    state TEXT NOT NULL CHECK(state IN ('pending','approved','rejected','withdrawn'))
) STRICT;
CREATE TABLE links (
    item TEXT REFERENCES items ON DELETE CASCADE,
    target TEXT REFERENCES items ON DELETE CASCADE, PRIMARY KEY(item,target),
    CHECK(item<>target)
) STRICT;
CREATE TABLE decisions (
    id INTEGER PRIMARY KEY, item TEXT NOT NULL, digest TEXT NOT NULL, actor TEXT NOT NULL,
    action TEXT NOT NULL, reason TEXT NOT NULL, at TEXT NOT NULL, until TEXT,
    checks TEXT NOT NULL, signature BLOB
) STRICT;
CREATE TABLE events (
    seq INTEGER PRIMARY KEY, at TEXT NOT NULL, actor TEXT NOT NULL,
    action TEXT NOT NULL, object TEXT NOT NULL
) STRICT;
CREATE INDEX by_source ON documents(session, kind);
CREATE INDEX by_item ON decisions(item, id);
CREATE INDEX reverse_links ON links(target);
