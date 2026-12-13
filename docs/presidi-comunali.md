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

## Tre livelli di osservazione

| Livello | Fonte e unità | Aggiornamento e limite |
| --- | --- | --- |
| Disponibilità | [Amministrazione trasparente](https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/trasparenza), righe o schede nella griglia identificata dal portale | Acquisizione periodica delle sole consistenze. Una griglia può avere testo, allegati o rinvii esterni anche se espone zero risultati. Un saldo invariato può nascondere sostituzioni. |
| Descrizione | Archivi pubblici del progetto su ANAC, Albo, PNRR, obiettivi e beni confiscati, oltre alle fonti comunali puntuali | A ogni build si ricalcolano gli indicatori sulle edizioni disponibili. Le date delle singole fonti prevalgono sulla data di generazione. Le letture dei documenti sono curate separatamente. |
| Valutazione | Singolo requisito per fascicolo o per ente e periodo, con perimetro enumerato | Solo dopo doppia lettura. Le revisioni si aggiungono in sequenza in `registro.ts`. Un registro vuoto non consente di stimare quanti siano gli adempimenti o gli inadempimenti. |

In `quadro.ts` una lacuna riguarda la copertura dell’osservatorio, anche se la rubrica è popolata. Le verifiche esclusivamente interne o riservate sono separate. Le categorie possono sovrapporsi. Un atto pubblicato e un segnale quantitativo non equivalgono a un controllo realizzato. Non si calcola una graduatoria di rischio, non si inferiscono infiltrazioni o responsabilità individuali.

### Serie e perimetri

- `scripts/presidi/rileva.py` controlla menu, dominio, percorso, marcatori e paginazione. Due richieste simultanee al massimo. Salva solo il totale in `serie.json`, con chiave rubrica e giorno di Roma. Lettura fallita, pagina ambigua o azzeramento generalizzato danno `null`. Un errore non cancella una lettura valida dello stesso giorno. La differenza confronta le ultime due date valide. La prima lettura non ha variazione. Se cambia la definizione della griglia, interrompere il confronto e documentare la discontinuità prima di aggiornare il perimetro.
- `appalti.ts` incrocia CIG della stazione appaltante comunale, aggiudicazioni datate concordanti, fasi e indice fornitori. Le serie annuali comprendono fino a tre anni con copertura variabile. Per quota dei primi cinque, HHI, ricorrenze e addensamenti si usano solo affidamenti diretti a un operatore identificabile, un lotto osservato, CPV principale 50–99 e importo aggiudicato positivo inferiore a 100.000 euro. È una fascia descrittiva. Servono più di cinque operatori. Il precedente deve essere in data anteriore nello stesso anno e divisione CPV. L’addensamento usa il codice completo e il trimestre solare. Le chiavi degli operatori non sono esportate. Dati [ANAC](https://dati.anticorruzione.it/) rielaborati su licenza [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- L’estratto dei contratti dell’Albo è distinto dalla finestra corrente. Le fasi PNRR sono classificate per titolo degli allegati e includono progetti in corso. I siti di riuso non sono unità catastali. La copertura dell’estrazione degli obiettivi riguarda il lavoro dell’osservatorio. Ogni misura reca fonte, periodo, unità e limiti propri.
- Per gli atti puntuali usare solo informazioni pubbliche pertinenti, brevi sintesi e collegamenti istituzionali. Niente copie integrali, elenchi di persone, dati di beneficiari, segnalanti, comunicazioni UIF, istruttorie antimafia o atti riservati. L’accessibilità online non autorizza ogni riuso. Non inserire mai informazioni protette nel repository, neppure nei test o nella cronologia.

### Valutazioni e riesame

In `valutazioni.ts` ogni unità richiede competenza, eccezioni, regola vigente al fatto, evento, termine, prova, spiegazioni, risposta e due letture distinte. I codici dei revisori sono esclusi dall’esportazione. Il validatore verifica la coerenza dei campi, la revisione resta responsabilità delle persone. Per il giudizio negativo serve un accertamento pubblico esplicito pertinente. La criticità organizzativa richiede un riscontro specifico. La maturità da 0 a 4 distingue assenza accertata, disegno, attuazione, calibrazione e riesame. Il dato mancante resta indeterminato. Nessuna somma fra presìdi.

Solo le unità applicabili con termine maturato entrano nel denominatore N. Con n osservabili e p positive, la copertura è n/N, l’attuazione osservata p/n e l’intervallo compatibile con le lacune va da p/N a (p + N − n)/N. Con 10 unità maturate, 8 osservabili e 7 positive si ottengono 80%, 87,5% e 70–90%. Se il denominatore è ignoto o nullo il relativo rapporto resta indisponibile. Gli esiti per singola unità non si trasferiscono all’intero Comune.

Dall’avvio documentato del riesame decorrono tappe orientative immediate, a 30, 60 e 90 giorni, a 6 e 12 mesi. I termini giuridici vanno ricostruiti separatamente. Le nuove versioni conservano le precedenti, l’esito iniziale e il seguito documentato.

## Esecuzione e pubblicazione

La raccolta è separata dalla build. Il ciclo programmato avvia il raccoglitore e propone gli aggiornamenti su un ramo dedicato. Il sito pubblico cambia dopo integrazione e distribuzione. La build ordinaria non contatta il portale.

```sh
python -B scripts/presidi/rileva.py
python -B -m unittest discover -s scripts/presidi
pnpm --filter @workspace/lamezia-trasparente run presidi
pnpm --filter @workspace/lamezia-trasparente run test src/lib/presidi src/pages/Presidi.test.tsx
pnpm run typecheck
pnpm run build
```

Controllare le differenze per rubrica, le date effettive e gli eventuali errori prima di proporre la modifica. Non modificare a mano il JSON generato in `public/data`. Dopo il rilascio verificare [dati e fonti](https://lamezia-trasparente.pages.dev/data/presidi.json), data delle letture, valori e apertura delle schede. Una richiesta di integrazione aperta o un’acquisizione locale non equivalgono a una pubblicazione.
