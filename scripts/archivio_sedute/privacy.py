"""Local screening of Italian meeting extracts. Never grants publication.

The input is a private Unicode string. Offsets count Python code points in
that exact string, with end excluded. No matched text goes into findings.
An editor must also check unlabelled names, combinations of indirect clues,
OCR errors, attribution and context. Only an editor can affirm 'institutional'.
"""

import re
import unicodedata

# Reviewed configuration in source control. Increment on every rule change
# and invalidate prior approvals. Never put case-specific names in these rules.
POLICY_VERSION = "1.0.0"
MARKER = "[omissis]"

_RESERVED = re.compile(
    r"\b(?:(?:sedut[ae]|session[ei]|riunion[ei]|part[ei]|punto|trattazione|"
    r"discussione|commissione|consiglio|verbale|segmento)\s+"
    r"(?:(?:è|era|diventa|dichiarat[ao]|si\s+svolge)\s+)?(?:in\s+forma\s+)?"
    r"(?:non\s+pubblic\w+|non\s+apert\w+\s+al\s+pubblico|privat[aeoi]|"
    r"riservat[aeoi]|segret[aeoi])|a\s+porte\s+chiuse|fuori\s+verbale|"
    r"se[gc]retat[aeoi]|se[gc]retazione|in\s+forma\s+(?:riservata|segreta))\b", re.I
)

# Direct identifiers can be removed at the exact location. Any leftover
# at-sign (including unusual or malformed email addresses) blocks release.
_IDENTIFIERS = tuple(re.compile(pattern, re.I) for pattern in (
    r"(?<![\w.%+'-])[\w.%+'-]+\s*@\s*[\w.-]+\.[\w-]+\b",
    r"(?<!\w)(?:[a-z][ -]?){6}(?:[0-9lmnpqrstuv][ -]?){2}[a-z][ -]?"
    r"(?:[0-9lmnpqrstuv][ -]?){2}[a-z][ -]?(?:[0-9lmnpqrstuv][ -]?){3}[a-z]\b",
    r"\bit[ -]?\d{2}[ -]?[a-z](?:[ -]?[a-z\d]){22}\b",
    r"\b[a-z]{2}\d{2}[a-z\d]{11,30}\b",
    r"(?<!\w)(?:(?:\+|00)\s*\d(?:[ ()./-]{0,3}\d){7,14}|"
    r"0\d{1,3}/\d{5,9}|[03](?:[ ().-]{0,3}\d){7,10}|\d{10,16})(?!\w)",
    r"\b(?:https?://|www\.)\S+",
))

# Here the risk lies in the connection between a fact and a person. Removing
# just the keyword would leave their identity or allegation in the extract.
# Obscure the entire affected paragraph for every applicable class.
_CONTEXT = {
    "private": (
        r"codice\s+fiscale|iban|recapito\s+privato|domicili\w+|residente\s+(?:in|a)|"
        r"nat[oa]\s+(?:a|il)|data\s+di\s+nascita|carta\s+d.identit[àa]|"
        r"(?:via|viale|piazza|vicolo|contrada)\s+[^\n,;]{1,60},?\s+(?:n\.?\s*)?\d+|"
        r"familiari|coniug[ei]|moglie|marito|figli[oa]|divorzi\w*|nucleo\s+familiare|"
        r"vita\s+privata|situazione\s+economica|reddito\s+personale"
    ),
    "third_party": (
        r"(?:signor[ae]?|sig|sig\.ra|cittadin[oa]|privato\s+cittadino|"
        r"richiedente|beneficiari[oa]|denunciante|assistit[oa]|paziente|"
        r"inquilin[oa]|segnalante|testimone|esponente\s+privato)|"
        r"nome\s+e\s+cognome|amministratore\s+di\s+sostegno"
    ),
    "special": (
        r"diagnos\w*|patologi\w*|stato\s+di\s+salute|dati\s+sanitari|"
        r"disabil\w*|invalidit[àa]|handicap|malattia|ricover\w*|terapi\w*|"
        r"diabete|tumor[ei]|autismo|sindrome|HIV|dati\s+(?:clinici|medici)|"
        r"affett[oa]\s+da|soffre\s+di|gravidanza|sieropositiv\w*|"
        r"origine\s+(?:etnica|razziale)|etnia|credo\s+religioso|religione|"
        r"(?:opinioni|convinzioni|preferenze)\s+(?:politiche|religiose|filosofiche)|"
        r"(?:adesione|appartenenza|iscrizione)\s+(?:sindacale|politica|"
        r"(?:al|a\s+un)\s+(?:partito|sindacato))|"
        r"iscritt[oa]\s+(?:al|a\s+un)\s+(?:partito|sindacato)|"
        r"(?:vita|orientamento)\s+sessuale|dati\s+(?:genetici|biometrici)"
    ),
    "criminal": (
        r"condann\w*|reat[oi]|casellario|precedenti\s+penali|carichi\s+pendenti|"
        r"imputat[oa]|indagat[oa]|arrestat[oa]|rinviat[oa]\s+a\s+giudizio|"
        r"(?:procedimento|processo|sentenza)\s+penale|misur[ae]\s+cautelar[ei]|"
        r"arresto|imputazione\s+penale|denuncia\s+penale|detenut[oa]|assolt[oa]|"
        r"fedina\s+penale|prosciolt[oa]|misur[ae]\s+di\s+sicurezza\s+penal[ei]"
    ),
    "minor": (
        r"minoren\w*|minor[ei]\s+(?:di\s+)?(?:anni|età)|minore\s+di\s+\d+|"
        r"(?:il|la|un|una|del|della|al|alla|i|ai|dei|tutela\s+dei)\s+minor[ei]|"
        r"(?:anni|età\s+di)\s+(?:[0-9]|1[0-7])|(?:[0-9]|1[0-7])\s+anni|"
        r"(?:[0-9]|1[0-7]|undic|dodic|tredic|quattordic|quindic|sedic|diciassett)enn[ei]|"
        r"bambin[oaie]|alunn[oaie]|adolescent[ei]|affido\s+familiare"
    ),
    "disputed": (
        r"accus\w*|presunt\w*|contestat[oa]|ill[ei]cit\w*|non\s+(?:verificat\w*|"
        r"confermat\w*|accertat\w*)|si\s+(?:dice|sospetta|vocifera)\s+che|"
        r"indiscrezion[ei]|secondo\s+(?:alcune\s+)?voci|avrebbe\s+commesso"
    ),
}
_RULES = {kind: re.compile(r"\b(?:" + rule + r")\b", re.I)
          for kind, rule in _CONTEXT.items()}


def _paragraphs(text):
    start = 0
    for gap in re.finditer(r"(?:\r?\n[ \t]*){2,}", text):
        yield start, gap.start()
        start = gap.end()
    yield start, len(text)


def detect(text: str, *, reserved=False) -> list[dict]:
    """Screen every paragraph. A reserved flag or cue seals the entire input."""
    if type(reserved) is not bool or type(text) is not str or not text.strip():
        raise ValueError("Testo o classificazione mancanti")
    normal = unicodedata.normalize("NFKC", text)
    if any(c not in "\r\n\t" and (c == "\ufffd" or unicodedata.category(c)[0] in "CM")
           for c in normal):
        raise ValueError("Testo illeggibile o caratteri non ammessi")
    if reserved or _RESERVED.search(normal):
        return [{"kind": "reserved", "start": 0, "end": len(text)}]

    findings = set()
    for start, end in _paragraphs(text):
        original = text[start:end]
        scan = unicodedata.normalize("NFKC", original)
        for kind, rule in _RULES.items():
            if rule.search(scan):
                findings.add((start, end, kind))
        for rule in _IDENTIFIERS:
            for match in rule.finditer(scan):
                # If normalisation changed the input, offsets might no longer
                # correspond. Never transplant normalised offsets onto it.
                left, right = start, end
                if original == scan:
                    left, right = start + match.start(), start + match.end()
                findings.add((left, right, "private"))
        if "@" in _IDENTIFIERS[0].sub("", scan):
            findings.add((start, end, "private"))

    return [dict(start=a, end=b, kind=k) for a, b, k in sorted(findings)]


def redact(text: str, spans: list[dict]) -> str:
    """Rebuild plain text from retained slices only, then screen it again.

    Supply all current findings plus any editor-selected 'manual' spans.
    Never pass the result to a publisher without a separate human decision.
    """
    required = detect(text)
    if any(f["kind"] == "reserved" for f in required):
        raise ValueError("Contenuto riservato")
    if type(spans) is not list:
        raise ValueError("Elenco oscuramenti non valido")
    for item in spans:
        if (type(item) is not dict or set(item) != {"kind", "start", "end"}
                or type(item["kind"]) is not str
                or type(item["start"]) is not int or type(item["end"]) is not int
                or not 0 <= item["start"] < item["end"] <= len(text)):
            raise ValueError("Oscuramento non valido")
    supplied = [f for f in spans if f["kind"] != "manual"]
    if sorted(supplied, key=lambda f: (f["start"], f["end"], f["kind"])) != required:
        raise ValueError("Classificazioni mancanti o non aggiornate")

    parts = []
    cursor = 0
    for item in sorted(spans, key=lambda f: f["start"]):
        if item["start"] > cursor or not parts:
            parts.extend((text[cursor:item["start"]], MARKER))
        cursor = max(cursor, item["end"])
    result = "".join(parts) + text[cursor:]
    if detect(result):
        raise ValueError("Rischio residuo")
    return result
