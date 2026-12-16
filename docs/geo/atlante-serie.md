# Censimenti e profilo comunale di Lamezia Terme

Estensione del [percorso territoriale #764](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/764). Edizione del 12 dicembre 2026. Comune ISTAT 079160.

## Sezioni del censimento permanente

La base del 2023 comprende 246 sezioni con righe, 71 senza abbinamento e una riga fittizia esclusa. Le 22 righe con zero residenti sono osservazioni. Il totale di 67.240 riguarda esclusivamente le sezioni con dati. Le 15 misure del dizionario di base restano disponibili. Il client offre anche le seguenti letture dei campi già pubblicati, verificate con i codici del [tracciato ISTAT](https://www.istat.it/notizia/dati-per-sezioni-di-censimento/).

| Misura | Calcolo | Sezioni con dato | Zeri |
|---|---|---:|---:|
| Residenti 0–14 anni | P14 + P15 + P16 | 246 | 55 |
| Residenti di 65 anni e oltre | P27 + P28 + P29 | 246 | 38 |
| Stranieri e apolidi | ST1 | 246 | 93 |
| Titoli terziari | P90 | 246 | 57 |
| Indice di vecchiaia | 100 × (P27 + P28 + P29) / (P14 + P15 + P16) | 191 | 7 |

Un denominatore nullo, assente o pari a zero rende il rapporto indefinito. In 63 casi ci sono da 1 a 9 giovani. Leggere l'indice assieme ai conteggi, evitando classifiche. Per l'aggregazione ricalcolare il rapporto delle somme sulle stesse righe complete, includendo i conteggi con zero giovani. Mai sommare percentuali. La classe 0–14 non copre tutti i minorenni. Nel CSV le unità figurano in intestazione, i mancanti sono celle vuote. Importare i codici come testo. Non esportare i dati dimostrativi come ufficiali.

## Serie del comune

Il [profilo ISTAT 8milaCensus](https://www.istat.it/notizia/8milacensus/) ricostruisce 1991 e 2001 ai confini del 2011. Il [CSV curato](../../data/curated/territorio/istat-storico-079160.csv) trascrive una selezione di 20 misure dalle copie indicizzate delle tavole ufficiali. Ogni riga conserva denominazione e numero di tavola, riporta tre osservazioni e riscontra il 2011 nella colonna comunale di confronto della medesima fonte. La doppia lettura non costituisce conferma indipendente. Esempio di [tavola 1](https://ottomilacensus.istat.it/sottotema/079/079160/1/). [Definizioni](https://ottomilacensus.istat.it/documentazione/). Rielaborazione Lamezia Trasparente, [ISTAT, CC BY 4.0 salvo indicazioni diverse](https://www.istat.it/note-legali/).

- Verifica locale con `python -B scripts/territorio/istat_storico.py --check` e `python -B scripts/territorio/istat_storico_test.py`.
- Verifica facoltativa degli originali con `--check --online`. Alla ricognizione il sito storico rinviava ad una pagina di avviso. Il controllo si interrompe anche se trova una rettifica o una tavola incompleta.
- Per una rettifica conservare l'edizione precedente in Git, verificare valori e definizioni sulla fonte, aggiornare data e impronta nello script, rigenerare con `python -B scripts/territorio/istat_storico.py`, eseguire i test e sottoporre la modifica a revisione. Aggiornamento su rettifica del prodotto storico.
- Il confronto annuale usa direttamente il modulo comunale `lameziaDemographicTrend`. Le due serie restano separate anche negli anni in comune. Non applicare differenze comunali alle sezioni e non usare la somma delle sezioni disponibili per correggere il totale anagrafico.
