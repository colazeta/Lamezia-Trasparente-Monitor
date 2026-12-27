# Riscontri documentali sui fornitori

La scheda dell’Incarichimetro riporta fatti circoscritti all’edizione consultata. Un campo vuoto lascia aperta la verifica. L’elenco può essere parziale, l’operatore può usare identificativi diversi e l’esito può essere cambiato. Prima di prendere decisioni occorre controllare il documento aggiornato presso l’autorità competente. I riscontri non producono un punteggio o un giudizio sul fornitore.

## Edizione consultata il 12 dicembre 2026

Fra i 103 operatori dell’[indice ANAC](https://dati.anticorruzione.it/opendata/dataset/aggiudicatari) usato nel portale, 45 hanno almeno un riscontro. Per 14 operatori sono disponibili entrambe le fonti.

| Fonte                                                                                 | Copertura                                                                                     | Informazioni esposte                                                                                       |
| ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [AGCM](https://www.agcm.it/competenze/rating-di-legalita/elenco-rating)               | Elenco del 3 dicembre 2026                                                                    | 22 rating attribuiti o rinnovati. Numero di procedimento, decisione, stelle e scadenza riportata           |
| [Archivio delle White List](https://colazeta.github.io/italian-anti-mafia-whitelist/) | 74 autorità, edizioni dal 22 maggio al 12 novembre 2026, versione `public-data-44159882124-1` | 38 osservazioni per 37 operatori. 14 iscrizioni riportate, 16 rinnovi o aggiornamenti in corso e 8 domande |

Per le White List l’archivio raccoglie dati estratti da documenti delle prefetture. La consultazione riguarda questo estratto. In particolare, per Catanzaro la scheda si riferisce all’edizione del 10 settembre 2026. La scadenza indicata in un elenco può essere trascorsa. Una domanda o un rinnovo in corso non dimostrano l’iscrizione attuale. Per gli aggiornamenti consultare la prefettura indicata nella scheda o la [White List nazionale](https://prefettura.interno.gov.it/it/white-list-nazionale).

Per i controlli manuali la scheda rinvia anche a Registro Imprese, ANAC SOA e Accredia. Nessun dato viene importato da questi tre servizi.

## Criteri e tracciabilità

1. Il perimetro è limitato agli operatori già selezionati da `buildIncarichimetro.py`. Il codice fiscale AGCM o l’unico identificativo numerico di 11 cifre dell’estratto prefettizio deve superare il controllo formale e corrispondere al codice fiscale ANAC tramite la stessa chiave derivata. L’archivio prefettizio non distingue sempre tra partita IVA e codice fiscale. L’incompatibilità della denominazione fa scartare il riscontro. La sola somiglianza del nome non basta.
2. Sono ammesse solo corrispondenze univoche per operatore nel foglio AGCM e per operatore, autorità e registro nelle White List. Registri distinti restano separati. AGCM richiede una decisione entro l’edizione e una scadenza successiva all’edizione. Per le White List si escludono le iscrizioni con ulteriori condizioni testuali che la scheda non può rappresentare.
3. Il file generato conserva chiavi derivate, riferimenti di riga e impronte SHA-256 degli input e dei documenti prefettizi indicate dall’archivio. I numeri di riga valgono per la versione osservata. Nel CSV si contano i record logici, intestazione inclusa. I collegamenti istituzionali possono offrire edizioni successive.
4. Lo scopo è rendere verificabili gli affidamenti pubblici. Si riportano solo elementi fattuali pertinenti. Codici fiscali, sedi e documenti integrali restano fuori dal file generato. La chiave derivata non garantisce l’anonimato. Rimangono applicabili le condizioni di riuso di ciascuna fonte. L’indice degli aggiudicatari deriva dai dati ANAC in CC BY-SA 4.0.

## Aggiornamento manuale

Eseguire dalla radice dopo avere aggiornato `incarichimetroAwards.json` o in presenza di nuove edizioni dei registri. Servono Python 3.11 o successivo, openpyxl 3.1.5 e curl. La build del sito utilizza solo l’estratto generato.

```sh
(
  set -eu
  umask 077
  cache=$(mktemp -d)
  trap 'rm -rf -- "$cache"' EXIT
  curl -fsSL --retry 2 -o "$cache/agcm.xlsx" 'https://www.agcm.it/risorse/elenco_rating.xlsx?ver=1'
  curl -fsSL --retry 2 -o "$cache/public_snapshot.json" 'https://raw.githubusercontent.com/colazeta/italian-anti-mafia-whitelist/main/data/publication/public_snapshot.json'
  curl -fsSL --retry 2 -o "$cache/wl-data.csv" 'https://colazeta.github.io/italian-anti-mafia-whitelist/data/registry.csv'
  checked=$(TZ=Europe/Rome date +%F)
  python3 -B scripts/contracts/buildFornitoriRiscontri.py "$cache" --checked "$checked"
  python3 -B scripts/contracts/buildFornitoriRiscontri.py "$cache" --checked "$checked" --verify
)
```

Il generatore verifica dimensione e impronta del CSV sul manifesto di pubblicazione. Con `--verify` ripete l’estrazione senza scrivere e controlla che corrisponda al file generato. La riproduzione storica richiede gli stessi input e la stessa data di consultazione. In caso di discordanza attendere che manifesto e archivio siano allineati. Prima di pubblicare confrontare le differenze, controllare manualmente i nuovi abbinamenti e le eventuali rettifiche delle fonti, aggiornare i conteggi e le date in questa nota. Se un dato è contestato, ricontrollare il riferimento originale e correggere o rimuovere l’abbinamento alla fonte.
