# Estratto ISTAT: residenti al 1° gennaio a Lamezia Terme

Il pubblico vede questo estratto datato soltanto quando il pannello non ha
osservazioni dall'archivio demografico versionato. L'estratto non contiene
revisioni e non alimenta né modifica l'API di LameziaTrasparente, le altre
serie demografiche o i valori del Portale Open Data del Comune.

Fonte: ISTAT – IstatData, flusso 22_289, Comune 079160, popolazione residente
al 1° gennaio, tutte le età, entrambi i sessi, tutti gli stati civili.
[Condizioni di riuso ISTAT](https://www.istat.it/dati/open-data/):
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Si trascrivono
solo i totali pubblici, ordinati per anno, mantenendo lo stato indicato da
ISTAT. Il 2026 ha codice `e`, stima; un codice assente non viene aggiunto.
La data dell'estratto non è la data di riferimento dei residenti.

Riproduzione in un checkout isolato dalla radice del progetto:

```sh
set -eu
d=$(mktemp -d)
curl -fsS --proto '=https' --connect-timeout 20 --max-time 60 --retry 4 --retry-delay 45 --retry-max-time 420 \
  -H 'Accept: application/vnd.sdmx.data+csv;version=1.0.0' \
  -D "$d/headers" \
  'https://esploradati.istat.it/SDMXWS/rest/data/IT1,22_289,1.0/A.079160.JAN.9.TOTAL.99' -o "$d/istat"
grep -Ei '^content-type: application/vnd.sdmx.data\+csv' "$d/headers"
node scripts/build-lamezia-istat-resident-reference.mjs "$d/istat" "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
node --test scripts/build-lamezia-istat-resident-reference.test.mjs
```

Il generatore rifiuta input non coerenti, doppioni, buchi o perdita di
copertura e mantiene la data originale se i byte e i valori non sono cambiati.
L'estratto iniziale copre 2019–2026. Il controllo giornaliero Open Data
verifica questa fonte in un passaggio indipendente. Se la fonte non risponde
oppure l'estratto non supera i controlli, resta disponibile la versione
precedente; il risultato delle altre fonti non viene scartato. Un estratto
respinto è subito un errore. Una mancata risposta, dopo più tentativi, è un
avviso: diventa un errore se la fonte non è confermata da sette giorni. Se ISTAT
modifica i dati, l'estratto deve ancora passare la revisione e le verifiche di
pubblicazione ordinarie. Il ripristino dell'archivio canonico è separato.
