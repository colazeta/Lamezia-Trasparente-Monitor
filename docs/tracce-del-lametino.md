# Tracce del Lametino

Selezione del 22 dicembre 2026. La pagina `/tracce/` aiuta a riconoscere ciò che le dominazioni storiche hanno lasciato nel territorio: luoghi e oggetti da vedere, nomi e parole da ascoltare. Si legge come un carotaggio sotto il castello di Nicastro, dai Borbone fino ai Lametìnoi. L’indice in alto porta a ogni periodo.

## Fonti

| Tracce | Fonte | Nota |
| --- | --- | --- |
| Castello, fasi normanna, sveva, angioina e vicereale | [FAI](https://fondoambiente.it/luoghi/castello-svevo-normanno) | La scheda lo dà come non visitabile al momento della consultazione |
| Prigionia di Enrico, nome bizantino di Nicastro, etnico «lamentini» | [Catalogo generale dei beni culturali](https://sigecweb.beniculturali.it/sigec/item/print/ICCD15391860) | |
| Terina, damiurgo, monete, San Sidero, sarcofago, mosaico, Aquae Angae, colonne dell’abbazia | D. Mastroianni, [Layers 4, 2019](https://ojs.unica.it/index.php/layers/article/download/3473/3446), pp. 39–57 | Lo studio riporta per Aquae Angae anche Nicastro e Terravecchia. La mappa apre Caronte |
| Tesoro di Sant’Eufemia | [Ministero della Cultura](https://cultura.gov.it/evento/tutte-le-cose-si-compiono-al-museo-archeologico-lametino) | |
| Terina presa dai Brettii | W. Smith, voce [Terina](https://www.gtp.gr/destinations/terina) | Riporta Diodoro XVI, 15. Opera ottocentesca |
| Nome di Lamezia, gurna, statua di Federico II, Casa del Libro Antico | [Italia.it](https://www.italia.it/it/calabria/lamezia-terme) | |
| Terme di Acconia, Sant’Elia Vecchio | [Italia.it, Curinga](https://www.italia.it/it/calabria/catanzaro/curinga) | La pagina data la villa al «III–IV secolo a.C.» e cita Diocleziano: refuso probabile, data omessa |
| Fondazione di Sant’Elia Vecchio | A. Magnelli, [Fortunatae 33, 2021](https://flore.unifi.it/handle/2158/1238238) | Ipotesi dell’autore |
| Quaranta Martiri | [Beni culturali abbandonati](https://beniabbandonati.cultura.gov.it/beni/chiesa-dei-santi-quaranta-martiri/) e, per il nome Caronte, [Città Nuova](https://www.cittanuova.it/la-scoperta-dellacqua-calda/) | Italia.it lega il nome alla temperatura dell’acqua |
| Nome di Sambiase | [Comune di Lamezia Terme](https://www.comune.lamezia-terme.cz.it/it/vivere/753646) | |
| Sambiase comune | [SIUSA](https://siusa-archivi.cultura.gov.it/cgi-bin/siusa/pagina.pl?TipoPag=prodente&Chiave=33355) | |
| Abbazia, cattedrale, Giudecca | Calabria Straordinaria, sito turistico della Regione | Per la Giudecca consultata la versione inglese |
| Bastione di Malta, Zangarona | Schede FAI collegate nella pagina | |
| Campanella a Nicastro | [V. Zaffino, De Gruyter](https://www.degruyterbrill.com/document/doi/10.1515/9783111560229-011/pdf) | |
| Piante del 1795, 1834 e 1844, Cassa Sacra | [Archivio di Stato di Catanzaro](https://www.movio.beniculturali.it/ascz/cartografiaarchiviodistatocatanzaro/it/67/paesaggio-agrario) | |
| Sbarco e battaglia del 1806, Maida Vale | [British Battles](https://britishbattles.com/battle-of-maida), [Weapons and Warfare](https://weaponsandwarfare.com/?p=3810) | Siti divulgativi, da sostituire con uno studio |
| Contrade, Pitizzanni, Zinnavo | [Termini dialettali del territorio lametino](https://www.sambiase.com/documenti/dialettus.pdf) | Elenco senza firma visibile |

Ogni parola apre la sua voce del Vocabolario, che conserva grafie e citazioni.

## Limiti

- Le date dei periodi sono indicative e semplificano passaggi graduali. Alcuni periodi si sovrappongono.
- Le etimologie sono proposte da verificare. Una parola greca può essere antica o bizantina, una francese normanna, angioina o moderna. La lingua d’origine non prova da sola una dominazione.
- Nelle fonti consultate non emerge un dominio arabo stabile sul Lametino. La pagina lo dichiara.
- Albanesi di Zangarona ed ebrei della Giudecca sono comunità, non dominatori. Il testo lo rende chiaro.
- Alcune tracce sono state scavate e non risultano visitabili, per esempio San Sidero e il mosaico del Carmine. Verificare prima di proporre una visita.
- Il collegamento alla mappa indica la zona, non sempre il punto esatto. Le tracce fuori comune non hanno collegamento.

## Come ampliare la raccolta

Dati in `src/data/tracce.ts`. Aggiungere una traccia solo con una fonte aperta e consultata, distinguendo ciò che è documentato da ciò che è ipotesi. Usare `heard: true` per i nomi. Per le parole creare prima la voce del Vocabolario: il test controlla lemma, significato e identificativi dell’Atlante. Aggiornamento manuale.

## Illustrazioni

`src/assets/tracce/castello.webp` è un ritaglio di `public/lamezia-incisione.webp`. Le tessere SVG degli strati sono disegni decorativi e non riproducono murature reali.
