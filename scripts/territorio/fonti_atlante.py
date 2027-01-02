"""Trasporto per le sole edizioni MIM e SNPA con impronta già verificata."""

import hashlib
import json
import os
from datetime import datetime, timezone
from http.client import HTTPException
from urllib.error import HTTPError, URLError
from urllib.request import urlopen


def read(url):
    with urlopen(url, timeout=40) as response:
        if response.status != 200 or not response.geturl().startswith("https://"):
            raise ValueError("Risposta parziale o trasporto non sicuro")
        raw = response.read(6_000_001)
    if not raw or len(raw) > 6_000_000:
        raise ValueError("Dimensione della distribuzione inattesa")
    return raw


def _record_verification(label, route, integrity, expected, observed):
    path = os.environ.get("ATLAS_SOURCE_VERIFICATION_RECEIPT")
    if not path:
        return
    # Verifica di una distribuzione nota, non ricerca di una nuova edizione.
    event = {
        "schema": 1,
        "checked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "source": label,
        "route": route,
        "integrity": integrity,
        "edition_discovery": "not_checked",
        "expected_sha256": expected,
        "observed_sha256": observed,
    }
    with open(path, "a", encoding="utf-8") as receipt:
        receipt.write(json.dumps(event, ensure_ascii=False, allow_nan=False) + "\n")


def verified(label, primary, alternative, digest, *, csv=False):
    """Una modifica di contenuto blocca l'aggiornamento anche se esiste una copia."""
    route = "primary"
    integrity = "unverified"
    observed = None
    try:
        try:
            raw = read(primary)
            url = primary
        except (HTTPException, URLError, TimeoutError, ConnectionError) as exc:
            if isinstance(exc, HTTPError) and exc.code not in (
                403,
                404,
                408,
                429,
                500,
                502,
                503,
                504,
            ):
                raise
            print(f"{label} · origine non disponibile ({exc}), controllo la copia")
            route = "copy"
            raw = read(alternative)
            url = alternative
        canonical = raw.replace(b"\r\n", b"\n") if csv else raw
        observed = hashlib.sha256(canonical).hexdigest()
        if observed != digest:
            integrity = "unreviewed_content"
            raise ValueError(
                f"{label} · file diverso dall'edizione verificata, revisione necessaria"
            )
        integrity = "verified_retained_edition"
        print(f"{label} · {'origine' if route == 'primary' else 'copia'} verificata · {url}")
        return raw, url
    finally:
        _record_verification(label, route, integrity, digest, observed)
