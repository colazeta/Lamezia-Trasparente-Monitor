# Console locale · installazione senza Git sulla postazione riservata

**Versione 1.1 · 13 dicembre 2026.** Il pacchetto contiene i moduli Python e gli schemi per la console, la specifica delle dipendenze, questa guida, la revisione Git e l’inventario minimo degli avvisi pubblici. Non comprende un deposito, originali, credenziali, chiavi o approvazioni. Un avviso può annunciare una seduta senza provarne lo svolgimento.

## 1. Preparazione sul computer pubblico

Se hai già il pacchetto e le impronte di controllo ricevute separatamente, passa al punto 2. Per costruirlo usa Linux, Git, Node 24, pnpm 10.28.1 e un checkout pulito della revisione approvata. Confronta la revisione con il commit completo verificato su GitHub prima di eseguire il codice. Da Bash nella radice del progetto, inserisci dopo `read` i 40 caratteri del commit.

```bash
umask 077
read -r SHA
test "$(git rev-parse HEAD)" = "$SHA" &&
  test -z "$(git status --porcelain)" &&
  pnpm install --frozen-lockfile &&
  B=$(mktemp -d "$HOME/lt-console.XXXXXXXX") &&
  node scripts/package-session-console.mjs "$B" "$SHA" &&
  printf 'Directory %s\n' "$B"
```

L’ultima impronta di 64 caratteri è lo SHA-256 di `SHA256SUMS`. Annota separatamente **impronta e revisione**. L’esportatore usa un elenco chiuso di file del commit indicato. Rigenera `sessions.ltin` con il generatore del sito in una cartella temporanea. Nuove dipendenze del generatore richiedono la revisione dell’elenco. Un errore invalida tutto il pacchetto. Trasferisci soltanto la cartella completata su un supporto controllato dedicato al software.

## 2. Verifica prima di eseguire il software

Copia la cartella in una directory nuova, locale e privata. Apri Bash al suo interno, senza privilegi amministrativi. Prima di aprire file o lanciare Python, verifica che non ci siano file inattesi, link o altri oggetti e che il manifesto corrisponda all’impronta ottenuta per un canale indipendente. Inserisci l’impronta di 64 caratteri dopo `read`.

```bash
umask 077
read -r IMPRONTA
(
  set -euo pipefail
  test -z "$(find . ! -type d ! -type f -print -quit)"
  test -z "$(find . -type f -links +1 -print -quit)"
  test "$(sha256sum SHA256SUMS | cut -d' ' -f1)" = "$IMPRONTA"
  diff -u <(cut -c67- SHA256SUMS | LC_ALL=C sort) \
          <(find . -type f ! -path ./SHA256SUMS -printf '%P\n' | LC_ALL=C sort)
  sha256sum --strict -c SHA256SUMS
  cat REVISION
)
```

**Fermati** se compare un errore, se manca un esito positivo o se la revisione finale è diversa da quella approvata. La corrispondenza tra file e manifesto da sola non prova l’identità del mittente. Ripeti il controllo a ogni aggiornamento. Conserva il software separato dalle cartelle operative.

## 3. Postazione privata a vuoto

Prima di qualsiasi dato reale segui le verifiche di `docs/archivio-sedute/postazione.md` della stessa revisione. Prepara Linux, Python 3.12 o 3.13 con SQLite ≥ 3.37 e serializzazione, Poppler di sistema e l’ambiente Python in `$HOME/lt-python`. È possibile preparare le dipendenze prima dell’isolamento. Per una macchina già offline usa pacchetti verificati per lo stesso Linux, architettura e versione Python, trasferiti separatamente. Imposta `WHEELS` al percorso locale dei pacchetti verificati prima di creare il nuovo ambiente offline.

```bash
python3 -m venv "$HOME/lt-python" &&
  "$HOME/lt-python/bin/python3" -m pip install --no-index --find-links "$WHEELS" \
    --only-binary=:all: -r scripts/archivio_sedute/requirements.txt
```

Le dipendenze di sistema e Python non sono incluse nel pacchetto. Non ricollegare un deposito reale per installare aggiornamenti. Isola la postazione e prepara le directory private come indicato nella guida alla postazione. Dalla radice del pacchetto, con una cartella di ingresso vuota e separata dal software, copia il solo inventario.

```bash
umask 077
ulimit -c 0
source "$HOME/lt-python/bin/activate"
export PYTHONDONTWRITEBYTECODE=1
D="$HOME/lt-riservato"
python3 -m scripts.archivio_sedute.workstation "$D/inbox" &&
  test ! -e "$D/inbox/sessions.ltin" &&
  test ! -L "$D/inbox/sessions.ltin" &&
  install -m 600 sessions.ltin "$D/inbox/sessions.ltin" &&
  cmp sessions.ltin "$D/inbox/sessions.ltin"
```

Un blocco richiede di verificare la postazione. Per le sole bozze usa la procedura di `docs/archivio-sedute/kit.md`. Il [manuale del progetto](https://github.com/colazeta/Lamezia-Trasparente-Monitor/tree/main/docs/archivio-sedute) va consultato sul computer pubblico alla revisione indicata in `REVISION`. Il collaudo sintetico, la decisione di ricevere, l’eventuale invio della richiesta e la decisione editoriale restano passaggi distinti.
