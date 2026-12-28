"""Confronto locale, senza salvare il testo o modificare le regole del catalogo."""
from registro import LUOGO, REGOLE, indice, normalizza
from scoperta import INDIZI, TOPONIMI, termini

LUOGHI = termini(
    r"scordovillo|zangarona|gabella|ginepri|terina|bosco amatello|san pietro lametino|"
    r"piazza borelli|quartiere bella|via cerasolo|via marconi|corso numistrano|"
    r"via madonna della spina|via dei mille|via manfredi|via perugini|caronte|lamezzia"
)
PISTE = {
    **INDIZI,
    "altri_fatti": termini(r"sinistro stradale|incidente stradale|scontro (?:tra|fra|frontale)|precipitat[oa]|demolizion\w*|abbattut[ei]"),
    "danni": termini(r"divelt\w*|vandal\w*|sfondat\w*|imbratt\w*|danneggiat\w*|raid|vetri (?:rotti|infranti)"),
    "beni": termini(r"asportat\w*|sottratt\w*|derubat\w*|bottino|rubat\w*|effrazion\w*|scassinat\w*|ladri|depredat\w*"),
    "violenza": termini(r"colluttazion\w*|azzuff\w*|accoltell\w*|pugni|schiaff\w*|pestagg\w*|brutalment\w*|intimid\w*|lite|rissa|picchiat\w*"),
    "armi": termini(r"colpi di (?:arma|pistola|fucile)|munizion\w*|proiettil\w*|arm[ai] da fuoco|esplosiv\w*|bomba|deflagrazion\w*"),
    "controlli": termini(r"sequestr\w*|perquis\w*|arrest\w*|deferit\w*|sanzionat\w*|confisc\w*|denunciat\w*|flagranza|abusiv\w*|non a norma|in nero|irregolarita|nas dei carabinieri"),
    "ambiente": termini(r"discaric\w*|svers\w*|reflui|liquami|rifiuti abbandonati|abbandono di rifiuti|fumo nero|focolai\w*|fuoco appiccat\w*"),
    "inganno": termini(r"raggir\w*|fingendosi|spacciandosi|fals[oi] (?:agent\w*|militar\w*)|estort\w*|illecit\w*|irruzion\w*"),
}


def segnali(testo):
    t = normalizza(testo)
    return {
        "luogo": bool(LUOGO.search(t) or TOPONIMI.search(t) or LUOGHI.search(t)),
        "catalogo": [k for k, regola in REGOLE.items() if regola.search(t)],
        "piste": [k for k, regola in PISTE.items() if regola.search(t)],
    }


def confronta(riga, url, data, titolo, estratto, corpo):
    """I riscontri sono piste di lettura. Non attribuiscono luogo, reato o data."""
    chiave = indice(dict(url=url, pubblicata=data, gia_citata=False))["chiave"]
    if chiave != riga["chiave"] or data != riga["pubblicata"]:
        raise ValueError("Pubblicazione diversa dall’indice")
    if not corpo.strip():
        raise ValueError("Corpo mancante")
    indice_breve = segnali(titolo + " " + estratto)
    integrale = segnali(corpo)
    return dict(chiave=chiave, indice=indice_breve, corpo=integrale,
                nuovi_codici=sorted(set(integrale["catalogo"]) - set(indice_breve["catalogo"])),
                nuove_piste=sorted(set(integrale["piste"]) - set(indice_breve["piste"])),
                nuovo_luogo=integrale["luogo"] and not indice_breve["luogo"])
