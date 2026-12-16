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

from . import activation, editorial, intake, kit
from .privacy import detect
from .vault import archive, keygen, private, require, save, sha, unlock

ACTIONS = ("keygen", "init", "sync", "inventory", "import", "request", "requests",
           "inspect", "prepare", "preview", "approve", "reject", "withdraw", "delete",
           "purge", "release", "ledger", "verify", "readiness",
           "allow-receipt", "allow-web", "revoke", "start-pilot", "propose-minutes")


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


def start_pilot(args):
    """Populate only the notice catalog and unsent cases in a fresh vault."""
    directory = private(args.directory, True)
    activation.environment(directory)
    signer = private(args.key).parent
    activation.environment(signer)
    require(not any(directory.iterdir()) and directory != signer and signer not in directory.parents)
    forms = kit._templates(args.input)
    print("Nuovo deposito di produzione chiuso. Nessun verbale, invio o autorizzazione.")
    print("Includere nelle bozze solo i punti che restano da verificare.")
    draft = forms["pilota.ltin"]
    draft["targets"] = [t for t in draft["targets"]
                        if input(kit.TARGETS[t[0]]["date"] + " · includi nella bozza? [si/no] ") == "si"]
    require(draft["targets"])
    show(draft)
    confirm("SOLO-BOZZE")
    editor_secret = password("Passphrase della chiave di produzione")
    key = unlock(args.key, editor_secret, production=True)
    init = ("production", key.public_key().public_bytes_raw(), os.urandom(16).hex())
    phrase = password("Nuova passphrase del deposito")
    require(phrase != editor_secret and phrase == password("Ripeti"))
    with archive(directory, phrase, args.actor, init) as store:
        intake.sync(store, read(args.input))
        intake.track(store, forms["contratto.ltin"])
        intake.track(store, draft)
        activation.scope(store, "receive", draft["id"])
        status = activation.status(store)
    show(status)
    print("Deposito pronto per la pianificazione. Nessun invio.")


def propose_minutes(store, doc_id, page):
    """Avoid drafting a cleartext JSON file containing proposed editorial fields."""
    doc = store.one("SELECT * FROM documents WHERE id=?", doc_id)
    require(doc["request"] == kit.PILOT_ID and store.config["mode"] == "production")
    text = editorial.extract(store, doc, page)
    show({"text": text, "length": len(text)})
    meta = dict(source=input("Fonte pubblica breve: "), topic=input("Tema: "),
                context=input("Contesto: "), page=page, start=None, end=None,
                person=None, related=[], offset=int(input("Posizione di inizio, da zero: ")),
                length=int(input("Numero di caratteri selezionati (1-2000): ")))
    masks = []
    count = int(input("Numero di ulteriori omissioni manuali: "))
    require(0 <= count <= 2000)
    for _ in range(count):
        masks.append(dict(kind="manual", start=int(input("Inizio relativo, incluso: ")),
                          end=int(input("Fine relativa, esclusa: "))))
    confirm("PROPONI")
    return editorial.prepare(store, dict(document=doc_id, kind="minutes", metadata=meta, manual=masks))


def command(args):
    action = args.action
    if action == "start-pilot":
        return start_pilot(args)
    if action == "keygen":
        if args.mode == "production":
            activation.environment(args.directory)
        phrase = password("Nuova passphrase del revisore")
        require(phrase == password("Ripeti"))
        print(keygen(args.directory, phrase, args.mode == "production"))
        return
    init = None
    if action == "init":
        mode = args.mode
        require(mode in {"synthetic", "production"})
        key = base64.b64decode(input("Chiave pubblica del revisore: "), validate=True)
        if mode == "production":
            confirm("DEPOSITO-CHIUSO")
            authority = os.urandom(16).hex()
        else:
            authority = "SYNTHETIC"
        init = (mode, key, authority)
    phrase = password("Passphrase archivio")
    if init:
        require(phrase == password("Ripeti"))
    result = None
    with archive(args.directory, phrase, args.actor, init) as store:
        print("Ambiente", store.config["mode"])
        if action in ("approve", "release", "allow-receipt", "allow-web"):
            require(private(args.key).parent != store.base)
            editor_secret = password("Passphrase del revisore")
            require(editor_secret != phrase)
            editor = unlock(args.key, editor_secret, store.config["mode"] == "production")
        if action == "readiness":
            show(activation.status(store))
        elif action in ("allow-receipt", "allow-web"):
            reception = action == "allow-receipt"
            phase = "receive" if reception else "web"
            show(activation.scope(store, phase, args.id))
            if not reception:
                show(editorial.preview(store, args.id))
            print("Solo dopo la decisione del titolare. Inserire riferimenti privati, senza generalità.")
            code = input("Codice univoco della decisione: ")
            criteria = activation.RECEIVE if reception else activation.WEB
            evidence = {k: input(label + " · riferimento: ") for k, label in criteria.items()}
            days = int(input("Validità della ricezione in giorni (1-90): ")) if reception else 1
            confirm("AUTORIZZA-RICEZIONE" if reception else "AUTORIZZA-WEB")
            print("Termine UTC", activation.grant(store, editor, phase, args.id, code, evidence, days))
        elif action == "revoke":
            confirm("REVOCA")
            show(activation.revoke(store, args.id, input("Rif. motivazione: ")))
            print("Bloccare il canale pubblico o sostituire subito l’edizione. Verificare anche la cancellazione.")
        elif action == "sync":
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
        elif action == "propose-minutes":
            show(propose_minutes(store, args.id, args.page))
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
                          "SELECT id,document,kind,digest,state,policy FROM items",
                          "SELECT code,phase,target,scope,actor,at,until,evidence,revoked,reason FROM authorisations"):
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
