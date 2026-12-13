# Lamezia di notte

L’atlante è disponibile in **Esplora → Territorio e legalità → Lamezia di notte** e nel selettore degli atlanti. La pagina pubblica è [l’atlante notturno](https://lamezia-trasparente.pages.dev/atlante-notturno). I frammenti `#priorita-3` e `#dossier-3` aprono rispettivamente il tratto e il dossier della terza posizione.

## Ambito e limiti

Edizione del 12 dicembre 2026. Si tratta di una selezione civica per programmare verifiche. La luminosità osservata dallo spazio comprende altre strade e sorgenti private. Per stabilire la necessità di lavori occorre verificare la competenza del gestore, contare i passaggi nel periodo di buio, rilevare gli impianti e misurare illuminamento e uniformità sulla carreggiata. Le immagini diurne localizzano i punti di osservazione. L’assenza di oggetti nella cartografia non dimostra l’assenza di lampioni.

La rete selezionata misura 155,25 km. Sono disponibili 31 denominazioni con almeno 800 m continui. Su 3.836 finestre sovrapposte di 800 m, a passo di 20 m più la posizione finale, ciascuna denominazione riceve lo stesso peso totale distribuito sulle sue finestre. Per ogni finestra si calcolano i percentili ponderati di traffico e scarsità di luce, contando i pari per metà. L’indice è la radice quadrata del loro prodotto. Si mantiene il tratto con indice maggiore per ogni nome e si pubblicano i primi 30. Uno stesso asse fisico può avere più nomi. Foto, accessi, fermate, articoli e segnalazioni sono esclusi dal calcolo. Le simulazioni cambiano il traffico sugli archi abbinati alla denominazione e ripetono la selezione fra 31 nomi. L’ordine in tabella può cambiare per facilitare il confronto. I numeri di priorità restano quelli del calcolo triennale.

## Dati e riuso

- [Markelj e altri, 2026](https://doi.org/10.5281/zenodo.22638377), traffico giornaliero stimato, estratto da `italy.parquet`, somma di leggeri e pesanti ponderata per i metri abbinati. Sulle strade divise può riguardare una singola carreggiata. L’anno esatto dei flussi non è specificato.
- [ANAS, traffico medio](https://www.stradeanas.it/it/dati-di-traffico-medio). Le medie 2024 sono un riscontro esterno al calcolo. Lo scarto percentuale assoluto mediano del modello sulle 43 sezioni statali calabresi abbinate è del 69%. La postazione 3417 sulla SS 18 è esterna ai 30 tratti. Le quote orarie riportate negli allegati provengono da [D’Amico e altri, figura 13B](https://doi.org/10.3390/nitrogen6030084). Non si estendono alle altre strade.
- [Earth Observation Group](https://eogdata.mines.edu/products/vnl/), VIIRS VNL annuale filtrato 2023–25. Si escludono le finestre con celle azzerate in almeno un anno. La radianza del tratto è la media, pesata per metri, delle mediane triennali per cella. Passo locale circa 360 × 460 m, risoluzione del sensore circa 750 m. This product was made utilizing VIIRS Nighttime Lights (VNL V2.1 and V2.2) data produced by the Earth Observation Group, Payne Institute for Public Policy, Colorado School of Mines.
- [Sentinel-2C, 17 luglio 2026](https://earth-search.aws.element84.com/v1/collections/sentinel-2-c1-l2a/items/S2C_T33SXD_20260717T094745_L2A). Combinazione RGB delle bande B04, B03 e B02 a 10 m per pixel sullo stesso riquadro di 1.800 × 1.320 m della vista VIIRS. Contains modified Copernicus Sentinel data 2026.
- [Ortofoto AgEA 2024](https://geoportale.agea.gov.it/image/rest/services/AgEA/Ortofoto_AgEA_2024/ImageServer). Mosaico, ritaglio e riproiezione UTM 33N. Le impronte del servizio per la Calabria coprono tutti i tratti, anche se la regione non compare nella descrizione nazionale. Anno del prodotto, data locale del volo incerta. Riferimenti a Street View tramite coordinate, senza ripubblicare i panorami. Il panorama più vicino può appartenere a una strada diversa.
- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0, ritaglio delle geometrie stradali. Confini comunali ISTAT 2025. Accessi [ANNCSU](https://www.anncsu.gov.it/) usati in forma aggregata. Traffico stimato, quote orarie della ricerca, VIIRS e ortofoto AgEA rielaborati in [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Aggiornamento

La pubblicazione è statica e versionata. Il progetto non richiede token, accesso a servizi privati o mappe esterne per consultare i dossier. La pagina e i dati sintetici vengono caricati solo entrando nell’atlante. La geometria si scarica separatamente e le immagini alla selezione della vista. Se la carta non è disponibile rimangono utilizzabili elenco, tabella e documenti.

Per una nuova edizione aggiornare insieme i dati, l’indice e i documenti. Le posizioni nei collegamenti indicano l’ordine dell’edizione corrente.

1. Aggiornare le fonti e ripetere l’abbinamento spaziale. Riesaminare copertura e scarti rispetto alle postazioni di misura prima di pubblicare nuove stime.
2. Esportare in `artifacts/lamezia-trasparente/public/notte` graduatoria, punti, guida, Excel, dossier individuali, volume web e carta. La carta contiene le geometrie metriche locali, con profili da p1 a p30 e celle in ordine mediana, 2023, 2024 e 2025.
3. Allineare `src/components/notte/tratti.json` agli allegati per numero e denominazione. Per ciascun numero a due cifre sostituire le cinque immagini in `foto` e controllare proiezione, estremi e coordinate dei due dettagli. I file PDF usano il dominio canonico pubblico e i codici QR aprono OpenStreetMap.
4. Aggiornare note e attribuzioni. Rieseguire i test di navigazione e di `atlante-notturno.test.tsx` e verificare la pagina anche su uno schermo piccolo.
