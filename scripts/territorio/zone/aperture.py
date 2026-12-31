"""Le aperture delle pagine delle zone, una veduta per zona.

Uso: NUMBA_CACHE_DIR=/tmp/numba python3 scripts/territorio/zone/aperture.py [zona ...]
Richiede numpy, scipy, numba, opencv-python e Pillow. Nessuna rete, nessun dato nuovo.
Metodo: docs/geo/zone-di-analisi.md
"""
import sys
from PIL import Image
from dati import A as SITO, ids
from disegno import scena

FUORI = SITO/"src/assets/zone"
# Zona: direzione dello sguardo in gradi da nord, poi ciò che si scosta dalla regola.
# mira è il punto inquadrato (altrimenti le case più fitte), dist la distanza in metri, lume quanto arriva la luce.
CAMPAGNA = dict(dist=900)
VISTE = {
    "nicastro-centro-storico": (20, dict(mira=(625, 960), dist=340, quota=66, riga=.62, cx=.62)),
    "nicastro-centro": (235, {}), "stazione-nicastro": (62, {}), "bella": (300, {}),
    "razionale": (24, dict(mira=(-935, -545), dist=400)), "calvario": (262, dict(dist=760)), "scina": (350, {}), "misa": (78, {}),
    "via-dei-bizantini": (262, {}), "barbuto-ferrantazzo": (325, {}), "capizzaglie": (215, {}), "annunziata-serra": (285, CAMPAGNA),
    "magola": (62, {}), "fronti": (22, {}), "zangarona": (58, {}), "verita": (120, {}), "carra": (245, CAMPAGNA),
    "statale-280": (287, dict(mira=(-1111, -6799), dist=700)),
    "savutano": (25, {}), "canneto-chianta": (60, {}), "sambiase-centro-storico": (345, {}), "sambiase-centro": (285, {}), "anzaro": (268, {}),
    "caronte": (350, CAMPAGNA), "gabella": (320, {}), "bucolia": (25, {}), "acquafredda": (205, {}), "san-mina": (176, dict(dist=620)),
    "acquadauzano": (112, CAMPAGNA), "serra-castagna": (262, CAMPAGNA),
    "sant-eufemia": (230, {}), "marinella": (238, {}), "cafarone": (290, {}), "ginepri": (200, CAMPAGNA),
    "sant-eufemia-vetere": (215, dict(mira=(-8158, -4858), dist=190, quota=32, riga=.72, cx=.62)),
    "bosco-amatello": (10, CAMPAGNA), "san-pietro-lametino": (60, {}), "aeroporto": (268, dict(mira=(-6100, -7560), dist=1500)), "area-industriale": (320, CAMPAGNA),
    # L’elenco: la città di notte, dal colle verso il golfo, con le sole luci delle strade.
    "tutte": (232, dict(mira=(-1200, -900), dist=2600, quota=430, riga=.60, cx=.5)),
}
assert set(VISTE) == {*ids, "tutte"}, "Ogni zona del catalogo ha la sua veduta"

if __name__ == "__main__":
    FUORI.mkdir(exist_ok=True)
    for zona in sys.argv[1:] or VISTE:
        verso, altro = VISTE[zona]; altro = {"dist": 640, **altro}; altro.setdefault("quota", .145*altro["dist"])
        Image.fromarray(scena(zona, verso, **altro)).save(FUORI/f"{zona}.webp", quality=74, method=6)
        print(zona, (FUORI/f"{zona}.webp").stat().st_size//1024, "KB", flush=True)
