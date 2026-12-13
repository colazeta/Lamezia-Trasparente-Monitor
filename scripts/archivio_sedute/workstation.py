"""Read-only pilot checks. No sockets, file contents, usernames or host identifiers.

Each result describes this process and its Linux namespaces at check time.
The operator must also assess the host, storage and organisation under G01.
"""
import os
import re
import stat
import sys
from contextlib import closing
from pathlib import Path

NET = Path("/sys/class/net")
SWAPS = Path("/proc/swaps")
CORE_PATTERN = Path("/proc/sys/kernel/core_pattern")
PDFTOTEXT = Path("/usr/bin/pdftotext")

REMEDIES = {
    "runtime": "Usare Linux con Python 3.12 o 3.13.",
    "sqlite": "Installare SQLite ≥ 3.37 con supporto serialize e deserialize in Python.",
    "crypto": "Installare le dipendenze di requirements.txt prima di isolare la postazione.",
    "poppler": "Installare e aggiornare poppler-utils di sistema prima di isolare la postazione.",
    "account": "Usare un account individuale senza privilegi elevati e senza cambio di identità.",
    "directory": "Usare una directory locale propria 0700, scrivibile, senza link e fuori da Git.",
    "network": "Disattivare tutte le interfacce salvo loopback e verificare l'accesso a sysfs.",
    "swap": "Usare la postazione pilota senza swap attivo e con procfs leggibile.",
    "core": "Usare ulimit -c 0 e una postazione senza raccolta di dump tramite programmi esterni.",
}


def _offline():
    # IFF_UP is administrative state. A disconnected cable alone is insufficient.
    # https://www.kernel.org/doc/Documentation/ABI/testing/sysfs-class-net
    up, loopback = 0x1, 0x8
    seen_loopback = False
    for interface in NET.iterdir():
        value = (interface / "flags").read_bytes().strip()
        if not re.fullmatch(rb"0x[0-9a-fA-F]+", value):
            return False
        flags = int(value, 16)
        if flags & loopback:
            seen_loopback = True
        elif flags & up:
            return False
    return seen_loopback


def _no_swap():
    # Do not parse or report the names of swap volumes.
    with SWAPS.open("rb") as swaps:
        return (swaps.readline().split() == b"Filename Type Size Used Priority".split()
                and not swaps.read(1))


def _no_core():
    # Piping a dump to a handler can bypass RLIMIT_CORE.
    # https://man7.org/linux/man-pages/man5/core.5.html
    import resource
    pattern = CORE_PATTERN.read_bytes()
    return (resource.getrlimit(resource.RLIMIT_CORE)[0] == 0 and bool(pattern)
            and not pattern.lstrip().startswith((b"|", b"@")))


def _account():
    for ids in (os.getresuid(), os.getresgid()):
        if 0 in ids or len(set(ids)) != 1:
            return False
    return True


def _directory(directory):
    from .vault import private
    path = private(directory, directory=True)
    return stat.S_IMODE(path.stat().st_mode) == 0o700 and os.access(path, os.R_OK | os.W_OK | os.X_OK)


def _sqlite():
    import sqlite3
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("CREATE TABLE probe (i INTEGER) STRICT")
        db.deserialize(db.serialize())
        return db.execute("SELECT COUNT(*) FROM probe").fetchone() == (0,)


def _crypto():
    import cryptography
    from . import vault  # Also check that all required primitives import.
    if not re.fullmatch(r"\d+\.\d+\.\d+", cryptography.__version__):
        return False
    version = tuple(map(int, cryptography.__version__.split(".")))
    return (44, 0, 2) <= version < (51,) and hasattr(vault.Ed25519PrivateKey, "private_bytes_raw")


def _poppler():
    for binary in (PDFTOTEXT, PDFTOTEXT.with_name("pdfinfo")):
        info = binary.lstat()
        if not (stat.S_ISREG(info.st_mode) and info.st_uid == 0 and not info.st_mode & 0o6022
                and os.access(binary, os.X_OK)):
            return False
    return True


def check(directory: Path) -> dict[str, bool]:
    """Fail closed on unavailable checks. Never return local values or exception text."""
    checks = {
        "runtime": lambda: sys.platform == "linux" and sys.version_info[:2] in {(3, 12), (3, 13)},
        "sqlite": _sqlite,
        "crypto": _crypto,
        "poppler": _poppler,
        "account": _account,
        "directory": lambda: _directory(directory),
        "network": _offline,
        "swap": _no_swap,
        "core": _no_core,
    }
    results = {}
    for key, probe in checks.items():
        try:
            results[key] = probe() is True
        except Exception:
            results[key] = False
    return results


def main(args):
    if len(args) != 1 or args[0].startswith("-"):
        print("Uso: python3 -m scripts.archivio_sedute.workstation DIRECTORY")
        return 0 if args in (["-h"], ["--help"]) else 2
    checks = check(Path(args[0]))
    for key, passed in checks.items():
        print(f"OK      {key}" if passed else f"BLOCCO  {key} · {REMEDIES[key]}")
    print("Controllo puntuale del solo ambiente visibile. Verificare separatamente G01, host e VM, "
          "cifratura del disco, custodia delle chiavi, aggiornamenti, sessioni, sincronizzazione, "
          "backup, indicizzazione e telemetria. Nessuna autorizzazione al trattamento.")
    return 0 if all(checks.values()) else 1


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
