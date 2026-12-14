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
