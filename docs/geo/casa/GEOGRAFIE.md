# Confini e raccordi territoriali di Lamezia Terme

## Cosa è disponibile

L'estrazione del 12 dicembre 2026 contiene 28 geografie semestrali distinte. La chiave della zona è composta da comune, semestre e codice. La revisione del secondo semestre 2024 rende particolarmente fuorviante la sola corrispondenza tra codici.

| Periodo | Zone per semestre | Riscontro |
|---|---:|---|
| 2006 S1 – 2011 S2 | — | Risposta cartografica vuota. Quotazioni in tabella |
| 2012 S1 – 2013 S2 | 24 | Quattro semestri, descrizioni e codici zona verificati |
| 2014 S1 | — | Risposta cartografica vuota. Quotazioni in tabella |
| 2014 S2 – 2024 S1 | 34 | Venti semestri, cinque poligoni critici esclusi dalla mappa |
| 2024 S2 – 2026 S1 | 29 | Quattro semestri. E25 senza quotazioni abitative |

L'assenza di una risposta per un semestre non dimostra l'inesistenza di un archivio. Il servizio non ha restituito un perimetro utilizzabile. Nessun confine è stato retrodatato.

### Origine e riuso

I dati provengono da [Agenzia delle Entrate - OMI, consultazione GeoPOI](https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/index.htm). Il [catalogo GeoPOI](https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/zoneomi.php?richiesta=5) elencava i semestri dal 2016 S1 al 2026 S1. La [richiesta comunale pubblica](https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/zoneomi.php?richiesta=6&codcom=M208&semestre=20121) ha restituito anche sette semestri anteriori, verificati tramite denominazione del comune, periodo esplicito su ogni oggetto, codici delle zone e collocazione spaziale. Fino al 2013 S2 il campo originale codCom vale 0011. È conservato in codcom_src a fianco del codice catastale normalizzato M208. Le sole risposte valide confluiscono nell'archivio.

Attribuzione da mantenere anche negli elaborati derivati **Agenzia delle Entrate - OMI**. Elaborazione Lamezia Trasparente, con riparazioni geometriche, raccordi e semplificazione cartografica. [Cruscotto Italia di AgID](https://cruscotto-italia.dati.gov.it/) indica [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) per la fonte OMI, compresi i perimetri. Il [modulo d'integrazione di AgID](https://github.com/AgID/cruscotto-italia/blob/3e0872ba9ae6fdfd57f3269e9d42280e3a0bf1b8/etl/sources/omi.py) documenta la verifica presso il titolare. Durante il prelievo non è stato possibile rileggere direttamente la [pagina delle forniture](https://www.agenziaentrate.gov.it/portale/schede/fabbricatiterreni/omi/forniture-dati-omi-cittadini). L'indicazione di licenza si basa sulla documentazione di AgID, senza conferma autonoma per ciascuna edizione storica. L'uso non implica approvazione da parte del titolare.

## Verifiche cartografiche

Le geometrie derivano dai perimetri pubblicati. Sono conservate in WGS84. La validazione ha individuato 263 geometrie da riparare su 892, perlopiù anelli disgiunti dichiarati come fori. La funzione make_valid ricostruisce le parti poligonali e rimuove i soli residui lineari o puntuali. Non si aggiungono parti mancanti. Le superfici e le intersezioni sono calcolate in WGS84 / UTM 33N, EPSG 32633. Per 888 coppie zona-semestre esiste almeno una quotazione abitativa.

Sono state confrontate anche due copie della medesima fonte. L'indice di Jaccard, dato dall'area di intersezione divisa per l'area dell'unione, è pari a 1 per tutte le 34 zone del 2018 S2 nel [KMZ archiviato da onData](https://github.com/ondata/quotazioni-immobiliari-agenzia-entrate). Per le 29 zone del 2026 S1 supera 0,9969 rispetto al [GeoJSON AgID](https://cruscotto-italia.dati.gov.it/data/omi_full/079160.geojson), arrotondato a cinque decimali e datato tramite i [metadati coevi](https://cruscotto-italia.dati.gov.it/data/omi/079160.json). Questo controllo riguarda la fedeltà della trasformazione, non l'esattezza sul terreno.

- Dal 2014 S2 al 2016 S1 la zona E6 occupa 123–131 m², interamente sovrapposti a R1. Nel 2018 S2 R1 si riduce a 0,89 km², contro circa 106 km² nei due semestri adiacenti. Il KMZ d'archivio conferma la stessa anomalia. Questi cinque perimetri restano nei dati integrali con critica attiva e vengono esclusi dalla cartografia di consultazione, dalla vista spaziale delle quotazioni e dai raccordi.
- Nel 2024 S2 E8 ricade interamente anche in R2. La mappa conserva entrambe le sagome, con E8 davanti. Tutta la superficie contesa è esclusa dai raccordi per entrambe le zone. Il campo ambigua_m2 quantifica le sovrapposizioni di ciascuna zona.
- L'unione delle geometrie copre 160,890 km² nel 2026 S1. L'eccesso di superficie dovuto alle sovrapposizioni ammonta a 0,048 km². La somma delle superfici zonali non misura l'area del comune.
- Il livello web conserva 887 poligoni o multipoligoni. La semplificazione per singola zona utilizza una tolleranza massima di 14 metri e un limite di scostamento del 2% dell'area, con riduzione automatica della tolleranza se necessario. Può introdurre sottili disallineamenti tra bordi. Per le misure si usano esclusivamente le geometrie integrali.

## Raccordi e cautele

Il file crosswalk.csv contiene 4.862 intersezioni di almeno un metro quadrato tra le epoche disponibili adiacenti e da ogni epoca precedente all'ultima. Il passaggio dal 2013 S2 al 2014 S2 copre dodici mesi. Le parti di territorio attribuite a più zone in uno stesso semestre sono eliminate da ciascuna prima di intersecare le diverse epoche. Le colonne share_from e share_to dividono la superficie di intersezione univoca per l'area integrale della rispettiva zona. Possono quindi sommare a meno di uno. La colonna iou è il rapporto prudenziale fra intersezione univoca e somma delle aree integrali meno quell'intersezione.

Fra 2024 S1 e 2026 S1 nessuna coppia di zone coincide per almeno il 90% di entrambe le superfici. Alla soglia dell'80% passano cinque coppie. Nel 2026 S1 la B6 si distribuisce fra le precedenti B1 (22,2% del suo territorio), B2 (21,5%), C1 (18,3%), B3 (16,2%) e altre zone. Fra 2025 S1 e 2026 S1 tutte e 29 le coppie superano il 95% reciproco.

Per confronti su base costante indicare il criterio di sovrapposizione, la quota coperta e la sensibilità alla soglia. Un eventuale valore ottenuto pesando per superficie costituisce una stima e assume uniformità spaziale entro la zona. La superficie non misura la consistenza del patrimonio abitativo. La stima può essere fragile nelle grandi zone rurali e non fornisce valori di singoli immobili.

## Riproduzione

Richiede Python da 3.10, Shapely da 2.1 e pyproj da 3.6. Per il GeoPackage servono anche GeoPandas e pyogrio. Eseguire i comandi dalla cartella degli script GIS, adattando i percorsi degli altri moduli.

```bash
python geografie.py --cache raw --out out --end 20261
python verifica_confini.py --cache raw --out out
python -m unittest -v test_geografie
python test_geografie.py out ../omi/quotes.csv
python geopackage.py --geo out --omi ../omi --out Lamezia_OMI.gpkg \
    --context ../context/context.json --volumi ../volumi/volumi.json --incroci ../incroci/incroci.json
```

Per aggiornare, eseguire `python geografie.py --cache raw --out out --refresh 2` dopo la pubblicazione semestrale. Il catalogo determina il termine della serie. Il processo riusa le risposte locali, controlla le ultime due epoche, verifica nuovamente il semestre mancante e conserva le vecchie versioni modificate in raw/revisioni. Gli identificativi grafici temporanei non entrano nell'impronta delle coordinate. Il campo source_sha256 si riferisce invece all'esatta risposta HTTP salvata, quindi può cambiare alla prima acquisizione su un altro sistema. Per un controllo dei confini AgID aggiornati, usare una nuova cartella di cache per verifica_confini.py. L'opzione `--offline --end 20261` di geografie.py consente di ripetere l'elaborazione dalla cache. Pubblicare il risultato soltanto dopo i controlli, usando una cartella di lavoro separata.

Il GeoPackage comprende zone_omi e la vista spaziale abitazioni_lamezia con una riga per combinazione di periodo, zona, tipo e stato. Le aree si ripetono per tipologia. Per analisi delle superfici usare zone_omi. La tabella quotazioni conserva anche le serie senza geografia, con chiave univoca cadastre, period, zone, type, condition. Comprende 13.994 osservazioni in dieci città, 2.968 a Lamezia dal 2006 S1, di cui 2.170 incluse nella vista GIS. I campi sale_area e rent_area distinguono superficie lorda L e netta N. I punti medi si riferiscono agli intervalli OMI. La tabella metadati contiene le fonti e le note dei moduli inclusi. Per esportare soltanto la componente immobiliare tralasciare le tre opzioni finali del comando geopackage.py.
