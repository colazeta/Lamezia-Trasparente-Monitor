# Lamezia ciclabile

Edizione del 18 dicembre 2026 per l’[Atlante della mobilità](https://lamezia-trasparente.pages.dev/lamezia-ciclabile/). La consultazione è statica. I parametri nella URL permettono di condividere la vista aperta. Per esempio, `?traccia=piste` isola le piste OSM, `?vista=accesso&servizio=station&minuti=15` mostra la stima verso le stazioni e `?vista=incidenti&traccia=B` mostra il confronto verso Cafarone. Lo stradario esterno OpenStreetMap si attiva su richiesta. Il fondo iniziale usa la cartografia locale dell’Atlante.

## Come leggere la mappa

- **Piste mappate.** L’estratto [Geofabrik Sud](https://download.geofabrik.de/europe/italy/sud.html) del 17 dicembre 2026, ore 21.20 UTC, contiene 20 geometrie con `highway=cycleway` nel Comune, per circa 6,49 km. Il totale somma la lunghezza delle linee proiettate in UTM 33N, comprendendo i lati paralleli e i raccordi. È una misura cartografica. Non certifica né l’apertura né la continuità e può omettere infrastrutture rappresentate da altri tag o mancanti in OSM. Dati © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. Le elaborazioni geografiche derivate da OSM sono rese disponibili alle medesime condizioni.
- **Altri tracciati.** E1–E3 sono letture della stessa rete. V1–V3 localizzano segnalazioni da verificare. P1–P3 sono ricostruzioni indicative degli assi descritti il [9 giugno 2026](https://www.lametino.it/ultimora/lamezia-dalla-regione-4-milioni-per-nuovi-percorsi-ciclopedonali.html), con parti pedonali e lacune, in particolare verso l’aeroporto. Non si presume concluso il distinto [PINQuA](https://www.comune.lamezia-terme.cz.it/it/attuazione-misure-pnrr/3289). A–I sono ipotesi redazionali lungo assi stradali, anche contromano rispetto all’assetto attuale. Le geometrie si sovrappongono. Prima di ipotizzare un intervento servono rilievi su larghezze, accessi, proprietà, fondo, traffico e attraversamenti. Queste linee non sono istruzioni per la navigazione.
- **Pendenze.** Tarquini S., I. Isola, M. Favalli, A. Battistini, G. Dotta (2023), [TINITALY 1.1](https://doi.org/10.13127/tinitaly/1.1), INGV, CC BY 4.0, cella 10 m. Elaborazione bilineare ogni 10 m circa e filtro gaussiano di 1,25 campioni. Differenza di quota su finestre mobili di 100 m, spostate agli estremi ove necessario. I profili riportano il segno e i massimi assoluti, con un secondo controllo su 200 m. Per la vista strade si uniscono per nome i rami che condividono estremi, si escludono gli assi sotto 100 m e si mostra la mediana dei valori assoluti su intervalli di circa 50 m. Le classi sono descrittive. Il DEM approssima il terreno, anche presso ponti e sottopassi. La vista pendenze include assi che il modello di percorrenza esclude.

## Accessibilità in 5, 10 e 15 minuti

Si usano le [sezioni ISTAT 2021 e le variabili 2023](../data-sources/istat-sezioni-censimento-lamezia.md) già pubblicate nel progetto, CC BY 4.0. Dei 317 poligoni, 246 hanno un valore di popolazione P1, per 67.240 residenti. Il punto rappresentativo interno è calcolato prima della semplificazione a 8 m. A ogni residente della sezione si attribuisce lo stesso tempo. Le aree estese e le sezioni divise da ostacoli sono particolarmente sensibili a questa scelta. Le aree colorate sono stime per sezione, senza interpolazione casa per casa.

1. Il grafo OSM è limitato al perimetro esterno della relazione 39729. Si usano strade residenziali, locali, secondarie e terziarie, ciclabili, alcuni accessi di servizio e percorsi pedonali con autorizzazione esplicita alla bici. Si escludono, tra l’altro, autostrade, strade primarie, accessi privati e divieti codificati. Si rispettano i versi delle rotatorie, `oneway` e `oneway:bicycle`. Si usa la maggiore componente debolmente connessa. Gli incroci geometrici senza nodo comune non creano un arco.
2. Si suddividono gli archi oltre 35 m. Si considera il nodo più vicino all’origine e, a destinazione, gli accessi entro 100 m dal punto interno oppure il più vicino. Oltre 300 m il raccordo è escluso. I raccordi a piedi sono rettilinei a 4 km/h. Un ostacolo può rendere irrealizzabile il raccordo. Le restrizioni di svolta, la disponibilità degli ingressi, le attese, la sicurezza e i lavori temporanei restano da verificare.
3. Il tempo in secondi su ciascun arco vale `metri × 3,6 / 15 + max(0, salita_m) × 2,4`. Con una salita uniforme al 5% la velocità scende a 10 km/h. Il DEM è filtrato con sigma di 15 m per limitare il rumore. È uno scenario con velocità convenzionali, senza calibrazione su tragitti reali.
4. Si calcola Dijkstra a più sorgenti sul grafo inverso, separatamente per servizio. Il tempo minimo è quello di andata verso una struttura, arrotondato al secondo superiore. La mappa confronta i secondi con la soglia inclusiva. Per ogni servizio si divide la popolazione entro soglia per quella con tempo stimabile. I valori mancanti restano separati dagli zeri.
5. Le destinazioni sono le tre stazioni, Municipio e ospedale, più le strutture con nome censite su geometrie OSM di tipo way per `amenity=school` o `leisure=sports_centre|stadium|sports_hall`. Sono punti cartografici, senza verifica di iscrizione, disponibilità, orari o idoneità per età. Il campione può omettere sedi o distinguere più edifici dello stesso istituto.

| Servizio | Destinazioni | Residenti entro 15 min | Su 66.354 stimabili |
|---|---:|---:|---:|
| Stazioni | 3 | 53.995 | 81,4% |
| Scuole | 23 | 59.657 | 89,9% |
| Ospedale | 1 | 26.728 | 40,3% |
| Municipio | 1 | 40.094 | 60,4% |
| Sport | 10 | 57.507 | 86,7% |

In questa edizione i denominatori coincidono per tutte le categorie. Sono stimabili 221 sezioni con popolazione. Le altre 25 con popolazione nota contano 886 residenti. I 71 poligoni privi di P1 possono avere un tempo stimato ma non pesano sulle percentuali. La somma delle percentuali fra categorie non è significativa.

## Confronto con gli incidenti

La mappa usa lo stesso insieme di 27 chilometri interi della ricognizione lametina 2023–2025. Nella selezione originaria le geometrie ricadono interamente nel confine 2026 via [openpolis](https://github.com/openpolis/geojson-italy). Elenco fissato per riproducibilità, dagli estremi iniziali inclusi a quelli finali esclusi.

| Fonte ISTAT-ACI, LIS edizione 2025 | Intervallo chilometrico |
|---|---:|
| [A2](https://lis.services.aci.it/localizzato/tratta/2025/AA00201/18/079) | 318–327 |
| [SS 280](https://lis.services.aci.it/localizzato/tratta/2025/SS28001/18/079) | 0–6 |
| [SS 18](https://lis.services.aci.it/localizzato/tratta/2025/SS01801/18/079) | 372–384 |

Distanza minima in pianta tra tracciato e geometria originale del chilometro, in EPSG:32633. La soglia esplorativa di 50 m intercetta anche sovrappassi e strade parallele. I punti V1–V3 sono esclusi. La generalizzazione cartografica a 3 m segue il confronto. Un tratto compare una sola volta nel totale generale, anche quando compare in più schede. L’assenza di un tratto vicino significa copertura mancante. Uno zero riguarda solo il chilometro e il periodo indicati. Il totale di 70 incidenti con lesioni comprende 2 incidenti mortali, con 2 morti e 118 feriti complessivi nei 27 tratti. Mancano danni materiali senza lesioni, esposizione al traffico e un conteggio specifico dei ciclisti.

Si riporta un estratto limitato di fatti aggregati da fonti pubbliche con indicazione della provenienza. Non si attribuisce ad ACI una licenza aperta non verificata. Non sono pubblicati i record grezzi, i dettagli dei singoli eventi o dati personali. Verificare le condizioni di riuso prima di estendere l’estrazione. Per le strade urbane occorrono dati aggregati locali aggiuntivi.

## Riproduzione e manutenzione

I file in `artifacts/lamezia-trasparente/public/ciclabilita/` vengono letti a richiesta. Nessuna elaborazione geografica in fase di build o al caricamento di altre pagine.

- `rete.geojson` è il registro editoriale di input in WGS84, longitudine e latitudine. Ogni scheda conserva fonti, provenienza e note. I tratti OSM sono identificati per way. I tracciati derivati conservano l’elenco delle way e gli indicatori del rilievo iniziale.
- `accesso.json` contiene le sezioni, i punti e i tempi in secondi. `pendenze.json` associa ciascun nome a coppie di pendenza assoluta e polilinea. `confronto.json` contiene gli indici dei chilometri vicini e i profili in coppie di quota e pendenza. Le serie annuali sono ordinate dal 2023 al 2025, con incidenti, incidenti mortali, morti e feriti. Per Leaflet tutte le coordinate nei tre JSON sono in ordine latitudine e longitudine.
- L’aggiornamento è manuale. Scaricare fuori dal repository l’estratto Sud del 17 dicembre 2026, la [tessera e43010_s10](https://tinitaly.pi.ingv.it/Download_Area1_1.html) e le tre risposte ACI sopra come `AA00201.json`, `SS01801.json`, `SS28001.json`. Per una nuova edizione rivedere il registro e i progetti alla luce di documenti e sopralluoghi, ricontrollare le geometrie OSM, i profili, il perimetro, i servizi, le annate e le progressive chilometriche. Aggiornare le etichette e i controlli contestualmente. Rieseguire la verifica umana prima di cambiare lo stato di un’opera.
- Ambiente verificato con Python 3.12, osmium 4.4.0, Shapely 2.2.0, NetworkX 3.7, NumPy 2.3.5, pyproj 3.8.0, rasterio 1.5.2 e SciPy 1.17.0.

```sh
python3 scripts/territorio/ciclabilita.py /tmp/sud.osm.pbf /tmp/e43010_s10.tif /tmp/aci
pnpm --filter @workspace/lamezia-trasparente run test src/test/lamezia-ciclabile.test.tsx
```

Impronte SHA-256 degli input di riferimento

```text
25616cc7eac179ec8d72e8d72090d033739d05f48ec64b65a175ce25172b5b92  sud.osm.pbf
90826e7e184657a955e57b5efe2470569fb8023c62d5260a7ed5653611d4320e  e43010_s10.tif
37097cd9ffc5bf674613ede328728ec8e34b5bbcaea1678800df6613e895d99f  AA00201.json
452e95579e7e1b84771580e2410c69b3a01f951c619d13ac3d93c828803dd1ec  SS01801.json
4e4f73b4398efb706853b08980e93b143508c86f2dbdd9660665a842cdec9bb4  SS28001.json
448233f0bac592cc7f3af9c43914d60307fb505859a8d8c41864e0908befdb60  rete.geojson
```
