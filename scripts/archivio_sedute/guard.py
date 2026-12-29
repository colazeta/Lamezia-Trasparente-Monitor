"""Offline publication gate. Read the actual Git index, or the final site.

Run before committing and again in a clean checkout. A failed CI check
cannot recall a file already pushed. No filenames or excerpts in output.
This checks known formats and signals, not every possible disclosure.
"""
from io import BytesIO
import os
from pathlib import Path
import re
import stat
import subprocess
import sys
import unicodedata
import zipfile

CHUNK = 1024 * 1024
MAGIC = b"LT-SEDUTE-" + b"VAULT-1"
KEY_MAGIC = b"LT-SEDUTE-" + b"KEY-2\0"
CANARY = b"LT_PRIVATE_" + b"CANARY_92751"
PRIVATE = re.compile(r"\.(?:ltvault|ltblob|ltkey|ltrelease|ltin|sqlite\d*|pem|key)(?:$|[./~ _-])")
MEDIA = re.compile(r"\.(?:wav|mp3|m4a|mp4|mov|webm|flac|ogg|srt|vtt|p7m)$")
ARCHIVE = re.compile(
    r"archivio[ _-]*(?:sedut[ae]|consiliar[ei]|riservato)|(?:session|council)[ _-]*archive|"
    r"lt[-_]sedute|(?:^|[/._ -])(?:sedut[ae]|verbal[ei]|minutes|registrazion[ei]|"
    r"trascrizion[ei]|recording)(?:[/._ -]|$)|(?:^|/)transcript(?:[/._ -]|$)"
)
KEY = re.compile(rb"-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----")
SECRET = re.compile(
    rb"\bLT_[A-Z_]{0,40}(?:PRIVATE_KEY|SECRET|PASSWORD|PASSPHRASE|SIGNING_KEY)"
    rb"\"?\s{0,6}[:=]\s{0,6}[\"']?[^\s\"']+", re.I
)
FIELD = re.compile(
    rb'"(segments|turns|paragraphs|calls|srtSHA256|audioSHA256|sessionId|publish|'
    rb'version|expires|items|payload|signature|session|related|organ|origin|context|'
    rb'visibility|provenance|basis|sha256|targets|due|reference|state|phase|scope|evidence|revoked)"\s{0,32}:'
)
PRIVATE_SHAPES = (
    {b"local-review", b"sessionId", b"publish"},
    {b"segments", b"turns", b"paragraphs", b"calls"},
    {b"sessionId", b"srtSHA256", b"audioSHA256"},
    {b"version", b"expires", b"items"},
    {b"payload", b"signature"},
    {b"session", b"related", b"organ", b"origin", b"context"},
    {b"visibility", b"provenance", b"basis", b"sha256"},
    {b"targets", b"due", b"reference", b"state"},
    {b"phase", b"scope", b"evidence", b"revoked"},
)

# Match local exports by content, even after renaming. Never extract files.
EXPORT_HEADERS = (
    b"Punto;Tempo indicativo;ID;Nome;Voto;Evidenza", b"Da SRT;A SRT;Punto;Voce",
    b"Punto;Oggetto;Favorevoli;Contrari;Astenuti;SRT",
    b"Scrutinio;F ricostruiti;C ricostruiti", b"Da;A;SRT;Fine SRT;Motivo;Originale",
    "Priorità;Da;A;Motivo".encode(),
)
BUNDLE = (b"appelli.csv", b"interventi.csv", b"riascolto.csv")
MAX_OFFICE = 8 * 1024 * 1024


def check_workbook(data):
    with zipfile.ZipFile(BytesIO(data)) as book:
        with book.open("xl/workbook.xml") as source:
            xml = source.read(256 * 1024 + 1)
        if len(xml) > 256 * 1024 or all(
            tag in xml for tag in (b'name="Appelli"', b'name="Matrice"', b'name="Riascolto"')
        ):
            raise ValueError


def check_name(name, build):
    """Only software and documentation are versioned for this archive."""
    normalized = unicodedata.normalize("NFKC", name).casefold().replace("\\", "/")
    if PRIVATE.search(normalized) or CANARY.decode().casefold() in normalized:
        raise ValueError
    public = build or "/public/" in "/" + normalized
    if public and MEDIA.search(normalized):
        raise ValueError
    if not build and name == "lib/api-spec/archivio-sedute.openapi.yaml":
        return
    if normalized.startswith("scripts/archivio_sedute/") and not build:
        file = normalized.split("/", 2)[2]
        if (not re.fullmatch(r"[a-z_][a-z0-9_]*\.py", file)
                and file not in {"requirements.txt", "schema.sql", "migration_2.sql", "inventory.mjs"}):
            raise ValueError
        return
    if normalized.startswith("docs/archivio-sedute/") and not build:
        if not re.fullmatch(r"docs/archivio-sedute/[^/]+\.md", normalized):
            raise ValueError
        return
    if ARCHIVE.search(normalized):
        # The route can have hashed Vite chunks, never static documents.
        if build and re.fullmatch(r"assets/[^/]+-[\w-]{8,}\.(?:js|css)", normalized):
            return
        if not public and normalized.startswith(("artifacts/", "lib/", "tests/", "scripts/")):
            if normalized.endswith((".ts", ".tsx", ".test.mjs", ".css", ".py")):
                return
        raise ValueError


def scan(stream, size, name, build):
    check_name(name, build)
    synthetic_test = not build and (name.startswith("tests/test_archivio_") and name.endswith(".py")
                                    or ".test." in name and name.endswith((".ts", ".tsx", ".mjs")))
    carry = b""
    fields = set()
    members = set()
    packed = None
    workbook = False
    first = True
    while size:
        block = stream.read(min(size, CHUNK))
        if not block:
            raise ValueError
        size -= len(block)
        data = carry + block
        if first:
            first = False
            header = block.removeprefix(b"\xef\xbb\xbf")
            if header.startswith(EXPORT_HEADERS) or re.match(rb"Consigliere;\d+(?:;\d+){2}", header):
                raise ValueError
            if block.startswith(b"PK\x03\x04"):
                packed = bytearray()
        if packed is not None:
            members.update(key for key in BUNDLE if key in data)
            if len(members) == len(BUNDLE):
                raise ValueError
            workbook |= b"xl/workbook.xml" in data
            if len(packed) <= MAX_OFFICE:
                packed.extend(block)
        if b'"lt-review-1"' in data:
            fields.add(b"local-review")
        if KEY_MAGIC in data or (MAGIC in data and (build or name != "scripts/archivio_sedute/vault.py"
                              or MAGIC + b"\0" in data)):
            raise ValueError
        if CANARY in data and not synthetic_test:
            raise ValueError
        if (b"PRIVATE KEY-----" in data and KEY.search(data)) or (b"LT_" in data and SECRET.search(data)):
            raise ValueError
        if data.startswith(b"SQLite format 3\0") and not name.endswith(".gpkg"):
            raise ValueError
        # Recognise a renamed import, extract, projection or signed envelope.
        fields.update(FIELD.findall(data))
        carry = data[-256:]
    if workbook:
        if len(packed) > MAX_OFFICE:
            raise ValueError
        check_workbook(packed)
    if not synthetic_test and any(shape <= fields for shape in PRIVATE_SHAPES):
        raise ValueError


def check_index(root):
    # Read staged blob IDs, not possibly different or removed working files.
    git = ["git", "-C", os.fspath(root)]
    entries = subprocess.check_output(git + ["ls-files", "-s", "-z", "--full-name", "--", ":/"],
                                      stderr=subprocess.DEVNULL).split(b"\0")
    count = 0
    with subprocess.Popen(git + ["cat-file", "--batch"], stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE, stderr=subprocess.DEVNULL) as reader:
        for record in entries:
            if not record:
                continue
            meta, path = record.split(b"\t", 1)
            mode, oid, stage = meta.split()
            if mode not in {b"100644", b"100755"} or stage != b"0":
                raise ValueError
            reader.stdin.write(oid + b"\n")
            reader.stdin.flush()
            actual, kind, size = reader.stdout.readline().split()
            if actual != oid or kind != b"blob":
                raise ValueError
            scan(reader.stdout, int(size), path.decode(), False)
            if reader.stdout.read(1) != b"\n":
                raise ValueError
            count += 1
        reader.stdin.close()
        if reader.wait() or not count:
            raise ValueError
    return count


def check_build(root):
    count = 0

    def stop(error):
        raise error

    if not root.is_dir() or root.is_symlink():
        raise ValueError
    for folder, dirs, files in os.walk(root, onerror=stop):
        if any((Path(folder) / d).is_symlink() for d in dirs):
            raise ValueError
        for file in files:
            path = Path(folder) / file
            info = path.lstat()
            if not stat.S_ISREG(info.st_mode):
                raise ValueError
            with path.open("rb") as stream:
                scan(stream, info.st_size, path.relative_to(root).as_posix(), True)
                if stream.read(1):
                    raise ValueError
            count += 1
    if not count:
        raise ValueError
    return count


def main(args):
    try:
        if args == ["--git"]:
            count = check_index(Path.cwd())
        elif len(args) == 2 and args[0] == "--build":
            count = check_build(Path(args[1]))
        else:
            raise ValueError
    except Exception:
        print("Archivio sedute — verifica fallita, pubblicazione bloccata.", file=sys.stderr)
        return 1
    print(f"Archivio sedute — controllo superato su {count} file.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
