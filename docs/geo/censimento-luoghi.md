# Censimento dei luoghi

Edizione del 24 dicembre 2026. Aggiunge all'Atlante 43 luoghi: impianti sportivi, teatri ed ex cinema, musei, monumenti, palazzi e chiese. L'elenco è in `lib/civic-atlas/src/geo-census.ts`.

## Fonti

| Fonte | A che serve |
| --- | --- |
| Schede dei luoghi del [Comune](https://comune.lamezia-terme.cz.it/it/vivere/702714) | Nome e indirizzo. Lette il 24 dicembre 2026 |
| [Catalogo generale dei beni culturali](https://catalogo.beniculturali.it) | Chiese e santuari storici |
| Stampa locale, siti delle sedi, FAI, GCatholic, Wikipedia per la stazione | Luoghi senza una scheda ufficiale |
| OpenStreetMap (© OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright)) | Inquadratura di 14 luoghi, con gli oggetti già usati in Tracce e Vivere Lamezia |

## Regole

- Un luogo entra se lo documenta una fonte istituzionale o diretta, oppure se lo riportano due fonti indipendenti.
- La via, il quartiere o la località compaiono solo quando li indica la fonte citata.
- L'inquadratura orienta la mappa. Non è un indirizzo, un confine o un punto esatto, e non assegna una sezione censuaria.
- La scheda dice che il luogo esiste. Non dice se è aperto, agibile o in uso: stati e cantieri cambiano e restano fuori dal codice.
- I nomi generici non bastano a riconoscere un luogo. «Chiesa di San Giovanni Battista» e «Chiesa di San Francesco di Paola» indicano ciascuna due chiese e restano senza collegamento.

## Esclusi

| Luogo | Motivo |
| --- | --- |
| Aree sportive di via De Sensi, Magolà e Parco XXV Aprile | La fonte non dice che cosa comprendono |
| Palazzi D'Ippolito, Blasco e Niccoli, Porta di Sant'Antonio | Le due fonti non sembrano indipendenti |
| Chiesa dell'Immacolata, Santuario di Porto Salvo | Identità o quartiere incerti |
| Chiesa di San Domenico | Fa parte del complesso già presente |

Altri 33 nomi compaiono in una sola fonte secondaria e aspettano un riscontro.

## Aggiornare

1. Aprire la fonte del luogo e controllare nome e indirizzo.
2. Cercare la via in `geo-data.generated.ts` e usare il suo codice.
3. Aggiungere il luogo in `geo-census.ts`. L'inquadratura richiede un oggetto OpenStreetMap e la data di lettura.
4. Eseguire i test di `civic-atlas`: rifiutano nomi ambigui, fonti mancanti e legami verso luoghi inesistenti.
5. Rigenerare l'Atlante e controllare quali atti cambiano collegamento.

Gli identificativi sono indirizzi permanenti e non vanno rinominati.

## Limiti

- L'elenco non è completo. Mancano i campi e le palestre private.
- Lo stradario colloca via Aspromonte a oltre due chilometri dal TIP Teatro, che perciò usa l'oggetto OpenStreetMap della strada.
- Per la Casa del Libro Antico la scheda del Comune indica piazza Tommaso Campanella, mentre Tracce usa un punto a oltre 450 metri. L'Atlante segue il Comune. Il punto di Tracce è da ricontrollare.
