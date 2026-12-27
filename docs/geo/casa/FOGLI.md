# Orientarsi con i fogli catastali

Il foglio aiuta a individuare le zone di mercato in cui ricade un'area. Le quotazioni appartengono sempre alla zona OMI per tipologia e stato. Un foglio può attraversare più zone. Una media ponderata per superficie non descriverebbe le case presenti nel foglio.

## Fonte e licenza

[Agenzia delle Entrate, cartografia catastale INSPIRE, tramite AgID](https://cruscotto-italia.dati.gov.it/data/catasto_full/079160_map.geojson.gz). Il [catalogo nazionale per Lamezia Terme](https://www.dati.gov.it/node/view-dataset/dataset?id=71aeb3d2-499d-4fa8-b4ef-91ff7e5d66e4) riporta [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) per i fogli catastali. [GeoPOI, Agenzia delle Entrate - OMI](https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/index.htm) fornisce i perimetri di mercato. Riportare l'attribuzione «Agenzia delle Entrate, cartografia catastale tramite AgID. Agenzia delle Entrate - OMI. Intersezioni e semplificazione di Lamezia Trasparente» e il collegamento alla licenza.

## Copertura verificata il 12 dicembre 2026

Il file comprende 237 identificativi cartografici, inclusi allegati e suffissi. Le sezioni A, B e C ne hanno rispettivamente 75, 98 e 64. La chiave unisce la sezione all'etichetta originale, mantenendo distinti per esempio C-9, C-9A, C-9_Z e C-9AZ. Il campo nationalId conserva il riferimento catastale nazionale. Le date di versione delle geometrie vanno dal 18 novembre 2021 al 21 settembre 2026. Non si può assumere la stabilità storica dei fogli.

- Tutte le geometrie sono valide e associate a una o più delle 29 zone del primo semestre 2026. Le loro unioni coprono rispettivamente 158,710 e 160,890 km². I fogli intersecano il 98,635% della superficie OMI, lasciandone scoperti 2,197 km². Circa 0,017 km² di fogli ricadono fuori dall'unione OMI.
- La somma delle aree dei fogli supera la loro unione di 0,308 km². Cinque coppie hanno sovrapposizioni superiori al 2% del foglio minore, fino al 27,73% fra C-9A e C-9AZ. Non sommare fogli né assegnare un punto a un solo foglio in presenza di sovrapposizioni.
- Per 120 identificativi risultano più zone OMI. In 90 casi almeno due coprono ciascuna il 5% o più del foglio. Per esempio A-12 incrocia E8 per l'81,82% e R2 per il 17,81%.

Il calcolo avviene sui perimetri integrali in UTM 33N, EPSG 32633. Per ogni zona, parts.area è la percentuale dell'intera area del foglio attribuibile in modo univoco a quella zona. Le parti contese fra più zone OMI sono escluse. Le superfici scoperte e le quote arrotondate a zero restano fuori dai risultati. Le percentuali si arrotondano a due decimali e non vengono rinormalizzate. Il campo coveredPct comprende invece l'intera intersezione con l'unione OMI, anche nelle aree contese. La versione per lo schermo usa una tolleranza di 1–3 metri e sei decimali in WGS84. Lo scarto areale massimo osservato è 0,4891%. La cartografia non sostituisce la documentazione catastale per questioni di confine.

## Aggiornamento

Python da 3.10, Shapely da 2.1 e pyproj da 3.6. Utilizzare un percorso di cache nuovo quando si aggiorna la cartografia semestrale AgID. Il file risultante include gli hash SHA-256 delle due fonti e il semestre OMI.

```bash
python fogli.py --geometry out/20261.geojson --cache cache --output fogli.json
python -m unittest -v test_fogli
python test_fogli.py fogli.json
```
