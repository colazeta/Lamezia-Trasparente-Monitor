# Stradario e quartieri nell'ontologia territoriale

Issue #2257; estensione indipendente del grafo civico e compatibile con #2254.

## Inventario e copertura

- ANNCSU, 2 giugno 2026: 1320 voci, di cui 1078 spazi di circolazione; le altre comprendono contrade, località, vocaboli e rioni. Tutti gli ID nazionali sono conservati. Sono presenti anche gli otto rioni nominati nello stradario.
- ISTAT, basi territoriali 2021: 69 località statistiche, non equivalenti a quartieri.
- I quartieri nominali del gazetteer sono integrati da Rione Santa Lucia, Rione Caruso, Pietraliscia e Orto di Renda; nessuna geometria inventata. L'inventario dei quartieri non è certificato esaustivo.
- 20 voci hanno la località valorizzata da ANNCSU.
- 212 attestazioni aggiuntive da elenchi di servizio del 2016, 2022 e 2025; 232 attestazioni totali, 214 voci distinte con almeno una relazione.
- 204 di 1078 strade hanno almeno una relazione documentata; 874 restano da verificare. 93 denominazioni delle fonti non riconciliate con certezza sono conservate nella coda di revisione (anche quando ricorrono in fonti differenti).

## Fonti e metodo

ANNCSU è la fonte delle identità; le località ISTAT conservano i propri ID. Le fonti supplementari, i riferimenti testuali e i candidati scartati sono in `lib/civic-atlas/src/street-area-evidence.ts`. Le liste sono state trascritte e confrontate con l'edizione ANNCSU: normalizzazione della grafia e delle abbreviazioni del tipo di strada, corrispondenza esatta, inversione dei token completi oppure iniziale univoca solo per odonimi con tipo esplicito; negli elenchi senza tipo si richiede un nome completo univoco. Omonimie non risolte (es. Piazza Stocco), grafie non riconciliate e tipi incompatibili non producono un collegamento. Le associazioni sono datate: le zone di raccolta, pulizia e disinfestazione non certificano la geometria dei quartieri né l'appartenenza esclusiva dell'intera via. Non inferire da centroidi, riquadri cartografici, sezioni elettorali o seggi.

## Contratto

Il build verifica la copertura del registro e degli ID ISTAT, produce `streetAreas` nel JSON dell'atlante e classi/attestazioni nel JSON-LD, con riferimenti bidirezionali. Le classi e proprietà specifiche sono dichiarate in `/semantic/territory.ttl`. Il refresh conserva il layer. La scheda territoriale mostra gli ambiti o gli odonimi con le relative fonti. I collegamenti documentati sono N:M, non modificano parentId, non si propagano agli indicatori di attenzione, non vengono trattati come geometrie. Il codice non duplica gli ID esistenti.

## Completamento

La coda unresolvedIds è ricalcolata automaticamente ad ogni build. Per le voci residue acquisire cartografia comunale, toponomastica aggiornata e geometrie dei tratti verificate, riconciliare gli ID e documentare fonte/data/estensione. Le sezioni elettorali possono aiutare la ricerca ma non sono un sostituto dei quartieri. Per nuovi rioni raccogliere fonti nominali e, se disponibili, perimetri con provenienza; evitare confusione fra località statistiche e quartieri storici. Ogni aggiornamento deve conservare gli ID e distinguere copertura del repertorio da completezza delle relazioni.

## Secondo incremento: riconciliazione spaziale riproducibile

Lo stradario rimane quello del 2 giugno 2026. Il nuovo algoritmo opera sugli ID nazionali dell'indirizzario coevo (22757 righe), non sulle denominazioni ambigue. Esclude i 345 accessi segnalati dal QA, coordinate fuori dalla finestra di plausibilità, posizioni condivise da più di due odonimi e posizioni isolate oltre 250 m quando la via dispone di almeno tre posizioni distinte. Le intersezioni usano i poligoni effettivi (non bounding box o centroidi), con esclusione dei bordi entro 5 m e rifiuto di sovrapposizioni fra sezioni diverse. Le geometrie di consultazione sono semplificate: si tratta di associazioni indicative basate sugli accessi, non di un rilievo stradale. Il supporto è pubblicato soltanto in fasce; nessun civico, coordinata individuale o identificativo di accesso viene esportato. Più fogli della stessa sezione non sono contati due volte. Un unico punto non prova il quartiere o il percorso della strada.

La sezione catastale A (Nicastro), B (Sambiase) e C (Sant’Eufemia) ha identità distinta dai quartieri storici e da LOC21. Il collegamento nominale ai profili storici è navigazionale; non modifica gli indicatori. Fonti: Agenzia delle Entrate / AgID (fogli INSPIRE), ISTAT BT2021 e Regione Calabria (DDG 14539/2026, 613/2025 e 1955/2025). Il registro elettorale comunale di ottobre 2020 e le traverse/vicoli esplicitamente intitolati a una via esistente costituiscono rinvii di ricerca, non localizzazioni: le sezioni elettorali non sono quartieri. Si aggiunge inoltre l'elenco comunale di deblatizzazione del 14 agosto 2025 (soli nomi esatti).

| Misura | Esito |
| --- | ---: |
| Voci ANNCSU con classificazione dell'esito | 1320/1320 |
| Strade con almeno un'associazione documentale o spaziale | 986/1078 |
| Strade con associazione documentale | 213 |
| Strade con contesto catastale | 970 |
| Strade con contesto di località statistica | 968 |
| Strade senza associazione, ma con rinvio nominativo/elettorale | 45 |
| Strade senza alcuno di questi riscontri | 47 |

Le categorie si sovrappongono salvo gli ultimi due esiti, esclusivi fra le vie non associate. Il 100% di esiti non equivale al 100% di assegnazioni di quartiere. La copertura delle attribuzioni ai rioni non ha un denominatore ufficiale verificato. Il completamento richiede il reticolo stradale con ID ANNCSU e perimetri dei quartieri o un raccordo amministrativo da parte dell'Ufficio del Piano/SIT e della toponomastica. GeoStreet: https://lameziaterme.geoportale.cloud/geostreet/ ; informazioni e contatto pubblico: https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/ufficio-del-piano-e-sistema-informativo-territoriale .

### Fase successiva — sedi e immobili

Riutilizzare gli ID edificio esistenti, distinguere organizzazione, sede fisica, immobile, destinazione d'uso e proprietà. Riconciliare il patrimonio pubblico con il registro attuale del Comune, le pagine Uffici/Luoghi e IPA, scuole, strutture sanitarie e culturali. Ogni sede avrà fonte, validità, indirizzo pubblico, relazione all'odonimo, georeferenziazione e precisione; nessuna duplicazione per più uffici nello stesso edificio. Il registro storico degli immobili 2013 è solo fonte storica, non inventario corrente. Non pubblicare domicili o immobili privati identificabili senza necessità e titolo.

Cinque ulteriori contesti documentali (Corso Vittorio Emanuele, Piazza d'Armi, Piazza San Domenico, Piazza Botticelli, Piazza Mercato Nuovo) derivano da avvisi comunali 2025, piano di protezione civile 2018 e inventario immobili 2013. Si tratta di riferimenti puntuali e storici, non di delimitazioni. Per acquisire i dati mancanti: [schema di richiesta al SIT](richiesta-raccordo-stradario-quartieri.md).
