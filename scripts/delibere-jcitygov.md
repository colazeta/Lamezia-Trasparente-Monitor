# Delibere di Lamezia Terme

La pagina `/delibere` unisce la proiezione canonica dell’archivio Tinnvision,
gli estremi rilevati nel [nuovo Albo](https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/igrid/4531/3713)
integrati dai [provvedimenti degli organi di indirizzo politico](https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-p/-/papca/igrid/4807/3649) e dai richiami documentati. Il [Comune](https://www.comune.lamezia-terme.cz.it/it/documenti_pubblici/atti-di-albo-pretorio)
indica il cambio di gestore dal 12 ottobre 2026. La finestra corrente non
permette di certificare la completezza dello storico. La copertura tra fine
agosto e novembre 2026 resta discontinua per entrambi gli organi.

## Acquisizione

Il workflow `Delibere del Comune` controlla ogni giorno alle 17.37 (ora di Roma)
e accetta anche l’avvio manuale da main. Solo i nuovi estremi generano una
proposta in `data/refresh-jcitygov-delibere-*`, soggetta alla revisione manuale
prevista per JCityGov. Durante la revisione una seconda proposta resta sospesa.
Dopo la chiusura si riacquisisce la finestra corrente. Verificare tempestivamente
le proposte per evitare che pubblicazioni successive scadano nel frattempo.
La creazione di una proposta non garantisce la pubblicazione.

Per il controllo locale eseguire con Node 24 dalla radice del repository.

```sh
node --test scripts/albo-jcitygov-current.test.mjs scripts/delibere-jcitygov.test.mjs
node scripts/delibere-jcitygov.mjs --validate
node scripts/delibere-jcitygov.mjs --check
node scripts/delibere-jcitygov.mjs
git diff -- data/public/albo/delibere-jcitygov.json
```

Il primo controllo dell’indice è offline. Il secondo acquisisce griglia ed
export ufficiali in memoria senza scrivere. Il comando senza flag propone
un aggiornamento locale atomico solo in presenza di nuovi estremi validi.
Controllare il diff prima della pubblicazione. L’aggregato JCityGov e la
sua procedura di revisione rimangono separati.

La verifica di griglia, sessione, identità, colonne, quantità e periodo di
pubblicazione precede la selezione. Si accettano le sole sottocategorie
esplicite di Giunta o Consiglio degli atti amministrativi senza mittente
esterno. L’anno e il numero dell’atto sono distinti da quelli di registrazione.
Si usa la data dell’atto, mai la data del documento. L’osservazione è datata
in Europe/Rome. La chiave è organo, anno e numero. Pubblicazioni scadute
restano come riferimenti storici. Una riedizione discordante richiede verifica
e non sostituisce automaticamente gli estremi registrati.

## Limiti e riservatezza

La consultazione civica si limita ai fatti amministrativi indispensabili di
atti esposti pubblicamente. L’indice automatico ammette solo organo, numero,
registrazione, date dell’atto, di pubblicazione e di prima osservazione.
Non conserva testi liberi, nomi, URL individuali, cookie, file di origine
o allegati. L’accessibilità pubblica non implica un’autorizzazione generale
alla ripubblicazione. I PDF storici conservano le precedenti regole di accesso.

Il 13 dicembre 2026 il riscontro puntuale delle schede di Giunta 279–306
è stato confrontato con i 28 record del CSV ufficiale. Le sole sintesi
redazionali verificate e i link puntuali pertinenti sono separati in
`artifacts/lamezia-trasparente/src/data/delibereRecenti.ts`. Dopo il termine
di pubblicazione la pagina omette il link alla scheda. Per gli altri atti
si mostrano esclusivamente gli estremi. Una proposta della Giunta non
dimostra l’approvazione del Consiglio.

La verifica del registro di Amministrazione trasparente del 13 dicembre 2026
ha restituito 28 righe. Sono state selezionate nove delibere in più (Giunta
248–251 e Consiglio 88–92). Quattordici delibere erano già nell’Albo, quattro
righe erano altri provvedimenti e una riga di Giunta era priva di numero
valido e data. Il registro ha un proprio periodo di pubblicazione e il suo
numero non è il progressivo dell’Albo. Per il riscontro usare l’elenco e
l’export CSV. Il portale non abilita le schede individuali di questa sezione.
Il censimento di questa fonte è redazionale, separato dal flusso dell’Albo.

Sei richiami sono documentati dall’[avviso comunale](https://comune.lamezia-terme.cz.it/s3/3458/allegati/avviso_signed-funzionarioamm.pdf)
(Giunta 233 e 241), dalla [determinazione 1805 del 19 novembre 2026](https://comune.lamezia-terme.cz.it/s3/3458/allegati/dorota/natale-2026-2027-in-fieri/copia_attoesecutivo_n_1566_prop_2026_2764_1.pdf)
(Giunta 275 e Consiglio 87) e dalle ratifiche del Consiglio 88 e 89
(Giunta 244 e 245). Hanno fonte e filtro distinti, senza attribuire loro
una registrazione all’Albo o un PDF della delibera. Il record diretto
prevale se successivamente acquisito. Il Consiglio 91 e 92 compare nel
registro, anche se richiamato nell’avviso.
