"""BEN-02. Ricontrollo degli estremi di un atto, senza acquisire dati dei destinatari."""
import json
from datetime import datetime
from zoneinfo import ZoneInfo

if __package__:
    from . import rileva as r
else:
    import rileva as r

GRIGLIA = next(f["url"] for f in r.FONTI if f["id"] == "4732")
URL = GRIGLIA.split("/igrid/")[0] + "/display/18408?p_p_state=pop_up"
ALBO = r.ROOT / "data/public/albo/registro.json"
ATTO = {"number": "2043", "date": "2026-12-14"}
CAMPI = {
    "be-sottocategoria": "determinazione", "be-stato": "attivo",
    "be-annoBeneficio": "2026", "be-numero": ATTO["number"],
    "be-dataAtto": "14/12/2026", "be-numeroAllegati": "0",
    "be-modalitaIndividuazione": "mandato di pagamento",
}


class Estremi(r.Pagina):
    def __init__(self, html):
        self.campi = {}
        self.campo = self.cella = None
        super().__init__(html)

    def handle_starttag(self, tag, attrs):
        super().handle_starttag(tag, attrs)
        if tag == "tr":
            chiavi = CAMPI.keys() & set(dict(attrs).get("class", "").split())
            if len(chiavi) > 1:
                raise ValueError("Campo ambiguo")
            self.campo = next(iter(chiavi), None)
            self.colonne = []
        if tag == "td" and self.campo:
            self.cella = []

    def handle_data(self, data):
        if self.cella is not None:
            self.cella.append(data)

    def handle_endtag(self, tag):
        super().handle_endtag(tag)
        if tag == "td" and self.cella is not None:
            self.colonne.append(r.normalizza(" ".join(self.cella)))
            self.cella = None
        if tag == "tr" and self.campo:
            if len(self.colonne) != 2 or self.campo in self.campi:
                raise ValueError("Campo incompleto o ripetuto")
            self.campi[self.campo] = self.colonne[1]
            self.campo = None


def verifica(pagina, registro):
    if (not pagina.fine or pagina.canonici != [URL] or pagina.campi != CAMPI
            or {"alert-danger", "alert-error", "alert-warning"}.intersection(pagina.classi)):
        raise ValueError("Scheda AT da riesaminare")
    atti = [a for a in registro if a.get("kind") == "determina" and a.get("act") == ATTO]
    if len(atti) != 1 or atti[0].get("number") != "2026/4105":
        raise ValueError("Raccordo con l’Albo non univoco o cambiato")


if __name__ == "__main__":
    oggi = datetime.now(ZoneInfo("Europe/Rome")).date().isoformat()
    if not ATTO["date"] <= oggi <= "2031-12-31":
        raise SystemExit("Fuori periodo di pubblicazione")
    verifica(r.scarica(URL, pagina=Estremi), json.loads(ALBO.read_text(encoding="utf-8"))["records"])
    print("BEN-02 · numero e data concordanti con l’Albo 2026/4105. Pagamento da verificare.")
