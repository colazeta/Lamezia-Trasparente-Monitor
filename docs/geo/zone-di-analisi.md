# Zone di analisi

Trentanove zone coprono tutto il comune. **Sono l’unità con cui il sito somma e confronta**, al posto di quartieri, località, zone OMI e aree di massima. Pagine: `/zone` e `/zone/:id`.

**Stato: in uso.** Nomi confermati dal responsabile il 30 dicembre 2026. I confini sono del progetto, non del Comune. I nomi hanno una fonte. Edizione 1.0, 30 dicembre 2026.

## Dove si usa

Il 30 dicembre 2026 il responsabile ha chiesto di portare questa unità ovunque.

| Dove | Prima | Ora |
| --- | --- | --- |
| Atlante | Sezioni, zone OMI, pixel, fermate, chilometri, luoghi | Zone. La tessera della fonte è il dettaglio, a un tocco (`per=dettaglio`) |
| Cronache, mappa e filtro | Località ISTAT, sezioni catastali, zone OMI | Zone. I luoghi scritti nelle fonti sono il dettaglio |
| Vivere Lamezia | «Nicastro», «Sambiase» e altri nomi scritti a mano | Zone, dal punto della sede |
| Proposte civiche | Quattro aree di massima | Zone, dai punti o dai luoghi nominati |
| Atlante dei temi | «Luoghi» con quartieri, vie ed edifici insieme | Zone in classifica e in testa al filtro. Dentro una zona, i luoghi che i suoi atti nominano |
| Confronto fra territori | Quartieri, senza residenti | Zone, con i residenti: atti ogni 1.000 abitanti, quota di atti e quota di popolazione |
| Scheda della zona | Censimento, atti, cronaca, eventi | Anche prezzi, autobus e bici |

Restano da portare: filtro dei contratti, beni confiscati, Atlante territoriale.

**Il voto non si riporta sulle zone.** Si conta nella sezione elettorale, i confini delle sezioni sono stimati e circa un quarto dei residenti sta fuori dalla zona prevalente della sua sezione. La [decisione di pubblicazione](atlante-elettorale-2025.md) esclude di dire come vota una frazione. Nell’Atlante le zone danno a quelle tessere i confini e i nomi.

## Perché un catalogo nostro

Non abbiamo trovato una suddivisione ufficiale in quartieri con i confini.

- Lo [Statuto comunale](https://dait.interno.gov.it/documenti/statuti/statuto-comune-cz-lamezia-terme.pdf) prevede le circoscrizioni. Nella parte letta, fino all’articolo 77, non ne indica nomi o confini.
- La [sintesi del Piano strutturale](https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/documenti-psc/ra_sintesi_non_tecnica_dic_2012.pdf), a pagina 16, riconosce sette centri storici: Nicastro, Sambiase, Bella, Sant’Eufemia, Sant’Eufemia Vetere, San Pietro Lametino e Zangarona. Non disegna quartieri.
- Le zone OMI dell’Agenzia delle Entrate servono alle quotazioni e sono troppo larghe per descrivere la città.

Se il Comune pubblica una suddivisione, diventa il riferimento e questo catalogo si adegua.

## Tre livelli

1. **Comune storico.** Nicastro, Sambiase e Sant’Eufemia Lamezia, uniti nel 1968. I confini sono le sezioni catastali A, B e C.
2. **Zona.** L’unità di analisi. Una sola per ogni punto del territorio.
3. **Luogo.** Vie, piazze, edifici, contrade e quartieri del repertorio. Un luogo può stare in più zone, con una quota per ciascuna.

Un quartiere non è sempre una zona. Bella, Savutano e Capizzaglie coincidono. San Teodoro e Cafaldo stanno dentro i centri storici di Nicastro e di Sambiase. «Nicastro» copre 11 zone.

## Regole

- **Sezioni intere.** Una zona unisce sezioni di censimento ISTAT 2021 e non ne taglia nessuna. Così residenti, famiglie, case e auto si sommano senza stime.
- **Partizione.** Le 317 sezioni stanno ognuna in una zona sola. La costruzione si ferma se una manca o si ripete.
- **Un pezzo solo.** Ogni zona è un poligono continuo, senza buchi.
- **Confini riconoscibili.** Dove possibile seguono ferrovia, strade principali e margine dell’abitato.
- **Taglia confrontabile.** In città fra 1.800 e 5.500 residenti. Le frazioni possono averne molti meno.
- **Una frazione, una zona.** Valgono le frazioni dell’Anagrafe comunale nel Piano di protezione civile. Le contrade sparse seguono il seggio in cui votano.
- **Comune storico.** La zona segue il vecchio confine quando le sezioni lo consentono. Cinque zone restano sotto il 95%: Carrà (57% a Nicastro), Capizzaglie (76%), Barbuto e Ferrantazzo (88%), Statale 280 (90%), Sant’Eufemia Lamezia (91%).
- **Nome.** Nessun nome inventato. `nomeDa` dice di che tipo è, `fonti` da dove viene. La costruzione si ferma se un nome non ha una fonte. Dove non l’abbiamo trovata il nome è dichiarato come riferimento.
- **Identificativo stabile.** Se un confine cambia, cambia l’edizione. Un `id` tolto non si riusa.

## Da dove vengono i nomi

- `elettorale`: [Comune, delibera n. 203 del 2 settembre 2021: centri abitati dell’Ufficio elettorale](https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/EL.COMUNALI/attopubblicato_2021_100_203.pdf)
- `protezione`: [Comune, Piano di protezione civile: frazioni, scuole e zone, 2018](https://lamezia-terme-api.cloud.municipiumapp.it/system/attachments/attachment/attachment/1/5/5/0/3/3/Scheda_6__Il_modello_d_intervento.compressed.pdf)
- `seggi`: [Comune, stradario elettorale 2025](https://lamezia-terme-api.municipiumapp.it/system/attachments/attachment/attachment/1/8/6/7/8/1/Stradario_elettorale.pdf)
- `istat`: [ISTAT, località abitate 2021](https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/)
- `psc`: [Comune, Piano strutturale: centri storici, 2012](https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/documenti-psc/ra_sintesi_non_tecnica_dic_2012.pdf)
- `autobus`: [Lamezia Multiservizi, linee 211 e 3](https://www.lameziamultiservizi.it/trasporti/orari-e-linee/)
- `consiglieri`: [Lameziaterme.it, nota di due consiglieri comunali, 22 dicembre 2026](https://www.lameziaterme.it/lamezia-luminarie-cristiano-villella-periferie-dimenticate/)
- `commissario`: [Commissario per la bonifica delle discariche, scheda territoriale di Lamezia](https://www.commissariobonificadiscariche.governo.it/media/ov4m4ih1/531-scheda-geografica-lamezia.pdf)
- `lametino`: [Il Lametino, storia di via Miceli](https://www.lametino.it/Ultimora/lamezia-quella-via-salvatore-miceli-che-in-realta-non-esiste-ecco-la-vera-storia-della-strada-dedicata-a-una-chiesetta-del-600.html)
- `contratto`: [Comune, contratto per la messa in sicurezza della località Calvario](https://lamezia-trasparente.pages.dev/contratti/925885790510042)

Casi decisi:

- **Scinà** unisce via Scarpino, via Murat e via Guiscardo. L’Ufficio elettorale vi mette via della Vittoria e via del Progresso, le linee 211 e 3 via Gronchi, via Scarpino, via Murat e via Guiscardo.
- **Barbuto e Ferrantazzo** è il centro abitato di via Reillo. Contiene il municipio e l’ospedale.
- **Rettifilo** è viale San Bruno, fra Sant’Eufemia e Sambiase, secondo il quadro conoscitivo del Piano strutturale. Non indica viale Marconi.
- **Canneto e Chianta** è il nome della scuola comunale e delle contrade che votano alla sezione 31, lungo viale Marconi.
- **Razionale** è attestato per l’inizio di via Miceli. Alla zona aggiunge lo stadio, perché il nome copre solo una parte.
- **Serra Castagna e Vallericciardo** sono due frazioni in una zona. Le circonda una sola sezione di case sparse e separarle la taglierebbe.
- **Stazione di Nicastro** e **Statale 280** sono riferimenti: non abbiamo trovato un nome attestato.

Confronto con l’Anagrafe comunale del 31 gennaio 2018, dove il perimetro è diverso dal nostro: Bella 3.374 e qui 3.528, Fronti 936 e 902, Zangarona 856 e 1.087, Bucolia 635 e 690, Gabella 211 e 246, Caronte 830 e 901, San Minà 329 e 421, Acquafredda 569 e 366, Acquadauzano 422 e 344.

## Le zone

| Comune storico | Zona | Identificativo | Nome da | Fonti | Sezioni | km² | Residenti 2023 |
| --- | --- | --- | --- | --- | ---: | ---: | ---: |
| Nicastro | Nicastro, centro storico | `nicastro-centro-storico` | storico | psc | 13 | 0,4 | 3.141 |
| Nicastro | Nicastro centro | `nicastro-centro` | posizione | protezione | 14 | 0,5 | 5.424 |
| Nicastro | Stazione di Nicastro | `stazione-nicastro` | riferimento | — | 9 | 0,6 | 3.080 |
| Nicastro | Bella | `bella` | centro | elettorale, protezione | 8 | 0,5 | 3.528 |
| Nicastro | Razionale e stadio | `razionale` | quartiere | lametino, protezione | 8 | 0,7 | 3.252 |
| Nicastro | Calvario | `calvario` | localita | contratto | 3 | 0,4 | 1.855 |
| Nicastro | Scinà | `scina` | centro | elettorale, seggi, autobus | 4 | 2,5 | 5.390 |
| Nicastro | Misà e via del Progresso | `misa` | localita | seggi, consiglieri | 3 | 2,2 | 3.432 |
| Nicastro | Via dei Bizantini | `via-dei-bizantini` | quartiere | consiglieri | 3 | 0,5 | 2.555 |
| Nicastro | Barbuto e Ferrantazzo | `barbuto-ferrantazzo` | centro | elettorale, seggi | 8 | 1,2 | 3.391 |
| Nicastro | Capizzaglie | `capizzaglie` | quartiere | consiglieri, commissario, seggi | 5 | 6,7 | 3.022 |
| Nicastro | Annunziata e Serra | `annunziata-serra` | localita | istat, seggi | 4 | 3,0 | 482 |
| Nicastro | Magolà | `magola` | frazione | protezione, istat | 1 | 0,3 | 475 |
| Nicastro | Fronti | `fronti` | frazione | elettorale, protezione, seggi | 4 | 4,1 | 902 |
| Nicastro | Zangarona | `zangarona` | frazione | elettorale, protezione, seggi | 10 | 6,8 | 1.087 |
| Nicastro | Verità e Lagani | `verita` | localita | istat, consiglieri | 6 | 5,5 | 1.216 |
| Nicastro | Carrà | `carra` | localita | seggi, istat | 10 | 12,1 | 1.413 |
| Nicastro | Statale 280 | `statale-280` | riferimento | — | 17 | 14,5 | 75 |
| Sambiase | Savutano | `savutano` | quartiere | consiglieri, commissario | 5 | 1,2 | 2.881 |
| Sambiase | Canneto e Chianta | `canneto-chianta` | localita | protezione, seggi | 4 | 0,9 | 2.175 |
| Sambiase | Sambiase, centro storico | `sambiase-centro-storico` | storico | psc | 5 | 0,4 | 2.786 |
| Sambiase | Sambiase centro | `sambiase-centro` | posizione | protezione | 8 | 0,5 | 3.397 |
| Sambiase | Anzaro e Villaggio Kennedy | `anzaro` | quartiere | commissario, protezione | 7 | 0,6 | 2.884 |
| Sambiase | Caronte | `caronte` | frazione | protezione, seggi | 10 | 12,1 | 901 |
| Sambiase | Gabella | `gabella` | frazione | elettorale, protezione, seggi | 1 | 0,2 | 246 |
| Sambiase | Bucolia | `bucolia` | frazione | protezione, istat | 12 | 7,0 | 690 |
| Sambiase | Acquafredda | `acquafredda` | frazione | elettorale, protezione, seggi | 5 | 5,8 | 366 |
| Sambiase | San Minà | `san-mina` | frazione | protezione, seggi | 8 | 5,9 | 421 |
| Sambiase | Acquadauzano | `acquadauzano` | frazione | elettorale, protezione, seggi | 9 | 5,6 | 344 |
| Sambiase | Serra Castagna e Vallericciardo | `serra-castagna` | frazione | protezione, seggi | 11 | 5,7 | 172 |
| Sant’Eufemia Lamezia | Sant’Eufemia Lamezia | `sant-eufemia` | centro | elettorale, protezione | 26 | 2,2 | 3.042 |
| Sant’Eufemia Lamezia | Marinella | `marinella` | localita | istat, protezione | 5 | 0,7 | 824 |
| Sant’Eufemia Lamezia | Cafarone e Bellafemmina | `cafarone` | localita | istat, protezione | 7 | 5,3 | 441 |
| Sant’Eufemia Lamezia | Ginepri | `ginepri` | localita | protezione, seggi | 8 | 3,6 | 412 |
| Sant’Eufemia Lamezia | Sant’Eufemia Vetere | `sant-eufemia-vetere` | frazione | protezione, psc | 15 | 4,2 | 482 |
| Sant’Eufemia Lamezia | Bosco Amatello | `bosco-amatello` | localita | istat, seggi | 8 | 3,3 | 529 |
| Sant’Eufemia Lamezia | San Pietro Lametino | `san-pietro-lametino` | frazione | elettorale, protezione, psc | 14 | 10,3 | 382 |
| Sant’Eufemia Lamezia | Aeroporto | `aeroporto` | uso | — | 4 | 5,3 | 47 |
| Sant’Eufemia Lamezia | Area industriale | `area-industriale` | uso | protezione | 15 | 17,8 | 98 |

La definizione, con la descrizione e l’elenco delle sezioni, è in [`zone_analisi_lamezia.json`](../../data/processed/territorio/zone_analisi_lamezia.json). È l’unico file da modificare a mano.

## Come si leggono i dati

- **Censimento.** Somme esatte delle sezioni. Le quote si calcolano sulle somme, non sulla media delle sezioni.
- **Sotto i 300 residenti** le percentuali non compaiono: Statale 280, Gabella, Serra Castagna e Vallericciardo, Aeroporto, Area industriale.
- **Variazione 2021–2023.** Alcuni salti sono ampi, come Ginepri (+70%). Il censimento permanente unisce registri e indagini campionarie: su aree piccole il valore oscilla.
- **Atti, cronaca, incidenti.** Ogni fatto vale uno. Si divide fra i luoghi che nomina, poi ogni luogo fra le sue zone: superficie per le aree, lunghezza per le vie.
- **«A Nicastro», «a Sambiase», «a Sant’Eufemia».** Se la fonte non dice altro, il fatto si divide fra le zone comprese in quel vecchio comune, in proporzione ai residenti 2023. Lo ha deciso il responsabile il 30 dicembre 2026. È una ripartizione, non una posizione: la mappa dice quanti sono e la scheda li tiene in un gruppo a parte, «A Nicastro, senza una zona precisa».
  - Le zone comprese sono quelle della tabella: 18 per Nicastro, 12 per Sambiase, 9 per Sant’Eufemia.
  - Il nome del comune non conta se il fatto nomina anche un luogo preciso lì dentro. «Via Piave, Nicastro» è via Piave.
  - Vale lo stesso per gli edifici di cui il repertorio sa solo il vecchio comune, come il teatro Costabile.
  - «A Lamezia» riguarda tutta la città e resta senza una zona.
  - La regola sta in [`old-towns.ts`](../../lib/civic-atlas/src/old-towns.ts) e la usano Atlante, atti, Cronache, agenda e proposte.
- **Nelle schede** un fatto è della zona se il suo luogo ci sta almeno per metà. Gli altri vanno sotto «Anche in altre zone». Una via conta se almeno il 5% del tracciato è nella zona.
- **Senza perimetro, ma con una zona certa.** Contrada Scordovillo, Timpone, la scuola Scinà e Ponte Sant’Antonio. L’elenco, con il perché, è in `luoghiSenzaPerimetro`.
- **Tutta la città.** Gli atti che riguardano l’intero comune, o un luogo senza perimetro, non compaiono nelle schede.
- **Quanto deve starci.** Una via conta se almeno il 5% del tracciato è nella zona, un’area se lo è il 10%: i perimetri di fonti diverse non combaciano al metro. Le regole sono in [`regole.ts`](../../artifacts/lamezia-trasparente/src/lib/atlante/regole.ts), uguali per pagine e generatore.
- **Colore e numero.** Sulla mappa un fatto in tre zone pesa un terzo in ciascuna. Nell’elenco compare in tutte e tre, con «anche in altre zone»: è il numero delle schede che si aprono. Un fatto noto solo «a Nicastro» colora ogni zona per la sua quota ma non entra nel numero: la nota dice «più una parte di 5». Nelle liste filtrate per zona si legge insieme agli altri, contato a parte.

### Dalle tessere delle fonti alle zone

Prezzi, luce, autobus, bici e incidenti hanno tessere che non coincidono con le zone. Il valore della zona è una nostra elaborazione, con un peso dichiarato in pagina.

| Statistica | Valore della zona | Resta senza valore |
| --- | --- | --- |
| Vendita, affitto | Media delle zone OMI, pesata sulle abitazioni di ogni sezione. L’elenco riporta minimo e massimo delle zone OMI con almeno il 10% delle case | Se meno di metà delle case ha una quotazione |
| Autobus | Passaggi entro 400 m da ogni punto della sezione, media pesata sui residenti | Sotto i 300 residenti |
| Bicicletta | Servizi raggiunti in 15 minuti, media delle sezioni pesata sui residenti | Sotto i 300 residenti |
| Luce | Media delle celle VIIRS, pesata sulla superficie | Mai |
| Segnali termici | Rilevazioni con il centro nella zona, per km² | Mai |
| Incidenti per chilometro | Incidenti e chilometri di A2, SS 18 e SS 280, divisi fra le zone attraversate | Sotto mezzo chilometro osservato |

- Dentro una sezione case e residenti si considerano distribuiti in modo uniforme: non sappiamo di più. Nelle sezioni rurali grandi l’errore è maggiore.
- Fuori dalle zone OMI urbane il prezzo di vendita è quello delle abitazioni economiche della zona rurale, come nella tessera di partenza.

## Le vie seguono il tracciato

Le coordinate dei civici nell’ANNCSU non bastano. Nell’edizione del 2 giugno 2026 le 329 vie con lo stesso identico nome in OpenStreetMap hanno 11.796 accessi con coordinate: solo il 45% cade entro 150 m dalla via. Via delle Terme risultava per il 42% nella zona di Scinà.

Ora, in ordine:

1. il tracciato OpenStreetMap con lo stesso nome (409 vie, anche con un nome abbreviato);
2. il perimetro della piazza;
3. i civici dentro l’inquadratura verificata della via;
4. i civici, se sono almeno otto e nove su dieci stanno vicini. Sulle vie controllabili questa regola indovina tre volte su quattro;
5. nessuna posizione.

Il confronto fra i nomi ignora accenti e differenze fra via e viale. Un nome abbreviato vale solo se in città ce n’è uno soltanto.

La cronaca segue la [sua regola](../cronaca.md#luoghi-e-perimetri): perimetri di una fonte, vie disegnate e punti. Qui si legge soltanto in quale zona cadono.

## Le aperture

Ogni pagina si apre con la veduta della sua zona. La città è di notte ed è accesa solo la zona. L’elenco mostra la città intera con le sole luci delle strade.

`scripts/territorio/zone/aperture.py` le disegna dai dati che il progetto ha già, senza fotografie e senza generatori di immagini:

| Vero | Illustrativo |
|---|---|
| Rilievo TINITALY a 100 m, dentro il comune | Rilievo oltre il confine: un profilo indicativo dei monti |
| Costa, corsi d’acqua, strade, ferrovia e pista, OpenStreetMap | Alberi, campi, tetti, colori, finestre, lampioni |
| Sagome e, dove note, altezze degli edifici, OpenStreetMap e Microsoft | Altezze mancanti: un valore tipico per la superficie |
| Direzione dello sguardo e del tramonto a fine dicembre | Volumi del Castello e del Bastione sulle loro impronte, righe del campo dello stadio D’Ippolito |

- Direzione, distanza e punto inquadrato di ogni zona stanno in `VISTE`. Una zona nuova ne ha bisogno, altrimenti lo script si ferma.
- Una veduta non è una prova: non mostra lo stato attuale di un luogo.
- Serve Python con numpy, scipy, numba, opencv-python e Pillow. Tutte insieme richiedono circa due minuti: `NUMBA_CACHE_DIR=/tmp/numba python3 scripts/territorio/zone/aperture.py`. Con un identificativo ne rifà una sola.

## File pubblici

- [`zone-di-analisi.geojson`](../../artifacts/lamezia-trasparente/public/data/atlante/zone-di-analisi.geojson): confini e dati sommati, WGS84.
- [`zone-sezioni.csv`](../../artifacts/lamezia-trasparente/public/data/atlante/zone-sezioni.csv): la zona di ogni sezione ISTAT.
- `zone.json`: la versione leggera usata dalle pagine, con la quota di ogni luogo e le letture delle altre tessere.

[`zoneLuoghi.json`](../../artifacts/lamezia-trasparente/src/data/zoneLuoghi.json) è l’indice che serve a chi non carica la mappa: la zona di sedi, proposte e luoghi di Cronache. Lo scrive lo stesso generatore, a ogni build.

- **Sedi.** La zona in cui cade il punto. Se il punto è indicativo e la fonte scrive il nome di una zona, vale quel nome.
- **Atti.** L’indice civico (`atlante-civico.json`) ha un campo `zones` con le zone, i residenti e la quota di ogni luogo. Le zone stanno fuori da `places`: sono un’unità, non un luogo nominato da una fonte.
- **Proposte.** I punti verificati. Senza, o se il punto rappresenta un’area, i luoghi nominati che il repertorio riconosce: 78 proposte su 147, prima 21. In un’etichetta come «contrada Rotoli, ambito di Nicastro» il comune fa da indirizzo e non aggiunge zone. Una via nota solo dai civici vale se non c’è un luogo più sicuro.

Ontologia: `lt:AnalysisZone`, sottoclasse di `lt:PlaceIdentity`, in [`territory.ttl`](../../artifacts/lamezia-trasparente/public/semantic/territory.ttl). `lt:composedOfCensusSection` lega la zona alle sue sezioni, `lt:analysisZone` un luogo alle sue zone.

## Aggiornare

```bash
node scripts/build-atlante.mjs
```

Test: `src/lib/atlante/zone.test.ts`, `lib/civic-atlas/src/memory.test.ts`, `src/pages/zone/zone.test.tsx`.
