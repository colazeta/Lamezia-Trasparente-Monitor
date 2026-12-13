"""Operator console. All private I/O is local and interactive."""
import argparse
import base64
import getpass
import json
import os
import resource
import sys
import warnings
from pathlib import Path

from . import editorial, intake
from .privacy import detect
from .vault import archive, keygen, private, require, save, sha, unlock

ACTIONS = ("keygen", "init", "sync", "inventory", "import", "request", "requests",
           "inspect", "prepare", "preview", "approve", "reject", "withdraw", "delete",
           "purge", "release", "ledger", "verify")


def password(prompt):
    warnings.simplefilter("error", getpass.GetPassWarning)
    return getpass.getpass(prompt + " (minimo 16 caratteri): ").encode()


def confirm(word):
    require(input("Conferma digitando " + word + ": ") == word)


def read(path):
    def unique(pairs):
        require(len(dict(pairs)) == len(pairs))
        return dict(pairs)
    file = private(path)
    require(file.stat().st_size <= 4_194_304)
    return json.loads(file.read_text(encoding="utf-8"), object_pairs_hook=unique)


def show(value):
    # JSON escapes controls including ANSI terminal escape sequences.
    print(json.dumps(value, ensure_ascii=True, indent=2))


def command(args):
    action = args.action
    if action == "keygen":
        phrase = password("Nuova passphrase del revisore")
        require(phrase == password("Ripeti"))
        print(keygen(args.directory, phrase))
        return
    init = None
    if action == "init":
        mode = args.mode
        require(mode in {"synthetic", "production"})
        key = base64.b64decode(input("Chiave pubblica del revisore: "), validate=True)
        if mode == "production":
            confirm("G01-VALIDATO")
            authority = input("Rif. verbale di attivazione: ")
        else:
            authority = "SYNTHETIC"
        init = (mode, key, authority)
    phrase = password("Passphrase archivio")
    if init:
        require(phrase == password("Ripeti"))
    result = None
    with archive(args.directory, phrase, args.actor, init) as store:
        print("Ambiente", store.config["mode"])
        if action in ("approve", "release"):
            require(private(args.key).parent != store.base)
            editor_secret = password("Passphrase del revisore")
            require(editor_secret != phrase)
            editor = unlock(args.key, editor_secret)
        if action == "sync":
            intake.sync(store, read(args.input))
        elif action == "inventory":
            show(intake.inventory(store))
        elif action == "import":
            require(args.input.suffix == ".ltin")
            confirm("IMPORTA")
            show(intake.ingest(store, private(args.input).parent, read(args.input)))
        elif action == "requests":
            show(intake.requests(store))
        elif action == "request":
            intake.track(store, read(args.input))
        elif action in ("inspect", "verify"):
            doc = store.one("SELECT * FROM documents WHERE id=?", args.id)
            if action == "verify":
                store.read_file(doc)
            else:
                body = editorial.extract(store, doc, args.page)
                show({"text": body, "length": len(body), "findings": detect(body)})
        elif action == "prepare":
            show(editorial.prepare(store, read(args.input)))
        elif action == "preview":
            show(editorial.preview(store, args.id))
        elif action == "approve":
            candidate = editorial.preview(store, args.id)
            show(candidate)
            checks = {}
            for check in sorted(editorial.CHECKS):
                checks[check] = input(check + " verificato? [si/no] ") == "si"
            decision = dict(item=args.id, digest=input("SHA-256 esaminato: "), checks=checks,
                            reason=input("Rif. motivazione riservata: "),
                            days=int(input("Giorni di validità (1-90): ")))
            confirm("APPROVA")
            editorial.approve(store, editor, decision)
        elif action in ("reject", "withdraw"):
            show(editorial.withdraw(store, args.id, input("Rif. motivazione: "), action == "reject"))
        elif action in ("purge", "delete"):
            if action == "delete":
                require(args.id)
                confirm("CANCELLA")
            show(editorial.purge(store, args.id if action == "delete" else None))
        elif action == "ledger":
            for query in ("SELECT * FROM events ORDER BY seq",
                          "SELECT item,actor,action,digest,reason,at,until,checks FROM decisions ORDER BY id",
                          "SELECT id,document,kind,digest,state,policy FROM items"):
                show([dict(r) for r in store.db.execute(query)])
        elif action == "release":
            outbox = private(args.outbox, True)
            require(outbox != store.base and store.base not in outbox.parents)
            confirm("FIRMA-EDIZIONE")
            editorial.purge(store)
            result = editorial.release(store, editor)
    if result is not None:
        save(outbox / "current.ltrelease", result)
        print("SHA-256 edizione", sha(result))
    print("Operazione completata localmente. Nessun invio.")


def main():
    parser = argparse.ArgumentParser(description="Archivio locale delle sedute. Solo terminale privato.")
    parser.add_argument("action", choices=ACTIONS)
    parser.add_argument("directory", type=Path, help="directory privata assoluta, fuori da Git")
    parser.add_argument("--actor", required=True, help="codice operatore")
    parser.add_argument("--mode", choices=["synthetic", "production"])
    parser.add_argument("--input", type=Path)
    parser.add_argument("--id")
    parser.add_argument("--page", type=int)
    parser.add_argument("--key", type=Path)
    parser.add_argument("--outbox", type=Path)
    args = parser.parse_args()
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
    os.umask(0o077)
    try:
        require(sys.stdin.isatty() and sys.stdout.isatty() and sys.stderr.isatty())
        command(args)
    except (Exception, KeyboardInterrupt):
        print("Operazione interrotta. Verificare permessi, dati, stato e requisiti. "
              "Non distribuire edizioni precedenti.", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
