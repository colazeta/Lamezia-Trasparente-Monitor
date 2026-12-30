# Archivio delle sedute · regole e responsabilità

**Edizione 0.3 · 29 dicembre 2026 · proposta da validare.** Il codice può essere collaudato con dati sintetici. Il trattamento di documenti reali resta sospeso in attesa delle verifiche qui indicate. Questo fascicolo copre il nuovo archivio di Consiglio e commissioni. Non certifica gli altri archivi del sito, il Comune o il suo fornitore.

**Situazione documentata.** Il titolare ha indicato nome, Paese e casella di progetto per l’archivio. Sono riportati nell’[informativa per avvisi e richieste](https://lamezia-trasparente.pages.dev/contatti#privacy-archivio). Il recapito serve per richiedere assistenza o esercitare i diritti. La prova della ricezione, la configurazione effettiva dei fornitori e le deleghe restano da documentare. Il modulo G02 qui sotto prepara l’estensione ai futuri documenti. Il [primo lotto](pilota.md) applica G03–G05 a due soli punti. La [console v2](attivazione.md) richiede due decisioni a scadenza, una sul perimetro da acquisire e una per ciascuna copia da diffondere, oltre alla convalida editoriale. Non ci sono autorizzazioni precompilate.

La versione e la data valgono per ciascuna delle schede seguenti. Ogni modifica sostanziale richiede una nuova edizione con autore, motivazione, ambito, data di efficacia e scadenza del riesame. Conservare le approvazioni e i registri compilati in ambiente riservato. In Git mantenere solo regole, modelli vuoti e prove sintetiche.

Fonti e limiti sono approfonditi nell’[audit giuridico](audit.md) e nella [verifica comunale](comune.md). Gli articoli senza altra specificazione si riferiscono al [regolamento (UE) 2016/679](https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=CELEX:02016R0679-20160504).

## Pubblicazione per estratti · 31 dicembre 2026

Per il Consiglio pubblico si può pubblicare un passaggio alla volta nella scheda della seduta. Questa modalità editoriale ha precedenza sulle regole dell’edizione integrale solo per gli estratti qui definiti. L’edizione completa mantiene il proprio percorso di verifica e firma.

1. Usare materiali disponibili per la pubblicazione. Confrontare il passaggio con il testo automatico conservando le parole della fonte nella colonna originale. Verificare che entrambe le versioni riguardino lo stesso intervento, giorno e punto. Per il 19 maggio la fonte testuale è la lettura V9.2 da YouTube. Per il 28 dicembre sono i sottotitoli Facebook con tempi indicativi sul video City One.
2. Pubblicare solo coppie rilette di interesse pubblico, senza riferimenti personali privati, accuse individuali, appelli o voti desunti dal parlato. Omettere nomi dubbi e trattenere entrambe le versioni se una è problematica. Una lacuna non blocca il resto.
3. Gli estratti editoriali definitivi possono stare nei dati pubblici del sito con la normale revisione della modifica e i test. Tenere fuori dal repository audio, bozze, sottotitoli completi e note interne. Non serve una seconda firma per questi testi pubblici.
4. Mostrare la revisione di default, l’originale automatico, il confronto e il minuto del video. Indicare sempre la copertura parziale. Per rettifiche o ritiro aggiornare insieme le due colonne, verificare la pagina pubblicata e riesaminare annualmente la selezione. Non promettere la cancellazione di copie già diffuse.

## Decisioni del titolare · 29 dicembre 2026

Prese dal titolare del progetto per il **testo delle sedute pubbliche del Consiglio** (formato `lt-seduta-1`). Dove una scheda qui sotto dice altro, per quel testo vale questa tabella. Per gli altri documenti dell’archivio non cambia nulla.

| Tema | Decisione | Che cosa resta fermo |
| --- | --- | --- |
| Fonte | Il testo prodotto dal progetto con un modello di trascrizione, eseguito sul computer di chi lavora l’audio | Nessun audio, bozza o copia intermedia in Git, in CI o su servizi remoti. File acquisito lecitamente |
| Chi parla | Si indica, con nome e carica | Solo da prove testuali: la presidenza dà e toglie la parola, l’appello, il verbale, chi ha riletto. Mai dalla voce. Nel dubbio «Voce da riconoscere» |
| Rilettura | La fa la cittadinanza, dopo la pubblicazione, passaggio per passaggio | La pagina dice che il testo è automatico e quanti passaggi sono riletti. I passaggi a rischio di G06 restano fuori finché qualcuno non li legge |
| Durata | Anni. Cinque per impostazione, dieci al massimo | Correzione e ritiro in ogni momento. Riesame annuale, da segnare in G07 |
| Collegamenti | Ogni passaggio sta sotto il suo punto all’ordine del giorno | |
| Voti | Il dettaglio nominale accanto al punto | Solo dalle delibere pubblicate. Mai dal parlato, mai da presenze o gruppi. Esclusi i voti segreti |

La decisione non sostituisce le verifiche di legge. Prima del primo testo reale servono: titolo per usare la registrazione, informativa G02 aggiornata con la nuova durata, G04 e G05 chiusi per questo uso, e una prova di qualità della trascrizione su audio di Lamezia. Il parere di un professionista resta consigliato. La procedura è in [testo-nella-scheda.md](testo-nella-scheda.md).

## G01 · Condizioni per l’attivazione

| Fase | Responsabile da designare | Evidenza da acquisire prima di procedere |
| --- | --- | --- |
| Prima della richiesta | Titolare del progetto | Identità, sede, giurisdizione, recapito privato presidiato, eventuale contitolarità e riparto ex art. 26, valutazione su RPD e rappresentante. Autorizzazione distinta per inviare la bozza. |
| Prima di ricevere dati | Titolare, referente privacy | Registro G03 compilato, esito G04 e G05 per tipologia documentale, limiti contrattuali, piano informativo, canale sicuro. Richiedere copie già minimizzate. |
| Prima di importarli | Custode tecnico autorizzato | Postazione dedicata, disco cifrato, account individuali, custodia delle chiavi separata, niente sincronizzazione o telemetria, test di blocco, cancellazione e recupero. Verificare permessi e istruzioni scritte ex artt. 29 e 32. |
| Prima di diffondere | Responsabile editoriale e titolare | Approvazione della versione esatta secondo G06–G07, informativa effettiva, valutazione del fornitore e dei trasferimenti, ambiente di pubblicazione revocabile, prova di ritiro anche dalle cache. |
| A ogni variazione | Titolare e custode | Registro delle modifiche, rivalutazione dei rischi e scadenze. Un nuovo fornitore, l’aggiunta di audio o il collegamento di nuove banche dati riaprono la valutazione prima dell’uso. |

**Confine dei controlli.** Il software assiste la rilevazione, genera una copia testuale e separa la decisione dal rilascio. Il servizio pubblico opzionale impiega un Worker e uno spazio di distribuzione Cloudflare KV. Lasciare il collegamento disabilitato finché non siano state verificate le condizioni applicabili. Una firma attesta l’integrità rispetto alla chiave di fiducia. Identità e competenza del decisore, liceità, istruzioni agli autorizzati, adeguatezza della postazione e ritiro presso terzi richiedono riscontri esterni al programma. Né l’esito positivo della CI né il merge valgono come approvazione editoriale dei documenti. Il [registro precedente](../human-gate-ledger.md) riguarda, tra l’altro, gli avvisi di convocazione e non si estende alle trascrizioni.

**Verbale di attivazione da compilare fuori dal repository.** Registrare edizione del fascicolo e revisione del software, ambito consentito ed esclusioni, ruoli e deleghe, riferimenti alle evidenze di ciascuna riga, parere del RPD se designato, decisione motivata, data, firma e riesame. Con una verifica aperta sospendere la fase interessata.

## G02 · Informativa dell’archivio per le persone interessate

**Bozza per gli artt. 13 e 14.** Prima dell’uso sostituire i campi tra parentesi quadre, eliminare le ipotesi escluse e pubblicare una versione accessibile. Non indicare il Comune come titolare del progetto indipendente per il solo fatto che detenga gli atti.

> **Chi gestisce l’archivio**
>
> [Identità del titolare, indirizzo e canale privato di contatto]. [Contatti di eventuale rappresentante, contitolari e responsabile della protezione dei dati. Se pertinente, dove consultare il contenuto essenziale dell’accordo di contitolarità.]
>
> **Quali informazioni usiamo e perché**
>
> Ricostruiamo come si formano le decisioni comunali. La fonte è [atto, seduta, data, Comune, eventuale URL istituzionale e indicazione se accessibile al pubblico oppure ottenuto su richiesta]. Possiamo verificare incarichi, interventi, presenze ed esiti documentati. Limitiamo i riferimenti alle persone a quanto necessario per comprendere un atto o attribuire correttamente una dichiarazione. [Specificare dati ricevuti incidentalmente e loro gestione.] Per acquisizione, verifica, eventuale pubblicazione e ricerca interna applichiamo [base giuridica ed eventuale interesse legittimo concreto per ciascuna attività]. La selezione editoriale è umana. Non attribuiamo orientamenti politici, punteggi o giudizi automatici.
>
> **Chi può vedere i dati**
>
> Solo le persone autorizzate accedono ai documenti riservati. I contenuti pubblicati sono consultabili da chiunque e tecnicamente copiabili. La consultazione non conferisce una licenza generale di riuso. [Identificare destinatari o categorie, fornitori, paesi, decisione di adeguatezza o garanzie e modalità per ottenerne copia, oppure specificare l’assenza di trasferimenti verificata.] Le pagine possono essere riprese da terzi anche quando chiediamo ai motori di escluderle dai risultati.
>
> **Conservazione e richieste**
>
> [Indicare le durate o i criteri di G08 effettivamente adottati e la data di riesame della pubblicazione.] Se ci contatti, trattiamo il tuo recapito e gli elementi indispensabili a individuare e risolvere la questione [indicare la base applicabile]. Puoi segnalarci anche un errore senza allegare un documento d’identità. In assenza di informazioni sufficienti potremmo non riuscire a individuare il passaggio, verificare la legittimazione o risponderti. Evita di riportare dati sensibili o di usare spazi pubblici per la segnalazione.
>
> **I tuoi diritti**
>
> Scrivi a [recapito verificato] per chiedere accesso, rettifica, integrazione, limitazione, cancellazione o rimozione dai risultati di ricerca. Valutiamo i presupposti per ciascuna richiesta, inclusa la tutela della libertà d’informazione. Puoi proporre reclamo al [Garante](https://www.garanteprivacy.it/) o all’autorità competente e rivolgerti al giudice. [Se applicabili, specificare portabilità e modalità di revoca del consenso, senza pregiudizio per la liceità del trattamento precedente.]
>
> **Diritto di opposizione**
>
> Per motivi legati alla tua situazione particolare puoi opporti in ogni momento al trattamento fondato sull’art. 6, par. 1, lett. e) o f). Scrivi a [recapito verificato]. Interromperemo quel trattamento salvo motivi legittimi cogenti prevalenti o necessità di accertare, esercitare o difendere un diritto in giudizio.

Consegnare l’informativa alla raccolta diretta. Per dati ottenuti indirettamente, informare entro un termine ragionevole e comunque entro un mese, anticipando alla prima comunicazione all’interessato o ad altro destinatario se precedente. Prima di un nuovo scopo fornire le informazioni ulteriori pertinenti. Segnalare l’opposizione separatamente al più tardi al primo contatto. Conservare prova di versione, canale e data. Motivare per singolo perimetro le eventuali eccezioni dell’art. 14, par. 5, e attuare le relative garanzie. La sola disponibilità di una pagina web non dimostra l’adempimento.

## G03 · Registro delle attività di trattamento del titolare

**Scheda iniziale ai sensi dell’art. 30.** Stato previsto, nessuna autorizzazione implicita. Intestazione comune da compilare nel registro protetto con nome e recapiti del titolare, eventuali contitolari, rappresentante, RPD, referente, data di inizio, ultimo riesame e riferimenti ai contratti. Mantenere il registro scritto anche in formato elettronico e disponibile per l’autorità. [Indicazioni del Garante sul registro](https://www.garanteprivacy.it/registro-delle-attivita-di-trattamento).

| ID e finalità | Persone, dati e fonte | Destinatari previsti | Presupposto da verificare | Scadenza |
| --- | --- | --- | --- | --- |
| T1 · Richiedere documenti e seguire l’istanza | Richiedente, incaricati comunali, recapiti di servizio, protocollo, date ed esito della corrispondenza | Comune, eventuali soggetti coinvolti nel procedimento, incaricati interni | Necessità della gestione della richiesta, art. 6 pertinente. Evitare identità di controinteressati nel monitoraggio. | G08, pratiche |
| T2 · Verificare fonte e integrità | Amministratori e partecipanti. Atti, interventi, eventuali immagini e voci. Possibili terzi citati incidentalmente. Fonte comunale. | Custode e personale espressamente abilitato | Valutazione separata prima della raccolta, inclusi artt. 9 e 10. Escludere le categorie non coperte già a monte. | G08, originali |
| T3 · Selezionare e correggere | Persone di T2, operatori. Estratti, posizioni, etichette di rischio, dati di controllo ed esito editoriale | Revisori autorizzati | Come T2 per i dati della fonte. Giustificare autonomamente la tracciabilità degli operatori. | G08, lavorazioni e decisioni |
| T4 · Rendere consultabili le decisioni | Solo attività istituzionale indispensabile e verificata. Copie testuali, rimandi, eventuali attribuzioni e conteggi | Pubblico mondiale, fornitori autorizzati per il solo livello pubblico | Esame distinto di diffusione, ricerca, aggregazione, durata e diritti di riuso secondo G04 | G08, copie |
| T5 · Gestire diritti e incidenti | Richiedenti, persone coinvolte, autorizzati. Recapito, riferimento al contenuto, scadenze, esito e azioni | Referente, titolare, eventuali responsabili e autorità competenti | Art. 6, par. 1, lett. c), nei limiti degli obblighi applicabili ex artt. 12–22, 32–34. Valutare altre finalità separatamente. | G08, pratiche e incidenti |
| T6 · Servire il sito e prevenire abusi | Visitatori, eventuali indirizzi IP, tempi, percorso e informazioni tecniche del server | Gestore del servizio, eventuali incaricati tecnici | Verificare log effettivi, necessità e bilanciamento autonomo, disciplina dei terminali se pertinente | G08, log |

Per ogni riga allegare le misure di G01 e G05–G10 applicabili e l’elenco effettivo di destinatari, responsabili, subresponsabili, localizzazioni e accessi remoti. Verificare gli accordi ex art. 28 e, per ogni trasferimento extra SEE, identificare paese od organizzazione, strumento del capo V, valutazione e garanzie ulteriori, se necessarie. Documentare le garanzie dell’art. 49, par. 1, secondo comma se invocato. Non è autorizzato alcun trasferimento dei documenti privati. Il servizio di hosting pubblico e i suoi log richiedono un’analisi propria. La registrazione di un riferimento amministrativo del fascicolo non autorizza a includervi nomi di richiedenti o controinteressati.

## G04 · Valutazione del legittimo interesse

Ipotesi di lavoro per un **titolare privato indipendente**. L’art. 6, par. 1, lett. f), non copre l’esecuzione di compiti delle autorità pubbliche. Verificare preliminarmente la liceità dello scopo e le disposizioni che richiedono una base diversa. Metodo delle [linee guida EDPB 1/2024, versione 2.0 del 10 novembre 2026](https://www.edpb.europa.eu/system/files/2026-11/edpb_guidelines_202401_legitimateinterest_v2_en.pdf), §§ 2.1–2.3.

1. **Interesse concreto.** Consentire a un lettore di risalire da un atto a una seduta, comprendere un passaggio istituzionale e verificarne l’attribuzione. Documentare per ciascuna serie la domanda a cui risponde, il beneficiario e l’attualità.
2. **Necessità.** Provare in ordine cronologia anonima, rimando all’atto, estratto senza nome, attribuzione al solo organo e infine attribuzione individuale. Se una soluzione meno invasiva consente la stessa verifica, adottarla. Una registrazione integrale raramente serve per documentare il solo esito.
3. **Bilanciamento.** Un amministratore può ragionevolmente aspettarsi il resoconto contestuale di un intervento in seduta pubblica. Il cambio di pubblico, la ricerca per nome, la permanenza e l’incrocio storico ne ampliano gli effetti. Un cittadino menzionato incidentalmente può subire stigma o conseguenze familiari senza aver preso la parola. Per minori e persone vulnerabili il rischio cresce. Annotare aspettative, impatto, ragioni di prevalenza e garanzie aggiuntive per la versione esaminata.

| Operazione valutata | Esito dell’analisi preliminare |
| --- | --- |
| Verifica puntuale di fonte minimizzata e breve estratto istituzionale | Possibile candidata se necessaria, documentata e limitata nel tempo. Nessuna approvazione generale. |
| Nome in un resoconto o filtro per amministratore | Per il testo delle sedute pubbliche il titolare ha deciso di indicarlo il 29 dicembre 2026, con i limiti della tabella iniziale. Altrove sospeso finché non si dimostrino utilità specifica, delimitazione al mandato, rispetto dell’art. 9 e controllo degli effetti cumulativi. Valutare ciascuna funzione separatamente. |
| Pubblicazione massiva di originali, nomi di terzi, registrazioni, ricerca esterna per persona o inferenze di orientamento | Valutazione negativa per lo scopo indicato. Preferire estratti o dati aggregati adeguatamente protetti. |

I soli obblighi già imposti dalla legge non costituiscono una garanzia aggiuntiva nel bilanciamento. Il legittimo interesse non supera divieti, limiti di riuso, artt. 9–10 o diritti d’autore. Per ogni eccezione invocata annotare norma, fatti e limiti prima del trattamento. La visibilità in aula da sola non risolve la questione. Esito finale, autore, data, documenti considerati e prossima revisione restano da formalizzare.

## G05 · Valutazione d’impatto preliminare

**Perimetro e necessità.** T1–T6 riguardano il solo Comune di Lamezia Terme. La raccolta potrebbe ripetersi per più anni e combinare fonti, voci, interventi, esiti e presenze. Volumi, frequenza, vulnerabilità dei partecipanti e numero delle persone non sono ancora misurati. Prima di accettare ciascun lotto registrare intervallo, quantità, tipologia, frequenza e stima degli interessati. Per il monitoraggio dell’iter di una decisione provare prima i soli atti finali e gli ordini del giorno. Ridurre il lotto ai passaggi per cui le fonti alternative risultano insufficienti.

**Esame ex artt. 35–36.** L’aggregazione longitudinale può rendere ricercabili informazioni delicate su soggetti vulnerabili o consentire inferenze anche senza punteggi. Valutare monitoraggio sistematico, incroci tra archivi, categorie particolari e dati giudiziari, scala e aspettative alla luce dell’[elenco del Garante n. 467/2018](https://www.garanteprivacy.it/web/guest/home/docweb/-/docweb-display/docweb/9058979) e dei [criteri per la DPIA](https://www.garanteprivacy.it/valutazione-d-impatto-della-protezione-dei-dati-dpia-). La combinazione prevista giustifica completare la valutazione prima della raccolta. Non si presume accertata la larga scala né un’esenzione.

**Flusso previsto.** Canale concordato → postazione isolata → originali cifrati e catalogo locale → estrazione e selezione → confronto umano e firma → unica copia testuale ridotta, a scadenza, per il servizio pubblico → visualizzazione e ricerca. Solo l’ultima copia può essere destinata al sito. Le verifiche effettuate con documenti sintetici non attestano la capacità di riconoscere ogni dato personale in materiali reali. L’operatore deve esaminare anche il rischio del canale di consegna, della memoria in uso, delle chiavi e delle copie prodotte dagli strumenti di lettura.

La tabella stima il rischio per le persone. La probabilità esprime la plausibilità prima dei controlli, la gravità il danno ragionevolmente prevedibile. La valutazione residua è condizionata alla prova dell’efficacia. In mancanza di prova mantenere la valutazione iniziale. Non sommare o compensare rischi diversi.

| Evento e danno | Probabilità / gravità iniziali | Misura ed evidenza richiesta | Rischio residuo ipotizzato |
| --- | --- | --- | --- |
| Menzione di minore, salute o accusa deducibile da contesto locale. Stigma o intimidazione. | Alta / alta | Richiesta selettiva, esclusione dei passaggi, prova di reidentificazione incrociando data, luogo e ruolo. Verifica editoriale indipendente. | Alto se persistono indizi. Escludere l’intero elemento. |
| Combinazione di nomi e voti. Inferenza di convinzioni politiche, pressione sulla partecipazione. | Alta / alta | Escludere voti segreti, motivi di assenza, inferenze e classifiche. Verificare anche risultati di filtri combinati, celle piccole e serie storiche. | Alto per serie nominative prive di valutazione specifica. Limitare all’organo. |
| Trascrizione errata o intervento fuori contesto. Danno reputazionale. | Media / alta | Confrontare fonte, pagina o intervallo, carica alla data, eventuali rettifiche. Collaudare revoca e nuova decisione. | Medio per estratto verificato. Escludere attribuzioni incerte. |
| Accesso improprio, esposizione in Git, log o copie di sicurezza. Perdita di riservatezza. | Media / alta | Postazione isolata, cifratura a riposo, chiavi separate, prove con marcatori sintetici su build, log ed export. Controllo degli accessi e simulazione di incidente. | Medio solo su postazione verificata. La cifratura non protegge una sessione compromessa. |
| Perdita della chiave, alterazione o ripristino di vecchie versioni. Impossibilità di correggere o ricomparsa di nominativi. | Media / alta | Testare integrità, blocco della pubblicazione, recupero controllato e rifiuto delle versioni superate. Verificare scadenze dopo il ripristino. | Medio se ritiro e continuità sono provati. |
| Copia estratta da terzi o mancata revoca. Esposizione persistente. | Alta / alta | Non diffondere originali. Verificare risposta HTTP, durata, sostituzione integrale, tempi di propagazione e richieste ai motori. | Alto per dati delicati o identificativi non indispensabili. Ometterli all’origine. |

**Esito aperto.** Il titolare documenta parere del RPD se designato, osservazioni delle persone interessate o dei loro rappresentanti ove opportuno, ragioni di eventuale mancata consultazione, misure provate, rischi residui e decisione per operazione. Nessuna consultazione già effettuata è attestata qui. Se permane un rischio elevato nella configurazione che si intende usare, sospendere e consultare preventivamente l’autorità ai sensi dell’art. 36, oppure ridurre l’ambito e rivalutare prima di procedere. Ripetere l’esame a ogni variazione del rischio e dopo un incidente.

## G06 · Policy editoriale e di oscuramento

1. **Acquisire il minimo.** Verificare canale, ente, seduta, data, organo, natura del documento, integrità, diritti e versione. Tenere distinti avviso, seduta effettiva, verbale approvato, trascrizione tecnica, elaborazione automatica e ricostruzione editoriale. Una convocazione non dimostra lo svolgimento. Il mancato reperimento non prova un’omissione.
2. **Esaminare tutto il periodo pertinente.** Considerare anche le finestre riservate all’interno di sedute pubbliche. Se non sono separabili con certezza, respingere il documento. Se il Comune invia dati eccedenti, isolarli, interrompere la lavorazione e concordare una copia ridotta o la cancellazione. Non conservarli in attesa di una possibile utilità.
3. **Oscurare per significato.** Applicare la matrice sotto anche a titoli, riferimenti, attribuzioni, etichette, collegamenti e combinazioni tra schede. Rimuovere il passaggio completo quando lasciare la sola qualifica consente di risalire al soggetto. Non usare iniziali, pseudonimi stabili o codici derivati da nomi. Annotare posizione e motivo in area riservata.
4. **Rigenerare e ricontrollare.** Produrre solo testo nuovo e campi pubblici ammessi. Escludere file di partenza, nomi dei file, livelli OCR, revisioni, miniature, proprietà, annotazioni, metadati audiovisivi e allegati. Provare copia e incolla, lettura del payload effettivo, ricerca di frammenti esclusi e ricostruzione da altri dati disponibili. Una copertura grafica o un filtro CSS lascia recuperabile il contenuto. Non inviare materiali a motori di ricerca, modelli di IA, servizi di traduzione, OCR o trascrizione remoti.
5. **Verificare il significato residuo.** Confrontare l’estratto con la fonte, conservare contesto e negazioni, distinguere presa di parola, proposta, impegno, voto ed esecuzione. Rispettare rettifiche e repliche. Conteggi limitati alle sedute documentate, copertura e denominatore espliciti. Nessuna assenza dedotta da un dato mancante.
6. **Decidere sulla copia esatta.** Un revisore autorizzato conferma attribuzione, pertinenza, rispetto dei diritti, utilità, esito delle verifiche e durata. Richiedere seconda lettura indipendente prima di ammettere un’attribuzione nominativa. È una misura organizzativa. Nel testo delle sedute la sostituiscono la doppia formula della presidenza e la rilettura pubblica, decise il 29 dicembre 2026. Se la decisione è incompleta o l’informazione ambigua, sospendere. Ogni modifica sostanziale apre una nuova decisione.

| Contenuto | Decisione predefinita |
| --- | --- |
| Attività nell’esercizio del mandato | Valutare l’estratto indispensabile. Confermare carica e contesto alla data della seduta. |
| Vita privata dell’amministratore | Espungere, inclusi recapiti, familiari e motivi personali dell’assenza. |
| Cittadini e terzi | Omettere identità e indizi indiretti. Se il contesto identifica ancora la persona, escludere l’estratto. |
| Categorie particolari ex art. 9 | Bloccare. Non fare affidamento sull’art. 6 da solo. Verificare anche eventuali divieti nazionali di diffusione. |
| Reati, condanne e misure connesse ex art. 10 | Bloccare. Verificare autorità, norma abilitante e garanzie già per il trattamento riservato. |
| Minori | Escludere dati diretti, scuola, riferimenti familiari e circostanze identificanti. |
| Accuse, controversie e informazioni non verificate | Sospendere. Evitare anche sintesi che ne riproducano il contenuto lesivo. |
| Sedute o segmenti riservati, voto segreto, regime ignoto | Escludere. Non sostituire le parti mancanti con deduzioni. |

## G07 · Registro delle decisioni editoriali

Tenere un evento per proposta, rifiuto, sospensione, approvazione, rinnovo, correzione, ritiro e cancellazione. Distinguere la decisione dal suo effettivo recepimento sul sito. Collegare al registro tecnico una scheda riservata per i campi organizzativi che il programma non acquisisce. Non registrare mai il testo escluso nel verbale della decisione.

| Gruppo | Campi da compilare o collegare |
| --- | --- |
| Identificazione | ID evento, evento precedente, istante con fuso, operatore e ruolo, eventuale secondo revisore |
| Fonte | ID seduta e documento, origine, data e versione, impronta riservata, pagina o intervallo se disponibile |
| Verifiche | Categoria, versione delle regole, riferimenti agli oscuramenti, esito del confronto, regime della seduta, attribuzione, contesto e rischio residuo |
| Giustificazione | Scopo, base, eventuali condizioni aggiuntive, riferimento a LIA e DPIA, prova informativa o eccezione, licenza e ambito di riuso |
| Dispositivo | Esito e motivazione sintetica, impronta della copia, usi consentiti separatamente per visione, ricerca, aggregazione ed eventuale indicizzazione, data limite, firma |
| Esecuzione | Versione distribuita, data, canali verificati, esito rimozione o rettifica, destinatari avvisati, attività pendenti e data di controllo |

L’archivio parte senza decisioni su documenti reali. Vietati esempi che sembrino deliberazioni o autorizzazioni già rese. Usare codici di motivazione e rinvii al fascicolo, evitando nei log dati personali, segreti e nomi dei file. Anche un’impronta o un ID collegabile resta protetto.

## G08 · Conservazione e cancellazione

**Massimi progettuali proposti**, da abbreviare quando cessa la necessità o la fonte impone limiti più stretti. Nessuno di questi intervalli costituisce un termine legale generale. Registrare la prima data utile di cancellazione. Una scadenza logica e la rimozione fisica delle copie sono controlli diversi.

| Elemento | Limite ordinario | Azione e prova |
| --- | --- | --- |
| Consegna e area di ingresso | Solo per la verifica e l’importazione necessaria | Riscontrare l’integrità. Eliminare copie di passaggio, anche da posta, scaricamenti e cestino, appena possibile. |
| Originali e lavorazioni private | Entro 90 giorni dalla ricezione. Se l’importazione avviene dopo, ridurre i giorni residui o rinunciare al caricamento. | Eliminare file, chiave del documento, segmenti, bozze, posizioni e collegamenti. Verificare assenza di residui e file orfani. |
| Approvazione e visibilità dei contenuti | Entro 90 giorni e comunque entro la scadenza della fonte | Riesaminare alla rettifica dell’atto o al venir meno dell’interesse. Nessun rinnovo tacito della decisione. |
| Testo di una seduta pubblica (`lt-seduta-1`) | Cinque anni dalla firma, dieci al massimo. Decisione del 29 dicembre 2026 | Riesame annuale. Ogni correzione è una nuova firma. Ritiro con `publish-session-edition.mjs --withdraw`. |
| Edizione pubblica firmata | Al massimo 24 ore e mai oltre il termine più breve tra i contenuti inclusi | Rigenerare e sostituire integralmente oppure interrompere la visibilità. Impostare anche la scadenza nello spazio di distribuzione ed eliminare i file di passaggio. |
| Richieste e gestione dei diritti | Entro 365 giorni dall’ultimo cambio di stato per le richieste al Comune e dalla registrazione per le altre pratiche | Chiudere prima se possibile. Eliminare subito eventuali elementi identificativi divenuti inutili. Riesaminare separatamente le pratiche aperte. |
| Registro decisioni ed eventi tecnici privati | Entro 365 giorni per evento | Conservare soltanto la prova minima dell’operazione, poi cancellare. |
| Incidenti e log del fornitore | Per gli incidenti fissare il termine motivato in sede di apertura e riesaminare alla chiusura. Per i log definire il minimo tecnico con il fornitore prima dell’attivazione. | Documentare necessità, destinatari, ubicazione, configurazione di cancellazione e risultato del controllo. Escludere contenuti e chiavi dai log. |

**Operazioni del custode.** Programmare localmente il comando di pulizia almeno una volta al giorno e prima di ogni esportazione. Verificare l’esito, gli errori e l’effettiva rimozione. Il repository non installa attività pianificate sulla postazione. Quando l’esecuzione manca o fallisce, bloccare i rilasci e correggere il problema. Se una conservazione ulteriore è imposta da una norma o da un contenzioso concreto, delimitare e documentare prima della scadenza oggetto, presupposto, accessi e termine. Tenere l’eventuale fascicolo separato e fuori dal circuito di pubblicazione.

**Misure tecniche e limiti.** Il catalogo SQLite è aperto in memoria e cifrato su disco con AES-GCM. Gli originali hanno chiavi distinte. La chiave privata di firma Ed25519 va custodita separatamente. La protezione a riposo non copre la memoria in uso, la cronologia del terminale, i file temporanei esterni o un dispositivo già compromesso. Usare disco e memoria di scambio protetti, disabilitare registrazioni di sessione, anteprime, indicizzazione locale, sincronizzazione e salvataggi automatici. Evitare argomenti della riga di comando contenenti dati personali.

Non creare copie di sicurezza degli originali per impostazione predefinita. Valutare e provare il recupero da fonte autorizzata. Se ciò non assicura la disponibilità necessaria, predisporre prima del trattamento un piano cifrato e isolato con durata compatibile, chiavi separate e prova di ripristino. Applicare le revoche e cancellazioni anche ai ripristini prima di ogni accesso. Considerare snapshot e copie delle chiavi. La semplice cancellazione di un file non garantisce la bonifica fisica di un supporto.

## G09 · Rettifica, opposizione, rimozione e deindicizzazione

1. **Ricezione.** Usare il canale riservato indicato in G02. Registrare data, tipo di richiesta, riferimenti minimi, termine e incaricato. Separare le istanze GDPR dalle richieste di accesso civico rivolte al Comune. Se l’identità suscita ragionevoli dubbi, chiedere solo gli elementi ulteriori necessari. Non esigere un documento come regola generale.
2. **Tutela immediata.** Valutare la sospensione cautelativa, in particolare per minori, attribuzioni contestate o possibili dati delicati. Verificare i presupposti dell’art. 18 e informare l’interessato prima di revocare la limitazione. Aprire anche G10 se emerge una possibile violazione.
3. **Istruttoria.** Verificare fonte, versioni, rimandi e tutte le copie. Proteggere i diritti di terzi nel fornire accesso. Per opposizione applicare il criterio dell’art. 21, par. 1. Per cancellazione verificare art. 17 e relative eccezioni. Distinguere la correzione della ricostruzione dalla rettifica dell’atto comunale, che compete all’ente. Richiedere chiarimenti al Comune solo quando necessario e con presupposto adeguato.
4. **Ritiro.** Revocare l’elemento nel registro locale, riesaminare le dipendenze, rigenerare l’intera edizione e sostituire o eliminare quella distribuita. Se la nuova edizione non è pronta, sospendere il canale. Per una rettifica approvare separatamente la nuova versione. Non reinserire il dato contestato nella nota di correzione.
5. **Verifica.** Controllare endpoint, elenco, testo, ricerca, profilo istituzionale, conteggi, rimandi, finestre aperte e copie sotto il proprio controllo. Verificare da più punti e registrare ora, versione ed esito. Se è abilitato Cloudflare Workers KV, la [propagazione tra località](https://developers.cloudflare.com/kv/concepts/how-kv-works/) può richiedere 60 secondi o più, anche con risposte HTTP `no-store`. Per urgenze bloccare anche il percorso pubblico a livello del servizio e confermare la disattivazione. La sola revoca locale non ritira una copia già distribuita.
6. **Destinatari e motori.** Comunicare rettifica, cancellazione o limitazione ai destinatari ex art. 19, salvo impossibilità o sforzo sproporzionato documentati. Indicarli all’interessato se richiesto. Per dati resi pubblici da cancellare adottare le misure ragionevoli ex art. 17, par. 2, anche per collegamenti e repliche. Inoltrare richieste mirate di aggiornamento o deindicizzazione ai motori e verificare l’esito. Annotare copie non controllabili e nuovi controlli. La direttiva `noindex` non impedisce la copia e non cancella contenuti già scaricati.
7. **Riscontro.** Rispondere senza ritardo ingiustificato, al più tardi entro **un mese** dal ricevimento. Per complessità o numero di richieste, se necessario, prorogare di altri due mesi comunicando motivi e proroga entro il primo mese. In caso di mancato accoglimento motivare senza ritardo e comunque entro un mese, indicando reclamo e ricorso giurisdizionale. Conservare solo prova minima della gestione.

## G10 · Gestione degli incidenti

**Attivazione.** Smarrimento di un dispositivo, pubblicazione indebita, errore di destinatario, accesso non autorizzato, alterazione, perdita o indisponibilità di dati richiedono una valutazione immediata. Il referente avvisa il titolare e il RPD se designato. Un responsabile del trattamento informa il titolare senza ingiustificato ritardo dalla conoscenza della violazione.

| Fase | Azione |
| --- | --- |
| Contenere | Isolare la postazione, interrompere acquisizioni e rilasci, bloccare l’endpoint ed eliminare la copia coinvolta. Revocare credenziali compromesse, sostituire le chiavi e la chiave pubblica di fiducia se necessario. |
| Delimitare | Documentare primo allarme e momento di conoscenza, categorie e quantità approssimative di persone e registrazioni, possibili destinatari, durata, conseguenze e misure. Conservare prove minime protette, senza replicare il contenuto. |
| Se è coinvolto Git | Sospendere la distribuzione, coinvolgere il gestore del repository e il fornitore tramite canale riservato. Controllare storia, fork, PR, log, artefatti, build e anteprime. La cancellazione dal ramo corrente non elimina lo storico. Coordinare eventuale bonifica straordinaria e verifica delle copie. |
| Notificare | Il titolare valuta il rischio per le persone. Salvo rischio improbabile, notificare all’autorità competente senza ingiustificato ritardo e, ove possibile, entro **72 ore dalla conoscenza**. Motivare il ritardo, fornire fatti disponibili, contatto, conseguenze e rimedi, integrando tempestivamente se necessario. |
| Informare | Se il rischio è elevato, comunicare senza ingiustificato ritardo anche agli interessati, in linguaggio chiaro, con contatto, conseguenze, rimedi e precauzioni. Verificare e documentare eventuali condizioni dell’art. 34, par. 3. |
| Ripristinare | Verificare l’eliminazione della causa con una prova su dati sintetici, riesaminare G04–G05 e riattivare solo su decisione documentata del titolare. Registrare ogni violazione, anche quando si decide motivatamente di non notificarla. |

Riferimento operativo per l’Italia [Violazioni di dati personali e procedura di notifica del Garante](https://www.garanteprivacy.it/data-breach). L’autorità competente va accertata in base alla situazione del titolare.

## Verifica periodica

Prima dell’attivazione e almeno a ogni modifica sostanziale simulare con marcatori esclusivamente sintetici una consegna eccedente, un oscuramento incompleto, una firma errata, la revoca di un elemento collegato, la perdita di una chiave e il ripristino. Il titolare conserva data, versione, responsabile della prova, esito atteso e osservato, tempi di ritiro, verifiche mancanti e data di chiusura delle anomalie. La simulazione non deve generare notifiche reali né invii al Comune.
