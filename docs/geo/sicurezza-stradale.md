# Sicurezza stradale a Lamezia Terme

Edizione del 18 dicembre 2026 per [l’Atlante territoriale](https://lameziatrasparente.it/atlante-territoriale?tema=incidenti). Riferimenti #400 e #403.

## Che cosa si può confrontare

| Vista | Unità e periodo | Copertura | Interpretazione |
| --- | --- | --- | --- |
| Cronaca locale | Episodio, mese del fatto, 2023–18 dicembre 2026 | 129 episodi, 178 articoli. 95 episodi riferibili a 39 strade o incroci distinti, 34 solo in elenco | Frequenza nel campione della stampa. La selezione comprende anche località e collegamenti extraurbani |
| Tratti ACI | Chilometro e anno, 2023–2025 | 27 tratti su A2, SS 18 e SS 280. 70 incidenti con lesioni, di cui 2 mortali, 2 deceduti e 118 feriti | Tratti interamente compresi nel confine comunale. Visualizzazione indicativa su geometrie OSM |
| Orari ACI | Strada, anno e fascia, 2024–2025 | 28 schede su 31 incidenti nel 2024, 21 su 21 nel 2025 sulle tre strade | Attribuzione al comune, anche per tratti di confine. Nessuna coordinata individuale |
| Comune ISTAT | Comune e ambito, 2023–2025 | 473 incidenti con lesioni, di cui 316 urbani. Nel comune 10 persone decedute e 709 ferite | Totale ufficiale, senza localizzazioni puntuali |

Le viste si sovrappongono. Lo stesso incidente può contribuire a tutte e quattro. Le differenti unità, fonti e finestre temporali impediscono di sommare le viste o di stimare la copertura della cronaca dividendo il numero di articoli per gli incidenti ISTAT. I casi a soli danni materiali sono esclusi dalla rilevazione statistica. Un decesso entro 30 giorni qualifica il sinistro come mortale nella rilevazione ufficiale. Un sinistro mortale può anche avere feriti.

Un chilometro con più eventi merita un approfondimento. Per stimare il rischio di transito servirebbero flussi comparabili, veicoli-chilometro, attraversamenti pedonali e ciclistici, tempi di osservazione e cambiamenti della rete. L’interesse giornalistico, la lunghezza di una via e le diverse denominazioni influenzano le ricorrenze. I tratti senza notizie possono aver registrato incidenti. Non si inferiscono responsabilità o cause.

## Registro delle fonti

Il registro leggibile dalla pagina e gli stati di idoneità sono in [model.ts](../../artifacts/lamezia-trasparente/src/components/atlas/roads/model.ts). Il controllo `canMap` richiede sia la fonte tematica sia la base cartografica idonee. Per sospendere un livello in attesa di revisione si modifica il relativo stato in `needs-review`. La sospensione riguarda il disegno. Se anche i dati diventano inidonei al riuso vanno ritirati dalla distribuzione prima di una nuova pubblicazione.

- [Comune, catalogo open data](https://opendata.comune.lamezia-terme.cz.it/it/page/catalogo), [scheda nazionale del Comune](https://www.dati.gov.it/node/view-dataset/dataset?id=71aeb3d2-499d-4fa8-b4ef-91ff7e5d66e4) e [Vigilanza e sicurezza urbana](https://comune.lamezia-terme.cz.it/it/unita_organizzative/settore-vigilanza-e-sicurezza-urbana). Nella ricognizione pubblica del 18 dicembre 2026 non è stato trovato un registro riusabile degli eventi con strada, mese ed esito comprensivo dei soli danni. Formato, licenza e frequenza di un simile estratto restano da accertare. La scheda dell’ufficio documenta la competenza. Nessuna richiesta è stata inviata.
- [ACI, Localizzazione degli incidenti stradali](https://aci.gov.it/attivita-e-progetti/studi-e-ricerche/open-data/) e [consultazione ACI–ISTAT](https://www.aci.it/mobilita/incidenti-stradali/). Statistiche di localizzazione annuali, ODS e servizio LIS, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Elaborazione di Lamezia Trasparente. Il riuso è circoscritto alle statistiche. Le geometrie originali LIS e le schede individuali restano fuori dal pacchetto pubblico.
- [ISTAT, tavole regionali](https://www.istat.it/comunicato-territoriale/incidenti-stradali-a-livello-regionale-anno-2025/). Appendici della Calabria per il [2023](https://www.istat.it/wp-content/uploads/2024/11/18-CALABRIA-TAVOLE.xlsx), [2024](https://www.istat.it/wp-content/uploads/2025/12/18-calabria-tavole-2024.xlsx) e [2025](https://www.istat.it/storage/incidenti-stradali/18-calabria-tavole-2025.xlsx), tavole 17 e 18, riga Lamezia Terme. Controllo annuale della quadratura urbano + extraurbano. [Condizioni ISTAT](https://www.istat.it/note-legali/), CC BY 4.0.
- Confine ISTAT 079160 al 1° gennaio 2026 tramite [geojson-italy](https://github.com/openpolis/geojson-italy), CC BY 4.0. [Estratto comunale](https://osmit-estratti.wmcloud.org/output/pbf/comuni/079160_Lamezia_Terme.osm.pbf) del 17 dicembre 2026. [© contributori OpenStreetMap](https://www.openstreetmap.org/copyright). Le elaborazioni cartografiche [streets.json](../../artifacts/lamezia-trasparente/src/components/atlas/roads/streets.json) e [context.json](../../artifacts/lamezia-trasparente/src/components/atlas/roads/context.json) sono rese disponibili in [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). La base incorporata è semplificata. Il pulsante di dettaglio richiede le tessere standard OSM solo all’attivazione.
- [Il Lametino](https://www.lametino.it/sitemap.xml), [LameziaTerme.it](https://www.lameziaterme.it/sitemap_index.xml) e [City One](https://cityonelamezia.it/sitemap.xml). Indici XML e articoli HTML, aggiornamento editoriale non uniforme. Testi, immagini e titoli restano delle rispettive testate. Sono registrati fatti essenziali riscritti, il mese e i collegamenti di verifica. I siti esterni possono contenere dati personali e i collegamenti possono cambiare. L’inventario non include nomi delle persone coinvolte, targhe, indirizzi civici, coordinate dei sinistri, date esatte o attribuzioni di colpa.

## Come aggiornare la cronaca

Il file [reports.json](../../artifacts/lamezia-trasparente/src/components/atlas/roads/reports.json) è la fonte editoriale. Ogni ID è stabile. La distribuzione espone i soli record verificati. Il comando di ricerca lavora sugli indici salvati in locale e produce una coda separata. Non contatta le testate e non pubblica automaticamente.

1. Acquisire in una cartella di lavoro esterna al repository gli XML degli articoli indicati dai tre indici, rispettando le condizioni di accesso delle testate. Riutilizzare la cache e rileggere solo le mappe aggiornate. Nella prima ricognizione si sono usati i 16 XML numerati 0–15 di Il Lametino, i 39 XML dei post 41–79 di LameziaTerme.it e i nove XML 1–9 di City One. Sono stati letti anche l’indice secondario di City One e la pagina cronaca del giorno. I 198.666 URL distinti nell’insieme degli indici includono materiale non pertinente e anni precedenti. Il 18 dicembre una notizia recente non figurava ancora negli XML.
2. Eseguire i comandi sotto dalla radice. I filtri sulla data di modifica servono alla ricerca. La data del fatto si ricava sempre dall’articolo e dagli aggiornamenti. Lasciare un margine fra i periodi e ricontrollare le pagine più recenti, gli esiti e le rettifiche delle fonti già censite. Gli URL già registrati vengono saltati dalla ricerca.
3. Leggere le candidate. Verificare che il luogo ricada nel comune e che il fatto sia stradale. Scartare false corrispondenze, ricordi di eventi fuori periodo, casi in comuni vicini, commenti privi di un evento riconoscibile e fatti non stradali. Il riferimento a Lamezia può indicare il distaccamento dei soccorritori o la direzione di marcia. L’assenza di riferimenti nel titolo può far perdere una notizia.
4. Confrontare data del fatto, luogo, veicoli, dinamica e rimandi a notizie precedenti. Riunire le fonti della stessa vicenda, evitando di duplicare i decessi successivi. La scheda relativa al Bivio Bagni dell’agosto 2023 comprende l’aggiornamento di settembre. Un possibile doppione del giugno 2024 tra Carrà Cosentino e via dei Bizantini è contato una sola volta, solo in elenco. L’uguaglianza di mese, luogo e dinamica richiede un controllo, da sola non basta per unire due fatti.
5. Inserire una sola scheda o correggere quella esistente. `M` indica un decesso esplicitamente riportato, `F` almeno un ferimento riferito senza notizia di morte, `D` l’esplicita assenza di feriti, `U` un esito incerto o non descritto. Soccorsi, ricovero precauzionale e formule dubitative sull’assenza di feriti non provano l’esito. La cronaca non garantisce il controllo a 30 giorni. L’edizione contiene 7 eventi mortali, 97 con feriti, 7 senza feriti e 18 incerti. I conteggi per anno sono 47, 23, 24 e 35 dal 2023 al 2026. Eventuali correzioni vanno registrate con la fonte e lo stesso ID.
6. Verificare i collegamenti, l’esito e il livello geografico prima della revisione. Aggiornare data, anni dei filtri, note e test quando cambia la finestra. Ricostruire la cartografia quando cambiano i luoghi. La prima edizione collega 123 articoli di Il Lametino, 39 di LameziaTerme.it e 16 di City One.

```bash
python3 scripts/road_safety/discover.py --discover /tmp/indici --since 2023-01-01 --until 2026-12-18 > /tmp/da-verificare.jsonl
python3 scripts/road_safety/discover.py
```

## Riprodurre la parte statistica e le mappe

La compilazione ordinaria del sito usa solo gli artefatti revisionati. Per una nuova edizione scaricare separatamente gli input pubblici e tenere le risposte integrali fuori dal repository. Sono richiesti Python 3.11 o successivo, openpyxl, osmium, pyproj e shapely 2. Il programma opera localmente.

| Nome nella cartella di lavoro | Origine |
| --- | --- |
| `2023.xlsx`, `2024.xlsx`, `2025.xlsx` | Tavole Calabria indicate sopra |
| `comuni.json` | [Comuni della provincia di Catanzaro](https://raw.githubusercontent.com/openpolis/geojson-italy/master/geojson/limits_P_79_municipalities.geojson) |
| `079160.osm.pbf` | Estratto OpenStreetMap indicato sopra |
| `{anno}-{codice}.json` | `https://lis.services.aci.it/localizzato/tratta/{anno}/{codice}/18/079` per il triennio |
| `{anno}-{codice}-town.json` | `https://lis.services.aci.it/localizzato/stradaComune?strada={codice}&edizione={anno}` per il 2024 e il 2025 |

I codici sono `AA00201` per A2, `SS01801` per SS 18 e `SS28001` per SS 280. Gli endpoint LIS possono cambiare. Le versioni online degli estratti geografici sono mobili. Una nuova esecuzione richiede il controllo delle differenze, anche a parità di anni.

```bash
python3 scripts/road_safety/build.py /tmp/fonti
pnpm --filter @workspace/lamezia-trasparente exec vitest run --configLoader runner src/test/road-safety.test.ts src/test/home-navigation.test.tsx
pnpm run typecheck
pnpm run build
```

Il confronto spaziale usa UTM 33N. Le serie per chilometro dell’edizione 2025 sono confrontate con quelle delle edizioni precedenti. Il controllo esclude cinque tratti di confine e le strade senza geometria verificabile. L’overlay approssima le progressive ritagliando il riferimento OSM corrispondente in un corridoio largo 35 metri per lato, con controllo di distanza su 51 punti. Sulla SS 18 alle progressive 378 e 379 sono ammessi anche i segmenti primari adiacenti senza nome o riferimento. Una corrispondenza incerta lascia il dato in elenco.

Per la cronaca si usano strade OSM normalizzate nel comune, senza ripartire i casi in base alla lunghezza. L’incrocio è visualizzato solo se le due vie si toccano in un nodo o in nodi ravvicinati. Per Scarpino e La Malfa la separazione fra le vie nominate è circa 3,6 metri e si usa il centro del raccordo. Le indicazioni di località e i nomi ambigui rimangono in tabella. I punti rappresentano gli incroci. Le linee rappresentano la via o il tratto e non indicano che tutta la strada sia pericolosa.

Per gli orari il comune è quello della scheda ACI e le progressive di confine sono ammesse. Si controllano univocità per edizione, coerenza del comune e distanza dal tratto. In 16 schede su 49 la posizione è distante oltre 100 metri. Si rilasciano solo aggregati e si mantengono le etichette orarie originali. Senza un denominatore di traffico per fascia non si stima un rischio orario.

Per ridurre le lacune servirebbe un estratto anonimizzato periodico delle autorità intervenute, con identificativo stabile, mese, fascia, via o tratto omogeneo, natura, esito anche senza lesioni, deceduti e feriti distinti, qualità geografica, note di copertura, aggiornamenti e licenza. L’accesso ad eventuali verbali individuali resta fuori dal progetto.
