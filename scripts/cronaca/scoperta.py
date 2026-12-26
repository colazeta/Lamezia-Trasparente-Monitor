"""Indizi per la sola lettura privata. Non assegna reati, luoghi o date del fatto."""
import re

from archivi import NOTI, pulisci
from registro import LUOGO, REGOLE, indice

LESSICO = "lt-2026-12-21.1"
GEOGRAFIA = "lt-2026-12-21.1"
SUPPLEMENTO = "lt-2026-12-21.3"


def termini(pattern):
    return re.compile(r"\b(?:" + pattern + r")\b")


# Sottoinsieme di geo-landmarks.ts e cronacaLuoghi.ts con varianti di stampa.
# Anche le corrispondenze esatte possono essere omonime in altri comuni.
TOPONIMI = termini(
    r"s eufemia|santeufemia|santa eufemia|san teodoro|s teodoro|capizzaglie|savutano|"
    r"rione bella|cafaldo|creparizza|quartiere patelli|timpone|anzaro|rione santa lucia|"
    r"rione caruso|pietraliscia|orto di renda|ciampa di cavallo|ex sir|"
    r"area (?:industriale|produttiva) papa benedetto xvi|localita marinella|"
    r"piazza (?:giuseppe )?mazzini|piazza fiorentino|via (?:del progresso|dei bizantini|"
    r"(?:saverio )?d ippolito|(?:salvatore )?miceli|(?:capitano )?manfredi|piave|gorizia|"
    r"xx settembre)|corso (?:giovanni )?nicotera|viale (?:san bruno|primo maggio|"
    r"(?:guglielmo )?marconi)"
)
INDIZI = {
    "fiamme": termini(r"in fiamme|avvolt[oaie] (?:dalle|nelle) fiamme|ha preso fuoco"),
    "organizzazioni": termini(r"ndranghet\w*|ndrin[ae]"),
    "sottrazione": termini(r"si impossess\w*|tentano il colpo|mette a segno il colpo|"
                           r"(?:portano|portat[oaie]) via (?:il bottino|la cassa|l incasso)"),
    "lavoro": termini(r"(?:cadut\w*|precipitat\w*|cade|precipita) da (?:un |una |l )?"
                      r"(?:impalcatura|ponteggio)|(?:operaio|operaia) (?:morto|morta|decedut[oa])|"
                      r"mort[ei] sul (?:posto di )?lavoro"),
}
LITE = termini(r"lite|liti")
INTERVENTO = termini(r"polizia|carabinieri|fermo|fermat\w*|arrest\w*|denunc\w*|ambulanza|118")
DEMOLIZIONE = termini(r"autodemolizion[ei]")
CONTROLLO = termini(r"denunc\w*|sequestr\w*|abusiv\w*|illecit\w*")
# Controlli emersi dopo il primo sorteggio. Tenerli fuori dal disegno di D.
OCCUPAZIONE = termini(r"occupat[ioae] abusivamente|(?:evitare|impedire) (?:le )?occupazioni")
DEMANIO = termini(r"(?:terreno|area|suolo) demaniale|demanio marittimo")
ALLOGGI = termini(r"alloggi|case popolari|aterp|abitazioni")
REFLUI = termini(r"reflui fognari|fuoriuscita di liquami")
PRODOTTI = termini(r"(?:prodotti|articoli) non (?:sicuri|a norma)")
CARTUCCIA = termini(r"cartuccia")
ARMA = termini(r"calibro|munizione|proiettile|controlli in aeroporto")
ESITO = termini(r"assolt[ioae]|assoluzion[ei]|prosciolt\w*|archiviazion[ei]|"
                r"annullat[oaie] (?:il |la )?(?:sequestro|condanna|misura)|ingiusta detenzione")
PROCEDURA = termini(r"indagat\w*|arrest\w*|perquisizion\w*|rinvi\w* a giudizio|"
                    r"sentenz\w*|processo|condann\w*|sequestr\w*|denunc\w*")
AVVISI = {
    "contesto": termini(r"convegno|tavola rotonda|prevenzione|sensibilizzazione|"
                        r"commemorazion\w*|anniversario|raffiche di vento|beni confiscati"),
    "autorita": termini(r"(?:tribunale|procura|polizia|carabinieri|gdf|guardia di finanza|"
                        r"compagnia|gruppo|commissariato) (?:di |del )?(?:lamezia|lametin\w*)"),
    "residenza": termini(r"resident\w* (?:a|nel)|domiciliat\w* a|originari\w* di"),
    "arresto": termini(r"arrest\w*|perquisizion\w*"),
    "antefatto": termini(r"(?:fatti|episodi|vicende|condotte) (?:del |nel |dal )?"
                          r"(?:19\d\d|200\d|201\d|202[0-4])"),
    "riservatezza": termini(r"minoren\w*|minor[ei]|bambin[oaie]|adolescent\w*|civico"),
}


def traccia(r, host, mese, pagina, segnale):
    """Riceve una riga già validata da archivi. Non conserva titolo, estratto o URL."""
    testo = " ".join(pulisci(r[k]["rendered"]) for k in ("title", "excerpt"))
    luogo = bool(LUOGO.search(testo))
    alias = bool(TOPONIMI.search(testo))
    codici = (segnale["codici"] if segnale else
              [k for k, regola in REGOLE.items() if regola.search(testo)])
    indizi = [k for k, regola in INDIZI.items() if regola.search(testo)]
    if LITE.search(testo) and INTERVENTO.search(testo):
        indizi.append("lite_intervento")
    if DEMOLIZIONE.search(testo) and CONTROLLO.search(testo):
        indizi.append("autodemolizione_controllo")

    esito = bool(ESITO.search(testo))
    procedura = bool(PROCEDURA.search(testo))
    avvisi = [k for k, regola in AVVISI.items() if regola.search(testo)]
    if not luogo and alias:
        avvisi.append("omonimia")
    if "I02" in codici or "fiamme" in indizi:
        avvisi.append("origine_incerta")
    if esito:
        avvisi.append("esito_da_collegare")
    if procedura:
        avvisi.append("procedimento")

    # Una sola via d'ingresso, più avvisi cumulabili. Non scartare per polisemia.
    canale = "esclusa"
    if segnale:
        canale = "base"
    elif (luogo or alias) and (codici or indizi):
        canale = "lessico" if luogo else ("toponimo" if codici else "entrambi")
    elif (luogo or alias) and esito:
        canale = "esito"

    if canale == "esclusa":
        coda = "residuo"
    elif esito or "antefatto" in avvisi:
        coda = "sviluppi"
    elif "contesto" in avvisi:
        coda = "contesto"
    elif not luogo or set(avvisi) & {"autorita", "residenza", "arresto"}:
        coda = "verifica_luogo"
    elif procedura or "organizzazioni" in indizi:
        coda = "procedimento"
    else:
        coda = "lettura"

    # Le piste senza luogo o senza tema servono a diagnosticare perdite nel corpo.
    motivo = ""
    if not segnale:
        if canale != "esclusa":
            motivo = canale
        elif codici or indizi or esito:
            motivo = "senza_luogo"
        elif (luogo or alias) and procedura:
            motivo = "senza_tema"

    supplemento = ""
    if canale == "esclusa" and (luogo or alias):
        if DEMANIO.search(testo) and CONTROLLO.search(testo):
            supplemento = "verifica_demanio"
        elif OCCUPAZIONE.search(testo) and (ALLOGGI.search(testo) or CONTROLLO.search(testo)):
            supplemento = "verifica_occupazione"
        elif REFLUI.search(testo):
            supplemento = "verifica_reflui"
        elif CARTUCCIA.search(testo) and ARMA.search(testo) and CONTROLLO.search(testo):
            supplemento = "verifica_munizione"
        elif PRODOTTI.search(testo) and CONTROLLO.search(testo):
            supplemento = "verifica_prodotti"
        if supplemento:
            coda = "contesto" if supplemento == "verifica_prodotti" else "verifica_luogo"

    link = r["link"]
    base = indice(dict(url=link, pubblicata=r["date"][:10],
                       gia_citata=link.replace("https://www.", "https://") in NOTI))
    return dict(**base, id_post=r["id"], mese=mese, pagina=pagina, canale=canale,
                supplemento=supplemento,
                luogo="base" if luogo else ("variante" if alias else "assente"),
                tema="catalogo" if codici else ("lessico" if indizi else "assente"),
                coda=coda, motivo=motivo, indizi="|".join(indizi), avvisi="|".join(avvisi))
