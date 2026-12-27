# Atlante 3D · #2606

Il confine è quello dell’Atlante in data/processed/territorio/lamezia_confine_comunale.geojson.
Il controllo copre il perimetro di studio. Non prova che ogni oggetto reale sia censito.
I dati non attestano proprietà, conformità, uso o stato di apertura.

## Riproduzione

Da root, Python 3.12 o 3.13, osmctools, osmium 4.4.0, pyproj 3.8.0, shapely 2.2.0.
Eseguire `bash scripts/territorio/plastico/refresh.sh` (oppure passare il percorso del PBF regionale).
Il primo lunedì del mese alle 05:15 UTC e su richiesta il workflow Atlante scarica
[Geofabrik Sud](https://download.geofabrik.de/europe/italy/sud.html), controlla il checksum di trasporto,
preseleziona con margine e completa vie e multipoligoni. Si ritaglia sul confine dopo la proiezione.
Un oggetto molto esteso senza nodi nella preselezione può sfuggire. Punti storici e arredi sono solo quelli censiti.
L’edizione proviene dall’header del PBF. Nessun dato di contributori.
© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), elaborazione ODbL 1.0.
Nessun aggiornamento automatico delle ipotesi o del DEM.

## Lettura

In artifacts/lamezia-trasparente/public/plastico, city.json.gz contiene boundary e features.
Coordinate locali [est meno 614038.72, 4314616.43 meno nord] in metri, EPSG:32633.
Ogni parte è [classe, id OSM con prefisso n/w/r, coordinate, nome pubblico, tipo, quota relativa, fori, attributi].
b edificio o copertura, g verde, s piazza, r asse viario o sentiero, l rotaie, p sosta, w corso d’acqua,
lake acqua, t albero, f fontana, water acqua potabile, rack rastrelliera, bench panchina,
stop fermata, shelter riparo, monument punto storico.
La quota positiva viene da height, quella negativa indica metri convenzionali da piani × 3,1.
Zero indica altezza ignota. Gli attributi includono le indicazioni sui marciapiedi quando presenti.
audit.json conta ID distinti per classe. Le celle grid sono [x,y,area interna m²,parti di edifici,assi,verde]
su griglia chilometrica. Un elemento può intersecare più celle. Non sommare. Zero richiede verifica.

## Controlli

`python scripts/territorio/plastico/check.py` verifica il digest, ogni geometria e il perimetro con tolleranza 2 cm.
Con il precedente audit verifica anche data, nuove riparazioni, cali superiori al 2% nelle classi
con almeno 30 elementi e al 20% nelle celle con almeno dieci parti per classe.
Se fallisce, conservare l’edizione pubblicata. La PR automatica usa lo stesso ramo deterministico,
permessi contents, pull-requests e actions in scrittura, protezioni, esclusioni e cinque controlli delle fonti.
Ripristino con revert della coppia dati e audit sulla stessa revisione.

## Altimetria

`python scripts/territorio/plastico/terrain.py /tmp/e43010_s10.tif` con rasterio 1.5.2 e numpy.
Tarquini et al. (2023), [TINITALY 1.1](https://doi.org/10.13127/tinitaly/1.1), INGV,
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Tessera e43010_s10 identica alla sezione ciclabile.
Campionamento della cella di 10 m ogni 100 m nel perimetro, arrotondato al metro, -9999 fuori o mancante.
Non usare per progetti esecutivi.
