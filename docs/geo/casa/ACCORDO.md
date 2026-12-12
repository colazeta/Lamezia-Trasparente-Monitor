# Canone concordato di Lamezia Terme

La copia dell’[accordo firmato](https://www.confediliziacz.it/images/accordi2026/ACCORDO_LAMEZIA_TERME_2026.pdf#page=13), pubblicata da Confedilizia Catanzaro, indica il 15 settembre 2026 per la stipula, il deposito comunale e la decorrenza. I firmatari sono Confedilizia Calabria, Confedilizia Catanzaro e CONIA Catanzaro. L’allegato A, pagine 13 e 14 del PDF, contiene gli estremi per metro quadrato convenzionale mensile. I 174 numeri sono stati trascritti dalla scansione e confrontati con le fasce del [calcolatore di Confedilizia Catanzaro](https://www.confediliziacz.it/wp/verifica-canone-lamezia-terme/). I nomi brevi servono alla navigazione.

L’art. 2 del testo, pagina 3 del PDF, richiama la geografia OMI e GeoPOI. Nell’edizione 2026 i 29 codici corrispondono alle 29 zone del Cruscotto Italia per il primo semestre 2026. La selezione residenziale OMI del progetto riporta quotazioni in 28 zone. E25, aeroporto, conserva una fascia contrattuale pur in assenza di una quotazione abitativa comparabile. La corrispondenza dei codici agevola la ricerca e non certifica l’esatto perimetro di una singola unità immobiliare.

L’[accordo del 19 marzo 2024](https://www.comune.lamezia-terme.cz.it/it/news/115174/accordo-territoriale-per-le-locazioni-anno-2024) utilizzava una classificazione precedente. La copia indicizzata dell’allegato A in UNiAT menzionava 33 dei 34 codici OMI residenziali del primo semestre 2024, con l’eccezione di E6. Solo nove codici ricompaiono nell’edizione 2026. Non si presume continuità territoriale. L’art. 16, pagina 12 del PDF 2026, affronta espressamente la disciplina dei contratti già conclusi. Nessun dato del 2024 è riportato come fascia del 2026.

Le fasce pubblicate sono valori base. La superficie convenzionale e il profilo dipendono dagli allegati B e C, pagine 15–19. Le cifre non esprimono prezzi di mercato né un canone certificato. I correttivi non sono automatizzati. In particolare il PDF nella disciplina degli alloggi piccoli indica una superficie inferiore a 50 m², mentre il calcolatore mostra un criterio inclusivo fino a 50 m².

## Controllo e aggiornamento

Il file è una raccolta di dati numerici di fatto con attribuzione e nomi sintetici originali. Non si ripubblicano il PDF, le firme o il codice del calcolatore. La fonte non espone una licenza aperta per la ripubblicazione del documento integrale. Il ricontrollo manuale va effettuato in occasione di ogni nuovo accordo o integrazione. Il comando seguente verifica l’impronta della copia firmata e la corrispondenza dei valori base prima di rigenerare il file. Un cambio dell’impronta o del tracciato blocca la sovrascrittura automatica.

```sh
python accordo.py --verify --output accordo.json
```
