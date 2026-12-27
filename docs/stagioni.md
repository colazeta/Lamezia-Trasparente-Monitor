# Che tempo fa di solito

Sezione pubblica `/stagioni/`, aperta il 24 dicembre 2026. Mostra che tempo fa di solito a Lamezia in ogni settimana dell’anno. D’inverno parla di neve, poi di freddo, pioggia o caldo. Non è una previsione e non sostituisce le allerte.

- Pagina: `artifacts/lamezia-trasparente/src/pages/Stagioni.tsx`
- Regole, neve e ricordi: `artifacts/lamezia-trasparente/src/data/stagioni.ts`
- Disegno e meteo animato: `artifacts/lamezia-trasparente/src/components/stagioni/`
- Medie settimanali: `artifacts/lamezia-trasparente/src/data/generated/lameziaStagioni.json`

## Fonti

| Dato | Fonte | Limite |
| --- | --- | --- |
| Temperature e pioggia, 1996–2025 | Serie `lamezia-climate-daily` del sito, da Open-Meteo ed ERA5 | Rianalisi su griglia, non misure di stazione |
| Giorni di neve, 1996–2023 | Stazione dell’aeroporto (WMO 16362, LICA), ripubblicata da [Tutiempo](https://en.tutiempo.net/climate/ws-163620.html) da dati NOAA | Mancano il 2000 e il 2005. La stazione è in pianura: non descrive le zone alte |
| Nevicate del 17 dicembre 2010, del 23 febbraio 2019 e del 23 dicembre 2024 | Il Lametino, con collegamento in pagina | Racconti di stampa, riscritti in breve |

Di Tutiempo si riportano solo i conteggi dei giorni, con il collegamento alla fonte. Il controllo è del 24 dicembre 2026.

## Neve

- Le tabelle annuali sommano 23 giorni con neve in 26 anni, circa uno all’anno.
- Per dicembre sono state lette le tabelle mensili di tutti gli anni con almeno un giorno di neve. I giorni sono tre: 15 e 17 dicembre 2010, 5 dicembre 2012. Nessuno cade tra il 21 e il 27.
- Per gennaio e febbraio non sono noti tutti i singoli giorni. Lì la pagina mostra la media annuale e non un conteggio per settimana.
- «0 cm» compare solo quando i giorni di neve osservati in quelle date sono zero.
- Il 23 febbraio 2019 la stampa racconta una spolverata in città che la stazione non segnala. I due dati restano distinti.

## Settimane

L’anno è diviso in 52 settimane fisse, dal 5 gennaio al 3 gennaio seguente, così ogni confronto riguarda le stesse date. Restano fuori il 4 gennaio, mostrato con la settimana che inizia il 5, e il 29 febbraio.

La pagina si apre sulla settimana in corso, con il calendario italiano. Da dicembre a febbraio mostra la neve. Negli altri mesi mostra il freddo se la minima media è sotto i 9°, il caldo se la massima media arriva a 22°, altrimenti la pioggia.

## Disegno

Veduta di fantasia disegnata via codice con IA: Reventino, castello, case di Nicastro, Bastione di Malta e mare. Le distanze non corrispondono al vero. Dopo il tramonto, calcolato per Lamezia, il disegno passa alla sera. L’animazione si può fermare e resta ferma quando il dispositivo chiede meno movimento.

## Aggiornare

1. `node scripts/build-lamezia-stagioni.mjs` ricalcola le medie dalla serie del sito. Con `--check` segnala le differenze.
2. Il periodo 1996–2025 è fisso. Per cambiarlo si modificano `FROM` e `TO` nello script.
3. Per i giorni di neve si rilegge la fonte e si aggiornano `snow` e `CHECKED` in `stagioni.ts`.
