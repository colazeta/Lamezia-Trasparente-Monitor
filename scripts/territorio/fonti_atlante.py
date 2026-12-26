"""Trasporto per le sole edizioni MIM e SNPA con impronta già verificata."""

import hashlib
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


def verified(label, primary, alternative, digest, *, csv=False):
    """Una modifica di contenuto blocca l'aggiornamento anche se esiste una copia."""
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
        raw = read(alternative)
        url = alternative
    canonical = raw.replace(b"\r\n", b"\n") if csv else raw
    if hashlib.sha256(canonical).hexdigest() != digest:
        raise ValueError(
            f"{label} · file diverso dall'edizione verificata, revisione necessaria"
        )
    route = "origine" if url == primary else "copia"
    print(f"{label} · {route} verificata · {url}")
    return raw, url
