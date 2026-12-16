# Presìdi comunali di Lamezia Terme

La pagina [Presìdi comunali](https://lamezia-trasparente.pages.dev/presidi/) adatta le 59 schede della revisione scientifica v0.4 di *La responsabilità degli enti locali nel contrasto alla criminalità organizzata*, §§ 9–10. Conserva i codici del repertorio. Le 18 funzioni sono ambiti di osservazione, non l’organigramma del Comune. Il repertorio è un metodo di ricerca e non esaurisce le funzioni né sostituisce le fonti del diritto.

## Dal potere al riscontro

1. Individuare la decisione che apre l’accesso a un bene, un mercato, un titolo o un vantaggio. Verificare chi può incidervi, con quali margini di scelta e a quali condizioni.
2. Ricostruire il meccanismo che può rendere vulnerabile la decisione. Specificare il controllo atteso, l’unità osservata, il momento della verifica e la fonte pertinente.
3. Separare ciò che emerge dagli atti, ciò che sarebbe dovuto nel caso concreto, le scelte facoltative e il seguito di cui si può chiedere conto. Un'indicazione di miglioramento non crea un obbligo normativo.
4. Mettere alla prova il segnale con spiegazioni concorrenti. Per esempio, un avvio anteriore alla stipula richiede di verificare le date, il titolo per l’esecuzione anticipata e la motivazione. Il solo ordine delle date non determina l’esito.
5. Individuare ufficio, risposta possibile e documento di chiusura. Un atto successivo alla segnalazione non dimostra da sé il superamento del problema.

Nel percorso `artifacts/lamezia-trasparente/src/lib/presidi/`, `repertorio.json` descrive ciascun punto, `riscontri.ts` esemplifica le evidenze interne senza acquisirle e `documenti.json` collega schede e documenti pubblici. Una pagina di competenze prova l’attribuzione descritta. Un bando documenta una regola o un’intenzione. Servono altri elementi per verificarne l’esecuzione. Per ogni fonte mantenere URL puntuale, data dell’atto se nota, data di osservazione, fatto e limite. Se una copia storica non è più accessibile, segnalarlo e cercare una nuova fonte conservando la precedente. Per i rilievi delle autorità e le criticità organizzative riportare anche la verifica ancora aperta.

Il parametro `?scheda=APP-09` mostra la rotazione. La delibera [ANAC 335/2025, pp. 13–14](https://www.anticorruzione.it/documents/91439/279767323/Delibera%2Bn.%2B335%2Bdel%2B23%2Bluglio%2B2025.pdf/ad6a7e36-2935-d5e6-b0df-9c9d5c9fcb8d?t=1758105043603#page=13) riguarda specifici affidamenti di servizi legali nel regime previgente. L’avviso e l’elenco successivi consentono di seguire la procedura. Restano da verificare il riscontro all’Autorità e gli affidamenti effettivi. Le ricorrenze aggregate della stessa scheda riguardano un campione diverso e non confermano quel rilievo.

## Usare l’osservatorio

Il [quadro](https://lamezia-trasparente.pages.dev/presidi/) conta ciascuna scheda una volta. **Casi osservati** richiede almeno un passaggio riscontrato o da chiarire. **Altre fonti** raccoglie le schede sostenute solo da regole, dichiarazioni, atti, indicatori o verifiche ancora senza dati sufficienti. **Da documentare** e **Solo interne** separano le lacune di copertura pubblica dai controlli che richiedono dati interni. La descrizione di una competenza prova l’attribuzione e lascia aperta la verifica di ciò che è stato fatto.

- In [Casi](https://lamezia-trasparente.pages.dev/presidi/?vista=casi) ogni riga corrisponde a una domanda su una singola unità. Si può cercare per CIG, CUP, atto o tema, filtrare per scheda ed esito, esportare le righe filtrate e seguire nel tempo lo stesso caso da un collegamento diretto. La cronologia distingue le date dei fatti dalla consultazione. Da una verifica si raggiungono le altre sullo stesso identificativo e unità.
- Nella mappa si sceglie una funzione oppure il numero della scheda. I sei percorsi di `osservatorio.ts` collegano le verifiche sugli appalti, sul riuso, sull’urbanistica, sui contributi, sui servizi pubblici e sulla prevenzione. Per esempio, nel [ciclo di un appalto](https://lamezia-trasparente.pages.dev/presidi/?vista=schede&percorso=contratto) occorre prima stabilire quali tappe riguardino lo stesso contratto. La sequenza non collega automaticamente pratiche diverse.
- In **Schede** si combinano funzione, natura, tipo di riscontro e ricerca testuale. Il CSV comprende le sole schede filtrate, con limiti, fonti e domanda da rivolgere al Comune. Il collegamento copiato dalla singola scheda è stabile. Il testo cercato resta fuori dall’indirizzo.
- **Salvate** conserva nel browser soltanto i codici scelti. La pagina mostra le schede correnti e offre il filtro per le variazioni dell’ultima edizione. Non c’è sincronizzazione fra dispositivi.
- Nei casi pubblici previsti da `richieste.ts` si può aprire il generatore di accesso civico. Occorre scegliere esplicitamente la traccia e, per la singola procedura, inserire un CIG valido nel formato. Il formato non conferma l’esistenza del contratto. Verificare oggetto, ufficio, data, eventuale disponibilità online e limiti di accesso prima di usare la bozza. Nessun invio automatico. I controlli interni restano esclusi dalle tracce.
- In [Fonti e novità](https://lamezia-trasparente.pages.dev/presidi/?vista=fonti) si confrontano le edizioni, si filtrano le rubriche e si cercano gli atti. Il conteggio dei riferimenti puntuali può superare quello degli URL distinti per scheda, ad esempio per due pagine diverse dello stesso PDF.

### Amministrazione di riferimento

L’apertura mostra i passaggi del mandato Murone, dalla proclamazione del 12 giugno 2025. Il giorno del subentro resta sospeso in assenza di orari. Le date in `periodi.ts` provengono dal [Consiglio n. 57/2025, p. 2](https://trasparenza.tinnvision.cloud/traspamm/documenti/view/00301390795/2025/2359/DOC_2025_2359_delibera_di_Consiglio_Comunale__n._57_del_28-07-2025.pdf#page=2), dal [Consiglio n. 1/2021, p. 2](https://trasparenza.tinnservice.com/traspamm/documenti/view/00301390795/2021/1561/DOC_2021_1561_AttoPubblicato_2021_2_1.pdf#page=2), dalla [relazione di fine mandato, p. 7](https://trasparenza.tinnvision.cloud/traspamm/documenti/view/00301390795/2025/139/DOC_2025_139_Relazione_Fine_mandato_Lamezia_Terme_signed-signed_1_signed_Marcato.pdf#page=7) e dalla [risposta alla Camera 4-04204](https://documenti.camera.it/leg19/resoconti/assemblea/html/sed0458/leg.19.sed0458.allegato_b.pdf#page=26). Il calendario distingue anche le gestioni commissariali. L’etichetta è temporale e non attribuisce responsabilità personali o politiche.

| Vista | Verifiche al 13 dicembre 2026 | Criterio |
|---|---:|---|
| [Attuale](https://lamezia-trasparente.pages.dev/presidi/?vista=casi) | 39 | Di queste, [16 su pratiche ereditate](https://lamezia-trasparente.pages.dev/presidi/?vista=casi&origine=precedente) hanno almeno un precedente documentato in un’altra gestione. |
| [Precedenti](https://lamezia-trasparente.pages.dev/presidi/?vista=casi&mandato=precedenti) | 22 | Ogni riga riporta la gestione ricavabile dalla data del passaggio. |
| [Non attribuibili](https://lamezia-trasparente.pages.dev/presidi/?vista=casi&mandato=incerti) | 31 | 29 aggregati ReGiS senza date dei singoli pagamenti e due attività senza data certa. |
| [Tutti](https://lamezia-trasparente.pages.dev/presidi/?vista=casi&mandato=tutti) | 92 | Archivio complessivo. Una pratica può generare più domande. |

Per ogni domanda, `fatti*.ts` indica la data del fatto o il periodo oggetto del controllo, lasciando `evento` nullo in caso di incertezza. `attribuzione.ts` esplicita il criterio in `tempo`. Un aggiornamento del portale non sposta un fatto nel mandato corrente. Per il CIG B43A3A975A l’avvio di gennaio 2025 è storico, la variante di ottobre e la certificazione di marzo 2026 sono attuali. Per la delibera ANAC 335/2025, la proroga del 22 marzo 2024 richiamata a pagina 2 appartiene alla gestione precedente. La richiesta dell’Autorità del luglio 2025 apre una verifica sul seguito nel mandato attuale. L’assenza di una risposta nel campione lascia la verifica aperta.

La prima traccia pubblica reperita può essere successiva all’inizio della pratica. Il filtro sulle pratiche ereditate richiede un riscontro anteriore associato alla stessa pratica. `originiContratti.ts` incrocia gli estremi per CIG negli estratti ANAC, Albo e portali di gara già acquisiti (25 CIG alla prima lettura). `originiPnrr.ts` rimanda alle pagine di 13 PDF comunali per 29 CUP, inclusi 16 nel provvedimento commissariale PINQuA n. 92/2021. La [registrazione OpenCUP](https://www.opencup.gov.it/) è una traccia anagrafica distinta. Per l’aggiornamento, ricontrollare corrispondenza, pagine e impronte SHA-256 dei PDF originali. La build non rileva da sola una sostituzione a URL invariato. Si usano identificativi pubblici, date, rinvii e sintesi necessari alla verifica civica. Evitare la ripubblicazione dei fascicoli e dei dati di persone coinvolte.

Il selettore conserva il repertorio di 59 schede. Le 37 griglie di pubblicazione descrivono la copertura del portale. Le verifiche, gli atti, le misure e gli esiti formali hanno perimetri distinti. Le misure annuali degli affidamenti si ricalcolano sull’insieme pertinente, separando i due segmenti del 2025 prima di contare ricorrenze e concentrazioni. I gruppi formali misti restano solo nella vista complessiva. In `presidi.json` leggere `prove[].casi[].tempo`, `documenti[].ambito` e `mandati.ambiti` per ricostruire la selezione.

`presidi:registra` aggiorna anche `storicoMandati.json`, con una serie per ciascun ambito e data di subentro. Prima di ogni ciclo verificare gli avvicendamenti. In caso di nuova amministrazione aggiungere la fonte e il periodo più recente in `periodi.ts`, aggiornare `inizioMandato`, verificare i casi a cavallo, rigenerare e collaudare i dati. Il nuovo confronto parte da una prima lettura autonoma. Conservare le serie precedenti.

## Quattro livelli di osservazione

| Livello | Fonte e unità | Aggiornamento e limite |
| --- | --- | --- |
| Disponibilità | [Amministrazione trasparente](https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/trasparenza), righe o schede nella griglia identificata dal portale | Acquisizione periodica delle sole consistenze. Una griglia può avere testo, allegati o rinvii esterni anche se espone zero risultati. Un saldo invariato può nascondere sostituzioni. |
| Descrizione | Archivi pubblici del progetto su ANAC, Albo, PNRR, obiettivi e beni confiscati, oltre alle fonti comunali puntuali | A ogni build si ricalcolano gli indicatori sulle edizioni disponibili. Le date delle singole fonti prevalgono sulla data di generazione. Le letture dei documenti sono curate separatamente. |
| Riscontro fattuale | Regola e unità identificata in `prove`, con atti datati, criterio, limiti e passo successivo | Il ricalcolo a ogni build confronta i dati pubblici disponibili. Alcune date provengono dalla lettura puntuale dello stesso atto. Non tutte le fonti sono indipendenti. |
| Valutazione | Singolo requisito per fascicolo o per ente e periodo, con perimetro enumerato | Solo dopo doppia lettura. Le revisioni si aggiungono in sequenza in `registro.ts`. Un registro vuoto non consente di stimare quanti siano gli adempimenti o gli inadempimenti. |

In `quadro.ts` una lacuna riguarda la copertura dell’osservatorio, anche se la rubrica è popolata. Le verifiche esclusivamente interne o riservate sono separate. Le categorie possono sovrapporsi. Un atto pubblicato e un segnale quantitativo non equivalgono a un controllo realizzato. Non si calcola una graduatoria di rischio, non si inferiscono infiltrazioni o responsabilità individuali.

### Verifiche per caso

**Riscontrato** riguarda soltanto il passaggio descritto. **Da chiarire** segnala una differenza da riconciliare o una circostanza da approfondire. **Dati insufficienti** mantiene visibili anche le domande ancora senza risposta. Il 13 dicembre 2026 la prima rilevazione comprende 19 controlli su 17 schede e 92 coppie controllo-unità, di cui 48 con riscontro, 8 da chiarire e 36 con dati insufficienti. Il campione varia per domanda. Non sommare le righe per stimare il numero di procedure distinte o la quota di adempimenti.

| Modulo | Come ripetere il confronto | Limite da rispettare |
| --- | --- | --- |
| `fattiContratti.ts` | Per CIG si leggono le date di stipula e avvio, ultimazione e certificazione, varianti, aggiudicazione, subappalto, regolare esecuzione e liquidazione. A seconda della domanda si usano fasi ANAC, indice e atti pubblici dell’Albo, TuttoGare o atti della stazione delegata. | I dati possono riflettere registri diversi. Per [8043231C2F](https://lamezia-trasparente.pages.dev/presidi/?scheda=APP-03&prova=anac-varianti&caso=8043231C2F) leggere la pagina 2 del PDF. La data ANAC corrisponde al registro generale. Per un avvio anticipato cercare il verbale e la motivazione. |
| `fattiPnrr.ts` | Incrociare CUP univoco e attuatore con l’estratto dei pagamenti ReGiS. Per gli stati di avanzamento leggere il dispositivo delle determine di liquidazione. Verificare anche la corrispondenza fra CUP di determina e relazione. | Importo aggregato, liquidazione e pagamento della singola spesa sono fatti distinti. Un codice discordante richiede riesame prima di attribuire il rendiconto a un progetto. |
| `fattiBeni.ts` | Collegare sito pilota, CUP e singolo lotto di lavori. Confrontare fine contratto ANAC e comunicazione istituzionale. Cercare fonti datate del gestore o dell’ente erogatore. | Registrare in `supports` la forma `attività svolta il AAAA-MM-GG` solo se la fonte documenta quel giorno di svolgimento successivo alla comunicazione. La presenza di una sede o di un avviso non prova l’attività. |
| `fattiInventario.ts` | `inventario.py` consulta la rubrica 4893 e i dettagli pubblici. Verifica stato, identificativo, titolo e date, conserva solo i metadati indispensabili e raggruppa le registrazioni per mese di riferimento. | Il numero di registrazioni non misura i beni. Verificare il contenuto degli allegati e possibili rinvii. Se la pagina è incompleta o il formato cambia, conservare l’ultima acquisizione valida con la data originaria e segnalare l’errore. |
| `fattiGoverno.ts` | Trascrivere dai PDF pubblicabili le date e le pagine dei pareri, con impronta SHA-256, organo, anno e numero. Verificare anche la pubblicazione del piano e la decisione sulla partecipata. | Una nuova copia richiede nuova lettura. Non si validano le firme. Un ripiano deliberato richiede un riscontro distinto del versamento. |
| `fattiSeguiti.ts` | Per ogni fonte in `documenti.json` specificare `livello`. Per collegare il seguito serve un documento pertinente e datato, con `tipo` uguale a `documento`, `livello` uguale ad `atto` e `passaggio` esplicito scelto dopo lettura. | Sono distinti la risposta trasmessa ad ANAC (`risposta-anac-335`), la mappa del piano approvato (`mappa-piao-2026`), il registro oscurato del primo semestre (`registro-2026-1`) e il campione dei controlli (`campione-fine-mandato-2025`). Una citazione o un totale della griglia non chiudono il seguito. |

Il validatore `verifiche.ts` rifiuta riferimenti futuri, collegamenti non ammessi, controlli o unità duplicati e riscontri basati sulla sola consultazione. Prima di ampliare il campione controllare anche la pertinenza delle fonti e la pubblicabilità dei metadati. I documenti completi restano nelle sedi di provenienza o negli archivi già soggetti alle regole di pubblicazione del progetto.

### Serie e perimetri

- `scripts/presidi/rileva.py` controlla menu, dominio, percorso, marcatori e paginazione. Due richieste simultanee al massimo. Salva solo il totale in `serie.json`, con chiave rubrica e giorno di Roma. Lettura fallita, pagina ambigua o azzeramento generalizzato danno `null`. Un errore non cancella una lettura valida dello stesso giorno. La differenza confronta le ultime due date valide. La prima lettura non ha variazione. Se cambia la definizione della griglia, interrompere il confronto e documentare la discontinuità prima di aggiornare il perimetro.
- `appalti.ts` incrocia CIG della stazione appaltante comunale, aggiudicazioni datate concordanti, fasi e indice fornitori. Le serie annuali comprendono fino a tre anni con copertura variabile. Per quota dei primi cinque, HHI, ricorrenze e addensamenti si usano solo affidamenti diretti a un operatore identificabile, un lotto osservato, CPV principale 50–99 e importo aggiudicato positivo inferiore a 100.000 euro. È una fascia descrittiva. Servono più di cinque operatori. Il precedente deve essere in data anteriore nello stesso anno e divisione CPV. L’addensamento usa il codice completo e il trimestre solare. Le chiavi degli operatori non sono esportate. Dati [ANAC](https://dati.anticorruzione.it/) rielaborati su licenza [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- L’estratto dei contratti dell’Albo è distinto dalla finestra corrente. Le fasi PNRR sono classificate per titolo degli allegati e includono progetti in corso. I siti di riuso non sono unità catastali. La copertura dell’estrazione degli obiettivi riguarda il lavoro dell’osservatorio. Ogni misura reca fonte, periodo, unità e limiti propri.
- Per gli atti puntuali usare solo informazioni pubbliche pertinenti, brevi sintesi e collegamenti istituzionali. Niente copie integrali, elenchi di persone, dati di beneficiari, segnalanti, comunicazioni UIF, istruttorie antimafia o atti riservati. L’accessibilità online non autorizza ogni riuso. Non inserire mai informazioni protette nel repository, neppure nei test o nella cronologia.

### Cosa cambia tra due rilevazioni

La prima estensione delle rubriche da 23 a 37 usa `rileva.py --estendi`. Il comando verifica le nuove griglie insieme a una griglia di controllo, mantiene le vecchie letture e non attribuisce valori retroattivi. Una volta migrata la serie, usare il comando ordinario su tutte le rubriche. Se la rete impedisce la lettura, documentare l’errore ed evitare di presentare la vecchia misura come corrente.

In `approfondimenti.ts` i titoli degli atti dell’Albo forniscono indizi sulla nomina del RUP e sulle perizie. Per i pagamenti PNRR si cercano atti con CUP univoco e un CIG interpretabile e si verifica l’abbinamento nell’estratto ANAC. Un mancato abbinamento può dipendere dalla copertura dell’estratto. L’opzione di rinnovo in un avviso non prova il rinnovo. Per i CIG e le relative annualità consultare i denominatori mostrati in scheda. Nessuno di questi confronti assegna una valutazione.

`presidi:registra` rigenera l’edizione, salva in `storico.json` solo i cambiamenti del giorno di Roma e ricostruisce i dati pubblici. Rilanciare il comando nello stesso giorno aggiorna quella data. La prima osservazione non ha un confronto. Le rilevazioni deliberate senza variazioni mantengono la data. La build ordinaria può mostrare differenze sul giorno corrente ma non scrive lo storico. Dopo aver verificato il perimetro, includere lo storico nel ramo di aggiornamento insieme alle fonti. Le edizioni intermedie non registrate non sono ricostruite.

`storico.ts` confronta per scheda le impronte degli indirizzi senza frammenti di pagina e parametri promozionali. L’aggiunta o rimozione di un URL riguarda il repertorio. Non data la pubblicazione, non rileva da sola una sostituzione del PDF sullo stesso URL e non prova il ritiro di un atto. Le misure si confrontano a parità di fonte, titolo, unità, periodo, perimetro descritto e denominatore. Se cambia una di queste dimensioni, si indicano l’uscita e l’ingresso di letture distinte. I conteggi per edizione coprono documenti e misure. Le serie delle rubriche e la storia delle valutazioni hanno registri indipendenti.

Per i casi lo storico conserva impronte ed esito per scheda, controllo e identificativo. Confronta le entrate, le uscite e le modifiche a parità di regola, unità e perimetro. I nuovi riscontri sono il sottoinsieme dei casi già presenti che passano a «Riscontrato». Una nuova base di calcolo o il primo inserimento di un controllo non costituiscono un miglioramento. Una nuova data di consultazione, da sola, non modifica un caso. Conservare identificativi stabili e distinguere i periodi di competenza nelle chiavi quando l’unità è periodica.

### Valutazioni e riesame

In `valutazioni.ts` ogni unità richiede competenza, eccezioni, regola vigente al fatto, evento, termine, prova, spiegazioni, risposta e due letture distinte. I codici dei revisori sono esclusi dall’esportazione. Il validatore verifica la coerenza dei campi, la revisione resta responsabilità delle persone. Per il giudizio negativo serve un accertamento pubblico esplicito pertinente. La criticità organizzativa richiede un riscontro specifico. La maturità da 0 a 4 distingue assenza accertata, disegno, attuazione, calibrazione e riesame. Il dato mancante resta indeterminato. Nessuna somma fra presìdi.

Solo le unità applicabili con termine maturato entrano nel denominatore N. Con n osservabili e p positive, la copertura è n/N, l’attuazione osservata p/n e l’intervallo compatibile con le lacune va da p/N a (p + N − n)/N. Con 10 unità maturate, 8 osservabili e 7 positive si ottengono 80%, 87,5% e 70–90%. Se il denominatore è ignoto o nullo il relativo rapporto resta indisponibile. Gli esiti per singola unità non si trasferiscono all’intero Comune.

Dall’avvio documentato del riesame decorrono tappe orientative immediate, a 30, 60 e 90 giorni, a 6 e 12 mesi. I termini giuridici vanno ricostruiti separatamente. Le nuove versioni conservano le precedenti, l’esito iniziale e il seguito documentato.

## Esecuzione e pubblicazione

La raccolta è separata dalla build. Il ciclo programmato avvia il raccoglitore e propone gli aggiornamenti su un ramo dedicato. Il sito pubblico cambia dopo integrazione e distribuzione. La build ordinaria non contatta il portale.

```sh
python -B scripts/presidi/rileva.py
python -B scripts/presidi/inventario.py
python -B -m unittest discover -s scripts/presidi
pnpm --filter @workspace/lamezia-trasparente run presidi:registra
pnpm --filter @workspace/lamezia-trasparente run test src/lib/presidi src/pages/Presidi.test.tsx src/pages/AccessoCivico.test.tsx
pnpm run typecheck
pnpm run build
```

Controllare le differenze per rubrica, le date effettive e gli eventuali errori prima di proporre la modifica. Non modificare a mano il JSON generato in `public/data`. Dopo il rilascio verificare [dati e fonti](https://lamezia-trasparente.pages.dev/data/presidi.json), data delle letture, valori e apertura delle schede. Una richiesta di integrazione aperta o un’acquisizione locale non equivalgono a una pubblicazione.
