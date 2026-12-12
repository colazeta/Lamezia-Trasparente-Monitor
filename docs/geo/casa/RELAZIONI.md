# Dove le abitazioni senza residenti abituali sono più frequenti, le quotazioni sono più basse?

Nelle 27 zone confrontabili di Lamezia Terme la quota stimata di abitazioni senza residenti abituali nel 2023 tende a essere maggiore dove le quotazioni di vendita del primo semestre 2026 sono più basse. **La relazione si indebolisce molto restringendo l’analisi alle fasce centrali, semicentrali e periferiche.** Tra queste 12 zone il segno cambia già escludendo una singola osservazione.

Il confronto considera il punto medio dell’intervallo OMI delle abitazioni civili in stato normale, per metro quadrato lordo. Ogni zona ha lo stesso peso. Si escludono E23, con meno di 30 abitazioni stimate, ed E25, senza quotazioni di vendita residenziali. La quota ISTAT A3/A8 comprende anche abitazioni occupate esclusivamente da persone non residenti. Il dato è riportato sulle zone OMI 2026 S1 con il procedimento descritto in INCROCI.md.

| Perimetro dell’analisi | Zone | ρ di Spearman | Minimo e massimo omettendo una zona alla volta |
|---|---:|---:|---:|
| Tutte le zone confrontabili | 27 | −0,579 | −0,634 / −0,544 |
| Scarto di popolazione fra metodi ≤ 20% | 22 | −0,545 | −0,601 / −0,484 |
| Scarto ≤ 15% | 21 | −0,570 | −0,625 / −0,510 |
| Scarto ≤ 10% | 14 | −0,365 | −0,485 / −0,209 |
| Solo fasce B, C e D | 12 | −0,139 | −0,322 / +0,126 |

Il coefficiente confronta l’ordine delle zone nelle due graduatorie. Usa il rango medio in caso di parità. Lo scarto confronta la popolazione stimata con i civici e quella ottenuta con la sola superficie. È un controllo della sensibilità geografica, senza misurare direttamente l’errore nella quota abitativa. Le soglie illustrano quanto può cambiare il risultato quando si cambia l’insieme osservato.

Gli estremi nell’ultima colonna misurano il peso delle singole osservazioni. Non hanno il significato di intervalli di confidenza. Le aree vicine possono condividere caratteristiche e le quotazioni presentano numerosi valori uguali. Le due fonti si riferiscono a periodi diversi. Il confronto non consente di stabilire se un’alta quota di abitazioni senza residenti abituali causi un calo dei prezzi né di quantificare una perdita di valore per singola abitazione.

## Verifica riproducibile

Indicare i percorsi a `quotes.csv` e `incroci.json` dell’edizione esaminata. Il calcolo usa Python e pandas.

```python
import json
from pathlib import Path
import pandas as pd

q = pd.read_csv("quotes.csv")
q = q[(q.cadastre == "M208") & (q.period == 20261)
      & (q.type == "Abitazioni civili") & (q.condition == "NORMALE")
      & (q.sale_area == "L")].set_index("zone")
assert q.index.is_unique
q["sale"] = (q.sale_min + q.sale_max) / 2
data = json.loads(Path("incroci.json").read_text())
assert data["geography"] == "20261"
z = pd.DataFrame.from_dict(data["zones"], orient="index")
z = z.join(q[["sale"]]).dropna(subset=["sale", "unoccupiedPct"])

def rho(x):
    return x.sale.rank().corr(x.unoccupiedPct.rank())

def describe(x):
    values = [rho(x.drop(index=i)) for i in x.index]
    print(len(x), round(rho(x), 3), round(min(values), 3), round(max(values), 3))

describe(z)
for limit in (20, 15, 10):
    describe(z[z.sensitivityPct <= limit])
describe(z[z.index.str.startswith(("B", "C", "D"))])
```

Elaborazione di Lamezia Trasparente su Agenzia delle Entrate – OMI, ISTAT e ANNCSU, tramite AgID per i livelli specificati in INCROCI.md. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it).
