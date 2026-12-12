# Località statistiche e limiti dei quartieri di Lamezia Terme

Il repertorio consente di cercare i nomi delle località ISTAT al 31 dicembre 2021. La denominazione descrive una località statistica, che può comprendere più sezioni. Per esempio, ISTAT registra **Nicastro-Sambiase** come unica località, codice `07916010008`. Una ricerca per Sambiase può quindi restituire sezioni di entrambe le aree. Il collegamento non certifica confini amministrativi, frazioni, indirizzi o quartieri.

## Copertura verificata il 12 dicembre 2026

| Tipo ISTAT | Codici con nome | Sezioni |
| --- | ---: | ---: |
| 1 · Centro abitato | 14 | 146 |
| 2 · Nucleo abitato | 38 | 52 |
| 3 · Località produttiva | 17 | 20 |
| 4 · Case sparse | 0 | 99 |
| Totale | 69 | 317 |

Per 218 sezioni il collegamento è univoco. Le altre 99 mantengono il proprio identificativo censuario senza ricevere un toponimo di prossimità. Non si rilevano omonimie neppure ignorando maiuscole, accenti e punteggiatura. Ogni relazione usa il codice `LOC21_ID` su 11 cifre, con prefisso comunale `079160`. Il nome è solo un'etichetta. Il numero di sezioni associate a una località non misura la copertura degli indicatori demografici.

## Fonti e controllo delle delimitazioni

- [ISTAT, Basi territoriali](https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/) e [dizionario, pp. 9 e 15](https://www.istat.it/wp-content/uploads/2024/07/Descrizione-dei-dati-Basi-territoriali.pdf#page=9). Nell'[archivio Calabria](https://www.istat.it/storage/cartografia/basi_territoriali/2021/R18_21.zip) il campo `NOME` di `TAB/LOC_R18_21.csv` è associato a `TAB/SEZ_R18_21.csv` tramite `LOC21_ID`, controllando `TIPO_LOC`. Sono escluse le sezioni fittizie. Il GeoJSON censuario conserva i codici di località e il repertorio contiene una sola voce per codice con nome.
- I tre campi `COM_ASC1`, `COM_ASC2`, `COM_ASC3` del DBF regionale sono pari a zero per tutte le 317 sezioni reali e vuoti nella tabella delle sezioni. Nessuna corrispondenza nella tabella regionale `TAB/ASC1_R18_21.csv`. Nell'[archivio nazionale delle aree subcomunali ISTAT](https://www.istat.it/wp-content/uploads/2025/04/ASC_21.zip) aggiornato il 14 maggio 2026, i tre file `Tab_ASC/ASC_Liv_{1,2,3}_2021.csv` contengono rispettivamente 650, 543 e 468 record. Nessuno riporta il codice comunale di Lamezia Terme. Ciò esclude la disponibilità di tali perimetri in queste fonti ISTAT. Eventuali cartografie amministrative comunali vanno verificate separatamente.
- Elaborazione di Lamezia Trasparente su dati ISTAT, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it) salvo [diversa indicazione](https://www.istat.it/note-legali/). L'elaborazione filtra per comune, ripristina gli zeri iniziali e conserva la grafia dei nomi della fonte.

## Riproduzione e aggiornamento

Dalla radice del repository, con Python 3 e l'archivio regionale originale fuori da Git, il primo comando verifica l'indice pubblicato, il secondo lo rigenera.

```sh
python3 scripts/territorio/atlas_places.py /tmp/R18_21.zip
python3 scripts/territorio/atlas_places.py /tmp/R18_21.zip --write
pnpm --filter @workspace/lamezia-trasparente exec vitest run src/test/atlas-places.test.ts --configLoader runner
```

La versione ammessa è fissata tramite SHA-256 nel generatore e nel file prodotto. Un archivio diverso, codici duplicati, località senza corrispondenza o variazioni della copertura interrompono l'esecuzione prima della sostituzione del file. A ogni nuova pubblicazione ISTAT occorre verificare il tracciato, i nomi, gli eventuali omonimi e la corrispondenza con la geografia prima di aggiornare la versione. Non è previsto alcun prelievo durante la consultazione della mappa.
