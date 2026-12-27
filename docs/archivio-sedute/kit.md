# Preparare le due pratiche e il lotto di verbali

**Pilota 1.1 · 13 dicembre 2026.** Il [generatore](../../scripts/archivio_sedute/kit.py) produce file locali per la console. L’unico ingresso necessario per le bozze è l’inventario degli avvisi già verificati. Non serve disporre di un verbale. Nessun comando di questa pagina spedisce un’istanza, importa o pubblica documenti.

## 1. Generare le bozze

Dalla radice del software verificato sulla [postazione riservata](postazione.md), usare la cartella di lavoro privata sul volume cifrato. L’inventario va copiato in `inbox` con permessi 0600 fuori dalla directory del software. Confrontarne l’impronta con quella della copia verificata. Usare percorsi assoluti. Se una cartella è già in uso fermarsi e controllarla.

```sh
umask 077
D="$HOME/lt-riservato"
mkdir -m 700 "$D/kit"
python3 -m scripts.archivio_sedute.kit "$D/kit" --inventory "$D/inbox/sessions.ltin"
```

In una directory vuota il programma crea tre file 0600. I file sono **in chiaro** sul volume privato. Non inserirli in Git, posta elettronica, chat o cartelle sincronizzate.

| File | Destinazione |
| --- | --- |
| `contratto.ltin` | Pratica `CIG-BC8D785F73` per la [bozza sulle clausole](istanza-contratto.md), senza collegamenti a sedute. |
| `pilota.ltin` | Pratica `VERBALI-PILOTA-2026` per i due soli estratti di [verbali ufficiali](pilota.md). |
| `modello.ltin` | Tracciato del manifesto. I campi di ricezione, provenienza, classificazione, base, durata e impronta restano vuoti. L’importazione di questo modello deve fallire. |

Il codice ricontrolla per le due schede identificativo, organo, data, numero dell’avviso, stato, indirizzo, impronta di origine e indicazione di disponibilità del verbale. La convocazione 2026/2840 riguarda anche il 4 settembre, escluso dal pilota. Se una scheda cambia, confrontarla con le fonti e riesaminare il perimetro prima di aggiornare i riferimenti nel codice. Non forzare i vecchi valori nell’inventario.

## 2. Registrare lo stato effettivo

Se hai usato [`start-pilot`](attivazione.md), le due bozze sono già nel deposito. In tal caso esegui solo `requests` per controllarle. Allinea i modelli ai punti selezionati prima di registrare variazioni di stato. I due comandi `request` qui sotto per l’inserimento iniziale sono riservati all’avvio manuale con `init`. Dopo `sync` dello stesso inventario, registrare una sola volta le bozze pertinenti. Se si decide di chiedere un solo verbale, limitare prima l’elenco `targets` alla relativa coppia. I due riferimenti `BOZZA-…` sono codici interni provvisori.

```sh
python3 -m scripts.archivio_sedute request "$D/vault" --actor custode --input "$D/kit/contratto.ltin"
python3 -m scripts.archivio_sedute request "$D/vault" --actor custode --input "$D/kit/pilota.ltin"
python3 -m scripts.archivio_sedute requests "$D/vault" --actor custode
```

Verificare `draft` e scadenza nulla. Lasciare lo stato invariato finché manca l’invio effettivo. Solo dopo l’evento aggiornare localmente `state`, `reference` e `due` secondo il manuale e registrare la transizione con `request`. Tenere corrispondenza, contratto e prove di consegna nel fascicolo protetto separato. Per la sola comunicazione di un rinvio aggiornare la pratica senza acquisire un verbale.

## 3. Compilare il manifesto dopo la ricezione autorizzata

Prima di qualsiasi ricezione verificare le [condizioni del pilota](pilota.md) e registrare la [decisione firmata di acquisizione](attivazione.md). Dopo la consegna aggiornare la pratica in `partial` o `received` secondo il riscontro effettivo. Usare esclusivamente gli estratti ufficiali già minimizzati delle parti pubbliche, privi di persone identificabili anche nei metadati. Verificare formato, fonte, versione, stato di approvazione, data effettiva e corrispondenza alla consegna con strumenti isolati. In caso di dubbio interrompere la procedura e seguire G09–G10. Non usare trascrizioni, scansioni prive di testo, audio o video.

Nella directory di lavoro predisporre solo i file ricevuti, in TXT UTF-8 o PDF testuale, massimo 32 MiB ciascuno, permessi 0600, senza collegamenti. Usare `01.txt` oppure `01.pdf` per il Consiglio del 13 agosto e `02.txt` oppure `02.pdf` per la IV Commissione del 3 settembre. Verificare il giorno sul documento anche quando il file ha un nome corretto.

```sh
python3 -m scripts.archivio_sedute.workstation "$D/kit"
python3 -m scripts.archivio_sedute.kit "$D/kit" --inventory "$D/inbox/sessions.ltin" --compila --vault "$D/vault" --actor custode
```

- Usare un terminale privato senza registrazione. Il comando verifica nuovamente la postazione. La conferma dell’operatore riguarda una decisione già assunta e documentata. Inserire il codice riservato di quella decisione comune nell’apposito campo `basis`.
- Per ogni seduta indicare `txt`, `pdf` o `salta`. Saltare le sedute non richieste o ancora prive di risposta. Per ciascuna consegna inserire il codice di provenienza, l’istante ISO 8601 con ora e fuso e la durata autorizzata dalla ricezione, tra 1 e 30 giorni. I codici e le impronte sono inseriti senza eco.
- Inserire l’impronta SHA-256 di trasporto, se disponibile da fonte verificata. Altrimenti usare `LOCALE` e annotare la provenienza dell’impronta nel fascicolo. Il calcolo locale permette il confronto dei byte nelle fasi successive. L’autenticità della consegna richiede una verifica distinta.
- Dopo la conferma finale sbloccare il deposito con la passphrase. Il programma verifica stato, sedute e autorizzazione firmata per tutte le righe prima di leggere i documenti. Se un controllo fallisce il lotto si ferma. Se i controlli riescono, legge i byte per calcolare le impronte senza interpretare il contenuto. In caso di discordanza o duplicazione si ferma prima di scrivere il manifesto. Il registro crittografato distingue le operazioni riuscite con impronta di consegna (`hash-delivery`) da quelle con sola impronta locale (`hash-local`). Niente sovrascrittura di un lotto esistente.

Controllare `lotto.ltin` in locale. Il programma lo ricostruisce dall’inventario e dalle risposte, ignorando eventuali modifiche a `modello.ltin`. Verificare nel registro che la pratica e le autorizzazioni corrispondano alla consegna. Per l’importazione usare la procedura separata del manuale con `--input "$D/kit/lotto.ltin"`. Dopo la verifica rimuovere le copie di ingresso e il manifesto secondo G08. Per una consegna successiva usare una nuova directory privata e selezionare solo la parte mancante. Non registrare nuovamente le bozze.
