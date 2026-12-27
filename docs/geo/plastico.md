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

## Lamezia 3D e stato del modello

La pagina /plastico/ apre la griglia. /plastico/vista.html apre il rilievo, con
frammenti #nicastro, #sambiase, #centrale, #mazzini o un codice come #L08.
Il codice usa colonne A–N da ovest e righe 01–20 da nord nella griglia locale,
con origine di A01 a −9000, −6000 m. La vista 3D parte da un punto interno.
Il conteggio a 250 m non coincide con il totale della cella.

Ad ogni refresh con variazioni il generatore progress.py integra in audit.json
celle, impronte, quote, stime e storico per edizione OSM, senza nuove credenziali.
I conteggi comunali usano ID distinti. I candidati sono assegnati una sola volta
per punto interno Shapely. Le righe del lotto non più candidate potrebbero essere
cambiate o escluse. La loro assenza non prova una verifica. I dati precedenti
restano nello storico e nel controllo versione. Verifiche locali ed esportazione
CSV sono personali, legate al browser e alla revisione, mai inviate al server.
Esportare prima di cambiare versione. Non inserire dati personali.
La copertura per presenza e le registrazioni locali non sono percentuali di
completamento del modello. Solo una revisione documentata e pubblicata può
cambiare la classificazione ufficiale di una sagoma.

## Lotto 01 congelato al 26 dicembre 2026

Prime dieci celle per numero di candidate nelle 96 senza sagome OSM.
1.280 di 3.147 nelle 72 celle con sole candidate. Il CSV lotto-01.csv è
un risultato derivato e versionato. I nuovi aggiornamenti OSM non lo riscrivono.
Nessuna promozione, esclusione o deduzione sulla regolarità di immobili.

- cella, riga_ms, lat, lon, m2, score_ms identificano cella, riga Microsoft
  (da 1), punto interno WGS84, superficie proiettata e punteggio del modello.
- classe_esa e pixel_50_su_9 sono la classe del punto e il numero di pixel
  classificati come edificato in una finestra di 3×3. Il centro vale 50 per
  416 sagome. Per altre 280 è 50 solo nel vicinato, per 584 mai nella finestra.
  Questo prodotto del 2021 misura copertura del suolo a 10 m, non edifici.
- sovrapposizione significa più di 1 m² in comune con un'altra candidata.
  Le coppie 55448–83766 e 6077–29581 condividono circa 1,8 e 5,7 m².
  asse_osm indica più di un metro di un asse viario o sentiero interno.
  Le righe 45242, 40912, 46349, 22510, 64615 e 38817 richiedono un controllo.
- pixel_catasto / pixel_interni è la quota dei centri pixel interni coperti
  dal riempimento arancio del livello Fabbricati. Pixel di 0,65 m, bordo
  nero escluso. I limiti esplorativi sono 70% e 20%. Risultati alti 57,
  parziali 744, bassi 479 di cui 416 senza riempimento. Non è IoU o una
  probabilità. Piccole sagome, scostamenti fra tetto e impronta al suolo,
  date, generalizzazione, simboli e traslazioni locali possono cambiare l'esito.
  Prima di qualsiasi correzione controllare ortofoto datate e allineamento,
  in particolare per K07. Le anomalie geometriche attraversano le tre classi.

### Fonti aggiuntive e riproduzione

Elaborazione su WMS Fabbricati © Agenzia delle Entrate, titolare dei dati,
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), consultazione del
27 dicembre 2026. Dieci mappe EPSG:25833 con margine di 150 m, griglia
UTM 33 coerente con EPSG:32633 alla scala del confronto. Richieste e
maschera in cadastre.py. Il WMS è dinamico, una risposta differente blocca
la replica esatta. Non sono conservate le immagini catastali nel repository.
[Metadati](https://wms.cartografia.agenziaentrate.gov.it/inspire/wms/ows01.php?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities).

Zanaga et al. (2022), [ESA WorldCover 10 m 2021 v200](https://doi.org/10.5281/zenodo.7254221),
CC BY 4.0. © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel
data (2021) processed by ESA WorldCover consortium. Classi ricampionate ai punti.
Da https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/
usare ESA_WorldCover_10m_2021_v200_N36E015_Map.tif e il corrispondente N39E015.
Con i dati del commit df6794406e29c9b39a61addb7a3113691872c902 e in più rasterio,
numpy e Pillow, lanciare dalla radice con una cartella cache esistente
`python scripts/territorio/plastico/screen.py CACHE FILE_N36 FILE_N39`.
Le mappe mancanti sono richieste in sequenza. Non aggiornare i digest storici
per forzare l'esito. Una nuova campagna richiede un lotto separato.
Per rigenerare il monitor usare progress.py con il percorso dell'audit precedente,
poi check.py. Per ripristinare, revert della revisione completa.
