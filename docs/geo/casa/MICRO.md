# Cercare una strada e leggere i dati di sezione

Il motore di ricerca collega le strade di Lamezia alle sezioni censuarie e alle zone OMI che contengono i loro accessi. Le informazioni su abitanti e abitazioni riguardano **l’intera sezione ISTAT**. Le quotazioni riguardano **l’intera zona OMI**. La ricerca non stima il prezzo di una via, di una sezione, di un edificio o di una casa.

Per esempio, i 238 accessi associati a Corso Giovanni Nicotera interessano nove sezioni e due zone OMI. Nella stessa sezione 16 si contano 28 accessi in B5 e 14 in B6. La ricerca mantiene entrambe le possibilità. Una sola quotazione per la strada nasconderebbe la differenza.

## Copertura verificata il 12 dicembre 2026

| Oggetto | Esito |
|---|---:|
| Sezioni ordinarie ISTAT 2021 | 317 |
| Sezioni con statistiche 2021 / 2023 / in entrambi gli anni | 249 / 246 / 242 |
| Zone OMI nel primo semestre 2026 | 29 |
| Sezioni con più zone OMI tra quelle visualizzate | 134 |
| Sezioni con almeno un accesso associato | 212 |
| Sezioni con accessi in più zone OMI | 58 |
| Accessi ANNCSU al 1° dicembre 2026 | 22.757 |
| Accessi utilizzati per la ricerca | 22.585 |
| Nomi di strada con almeno un abbinamento valido | 1.115 su 1.118 con accessi alla fonte |
| Nomi che interessano più sezioni / più zone OMI | 442 / 215 |

Una sezione senza accessi associati rimane consultabile. La mancata corrispondenza non indica necessariamente assenza di residenti o di strade. Le denominazioni seguono l’archivio pubblico e possono comprendere contrade e località. Uno stesso odonimo non implica la continuità del tracciato.

## Criteri geografici

1. Il calcolo usa le geometrie **integrali** delle sezioni ISTAT 2021 e le geometrie OMI del primo semestre 2026 dopo la verifica geometrica. Il sistema metrico è UTM 33N. Le sezioni convenzionali 888888x e 999999x sono escluse. Le geometrie per la sola visualizzazione provengono dal mosaico dell’Atlante territoriale. Mantengono coordinate longitudine e latitudine WGS84 con sette decimali. La semplificazione topologica usa una tolleranza di 2 m. Il generatore verifica l’impronta, la validità dei poligoni e della copertura e lo scarto dalla fonte. La massima area della differenza simmetrica fra geometria esposta e originale, divisa per l’area originale della sezione, è circa 0,238%.
2. I punti ANNCSU richiedono un abbinamento interno univoco sia con la sezione sia con la zona OMI. Sono esclusi prima 124 punti con odonimo, numero, esponente e coordinate a sei decimali ancora coincidenti con segnalazioni di qualità del progetto. Altri 48 punti non si abbinano univocamente a entrambi i reticoli. Una coordinata cambiata rispetto al registro non equivale a una verifica sul campo. Il filtro supplementare sugli indirizzi spiega perché questi conteggi possono differire dai pesi impiegati nelle stime demografiche per zona.
3. Per ciascuna sezione si elencano le intersezioni che coprono almeno l’1% della sua superficie **oppure** contengono almeno un accesso valido. Ne restano 491, comprese 14 sotto l’1% con accessi. La soglia esclude 72 frammenti piccoli senza accessi. È una scelta di leggibilità. Ogni quota usa come denominatore la superficie originale della sezione. La somma può essere inferiore o superiore al 100% a causa di frammenti esclusi, confini discordanti, piccole sovrapposizioni e arrotondamenti. Non si forzano le quote a sommare a 100.
4. Si pubblicano solo odonimi, identificativi di sezione e zona e conteggi aggregati. Nessun numero civico, esponente o punto individuale viene esportato. I conteggi misurano accessi registrati, inclusi quelli di immobili a uso diverso dall’abitazione. Non sono pesi per calcolare prezzi medi.

## Come localizzare una via sulla mappa

I simboli di orientamento sono centri di celle quadrate di 50 metri, allineate agli assi di EPSG:32633 con origine della griglia in (0, 0). Per ogni strada si contano i soli accessi validi che ricadono in ciascuna cella. Si conserva una coppia strada/cella solo se almeno tre accessi della stessa strada sono presenti. Il programma converte il centro geometrico fisso in coordinate WGS84 e arrotonda a sei decimali. Il centro può cadere fuori dalla carreggiata, dalla sezione o dalla zona dei relativi accessi. Non localizza uno specifico ingresso.

L’edizione comprende 2.580 coppie strada/cella, 815 odonimi e 17.624 accessi aggregati. Per le altre strade e per i tratti con meno di tre accessi per cella resta disponibile il raccordo con le sezioni, senza simboli puntuali. Una cella può interessare più di una sezione o zona. Il conteggio per sezione e zona è calcolato prima della griglia, usando i punti ammessi, e non va ricostruito dai simboli.

## Come leggere il file

- `period` identifica il semestre della zonizzazione OMI usata per l’indice. Questo raccordo non va applicato alle cartografie di altri semestri.
- `sections[id].geometry` contiene il poligono o multipoligono ISTAT per la visualizzazione. L’identificativo è una stringa di 13 cifre con lo zero iniziale.
- `parts` elenca codice di zona, percentuale della superficie di sezione interessata e numero di accessi abbinati. L’ordine segue l’area decrescente. La prima zona non identifica necessariamente quella pertinente a una strada cercata.
- `dots[odonimo]` contiene terne di longitudine, latitudine del centro di cella e conteggio di accessi. La chiave manca se nessuna cella raggiunge la soglia per quell’odonimo.
- `roads[odonimo]` contiene terne ordinate per numero di accessi decrescente. Ogni terna riporta sezione, zona e conteggio. Le combinazioni sono osservate direttamente sui punti prima dell’aggregazione.
- `pop`, `homes` e `unoccupied` espongono i conteggi ISTAT P1, A8 e A3 del 2023. Il suffisso `21` indica il 2021. A3 comprende le abitazioni vuote e quelle usate solo da persone non residenti. I valori mancanti sono nulli, gli zeri sono osservati. Le differenze temporali vanno calcolate solo dove sono presenti entrambi gli anni. Le variazioni possono anche riflettere cambiamenti di geocodifica.
- `sources` e `audit` contengono riferimenti, impronte SHA-256 e controlli di copertura.

## Fonti e condizioni

Elaborazione di Lamezia Trasparente. [ISTAT, Basi territoriali 2021](https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/) e [Censimento permanente 2021 e 2023](https://www.istat.it/notizia/dati-per-sezioni-di-censimento/), [note di riuso ISTAT](https://www.istat.it/note-legali/). Agenzia delle Entrate e ISTAT, [stradari e indirizzari ANNCSU](https://www.dati.gov.it/node/view-dataset/dataset?id=c069fc68-1d79-4eb4-a01f-c78da6bd053f). Agenzia delle Entrate – OMI, [perimetri GeoPOI](https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/index.htm). [Cruscotto Italia, AgID](https://cruscotto-italia.dati.gov.it/comune.html?istat=079160) fornisce l’estratto degli accessi e una copia dei conteggi ISTAT 2023. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it), con riferimento anche alla [CC BY 3.0 IT](https://creativecommons.org/licenses/by/3.0/it/) indicata da AgID sulla copia censuaria 2023. Le elaborazioni e i criteri di selezione sono di Lamezia Trasparente.

## Riproduzione

Dalla radice del repository, con le dipendenze Python del modulo casa e il file completo dei perimetri della stessa edizione, eseguire i comandi seguenti.

```bash
python -B scripts/territorio/casa/incroci/micro.py \
  --geometry /percorso/20261.geojson --cache /tmp/lt-censimento --output /tmp/micro.json
MICRO_DATA=/tmp/micro.json python -B scripts/territorio/casa/incroci/test_micro.py
```

La cache è condivisa con il calcolo del contesto censuario. A parità di input si ottiene lo stesso indice. Una nuova cartella di cache permette di verificare le edizioni più recenti. Se cambiano le fonti, controllare impronte, anomalie degli indirizzi e conteggi prima di aggiornare l’indice. I test possono essere eseguiti anche offline sul solo JSON. Una nuova zonizzazione richiede un nuovo incrocio.
