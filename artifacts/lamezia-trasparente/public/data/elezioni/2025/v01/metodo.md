# Lamezia Terme · Come sono state ricostruite le sezioni

**LT079160-2025-v01 · 11 dicembre 2026**

Il Comune pubblica 78 risultati e uno stradario con 77 sezioni territoriali e una ospedaliera. Non è stato reperito un perimetro elettorale ufficiale per il 2025. I 77 oggetti geografici qui prodotti sono tutti stimati, compresi quelli con maggiore disponibilità di dati. L’assenza di lacune e sovrapposizioni verifica la costruzione geometrica. Non conferma le competenze amministrative.

## 1. Fonti e date

| Fonte | Uso effettivo | Limite |
|---|---|---|
| Comune di Lamezia Terme, [Elezioni](https://www.comune.lamezia-terme.cz.it/it/page/elezioni-144dbdad-1bf3-4270-a6cd-e255d168ca86) e [stradario OTT2020](https://lamezia-terme-api.municipiumapp.it/system/attachments/attachment/attachment/1/8/6/7/8/1/Stradario_elettorale.pdf) | Estratta la sola colonna delle vie di competenza, preservando testo, pagina e regole civiche. Controllo indipendente con Poppler e PyMuPDF su 39 pagine. | Metadati del 24 settembre 2020. L’elenco resta pubblicato, ma la sua efficacia alle due date del 2025 rimane da documentare. |
| [Sedi dei seggi 2025](https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/elettorale/2025-comunali/prospetto-sezioni-elettorali-lamezia-terme_con_variazioni-e-seggi-disabili.pdf) e [variazioni di sede](https://comune.lamezia-terme.cz.it/it/news/variazione-luogo-di-riunione-delle-sezioni-elettorali-da-n-1-a-n-10) | Conferma del numero delle sezioni e della sede ospedaliera 78. | Le sedi sono conservate a parte. Il trasferimento dei seggi 1–10 non dimostra uno spostamento dei confini. |
| [Archivio ANNCSU](https://anncsu.gov.it/it/) di Agenzia delle Entrate e ISTAT, [estratto del Cruscotto Italia](https://cruscotto-italia.dati.gov.it/data/anncsu_full/079160.json) del 1º dicembre 2026 | 22.757 accessi, 1.118 denominazioni e 22.646 coordinate distinte. | Georeferenziazione indiretta, metodo 4. La serie storica disponibile mostra una brusca variazione ad aprile 2026. Non si presume che al momento del voto l’indirizzario fosse identico o completo. |
| ISTAT, [limite comunale al 1º gennaio 2025](https://www.istat.it/storage/cartografia/confini_amministrativi/non_generalizzati/2025/Limiti01012025.zip) e [basi di censimento](https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/) | Ritaglio sul comune 079160. Intersezione degli indirizzi e delle superfici con 208 sezioni censuarie del 2011 e 318 del 2021. | I codici censuari e quelli elettorali individuano unità diverse. |
| Comune, [comunali 2025](https://www.comune.lamezia-terme.cz.it/it/page/elezioni-comunali-del-25-e-26-maggio-2025), [scrutinio sezionale](https://elezionilameziaterme.maggiolicloud.it/web250506/comunali/SEZ_1_79160.xml), [liste](https://elezionilameziaterme.maggiolicloud.it/web250506/comunali/SEZ_2_79160.xml), [ballottaggio](https://elezionilameziaterme.maggiolicloud.it/web250506/comunali/BALLSEZ_1_79160.xml) | Conteggi delle 78 sezioni. I 16 XML locali includono anche i riepiloghi e le affluenze intermedie. | Risultati ufficiosi del Comune. Dati ministeriali controllati solo a scala comunale tramite pubblicazioni secondarie. |
| [OpenStreetMap](https://www.openstreetmap.org/copyright), estratto regionale di [OSM France](https://download.openstreetmap.fr/extracts/europe/italy/) | Confronto diagnostico con gli assi stradali omonimi. | Nessun asse usato come confine. Incompletezza, varianti e omonimie possono produrre falsi allarmi. |

Sono state consultate anche le informazioni sul [SIT comunale](https://comune.lamezia-terme.cz.it/it/unita_organizzative/ufficio-del-piano-e-sistema-informativo-territoriale), il [catalogo open data comunale](https://comune.lamezia-terme.cz.it/it/documenti_pubblici/opendata-del-comune-di-lamezia-terme), la documentazione pubblica del [Geoportale](https://lameziaterme.geoportale.cloud/), il [repertorio di sezioni elettorali italiane](https://github.com/gabrielepinto/dati-sezioni-elettorali/blob/main/anagrafica_shapefile.csv) e le risorse del [Ministero dell’Interno](https://dait.interno.gov.it/elezioni/). L’accesso diretto al Geoportale è risultato intermittente e non è stato possibile verificare ogni livello del servizio. Il mancato reperimento di uno strato elettorale pubblico non esclude che il Comune possieda la cartografia. Gli avvisi di revisione del [2023](https://www.comune.lamezia-terme.cz.it/it/news/1602819) e del [2026](https://www.comune.lamezia-terme.cz.it/it/news/revisione-semestrale-delle-liste-elettorali) indicano quali atti richiedere per controllare le circoscrizioni.

## 2. Collegamento tra stradario e civici

Le 1.293 voci territoriali includono regole distinte per la stessa strada e voci che riuniscono più spazi pubblici. A titolo di esempio, via Salvatore Miceli è suddivisa tra le sezioni 15 e 16 per parità del civico. La sola denominazione di contrada Gabella rimanda invece alle sezioni 29 e 45. I suoi 89 accessi non vengono usati. L’ospedale, unica voce della 78, rimane fuori dal modello.

1. Si uniformano accenti, abbreviazioni e tipologie di strada. Una voce che indica via e vicoli può comprendere entrambe le categorie. Per i nomi propri si controllano parole e iniziali. Le equivalenze non risolte dalle regole sono state valutate leggendo i nomi nelle due fonti. La tabella dati/stradario/equivalenze.csv registra le proposte, la voce originale e la sezione. Non sono sinonimi ufficiali.
2. Si applicano i limiti numerici inclusivi, la parità e le eccezioni. Per 78 intervalli con estremi della stessa parità la parità è inferita, salvo verifica. Elenchi ed esponenti specifici prevalgono sugli intervalli, poi vengono parità esplicita e condizione di numero presente, infine l’eventuale voce generica. Le voci per i soli senza numero non ricevono accessi numerati. Se restano più sezioni alla stessa priorità si scarta l’associazione. Nel caso di via Ferlaino la voce specifica 7/A–7/R della 17 prevale in teoria sulla voce generica della 5. L’estratto non fornisce un accesso che applichi tale eccezione.
3. Per ridurre le posizioni anomale si calcola per sezione la distanza dal centro ottenuto con le mediane delle coordinate est e nord. La soglia ordinaria è il maggiore fra 700 metri e quattro volte la distanza mediana. Dopo esame della dispersione, per 41 sezioni sono stati fissati raggi specifici fra 1,1 e 6,3 km. Le aree rurali includono più nuclei distanti. Questi parametri sono scelte interpretative, esplicitate nel dizionario raggi di codice/indirizzi.py e nelle colonne dist_med_m e soglia_m. Possono escludere vere propaggini.
4. Si segnalano otto gruppi di indirizzi sospetti, fra cui parte di via della Vittoria e di via Murat. I criteri geografici sono nel blocco lontani del codice. Per le strade con almeno cinque candidati si esclude anche il punto distante oltre 300 m dal più vicino sullo stesso odonimo, elevando il limite a 700 m per contrade e località. Infine si eliminano le posizioni con più sezioni concorrenti. Nessuna coordinata viene spostata.
5. Le 21.617 righe accettate corrispondono a 21.516 posizioni distinte. Per il calcolo si mantiene una sola occorrenza per posizione. L’ordine delle esclusioni è descritto nel codice. Se si applicano più criteri rimane l’ultimo motivo di esclusione. La colonna esito fa fede per l’inclusione.

| Esito finale in analisi/civici.csv | Accessi |
|---|---:|
| usato | 21.617 |
| distante_dalla_sezione | 599 |
| senza_associazione | 290 |
| piu_sezioni | 89 |
| isolato_nella_via | 68 |
| gruppo_dubbio | 52 |
| civico_fuori_regola | 20 |
| fuori_comune | 14 |
| coordinata_contesa | 8 |
| Totale | 22.757 |

Il 94,99% degli accessi forniti ha contribuito alla stima, ma solo **912 delle 1.293 voci territoriali** (70,53%) hanno almeno un riscontro trattenuto. Delle altre, 45 hanno soltanto abbinamenti scartati e 336 sono senza un punto assegnato univocamente. Gli accessi inclusi sono 9.169 con nome esatto, 9.460 con normalizzazione, 2.611 con equivalenze proposte e 377 con varianti da verificare. Numeri civici e votanti hanno distribuzioni differenti. Un indirizzo può ospitare molte famiglie o nessun elettore.

## 3. Geometria e copertura

In WGS84 / UTM fuso 33N, EPSG 32633, il modello costruisce un diagramma di Voronoi su tutte le posizioni distinte ammesse. Ciascun punto del territorio prende la sezione del civico più vicino in linea d’aria. Si uniscono le celle della stessa sezione e si ritaglia il risultato sul confine ISTAT non generalizzato. Le scelte di stima sono indipendenti dai voti, dagli iscritti e dalla sede dei seggi. La vicinanza geometrica può attraversare fiumi, ferrovie, dislivelli, lotti e fabbricati. La frammentazione è mantenuta per non eliminare riscontri o inventare continuità.

- **Vista completa** · 77 record con geometrie anche multipartite, per 376 componenti. La superficie è 160,8431 km². Riletti Shapefile e GeoJSON, tutti i record sono validi, non vuoti e senza sovrapposizioni areali o buchi interni. Dopo la conversione in coordinate geografiche la differenza di superficie rispetto alla sagoma comunale è inferiore a 0,001 m². Tutte le posizioni di calcolo ricadono nell’area assegnata. Quest’ultimo controllo è una proprietà attesa del modello.
- **Vista limitata** · Si ritagliano le stesse geometrie sull’unione dei dischi di 150 m attorno alle posizioni, approssimati con 48 lati. Restano 41,7975 km² (25,99%). I restanti 119,0455 km² sono in un livello separato senza attribuzione. Anche le porzioni vicine ai civici restano stime. I 150 m sono una scelta di rappresentazione, non un margine di errore. Nell’HTML le aree lontane appaiono attenuate.
- **Componenti** · dati/geografia/parti_stimate.geojson e analisi/parti.csv identificano ogni parte senza replicare i voti. Sei componenti derivanti dal ritaglio comunale non contengono posizioni proprie e hanno riscontro assente. Altre 192 ne hanno da una a quattro, con riscontro scarso. Con almeno cinque punti, la categoria esteso_oltre_civici indica meno del 25% della parte entro 150 m. Le altre sono indicate come locale. Il giudizio della sezione intera resta distinto.
- **Censimento** · Le sovrapposizioni per 2011 e 2021 riportano m² e percentuali rispetto a entrambe le aree, oltre ai civici utilizzati. In 105 delle 203 unità 2021 con almeno un civico utilizzato compaiono più sezioni elettorali. Attribuire tutta l’unità censuaria a un solo numero perderebbe questa distinzione. La sezione censuaria convenzionale 8888888 è segnalata come fittizia. Il confine 2011 è diverso da quello del 2025. Non si impongono somme del 100% in presenza di superficie esterna.

## 4. Quanto è solida la ricostruzione

L’indicatore supporto misura la disponibilità e la coerenza interna dei riscontri. Non è una probabilità. Le soglie operative favoriscono le zone con più indirizzi, quindi penalizzano le zone rurali e le sezioni costituite da una sola strada.

| Supporto | Sezioni | Regola applicata in ordine |
|---|---:|---|
| Debole | 3 | Meno di 30 posizioni, meno del 25% delle voci coperte, meno del 10% della superficie entro 150 m oppure concordanza col vicino inferiore al 60%. |
| Medio | 48 | Almeno 100 posizioni e tre odonimi, copertura di almeno metà delle voci e della superficie entro 150 m, concordanza col vicino almeno dell’80%. |
| Basso | 26 | Tutti gli altri casi. |

Omettendo di volta in volta una posizione, il punto rimanente più vicino ha la medesima sezione nel 94,14% dei casi. Punti della stessa via condividono la regola di partenza e possono condividere anche l’errore. Per questo la concordanza non costituisce una validazione esterna.

Su 257.345 centri di celle di 25 metri, attribuire la sezione più frequente fra i cinque civici distinti più vicini, anziché prendere il singolo più vicino, modifica l’11,64% delle attribuzioni. La quota è 6,24% entro 150 m e 13,54% oltre. Il confronto usa la distanza esatta ai punti. La lieve differenza rispetto alla copertura vettoriale deriva dalla griglia e dall’approssimazione dei dischi. La quota di superficie interessata non equivale alla quota di elettori.

| Ulteriore prova sullo stesso reticolo | Celle che cambiano sezione | Tra le celle entro 150 m nella stima base |
|---|---:|---:|
| Esclusione delle sole varianti dubbie | 3,53% | 0,98% |
| Esclusione di tutte le equivalenze manuali | 12,02% | 4,18% |
| Recupero dei punti scartati dai filtri spaziali interni, escluse le coordinate contese | 8,93% | 1,88% |

Le prove usano gli stessi punti di partenza e modificano un solo passaggio per volta. Le percentuali non si sommano. Nel confronto esplorativo con OpenStreetMap, 860 dei 13.824 accessi usati e confrontabili distano oltre 100 m dagli assi candidati. Fra i casi da chiarire figurano via Emilio La Scala, via Antonio Cappelli e rione Razionale. La rappresentazione di un asse può essere parziale o riferirsi a un omonimo.

**Priorità di verifica.** Alle sezioni 45, 52 e 56, con supporto debole, si aggiungono 22, 23, 32, 34 e 37, con indice di Jaccard sotto il 60% tra le due ricostruzioni sul reticolo. L’indice misura il rapporto fra celle comuni e unione delle celle della sezione nei due modelli. La priorità media comprende i casi restanti con supporto basso o indice inferiore al 75%. Per la 56 solo 8 voci su 47 hanno un riscontro trattenuto e solo il 2,68% dell’area stimata è entro 150 m da una posizione. Evitare di presentare l’intera superficie meridionale come un dato elettorale osservato.

## 5. Dati e chiavi

- istat identifica il Comune con il testo 079160. versione e sezione identificano la geometria. stato vale stimato. supporto, area_kmq, n_parti, n_civici, n_punti, n_odonimi, n_voci e tot_voci descrivono il supporto e la dimensione. pct_voci, pct_150m e pct_vic sono percentuali di voci coperte, superficie entro 150 m e concordanza col vicino.
- Le cifre finali 1 e 2 indicano primo turno e ballottaggio. elettori è comune ai due turni. votanti, aff, validi e primo sono i votanti, l’affluenza percentuale, i voti validi per il sindaco e il primo classificato. murone, lomoro e bevila contengono i voti. Il prefisso p_ indica percentuali sui rispettivi validi. I campi l01–l14 sono i voti di lista e p_l01–p_l14 le quote su val_liste. Le liste si votano al primo turno. diff_aff indica la variazione dell’affluenza in punti percentuali e diff_ball i voti di Murone meno i voti di Lo Moro al ballottaggio.
- Per aggregare usare i conteggi e ricalcolare i rapporti. Le schede valide per il sindaco e quelle per le liste hanno denominatori diversi. Il voto disgiunto e il voto al solo sindaco rendono scorretto dedurre il risultato di un candidato sommando i voti delle liste collegate.
- Le mappe delle liste usano soglie fisse del 2%, 5%, 10% e 15%. La rappresentazione non descrive il voto individuale o di un edificio.
- Nel registro una riga identifica una sezione per un turno. La 78 non ha geometria o iscritti propri. I suoi 16 e 12 votanti concorrono ai totali. Le stime sono comuni ai due turni per ipotesi e non hanno una data di efficacia ufficiale. Le versioni storiche vanno confrontate verificando prima la corrispondenza delle assegnazioni di civici. Non retrodatare questi poligoni e non ripartire i voti per superficie.

## 6. Attribuzione e aggiornamento

Elaborazione Lamezia Trasparente su fonti del Comune di Lamezia Terme, ISTAT e Agenzia delle Entrate / ISTAT per ANNCSU. Si vedano le [note comunali](https://www.comune.lamezia-terme.cz.it/it/legal_notices), le [condizioni ISTAT](https://www.istat.it/note-legali/) e la [scheda ANNCSU](https://www.dati.gov.it/node/view-dataset/dataset?id=c069fc68-1d79-4eb4-a01f-c78da6bd053f). Mantenere le attribuzioni, indicare le modifiche e verificare eventuali condizioni particolari per ogni originale. Il sottoinsieme diagnostico OpenStreetMap è separato ed è soggetto alla ODbL. La documentazione non implica avallo degli enti.

Per superare lo stato di stima occorrono gli atti e gli allegati cartografici con efficacia alla data del voto oppure una verifica esplicita da parte del Comune. Un elenco di vie confermato può validare l’associazione degli indirizzi senza definire il confine nelle aree prive di accessi. Registrare separatamente questi due livelli di verifica.
