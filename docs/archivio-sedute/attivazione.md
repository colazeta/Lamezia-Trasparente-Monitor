# Avviare il primo lotto in sicurezza

**Edizione 1.1 · 13 dicembre 2026 · [#2240](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2240)**

Il risultato della prima sessione è un inventario con due pratiche in bozza, zero verbali e zero autorizzazioni. Non occorre caricare o inviare alcun file al progetto. La console non dispone di comandi per inviare richieste al Comune.

| Quando | Cosa fare | Dove fermarsi |
| --- | --- | --- |
| Ora | Leggere i [riscontri sui due CIG](comune.md#cig-bc8d785f73-e-primo-lotto) e la [prima bozza](istanza-contratto.md). Verificare che il [recapito dell’archivio](https://lamezia-trasparente.pages.dev/contatti#privacy-archivio) funzioni. | Nessun invio. Non usare la mail per ricevere documenti o allegati. |
| A vuoto | Preparare il [computer riservato](postazione.md), [verificare il pacchetto](installer.md), eseguire il [collaudo sintetico](README.md#collaudo-riproducibile-interamente-sintetico) e gli esami manuali. | Per qualsiasi BLOCCO restare sui dati di prova. Il controllo della macchina virtuale non copre il computer ospite. |
| Prima delle copie | Documentare ruoli, necessità, protezioni, esito del [pilota](pilota.md) e canale di consegna. Aggiornare l’informativa per lo scopo effettivo. | Solo per le parti ancora necessarie. La decisione di richiedere documenti è separata dall’autorizzazione alla loro ricezione. |
| Prima di diffondere | Verificare la copia, le clausole, il trattamento e il [servizio di distribuzione](distribuzione.md). Eseguire la prova di ritiro. | Nessuna uscita pubblica in caso di dubbio. Niente nomi, filtri individuali, statistiche personali o audio nel pilota. |

## Prima sessione privata

Il titolare individua il custode e l’incaricato di firma. Se i ruoli coincidono, documentarlo. Ogni conferma della console rinvia al fascicolo reale conservato separatamente. La firma tecnica Ed25519 attesta il controllo della chiave locale e l’integrità della decisione. Non dimostra l’identità del firmatario, il suo mandato o il contenuto del fascicolo. Non sostituisce la firma per il Comune.

Seguire prima la [guida della postazione](postazione.md) e copiare il solo inventario verificato come indicato nell’[installazione](installer.md). Dalla radice del pacchetto usare Bash. Per `K` inserire dopo `read` il percorso assoluto della directory privata vuota sul supporto cifrato di firma separato. Non inserire mai le passphrase nella riga di comando, in file o in chat. Sceglierne due diverse, lunghe e uniche, e custodirle separatamente.

```bash
umask 077
ulimit -c 0
source "$HOME/lt-python/bin/activate"
export PYTHONDONTWRITEBYTECODE=1
D="$HOME/lt-riservato"
read -r K
python3 -m scripts.archivio_sedute.workstation "$D/vault" &&
  python3 -m scripts.archivio_sedute.workstation "$K" &&
  python3 -m scripts.archivio_sedute keygen "$K" --actor revisore --mode production
```

Tenere l’impronta e la chiave **pubblica** per la verifica del futuro canale. Il file `editor.ltkey` resta sul supporto riservato. Il comando successivo legge la chiave, chiede quali punti mantenere in bozza e importa solo le schede degli avvisi. Confermare con `SOLO-BOZZE` dopo avere riletto il riepilogo.

```bash
python3 -m scripts.archivio_sedute start-pilot "$D/vault" --actor custode \
  --key "$K/editor.ltkey" --input "$D/inbox/sessions.ltin"
python3 -m scripts.archivio_sedute readiness "$D/vault" --actor custode
python3 -m scripts.archivio_sedute requests "$D/vault" --actor custode
```

Conservare soltanto in area privata il registro cifrato. A operazione conclusa scollegare il supporto di firma. Il codice operatore è un riferimento agli incarichi, non una credenziale. `readiness` riepiloga pratiche, permessi e copie prive del nulla osta web. Un permesso valido riguarda soltanto la propria fase. Il rilascio ripete anche le verifiche di origine, integrità e decisione editoriale.

**Fermarsi qui fino alla decisione di procedere.** Le pratiche `CIG-BC8D785F73` e `VERBALI-PILOTA-2026` rimangono in `draft`. Se si usa il [generatore](kit.md) per preparare i modelli di lavoro, saltare la registrazione iniziale delle bozze già fatta da `start-pilot`. Allineare i campi `targets` alla selezione verificata con `requests`. Qualsiasi modifica degli oggetti dopo la registrazione richiede una nuova pratica e una nuova valutazione. Non assegnare alla pratica contrattuale contenuti riferiti alle sedute.

## Solo dopo le verifiche del titolare

1. **Autorizzare la ricezione prima della raccolta.** Registrare la decisione, l’ambito, la base giuridica ed i relativi limiti in un fascicolo privato. Verificare il canale sicuro con materiale sintetico e documentare le risposte ai punti G01–G05. Le voci richieste sono riferimenti a evidenze effettive, senza dati identificativi. Se mancano, interrompere con Ctrl+C. La firma copre anche gli avvisi, le sedute e le tipologie esatte. La scadenza, fino a 90 giorni, limita anche la permanenza dei documenti. Se la risposta tarda, riesaminare e autorizzare il nuovo periodo prima della consegna. Non retrodatare.
2. **Aggiornare i fatti.** Solo a invio effettivo e autorizzato registrare `sent` e i termini. Solo al riscontro parziale o completo registrare `partial` o `received`, con nuovo riferimento. Nella copia privata del modello corrispondente aggiornare `reference`, `state` e `due` e ripetere il comando `request` del [kit](kit.md#2-registrare-lo-stato-effettivo) a ogni variazione. Tenere traccia di sospensioni e riesami.
3. **Verificare il lotto.** Dopo i controlli del [kit](kit.md#3-compilare-il-manifesto-dopo-la-ricezione-autorizzata), usare il suo percorso di compilazione guidata. Il codice di decisione usato in `allow-receipt` è il valore di `basis`. Nessuna copia precedente alla firma è ammessa. Nel pilota si conserva una sola copia per seduta, per 14 giorni proposti e 30 al massimo. Una correzione richiede ritiro e cancellazione della precedente. La scadenza effettiva è la prima tra quelle applicabili.

```bash
python3 -m scripts.archivio_sedute allow-receipt "$D/vault" --actor revisore \
  --key "$K/editor.ltkey" --id VERBALI-PILOTA-2026
```

Solo **dopo** il riscontro e la compilazione del lotto, procedere come segue.

```bash
python3 -m scripts.archivio_sedute import "$D/vault" --actor custode --input "$D/kit/lotto.ltin"
python3 -m scripts.archivio_sedute inventory "$D/vault" --actor custode
```

L’importazione verifica i byte e il testo di tutte le pagine del pilota. Un segnale di rischio, un testo non estraibile o alcuni campi PDF, tra cui autore, titolo, metadati aggiuntivi, moduli o JavaScript, bloccano l’intero lotto. Richiedere se necessario una copia testuale minimizzata. Un esito tecnico positivo non esclude indizi indiretti, firme grafiche, identificativi non riconosciuti, immagini o allegati nascosti. Verificare anche quelli in isolamento. Rimuovere le copie di ingresso. Nel pilota `[omissis]` già presente può indicare un’omissione dell’ente. Distinguere le omissioni originarie da quelle redazionali verificando la fonte e le posizioni registrate.

## Dalla proposta al ritiro

Dopo `read` digitare l’ID restituito dal comando precedente. Sostituire 1 con la pagina pertinente. La proposta guidata opera su un solo punto e seleziona fino a 2.000 caratteri. Usare il numero della pagina del file e, se diverso, indicare nel riferimento la pagina stampata. Descrivere il contesto senza nomi. Valutare le omissioni residue sul testo selezionato. Nessuna approvazione in caso di incertezza.

```bash
read -r DOC
python3 -m scripts.archivio_sedute propose-minutes "$D/vault" --actor custode --id "$DOC" --page 1
read -r ITEM
python3 -m scripts.archivio_sedute preview "$D/vault" --actor revisore --id "$ITEM"
python3 -m scripts.archivio_sedute approve "$D/vault" --actor revisore --id "$ITEM" --key "$K/editor.ltkey"
```

L’approvazione editoriale resta privata. Finché lo svolgimento di una seduta manca di riscontro nel catalogo aggiornato, la firma web resta bloccata. Confermare il riferimento alla fonte e aggiornare prima la scheda pubblica con il metodo esistente. Rifare le proposte superate. Dopo aver verificato separatamente G02, G04–G07, diritti di riuso, ricerca interna, fornitore e prova di ritiro, l’incaricato può registrare la seconda decisione per l’esatta copia approvata. Il nulla osta web dura al massimo 24 ore. Se una delle copie approvate non è autorizzata, il rilascio dell’intera edizione fallisce.

```bash
python3 -m scripts.archivio_sedute allow-web "$D/vault" --actor revisore --id "$ITEM" --key "$K/editor.ltkey"
python3 -m scripts.archivio_sedute release "$D/vault" --actor revisore --key "$K/editor.ltkey" --outbox "$D/out"
```

`release` scrive solo il file locale. Per sostituzione, prova e chiusura seguire la [procedura di distribuzione](distribuzione.md). Dopo una richiesta di rettifica o un incidente, bloccare subito la diffusione. Usare `withdraw` per l’estratto o `revoke` per il codice di una decisione di ricezione o web. Il ritiro comprende i collegamenti dipendenti. Revocare la ricezione impedisce anche di consultare il documento. Eseguire poi `delete` se la conservazione non è più necessaria e `purge` ogni giorno. Rigenerare e **sostituire online** l’edizione, anche vuota. Se impossibile, tenere chiusa la rotta a monte. Verificare i risultati, comprese le schede già aperte. Le copie esterne richiedono interventi separati.

```bash
read -r CODICE
python3 -m scripts.archivio_sedute revoke "$D/vault" --actor custode --id "$CODICE"
python3 -m scripts.archivio_sedute readiness "$D/vault" --actor custode
```

## Aggiornamenti e altri lotti

Lo schema privato v2 si applica al primo salvataggio riuscito. I cataloghi v1 non ricevono alcuna autorizzazione implicita. Aprirli solo in ambiente isolato. Il formato precedente non distingue gli ambienti prima della decifratura. Con v2 il controllo della postazione precede la decifratura di produzione e si ripete prima del salvataggio. Le chiavi di prova e quelle v1 non sono utilizzabili nella nuova console per la produzione. Per eventuali vecchi depositi reali, bloccare la diffusione a monte, applicare la conservazione e predisporre un nuovo deposito con chiavi nuove. Non migrare consensi o decisioni editoriali come permessi.

Per altri lotti il [modello generale](README.md#formati-privati) mantiene i tipi e le relazioni. In produzione usare `keygen --mode production`, `init --mode production` con conferma `DEPOSITO-CHIUSO`, poi `sync` e una pratica per il perimetro effettivo. Non esiste un permesso generale. Il lotto deve essere autorizzato prima della ricezione e ogni copia prima della diffusione. Per materiale diverso dai due punti del pilota rivalutare prima necessità, protezioni, informativa e diritti, anche sui derivati. Non usare un’altra pratica per superare i limiti dei due avvisi pilota.
