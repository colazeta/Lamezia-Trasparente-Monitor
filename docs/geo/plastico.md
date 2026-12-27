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

## Uso e confronto delle fonti

Entrare da Atlante territoriale → Consulta i dati → Lamezia in 3D.
Il plastico è isolato dalla mappa 2D. Il terreno è un quadro comunale separato a scala verticale doppia.
La scena urbana usa un piano locale e proiezione ortografica. Larghezze, facciate, chiome e ombre sono illustrative.
Le destinazioni storiche sono segnaposto. Non rappresentano la forma dei monumenti.
I dati di base del primo impianto comprendono il parco w1324351247, la piazza w262540462 e la fontana n9710023012.
L’ipotesi a otto alberi è un disegno separato, non un intervento deliberato.
I conteggi intorno al punto iniziale confrontano i centri dei rettangoli di ingombro con il raggio di 250 m.

Le sagome da immagini si caricano solo su richiesta. Microsoft Global ML Building Footprints, Italy 122010133,
edizione 23 febbraio 2026, [indice](https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv),
CDLA Permissive 2.0, testo distribuito in CDLA.txt. Elaborazione derivata a confronto con OSM (ODbL).
L’edizione non indica la data dello scatto. La tessera è bloccata dal digest in candidates.py.
Il primo confronto seleziona 12.784 parti candidate su 18.167 oggetti intercettati.
Soglie esplorative: almeno 25 m², punteggio del modello almeno 0,80, distanza dalle sagome OSM superiore a 1,5 m.
I fori e i casi non validi non sono ammessi tra le sagome aggiuntive. Una stima di altezza viene associata a una
sagoma OSM senza quota o piani solo per una corrispondenza univoca con intersezione su unione almeno 0,70.
Conservare la riga originale della tessera come riferimento. Possibili falsi positivi, demolizioni e duplicati.
La pubblicazione verifica l’allineamento dell’impronta OSM con il livello supplementare e blocca aggiornamenti parziali.

Rigenerare le geometrie ciclabili con `python scripts/territorio/plastico/routes.py` quando cambia il registro
di Lamezia ciclabile. I 20 tratti mappati e le tre ricostruzioni indicative hanno colori e tratteggi distinti.
Le fermate OSM non descrivono traiettorie degli autobus. Per linee e orari usare l’Atlante della mobilità.
Restano da rilevare gli edifici, le quote e gli arredi assenti, validare i monumenti con rilievi puntuali,
agganciare le geometrie esecutive delle opere con CUP documentati e verificare sul campo i percorsi.

Il generatore dell’Atlante pubblica ad ogni build soltanto le inquadrature di quartieri,
frazioni ed edifici già pubblici con identificazione alta e scheda CUP verificabile.
I collegamenti PNRR si aprono dalla vista della zona, senza assegnare alle opere
una posizione puntuale. Non utilizzare il centro delle inquadrature per analisi spaziali.
Il refresh mensile ricalcola le stime quando cambiano le geometrie OSM e verifica il
digest comune dei tre file. Per cambiare la tessera Microsoft rivedere URL, licenza,
digest e campione in una PR dedicata. I punti storici possono non avere un nome.
