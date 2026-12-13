# Preparare la postazione riservata

**Pilota 1.1 · 13 dicembre 2026.** Il primo controllo si esegue a vuoto. Non serve avere già chiesto i verbali. Per l'assistenza bastano le sigle delle verifiche bloccate. Non condividere schermate, nomi, indirizzi, documenti, passphrase o chiavi.

## 1. Scegliere dove lavorare

La soluzione più semplice da verificare è un computer personale dedicato, con Linux aggiornato, disco cifrato, account individuale e sufficiente memoria per lavorare senza swap. Usare un computer e supporti già disponibili. Se manca un ambiente adeguato, limitarsi al collaudo sintetico. Tenere il materiale reale fuori da dispositivi di lavoro, cartelle sincronizzate, servizi cloud e ambienti di sviluppo online.

- **Linux fisico.** Verificare che siano cifrati il sistema, i dati, le aree temporanee e i supporti rimovibili utilizzati. Su Ubuntu una possibilità è [LUKS con passphrase](https://documentation.ubuntu.com/security/security-features/storage/encryption-full-disk/). Far controllare le partizioni effettivamente coperte e la custodia della chiave di recupero. Non ripartizionare un disco in uso per questa prova.
- **Macchina virtuale Linux su PC personale.** Verificare anche il computer che la ospita. Il suo amministratore può avere accesso alla memoria della macchina virtuale. Cifrare sia i volumi dell'host che il disco virtuale. Su Windows controllare [stato e protezione BitLocker](https://learn.microsoft.com/it-it/windows/security/operating-system-security/data-protection/bitlocker/operations-guide) su tutti i volumi coinvolti, comprese le aree in cui Windows può scrivere memoria e file temporanei. Controllare chi può recuperare le chiavi. Se la verifica manca, restare sul sintetico.
- Prima della sessione isolare **sia il PC sia la macchina virtuale**. Disattivare le schede di rete virtuali, le cartelle e gli appunti condivisi, il trascinamento dei file, gli accessi remoti e i reindirizzamenti automatici. Verificare le impostazioni del software utilizzato, ad esempio [VirtualBox](https://docs.oracle.com/en/virtualization/virtualbox/7.2/user/guestadditions.html) o [Hyper-V](https://learn.microsoft.com/en-us/windows-server/virtualization/hyper-v/enhanced-session-mode). Escludere salvataggi di stato, istantanee e copie automatiche, anche a macchina spenta. Non usare il solo risultato del controllo dentro una macchina virtuale o un contenitore per attestare l'isolamento del PC.

**Prima di introdurre documenti** verificare blocco schermo, assenza di registrazione del terminale e dello schermo, indicizzazione, anteprime, sincronizzazione, telemetria, backup automatici, ibernazione e invio di campioni a servizi remoti. Mantenere attive le protezioni di sicurezza del dispositivo. Se le due esigenze sono incompatibili, scegliere una postazione diversa. Verificare data e ora prima di ogni sessione, perché determinano le scadenze.

## 2. Installare il software senza alcun dato privato

Preparare una copia verificata del progetto. Il custode annota nel fascicolo la revisione Git approvata. Su Linux servono Python 3.12 o 3.13 con [venv](https://docs.python.org/3.12/library/venv.html), SQLite ≥ 3.37 con serializzazione e Poppler aggiornato con `/usr/bin/pdftotext`. Usare i pacchetti della distribuzione. Gli strumenti del sito e la generazione dell'inventario possono restare sul computer pubblico.

In una sessione locale ordinaria, dalla radice del progetto, creare un ambiente Python in una **nuova cartella** della propria home locale e cifrata. Usare i seguenti comandi solo in fase di preparazione, quando è ancora possibile scaricare le dipendenze.

```sh
umask 077
python3 -m venv "$HOME/lt-python"
"$HOME/lt-python/bin/python3" -m pip install -r scripts/archivio_sedute/requirements.txt
```

Per gli aggiornamenti successivi usare un canale separato con pacchetti verificati, senza ricollegare un deposito contenente materiale reale. Rieseguire i controlli e il collaudo dopo ogni aggiornamento.

## 3. Isolare e provare la postazione

Disconnettere cavi, Wi-Fi e rete mobile. Disattivare le interfacce di rete nelle impostazioni della postazione. Aprire un terminale locale privato dalla radice del progetto. Creare le cartelle solo al primo utilizzo, **fuori da Git**. Se una cartella esiste già, fermarsi e verificarne l'uso prima di procedere.

```sh
umask 077
ulimit -c 0
source "$HOME/lt-python/bin/activate"
mkdir -m 700 "$HOME/lt-riservato"
mkdir -m 700 "$HOME/lt-riservato/vault" "$HOME/lt-riservato/inbox" "$HOME/lt-riservato/out"
```

A ogni nuova sessione ripetere le prime tre righe. Eseguire il controllo su ciascuna directory di lavoro, compresa quella per la firma quando sarà predisposta.

```sh
python3 -m scripts.archivio_sedute.workstation "$HOME/lt-riservato/vault"
python3 -m scripts.archivio_sedute.workstation "$HOME/lt-riservato/inbox"
python3 -m scripts.archivio_sedute.workstation "$HOME/lt-riservato/out"
```

Il [controllo](../../scripts/archivio_sedute/workstation.py) non apre documenti, non prova una connessione e non modifica il sistema. Il codice di uscita 0 indica che tutte le verifiche automatiche sono passate in quel momento. Il codice 1 indica almeno un blocco, inclusa una verifica non disponibile. Il codice 2 segnala una sintassi errata. **Con un blocco, sospendere l'uso di materiale reale.** La prova non certifica la cifratura, le impostazioni dell'host, le persone autorizzate o la liceità del trattamento.

| Sigla | Cosa fare se compare un blocco |
| --- | --- |
| `runtime`, `sqlite`, `crypto`, `poppler` | Verificare ambiente Python, dipendenze e pacchetti di sistema. Per Poppler serve il file eseguibile di sistema, di proprietà di root, senza privilegi speciali né scrittura per gruppo e altri. L'aggiornamento resta da controllare a mano. |
| `account` | Accedere con un account ordinario dedicato, senza privilegi amministrativi. Il programma verifica gli identificativi di utente e gruppo del processo, non le deleghe personali. |
| `directory` | Verificare proprietario e permessi 0700, scrittura consentita, nessun link simbolico, nessun repository nella cartella o nei suoi genitori. Controllare separatamente che il volume sia locale, cifrato e non sincronizzato. |
| `network` | Solo l'interfaccia interna di loopback può restare attiva. Controllare anche VPN e schede virtuali. [Il bit di attivazione delle interfacce](https://www.kernel.org/doc/Documentation/ABI/testing/sysfs-class-net) può restare impostato anche senza cavo. |
| `swap` | Per questo pilota scegliere un sistema predisposto senza [aree di swap attive](https://man7.org/linux/man-pages/man5/proc_swaps.5.html), anche se inutilizzate. Il test non può accertarne la cifratura. Non intervenire a caldo su una macchina con poca memoria. |
| `core` | Ripetere `ulimit -c 0` nel terminale corrente. Se il blocco persiste, chiedere la verifica del profilo Linux dedicato. [Un raccoglitore esterno di immagini di memoria può ignorare il limite](https://man7.org/linux/man-pages/man5/core.5.html). Non aggirare il controllo. |

Se mancano informazioni del kernel in `/proc` o `/sys`, usare una postazione verificabile. Non aggiungere privilegi alla console per far passare il test.

## 4. Provare recupero, ritiro e cancellazione

1. Eseguire il [collaudo sintetico](README.md#collaudo-riproducibile-interamente-sintetico) in cartelle temporanee distinte. Usare solo i modelli generati da `demo` e segreti usa e getta. Non caricare l'edizione su Internet.
2. Prima dell'approvazione richiudere la console. Riaprire con una passphrase errata e verificare il rifiuto. Riaprire con quella corretta ed eseguire `verify` sul documento sintetico. Questa prova verifica l'accesso, non il recupero da perdita del disco.
3. Verificare oscuramenti, firma, ritiro, nuova edizione vuota e cancellazione come nel manuale. Per provare la perdita del deposito ripetere l'importazione in un secondo deposito sintetico vuoto dalla stessa fonte di prova. Per le fonti effettive documentare se è possibile ottenerle di nuovo. Se manca tale possibilità, valutare e provare un piano separato secondo [G08](governance.md) prima della ricezione.
4. Registrare localmente data, versione, codice operatore, esiti, anomalie e rimedi. Annotare i controlli manuali separatamente. Non allegare schermate, chiavi o path. Eliminare l'ambiente di prova e i segreti temporanei verificando di non coinvolgere le cartelle di produzione.

## 5. Custodire le chiavi

Solo dopo le verifiche di [G01](governance.md) usare una directory nuova su un supporto cifrato separato per la chiave privata del revisore. Verificarla con `workstation`. Il comando `keygen` del [manuale](README.md) va eseguito nuovamente sul supporto dedicato. Confrontare la **chiave pubblica** emessa dalla console con quella usata per inizializzare il deposito. Non riutilizzare alcun elemento sintetico.

Usare passphrase distinte, casuali e lunghe almeno 16 caratteri per firma e deposito. Digitarle solo alle richieste della console. Stabilire prima chi può recuperarle e con quali verifiche, mantenendo i mezzi di recupero separati dai supporti. A fine sessione smontare i supporti, chiudere il terminale e spegnere completamente. In caso di perdita o sospetta compromissione sospendere i rilasci e applicare [G10](governance.md).
