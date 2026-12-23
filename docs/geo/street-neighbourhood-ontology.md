# Stradario e territorio di Lamezia Terme

Riferimenti [#2257](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2257) e [#2254](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2254).

## Copertura verificata

L’edizione ANNCSU del 2 giugno 2026 contiene 1.320 voci. Le 1.078 strade e piazze sono il denominatore della tabella. Il grafo contiene anche 17 schede stradali di altre fonti (15 dai dossier notturni, Piazza 5 Dicembre e Via Pietro Mennea). Le 1.095 identità di tipo `lt:Street` comprendono quindi 1.078 voci di tipo `lt:RegisteredOdonym`. Le altre 242 voci ANNCSU comprendono contrade, località, vocaboli e otto rioni. Il repertorio conserva 69 località statistiche nominate da ISTAT nelle basi territoriali 2021 e 317 sezioni di censimento. Le 99 sezioni di case sparse restano senza nome di località.

| Riscontro per strada | Strade |
| --- | ---: |
| Solo documentale | 52 |
| Documentale e spaziale | 231 |
| Solo spaziale | 644 |
| Solo rinvio nominale o elettorale | 90 |
| Nessuno dei precedenti | 61 |
| **Totale** | **1.078** |

Per 927 strade (86,0%) esiste almeno un’associazione. Delle 283 con fonti documentali, 279 hanno un riferimento a quartiere o località e quattro solo a una sezione catastale nei documenti. Le 875 con riscontri spaziali comprendono 766 strade con contesto catastale e 831 con località statistica, con sovrapposizioni. La copertura dei confini dei quartieri rimane indeterminata.

Le 151 strade senza associazione comprendono 85 voci senza accessi nel registro, 63 con gruppi distanti senza riscontro comune, due senza poligono univoco e una senza posizioni idonee. I rinvii aiutano la ricerca e non contano come associazioni. La coda di 93 denominazioni non riconciliate riguarda le liste di servizio originarie e può includere più fonti per lo stesso nome. Non va sommata alle 151 strade.

Sull’intero registro risultano 3.174 attestazioni per 3.144 coppie distinte. Le 337 attestazioni documentali riguardano 295 voci. Di queste attestazioni, 20 provengono dal campo LOCALITA’ di ANNCSU, 279 da elenchi di servizio e 38 da altri documenti. Le restanti 2.837 attestazioni derivano dagli accessi.

## Criteri di identificazione

L’identità di una voce dipende dal codice nazionale. Via Calia, Piazza Stocco e Contrada Annunziata hanno ciascuna due codici. Le schede consentono il confronto delle voci omonime. Un nome ambiguo non seleziona un codice in base all’ordine, alla presenza di accessi o al seggio. Per esempio, Piazza Stocco nell’ordinanza 35/2026 resta esclusa dalle associazioni.

I rioni Santa Lucia e Caruso e i quartieri Pietraliscia e Orto di Renda sono toponimi documentati in `geo-landmarks.ts`. I riferimenti CNR, comunali e cartografici valgono per la denominazione. Nessun perimetro deriva dal nome. Le tre sezioni catastali A, B e C mantengono identificatori propri, separati dai quartieri storici e dalle località ISTAT. I richiami storici ai nomi di Nicastro, Sambiase e Sant’Eufemia servono alla navigazione.

## Fonti e aggiornamento

- `street-area-evidence.ts` conserva le liste di servizio 2016, 2022 e luglio 2025, i metodi di riconciliazione e i casi in revisione. I tipi stradali, le abbreviazioni e l’ordine dei nomi sono verificati sul registro. In assenza di tipo serve una denominazione completa univoca.
- `street-extra-evidence.ts` riporta per ogni gruppo fonte, data, URL e riferimenti verificati. Le integrazioni comprendono gli avvisi di Lamezia Multiservizi del 19 aprile e 20 giugno 2011, l’inventario comunale del 18 settembre 2013, la scheda 6 del piano di protezione civile del 2018, il piano tecnico-economico 2019 (zone 7–10), la cronaca del 18 ottobre 2019 su Piazza Benedetto Croce, gli avvisi comunali 2025 e l’ordinanza 35 del 7 luglio 2026. Si registrano riferimenti fattuali selezionati a luoghi pubblici, con attribuzione e collegamento all’originale. I documenti e le mappe di terzi non sono ripubblicati e conservano le proprie condizioni di riuso.
- Le date sono quelle delle fonti. Una sede storica o un elenco di servizio documenta un contesto puntuale. Ad esempio, via Sabotino compare sotto Sant’Eufemia nella scheda dell’ex CIAPI e a San Pietro Lametino nell’avviso sulla fermata del 2025. L’avviso identifica esplicitamente le vie alla partenza. Nessuna relazione è dedotta dal seggio. Le indicazioni di foglio dell’inventario sono associate alla sezione catastale.
- A ogni nuova edizione controllare i documenti originali e i diritti di riuso, aggiungere solo i riferimenti verificati, conservare data e provenienza e riesaminare omonimie e denominazioni cambiate. Aggiornare le impronte dei file solo dopo verifica. Il flusso di generazione ricalcola gli esiti e blocca riferimenti mancanti o duplicati.

## Riscontri spaziali

La procedura associa gli accessi allo stradario tramite identificativo nazionale. Verifica 22.757 righe, esclude i 345 accessi segnalati dal controllo qualità, le coordinate fuori dalla finestra di plausibilità e le posizioni condivise da più di due odonimi. Conta posizioni distinte, senza pubblicare coordinate, numeri civici o identificativi degli accessi.

Per evitare che coppie lontane di punti si convalidino a vicenda, si usano le soglie di 250 m e del 75% già adottate per le inquadrature dell’Atlante, applicate qui alle posizioni. Le soglie sono scelte metodologiche. Il calcolo non usa i riquadri cartografici. Si formano gruppi connessi per distanze fino a 250 m. Se un gruppo contiene almeno il 75% delle posizioni, si considera solo quello. Altrimenti, con almeno tre posizioni si scartano gli isolati e si mantengono solo le aree riscontrate in ogni gruppo rimasto. Con due posizioni distanti si richiede un riscontro comune. Un singolo punto resta un riscontro limitato. Per via Abruzzi rimangono le fonti su Bella e vengono esclusi i contesti spaziali discordanti.

Si controllano i poligoni ISTAT e i 237 fogli INSPIRE, inclusi i fori. Si escludono prima le appartenenze multiple a sezioni diverse, poi i punti a meno di 5 m dai bordi. Più fogli della stessa sezione non moltiplicano i riscontri. Le geometrie semplificate, le coordinate incerte e i tratti realmente discontinui possono causare omissioni. Le fasce 1, 2 e 3+ descrivono il supporto della singola associazione.

## Verifica e pubblicazione

Eseguire `pnpm --filter @workspace/lamezia-trasparente run atlante` e `pnpm --filter @workspace/civic-atlas test`. Verificare anche `pnpm run typecheck` e `pnpm run build`. Non modificare gli output generati.

L’indice `streetAreas` in `/data/atlante-civico.json` mantiene risoluzione per ID, motivi di esclusione, omonimie e copertura. Il grafo `/data/atlante-civico.jsonld` collega ciascuna attestazione ai due estremi, con metodo, fonte, data ed estensione indeterminata. Il vocabolario è in `/semantic/territory.ttl`. I collegamenti sono consultabili in entrambe le direzioni nelle schede. Nessuna menzione si propaga lungo queste relazioni. Gli indicatori di attenzione conservano il loro perimetro.

Per i casi residui servono tratti stradali ufficiali identificati e delimitazioni o raccordi documentati del Comune. Vedere lo [schema di richiesta al SIT](richiesta-raccordo-stradario-quartieri.md).

## Tipi di luogo e modello generale · revisione del 23 dicembre 2026

Ogni luogo pubblicato nel grafo ha almeno un tipo specifico oltre a `lt:PlaceIdentity`. `lt:Building` riguarda edifici, complessi e sedi. `lt:NamedArea` riguarda parchi, corsi d’acqua, cimiteri, piste ciclabili, località e aree di intervento. Nessuno dei due prova proprietà, uso attuale o perimetro.

Questo vocabolario è un modulo del [modello concettuale](../architecture/conceptual-schema.md#luoghi). Una nuova classe in `territory.ttl` va assegnata a un concetto in `modules`, dentro `architecture/data-domain-registry.v1.json`. Senza assegnazione il controllo architetturale si ferma.

## Identità geografiche e citazioni negli articoli · edizione del 19 dicembre 2026

Il collegamento stabile è l’identificativo del luogo, per esempio `quartiere:timpone`, `anncsu:1245701` o `comune:079160`. Per aprire la scheda si usa `/temi?luogo=` seguito dall’identificativo codificato. A parità di nome si tengono separati i codici di Piazza Stocco, Via Calia e Contrada Annunziata. Il riconoscimento automatico si astiene quando più luoghi hanno la stessa priorità.

L’indice pubblico conserva 2.072 identificativi preesistenti e aggiunge otto edifici e sedi pubbliche o aperte al pubblico. Le 1.320 voci dello stradario restano nel registro con la grafia di origine. Nella proiezione pubblica `label` è il nome di lettura. `sourceLabel` conserva la forma di partenza quando differisce, compresa la variante statistica Santa Eufemia Lamezia. La grafia pubblica usa apostrofi tipografici, accenti, particelle minuscole e numeri romani. Le eccezioni ai nomi propri si rivedono in `place-names.ts`. Le 11 sigle stradali si sciolgono conservando numeri e diramazioni. Le altre sette espansioni hanno una fonte dedicata in `nameSource`. La forma normalizzata è editoriale. Le ricerche accettano entrambe le forme. Il collegamento ai dati immobiliari continua a usare la chiave originale.

### Come leggere il grafo

Ogni elemento di `placeLinks` ha origine, destinazione, tipo e fonte. Il grafo JSON-LD pubblica le due direzioni tramite `lt:outgoingPlaceRelation` e `lt:incomingPlaceRelation`. I collegamenti possono essere percorsi anche se un luogo non compare nel titolo di alcun atto. Le relazioni non si sommano ai record.

| Collegamento | Casi | Significato |
| --- | ---: | --- |
| municipality | 173 | 69 località statistiche, 99 sezioni di case sparse, 3 sezioni catastali e 2 nuclei storici collegati al Comune |
| census | 218 | Sezione di censimento appartenente a una località nominata |
| sheet | 237 | Foglio e sezione catastale ricavati dal codice di repertorio, conservando i suffissi |
| historic | 6 | Rione nel nucleo storico secondo il rapporto ambientale comunale |
| directory | 15 | Quartiere o rione del repertorio comunale senza nucleo storico attribuito |
| area | 38 | Area indicata dalla fonte del luogo |
| housedIn | 3 | Biblioteca nel palazzo, museo e chiostro nel complesso di San Domenico |
| address | 42 | Via, piazza, sede o accesso, anche storico |
| pointSection, pointSheet | 3 + 3 | Posizione di un punto rappresentativo, senza inferenza sull’intero fabbricato |
| statistical, cadastralName | 2 + 3 | Raccordo di consultazione o corrispondenza del nome |
| formerName | 2 | Denominazione storica condivisa da due plessi |
| register | 269 | Voce dello stradario comunale senza un’area documentata |
| gazetteer | 40 | Altro luogo del repertorio senza un’area documentata |

Solo le prime quattro righe generano anche `dct:isPartOf` e `dct:hasPart`. Le 20 località dichiarate nello stradario sono già in `streetAreas`. Il percorso analitico esistente usa `contextId` per quelle voci e per Nicastro e Sambiase. I 21 rimandi a strade precedentemente espressi come contenimento diventano riferimenti alla via. Una nuova via collegata a un edificio non estende automaticamente le serie storiche. Il Comune consente di raggiungere i record classificati di ambito comunale. Non è attribuito a ogni atto pubblicato dall’ente.

### Fonti e aggiornamento

Il [rapporto ambientale del Piano strutturale comunale](https://www.comune.lamezia-terme.cz.it/s3prod/uploads/ckeditor/attachments/9/3/8/1/3/1_rapporto_ambientale_ai_fini_della_VAS.pdf#page=88) documenta a pagina 88 San Teodoro, Santa Lucia e Timpone a Nicastro e a pagina 92 Cafaldo, Creparizza e Patelli a Sambiase. La descrizione storica non fornisce poligoni. Non si deducono adiacenze, attraversamenti o confini dalle finestre di mappa.

Le fonti per le sedi sono collegate in `place-graph.ts`. Comprendono l’anagrafe dell’edilizia scolastica della Regione Calabria, il documento di istituto Perri Pitagora 2024–2025, le pagine delle sedi Gatti Manzoni Augruso e la scheda della chiesa di San Benedetto di Calabria Turistica. Per via Dunant, [l’istituto distingue due plessi già Barbuto](https://www.ic-gatti-manzoni-augruso.edu.it/luogo/via-jean-henry-dunant/). La sede storica non prova la collocazione attuale di ogni classe. Il [prospetto comunale del 2025](https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/elettorale/2025-comunali/prospetto-sezioni-elettorali-lamezia-terme_con_variazioni-e-seggi-disabili.pdf) documenta gli accessi elettorali di via Talete per la sezione 31 e di via Antonio Gramsci per la scuola Nicotera. Per la scuola media Fiorentino è attestato il contesto di Sambiase. Il cognome Matarazzo da solo non distingue due strade. Via Salvatore Miceli è una delle sedi del polo Rambaldi-De Fazio. Evitare di scegliere una strada per omonimia, di confondere la sede della segreteria con i plessi o di trattare una località come una via.

A ogni esecuzione di `pnpm --filter @workspace/lamezia-trasparente run atlante` si rigenerano i profili e i collegamenti dai repertori versionati. Il generatore controlla anche i codici delle vie, i riferimenti mancanti, i duplicati e i cicli di appartenenza. In caso di variazioni controllare la fonte puntuale, la data o l’edizione ove disponibile, il codice e il tipo di legame prima di modificare le regole e i test. Le pagine esterne non sono scaricate durante la consultazione. Si usano denominazioni e relazioni fattuali pubbliche con attribuzione e rinvio al documento, senza ripubblicare planimetrie, elenchi di persone o numeri civici.

### Rassegna e riuso

`articlePlaces` riutilizza il riconoscimento dei luoghi soltanto sul titolo pubblico degli articoli già esaminati per le sedute. Esclude esempi dimostrativi, indirizzi web non pubblici, contesti privati e titoli discordanti per lo stesso indirizzo web. La deduplicazione avviene per indirizzo web esatto e conserva i rimandi a tutte le sedute. Il titolo e il collegamento provengono dall’archivio editoriale esistente. Nessun testo integrale viene acquisito. Il grado di certezza riguarda il riconoscimento del toponimo. Un titolo può citare la sede della riunione.

L’edizione comprende 162 articoli distinti, 34 con 36 menzioni. Il piccolo indice `/data/atlante-civico.articoli.json` permette alle rassegne di collegarsi ai luoghi senza caricare l’intero grafo. L’interfaccia controlla anche il titolo prima di mostrare il collegamento. In caso di aggiornamento o ritiro rigenerare e distribuire insieme le quattro proiezioni. Nell’indice principale `articleIndex` è separato dagli atti. Il grafo espone `schema:mentions`, `lt:mentionedInHeadline` e la relativa evidenza. La citazione non si trasmette ai luoghi sovraordinati, agli altri articoli o ai punti all’ordine del giorno.

### Luoghi senza un’area documentata

Dal 23 dicembre 2026 ogni luogo raggiunge il Comune. Prima 309 gruppi erano separati fra loro. I legami `register` e `gazetteer` dicono soltanto quale repertorio registra il nome. Non sono appartenenze, non entrano in `dct:isPartOf` e non modificano menzioni o indicatori. Riguardano anche corsi d’acqua e strade provinciali che possono superare i confini comunali.

La scheda del Comune elenca queste voci e fa da coda di lavoro per la [#2358](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2358). Quando una fonte documenta l’area, il legame generico scompare alla generazione successiva.

## Altri archivi · revisione [#2355](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2355)

Per partire da una scheda, cercare la coppia `archive` e `id` in `archiveIndex.references`. Ogni elemento di `links` conserva la chiave del luogo e il metodo. Per il verso opposto usare la scheda del luogo o `lt:archiveReference` nel grafo. I riferimenti si leggono anche quando manca un atto per quel luogo. In `archiveIndex.coverage` si contano le schede esaminate, quelle con almeno un collegamento e quelle con almeno un campo ambiguo. Le ultime due categorie possono sovrapporsi. Un campo ambiguo viene scartato per intero. I riepiloghi per archivio sono consultabili nella scheda del Comune.

| Raccolta | Unità e criterio |
| --- | --- |
| Vivere Lamezia | Appuntamento, sede, zona e indirizzo dichiarati. Esclusi annullati e rinviati. |
| Calendario civico | Episodio selezionato, luoghi espliciti. La [visita del 2011](https://press.vatican.va/content/salastampa/it/bollettino/pubblico/2011/10/09/0593/01393.html) si ricollega alla [denominazione storica dell’area industriale](https://www.regione.calabria.it/wp-content/uploads/2026/04/Valutazione_rumore_ambientale_2022.pdf#page=4). |
| Sedute, Trame e cronistoria | Titoli video rivisti e pubblicati o luoghi esplicitamente selezionati. Nessuna trascrizione. |
| Mobilità | Nomi di fermate delle 18 linee, schede dei percorsi inclusi quelli di studio e sezioni di origine delle simulazioni. Non si deducono coordinate né piste realizzate. |
| Incidenti | Solo campo del luogo riportato nella cronaca. Nessuna indicazione sulle persone o sugli esiti. |
| Elezioni | 77 sezioni richiamate dallo stradario 2020 e 78 sedi o accessi del 2025. La sezione ospedaliera non ha un bacino stradale. |
| Gare e pagamenti | Una volta per codice della gara o del progetto già presente. Ricalcolo alla sostituzione del registro. Nessuna attribuzione al fornitore e nessuna nuova somma. |
| Serie statistiche, obiettivi, presìdi e consulenze | Ambito della serie o menzione nell’oggetto. Gli incarichi non espongono il nome del percettore. |
| Archivi aggiornati durante la consultazione | Titoli di pareri pubblicati, bandi con fonte ufficiale, domande editoriali, indicatori e dati aperti. Per i beni confiscati solo il quartiere esatto già autorizzato dalla risposta pubblica. Nessuna ricostruzione da indirizzi o coordinate. |

Le sei raccolte aggiornate durante la consultazione non sono incluse nel file statico. In caso di errore il conteggio della fonte interessata manca. Una risposta vuota elimina i riferimenti precedenti. Le segnalazioni e il monitoraggio mantengono le protezioni del registro civico. Restano esclusi bozze, persone, documenti riservati, esempi di accesso civico, confronti con altre città e fonti prive di un luogo identificabile. Le destinazioni di casa, popolazione e illuminazione restano disponibili tramite il repertorio territoriale esistente.

Distribuire insieme anche `/data/atlante-civico.rimandi.json`, vista ridotta per le pagine di provenienza. Dopo una modifica, eseguire le verifiche di generazione e i test della piattaforma. Controllare le corrispondenze con gli archivi di origine e verificare che la proiezione non incrementi i record, gli importi o gli indicatori territoriali.
