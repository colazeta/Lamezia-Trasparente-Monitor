-- Applied inside the encrypted, in-memory catalog only. No implicit clearance
-- of pre-existing documents, editorial decisions or legacy production vaults.
CREATE TABLE authorisations (
    code TEXT PRIMARY KEY, phase TEXT NOT NULL CHECK(phase IN ('receive','web')),
    target TEXT NOT NULL, scope TEXT NOT NULL, actor TEXT NOT NULL,
    at TEXT NOT NULL, until TEXT NOT NULL, evidence TEXT NOT NULL,
    signature BLOB NOT NULL, revoked TEXT, reason TEXT
) STRICT;
CREATE INDEX by_authorisation_target ON authorisations(phase,target);
ALTER TABLE documents ADD COLUMN clearance TEXT REFERENCES authorisations(code);
PRAGMA user_version=2;
