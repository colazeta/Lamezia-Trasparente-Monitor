# IDISE – aree urbane ISTAT a Lamezia Terme, 2023

Fonte [ISTAT: indice di disagio socio-economico](https://www.istat.it/comunicato-stampa/dati-disagio-socio-economico-livello-sub-comunale-idise/). Il rilascio regionale del 2023 è stato sostituito il 28 ottobre 2026; il 9 dicembre 2026 è stato sostituito il distinto workbook nazionale comunale. Consultazione del ZIP ufficiale Calabria 1 gennaio 2027, ore 22:02:50 CET; HTTP 200, 7.947.643 byte, SHA256 `4f7d1ed9dab5d548366c3d5ebda887f299874ad37c01b997e1bc759f667da403`. Originali di Lamezia e tracciato record conservati separatamente in `data/raw/territorio/istat/idise_2023`; nessun altro comune o file HTML/JS ufficiale viene replicato.

## Perimetro e verifica

I risultati si riferiscono alla popolazione residente in famiglia al 31 dicembre 2023 nelle sezioni 2021 di centro abitato con edifici prevalentemente residenziali. L'indice composito AMPI+ ha riferimento 100 (media comunale). Non è una percentuale, non è comparabile fra comuni o anni, non è calcolato qui e non descrive il singolo residente. Le ADU sono aree individuate da ISTAT con sezioni contigue ad elevato disagio. Il workbook locale contiene due aree ADU (nessun foglio ASC) e un raccordo 15 sezioni; non è una mappa completa di tutta la città e non attribuisce l'indice dell'ADU a singole sezioni. Fuori dalle due ADU non si assume assenza di disagio. Nessuna deduzione su reddito individuale, persone, responsabilità o criminalità.

| ADU | sezioni | IDISE | popolazione totale | popolazione in famiglia | famiglie |
|---|---:|---:|---:|---:|---:|
| 079160A23001 | 9 | 107,29 | 2.986 | 2.950 | 1.454 |
| 079160A23002 | 6 | 107,88 | 3.295 | 3.290 | 1.454 |
| Copertura delle due ADU | 15 | non applicabile | 6.281 | 6.240 | 2.908 |

Entrambi i codici e tutte le 15 associazioni ufficiali corrispondono in modo univoco a sezioni del GeoJSON censuario 2021/2023 già integrato (317 sezioni), con padding a 13 cifre dichiarato. Per ciascuna ADU i totali della popolazione e famiglie dell'originale coincidono con la somma delle sezioni pubbliche corrispondenti. L'appartenenza è rappresentata con due colori, non con una graduatoria o una scala per sezione; fuori dalle aree la mappa è neutra. L'indice e i nove indicatori elementari (con i loro specifici denominatori, nelle definizioni ufficiali) appartengono solo alle ADU. Valori pubblici arrotondati a due decimali, originali intatti. Non viene calcolato un indice composito per le due aree insieme.

Verifica offline `python3 scripts/territorio/build-lamezia-idise-snapshot.py --check` con hash degli originali e della geometria. Test `python3 -m unittest discover -s scripts/territorio -p test_build_lamezia_idise_snapshot.py`. Il parser non estrae HTML, non esegue formule e accetta solo fogli nominati, codici univoci e valori perimetrali verificati. Attribuzione ISTAT e trasformazione dichiarata, [CC BY 4.0](https://www.istat.it/dati/open-data/).
