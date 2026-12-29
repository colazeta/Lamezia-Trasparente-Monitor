# LiDAR · stato delle fonti al 28 dicembre 2026

Il Comune di Lamezia Terme è stato confrontato con gli ingombri indicativi
delle acquisizioni satellitari. La presenza di singoli impulsi e le quote
locali restano da accertare. Nessuna correzione del terreno o delle altezze.

## Riproduzione

Dalla cartella dello script eseguire
`python lidar.py /percorso/out/boundary.geojson /percorso/lidar` con
GeoPandas, Shapely e pyproj. Usare una directory nuova per ogni aggiornamento,
conservando la cache di ciascuna edizione fuori da Git. In presenza delle
quattro risposte salvate lo script lavora offline. Il solo `lidar-index.json`
contiene URL, hash delle risposte, fonti nazionali e identificativi dei granuli.
Le due acquisizioni effettuate hanno prodotto gli stessi record e candidati.
I metadati temporali di risposta possono variare. Se il numero dei risultati
supera la prima pagina l'esecuzione si interrompe per consentire di aggiungere
la paginazione. Conservare il precedente indice fino alla verifica del nuovo.

## DTM e DSM da aereo

[Catalogo dati.gov.it, ricerca LiDAR Calabria](https://www.dati.gov.it/opendata/api/3/action/package_search?q=lidar%20calabria)
e [scheda RNDT 1 m](https://geodati.gov.it/geoportale/visualizzazione-metadati/scheda-metadati?metadataid=m_amte:299FN3:2cc40856-4a7e-4c84-e96b-02c2d54b674e).
Il catalogo riporta dieci prodotti MASE con licenza [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Per ogni file acquisito verificare la scheda specifica, citare produttore,
prodotto, licenza e modifiche. I sei prodotti T09–T14 coprono suolo, primo
e ultimo ritorno nelle due campagne.

| Risoluzione | Intervallo dichiarato | Copertura dichiarata |
|---|---|---|
| 1 m | 15 gennaio 2008 – 10 dicembre 2011 | Aste fluviali I–IV ordine IGM |
| 2 m | 15 gennaio – 29 marzo 2008 | Fascia costiera |

Gli altri quattro prodotti riguardano aree marine protette, inclusa una griglia
terramare a 4 m. Mancano evidenze di sovrapposizione sul litorale comunale.
Una scatola di ingombro regionale non misura la copertura di un Comune.

Le richieste GetCapabilities PCN via HTTP e HTTPS hanno restituito 403. Il
[portale SIM PST](https://sim.mase.gov.it/pst/) è raggiungibile. I due
indici pubblici indicati nella [configurazione](https://sim.mase.gov.it/pst/cdn/6/config.json)
non hanno restituito dati alla query spaziale sul riquadro di Lamezia.
[PST_products](https://gis.platform.sim.mase.gov.it/portalgis/rest/services/Hosted/PST_products/FeatureServer)
ha risposto 503 e [Grigliato_lidar](https://gis.platform.sim.mase.gov.it/portalgis/rest/services/Hosted/Grigliato_lidar/FeatureServer)
500. Il [Geoportale regionale](https://geoportale.regione.calabria.it/servizi-gis)
rimanda ai servizi cartografici, senza file numerici identificati nella pagina.

Alla riapertura del servizio cercare i prodotti per Comune nel portale PST.
Selezionare al massimo 20 riquadri per carrello. Registrare ID, licenza, data
di volo, CRS e datum verticale. Conservare separatamente DTM, DSM FIRST e LAST,
verificare maschere, risoluzione e allineamento prima di calcolare differenze.
La priorità sul litorale è distinguere vuoti di misura da variazioni della costa.

## LiDAR satellitare di confronto

[NASA Earthdata CMR](https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html)
ha restituito i metadati completi della ricerca per riquadro comunale.
Le coordinate degli anelli sono passate da latitudine-longitudine a longitudine-latitudine.
Per ridurre gli errori sui lati molto lunghi si approssimano archi di cerchio massimo
con segmenti di 5 km al massimo prima del test di intersezione con ISTAT 2026.
Il filtro serve a scegliere i file da verificare. Può includere margini privi
di impulsi o escludere tracce prossime al bordo.

| Prodotto NASA | Versione | Riquadro | Con intersezione nominale |
|---|---|---:|---:|
| GEDI02_A, quote e altezze | 003 | 125 | 105 |
| GEDI02_A | 002 | 96 | 80 |
| GEDI02_B, vegetazione | 003 | 125 | 105 |
| GEDI02_B | 002 | 96 | 80 |
| ICESat-2 ATL08, suolo e vegetazione | 007 | 70 | 70 |

Evitare somme fra prodotti e versioni delle stesse orbite. Per ciascun prodotto
il primo HDF5 provato ha richiesto autenticazione Earthdata (HTTP 401).
Con accesso autorizzato, controllare condizioni di riuso e citazioni LP DAAC
o NSIDC per edizione, filtrare impulsi e segmenti validi dentro il confine,
misurare le distanze fra campioni, controllare epoca e riferimento verticale.
Le altezze della vegetazione non sono altezze di edifici.
