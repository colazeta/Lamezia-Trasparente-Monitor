# Terzo settore

Sezione pubblica `/terzo-settore/`, aperta il 24 dicembre 2026. Mostra gli enti del Terzo settore con sede a Lamezia Terme e le quote del 5 per mille 2025 e 2024.

- Dati: `artifacts/lamezia-trasparente/src/data/terzoSettore.json`
- Calcoli, ricerca ed esportazione: `artifacts/lamezia-trasparente/src/data/terzoSettore.ts`
- Pagina: `artifacts/lamezia-trasparente/src/pages/TerzoSettore.tsx`

## Fonti

| Dato | Fonte | Uso |
| --- | --- | --- |
| Denominazione e sezione | [RUNTS, ricerca enti](https://servizi.lavoro.gov.it/runts/it-it/Ricerca-enti), Ministero del Lavoro, filtro Comune = Lamezia Terme, 24 dicembre 2026 | Registro pubblico |
| 5 per mille 2024 | Elenchi dell’Agenzia delle Entrate, dal [file aperto di risultati5x1000.it](https://github.com/Mic-Fundraiser/5x1000-open-data) | CC BY 4.0, fonte citata in pagina |
| 5 per mille 2025 | Elenchi dell’Agenzia delle Entrate, dalla tabella di [LameziaInforma, 21 giugno 2026](https://www.lameziainforma.it/istituzione/2026/06/21/dal-5x1000-del-2025-destinati-240-46546-euro-a-65-tra-societa-ed-enti-del-terzo-settore-lametini/68010) e dalle [API di risultati5x1000.it](https://risultati5x1000.it/docs) | Numeri pubblici, fonte citata in pagina |
| Totali di Calabria e Italia | API di risultati5x1000.it, anno 2025 | CC BY 4.0 |

## Come sono uniti

Il RUNTS mostra in elenco nome e sezione, non il codice fiscale. Le quote del 5 per mille hanno il codice fiscale. L’abbinamento parte dal nome ed è fatto a mano. Per quattro enti è stato confermato cercando il codice fiscale nel RUNTS: Spazio Copa, Tycke Sport, Anteas-Lametia APS e Fata Protezione Animali.

I nomi in pagina sono ripuliti per la lettura. Il campo `registro` conserva la denominazione ufficiale, usata anche dalla ricerca.

Nel file CSV scaricabile una cella vuota indica un ente non ammesso in quell’anno. Lo zero indica un ente ammesso senza importo.

Controlli nel test: 194 iscritti; nel 2025 90 ammessi, 64 pagati, 8.804 scelte e 240.465,46 euro; nel 2024 89 ammessi, 64 pagati, 8.707 scelte e 217.901,02 euro. L’articolo del 2026 parla di 65 enti: la sua tabella ne elenca 64 con un importo. INRETE ha 8 scelte e nessun importo.

## Limiti

- Contano solo gli enti con sede legale in città. Chi opera a Lamezia da un altro comune non compare, e alcuni enti con sede qui lavorano in tutta la regione.
- Le associazioni non iscritte al RUNTS restano fuori dal registro. Non è un censimento dell’associazionismo.
- Gli importi 2025 vengono dagli elenchi di maggio 2026. L’Agenzia li ha aggiornati a luglio e a novembre: il confronto riga per riga è da fare.
- Stare fuori dall’elenco 2025 non indica un’irregolarità. Serve l’accreditamento, e chi si è iscritto dopo la scadenza non poteva comparire.
- Indirizzo, settori di attività e numero di volontari sono nelle singole schede del RUNTS e non sono ancora raccolti.

## Dati personali

Il RUNTS e il file aperto riportano i rappresentanti legali. Qui non sono stati copiati. Il test controlla che non entrino nei dati.

## Aggiornamento

Manuale. L’Agenzia pubblica gli elenchi in primavera e li corregge durante l’anno.

1. Rileggere l’elenco RUNTS filtrato per Lamezia Terme e aggiornare `registro`.
2. Aggiungere l’anno nuovo in `cinquePerMille`, per codice fiscale, tenendo gli anni precedenti.
3. Aggiornare `territori`, `retrieved_at` e i totali attesi nel test.
4. Cercare nel RUNTS il codice fiscale di ogni abbinamento nuovo o dubbio.
