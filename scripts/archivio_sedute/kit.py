"""Private, offline pilot paperwork. No transmission, signatures or approvals."""
import argparse
import getpass
import hashlib
import os
import re
import resource
import sys
import warnings
from datetime import datetime, timedelta, timezone
from pathlib import Path

from .vault import BLOCK, archive, encode, now, private, require

PILOT_ID = "VERBALI-PILOTA-2026"
CONTRACT_ID = "CIG-BC8D785F73"
# Reviewed notice metadata only. The same 2840 notice also covers a different date.
TARGETS = {
    "albo-2026-2673-consiglio-comunale": dict(
        date="2026-08-13", organ="council", notice="2026/2673", status="svolta",
        url="https://albo.tinnvision.cloud/?ente=00301390795",
        hash="31789ffe968c4991b8b066817d50b757920a36b0bc6f83bff5628f9012a4d108"),
    "albo-2026-2840-commissione-iv-2026-09-03": dict(
        date="2026-09-03", organ="commission", notice="2026/2840", status="non_verificata",
        url="https://albo.tinnvision.cloud/?ente=00301390795",
        hash="29b8c30dc8fcfe6e73229bf4b46917876ef46dd3dcc7be4b3a6d277a4e220efc"),
}


def _templates(inventory):
    from .__main__ import read
    require(inventory.is_absolute() and inventory.suffix == ".ltin")
    rows = read(inventory)
    require(type(rows) is list)
    index = {r["id"]: r for r in rows}
    require(len(index) == len(rows) and all(key.startswith("albo-") for key in index))
    for key, fields in TARGETS.items():
        require(key in index)
        row = index[key]
        require(set(row) == {*fields, "id", "agenda", "minutes", "recording"})
        require(all(row[k] == v for k, v in fields.items()) and row["minutes"] == "assente")
    return {
        "contratto.ltin": dict(id=CONTRACT_ID, reference="BOZZA-CONTRATTO", state="draft",
                               due=None, targets=[]),
        "pilota.ltin": dict(id=PILOT_ID, reference="BOZZA-PILOTA", state="draft", due=None,
                            targets=[[key, "minutes"] for key in TARGETS]),
        "modello.ltin": [dict(session=key, kind="minutes", request=PILOT_ID, file=None,
                              origin=None, visibility=None, provenance=None, basis=None,
                              received=None, days=None, parent=None, sha256=None) for key in TARGETS],
    }


def _write_new(path, value):
    body = (encode(value) + "\n").encode()
    fd = os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
    try:
        with os.fdopen(fd, "wb") as stream:
            stream.write(body)
            stream.flush()
            os.fsync(stream.fileno())
    except BaseException:
        path.unlink(missing_ok=True)
        raise


def _digest(path):
    # No parsing of untrusted input. The encrypted import rechecks this digest.
    digest = hashlib.sha256()
    with os.fdopen(os.open(private(path), os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK), "rb") as stream:
        info = os.fstat(stream.fileno())
        remaining = info.st_size
        require(0 < remaining <= 32 * BLOCK and info.st_nlink == 1)
        while remaining:
            part = stream.read(min(BLOCK, remaining))
            require(part)
            digest.update(part)
            remaining -= len(part)
        require(not stream.read(1) and os.fstat(stream.fileno()).st_mtime_ns == info.st_mtime_ns)
    return digest.hexdigest()


def _complete(directory, inventory, vault, actor):
    from . import activation
    from .__main__ import password
    from .intake import ref
    require(not (directory / "lotto.ltin").exists())
    template = _templates(inventory)["modello.ltin"]
    require(input("Ricezione e verifica locale già autorizzate? Digita AUTORIZZATE: ") == "AUTORIZZATE")
    basis = ref(getpass.getpass("Codice riservato della decisione di acquisizione: "))
    batch = []
    for i, row in enumerate(template, start=1):
        target = TARGETS[row["session"]]
        print("Seduta del", target["date"], "· avviso", target["notice"])
        fmt = input(f"File {i:02d}.txt o {i:02d}.pdf · indica txt, pdf o salta: ")
        if fmt == "salta":
            continue
        require(fmt in {"txt", "pdf"})
        name = f"{i:02d}.{fmt}"
        require(input("Verbale ufficiale minimizzato della parte pubblica? Digita CONFERMO: ") == "CONFERMO")
        provenance = ref(getpass.getpass("Riferimento riservato della consegna: "))
        received = datetime.fromisoformat(input("Ricezione ISO 8601 con ora e fuso: "))
        require(received.tzinfo)
        received = received.astimezone(timezone.utc).replace(microsecond=0)
        days = int(input("Conservazione in giorni dalla ricezione (1–30): "))
        require(1 <= days <= 30 and received <= now() < received + timedelta(days=days))
        expected = getpass.getpass("SHA-256 di consegna oppure LOCALE se manca: ")
        require(expected == "LOCALE" or re.fullmatch("[0-9a-fA-F]{64}", expected))
        batch.append(dict(row, file=name, origin="official", visibility="public", basis=basis,
                          provenance=provenance, received=received.isoformat(), days=days, sha256=expected))
    require(batch and input("Calcolare e verificare le impronte adesso? Digita VERIFICA: ") == "VERIFICA")
    # Check the signed, current permission for the entire batch before reading any original.
    phrase = password("Passphrase archivio")
    activation.environment(vault)
    with archive(vault, phrase, actor) as store:
        require(store.config["mode"] == "production")
        for row in batch:
            store.one("SELECT 1 FROM requested WHERE request=? AND session=? AND kind=?",
                      PILOT_ID, row["session"], "minutes")
            activation.admission(store, row, datetime.fromisoformat(row["received"]), directory)
        seen = set()
        for row in batch:
            digest = _digest(directory / row["file"])
            require(row["sha256"] == "LOCALE" or row["sha256"].lower() == digest)
            require(digest not in seen)
            seen.add(digest)
            store.event("hash-local" if row["sha256"] == "LOCALE" else "hash-delivery", row["session"])
            row["sha256"] = digest
    _write_new(directory / "lotto.ltin", batch)


def prepare(directory, inventory, complete=False, vault=None, actor=None):
    require(directory.is_absolute())
    directory = private(directory, True)
    if complete:
        from .activation import environment
        require(sys.stdin.isatty() and sys.stdout.isatty() and sys.stderr.isatty())
        require(vault and actor and vault.is_absolute())
        vault = private(vault, True)
        require(vault != directory and vault not in directory.parents and directory not in vault.parents)
        environment(directory)
        environment(vault)
        _complete(directory, inventory, vault, actor)
    else:
        require(not any(directory.iterdir()))
        for name, value in _templates(inventory).items():
            _write_new(directory / name, value)


def main(args=None):
    parser = argparse.ArgumentParser(description="Bozze locali per il contratto e i due verbali pilota.")
    parser.add_argument("directory", type=Path, help="directory privata assoluta fuori da Git")
    parser.add_argument("--inventory", required=True, type=Path, help="inventario verificato .ltin")
    parser.add_argument("--compila", action="store_true", help="prepara lotto.ltin dopo autorizzazione")
    parser.add_argument("--vault", type=Path, help="deposito riservato per la verifica di ricezione")
    parser.add_argument("--actor", help="codice operatore per la compilazione")
    options = parser.parse_args(args)
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
    warnings.simplefilter("error", getpass.GetPassWarning)
    os.umask(0o077)
    try:
        prepare(options.directory, options.inventory, options.compila, options.vault, options.actor)
    except (Exception, KeyboardInterrupt):
        print("Operazione interrotta. Verificare inventario, directory privata, postazione, "
              "conferme, dati e impronte. Nessun invio.", file=sys.stderr)
        return 1
    print("Manifesto locale preparato." if options.compila else "Due bozze locali e modello incompleto.")
    print("Nessuna importazione, autorizzazione o trasmissione.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
