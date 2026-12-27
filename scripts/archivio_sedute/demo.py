"""Generate disposable synthetic input for the private console. Never online."""
import sys
from pathlib import Path

from .vault import encode, now, private, require, save, sha


def create(target):
    inbox = private(target, True)
    require(not any(inbox.iterdir()))
    example = "SINTETICO A test@example.invalid B SEGNALE C"
    session = dict(id="synthetic-01", organ="council", date="2020-01-01", notice="TEST",
                   url="https://example.invalid/", hash=sha(b"SYNTHETIC"), status="non_verificata",
                   agenda="assente", minutes="assente", recording="assente")
    change = dict(id="TEST-001", reference="TEST-REF", state="draft", due=None,
                  targets=[[session["id"], "transcript"]])
    record = dict(file="sample.txt", session=session["id"], kind="transcript", origin="technical",
                  visibility="public", provenance="TEST-REF", basis="TEST-ONLY", days=1,
                  received=now().isoformat(), request=change["id"], parent=None,
                  sha256=sha(example.encode()))
    draft = dict(document="INSERIRE_ID_DOCUMENTO", kind="speech", metadata=dict(
        source="Test sintetico", topic="Collaudo", person=None, context="Solo verifica tecnica",
        page=None, start=None, end=None, related=[], offset=0, length=len(example)),
        manual=[dict(start=example.index("SEGNALE"), end=example.index("SEGNALE")+7, kind="manual")])
    save(inbox / record["file"], example.encode())
    for name, value in (("sessions", [session]), ("request", change), ("batch", [record]), ("draft", draft)):
        save(inbox / (name + ".ltin"), encode(value).encode())


if __name__ == "__main__":
    try:
        create(Path(sys.argv[1]))
    except Exception:
        sys.exit("Creazione non riuscita. Usare una directory vuota e privata fuori dal repository.")
