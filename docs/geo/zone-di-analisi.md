# Zone di analisi

Trentanove zone coprono tutto il comune. Sono l’unità con cui il sito somma e confronta: Atlante, schede, atti ed eventi. Pagine: `/zone` e `/zone/:id`.

**Stato: in uso.** Nomi confermati dal responsabile il 30 dicembre 2026. I confini sono del progetto, non del Comune. I nomi hanno una fonte. Edizione 1.0, 30 dicembre 2026.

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
- **Sotto i 300 residenti** le percentuali e le medie per residente (autobus, bici) non compaiono: Statale 280, Gabella, Serra Castagna e Vallericciardo, Aeroporto, Area industriale.
- **Variazione 2021–2023.** Alcuni salti sono ampi, come Ginepri (+70%). Il censimento permanente unisce registri e indagini campionarie: su aree piccole il valore oscilla.
- **Atti, cronaca, incidenti.** Ogni fatto vale uno. Si divide fra i luoghi che nomina, poi ogni luogo fra le sue zone: superficie per le aree, lunghezza per le vie.
- **«A Nicastro», «a Sambiase», «a Sant’Eufemia».** Se la fonte non dice altro, il fatto si divide fra le zone comprese in quel vecchio comune, in proporzione ai residenti 2023. Lo ha deciso il responsabile il 30 dicembre 2026. È una ripartizione, non una posizione.
  - Le zone comprese sono quelle della tabella: 18 per Nicastro, 12 per Sambiase, 9 per Sant’Eufemia.
  - Il nome del comune non conta se il fatto nomina anche un luogo preciso lì dentro. «Via Piave, Nicastro» è via Piave.
  - Vale lo stesso per gli edifici di cui il repertorio sa solo il vecchio comune, come il teatro Costabile.
  - «A Lamezia» riguarda tutta la città e resta senza una zona.
  - **Come si vede.** Sulla mappa la quota entra nel colore. Il numero accanto alla zona conta solo chi ha un posto, la nota dice «più una parte di 5 noti solo “a Nicastro”». Nella scheda della zona hanno un gruppo a parte, «A Nicastro, senza una zona precisa». Nei filtri si leggono insieme agli altri.
  - La regola sta in [`old-towns.ts`](../../lib/civic-atlas/src/old-towns.ts) e la usano Atlante, atti e temi, Cronache, proposte, contratti, eventi e schede delle zone.
- **Nelle schede** un fatto è della zona se il suo luogo ci sta almeno per metà. Gli altri vanno sotto «Anche in altre zone». Una via conta se almeno il 5% del tracciato è nella zona.
- **Senza perimetro, ma con una zona certa.** Contrada Scordovillo, Timpone, la scuola Scinà e Ponte Sant’Antonio. L’elenco, con il perché, è in `luoghiSenzaPerimetro`.
- **Tutta la città.** Gli atti che riguardano l’intero comune, o un luogo senza perimetro, non compaiono nelle schede.
- **Dati con confini propri.** Quotazioni, luce, autobus, bici, incidenti sulle statali e segnali termici arrivano alle zone con un peso, quadretto per quadretto di 20 m. Il peso sono le case per i prezzi, i residenti per autobus e bici, la superficie per la luce, la lunghezza per le strade. Il dettaglio di partenza resta a un tocco.
- **Il voto resta ai seggi.** Si conta lì e i confini dei seggi sono stimati: una percentuale per zona direbbe come ha votato una frazione, e la [decisione di pubblicazione](atlante-elettorale-2025.md#decisione-di-pubblicazione--11-dicembre-2026) lo esclude. Le zone danno solo i nomi. Dal 30 dicembre 2026 al suo ritiro, lo stesso giorno, l’Atlante ha mostrato una stima per zona.
- **Incidenti sulle statali.** Per chilometro di strada, con incidenti e chilometri accanto. Un conteggio premierebbe la zona con più strada. Serve almeno mezzo chilometro.

## Dove si usano

Le zone sono l’unità principale di tutto il sito. Ogni pagina può avere un dettaglio più fine, mai un altro modo di dividere la città.

| Pagina | Che cosa fa la zona | Dettaglio |
| --- | --- | --- |
| Oggi, `/` | «Zona per zona»: tre confronti a sorte, con massimo, minimo e tutte le altre | Scheda della zona, Atlante |
| Atlante, `/esplora/mappe` | Ogni statistica parte dalle zone, tranne il voto | Sezioni, zone OMI, celle, fermate, chilometri. Voto: sezioni elettorali |
| Atlante territoriale | Mappa, tabella, confronto e ricerca | Sezioni ISTAT, con `unita=sezioni` |
| Atlante dei temi | Filtro per luogo e primo livello del confronto | Vie, edifici, sezioni, fogli |
| Casa e affitti | Scelta della zona e nome delle zone OMI, dei fogli e delle sezioni | Zone OMI, fogli, vie |
| Voto | Inquadratura, ricerca e nome accanto a ogni seggio | Sezioni elettorali |
| Osservatorio ambientale | Giorni con segnali per zona | Singolo episodio |
| Strade, luce notturna | Filtro, ricerca ed elenchi | Via, incrocio, chilometro, tratto |
| Bici e percorrenze | Residenti raggiunti in ogni zona | Sezioni ISTAT |
| Cronaca, contratti, proposte, eventi | Filtro per zona | Luogo indicato dalla fonte |
| Ricerca | Ogni zona è un risultato | |

Regole comuni:

- **Le scritte sulle mappe** sono i nomi delle zone, dalle più popolate. Se due si coprono resta la prima.
- **Un luogo prende una zona** se almeno un quarto della sua area ci cade dentro e le zone scelte ne coprono insieme almeno la metà. «Nicastro», «Sambiase» e «Sant’Eufemia» hanno una regola a parte: [tutte le zone comprese](#come-si-leggono-i-dati).
- **Una zona OMI, un foglio o un seggio** porta il nome delle zone dove vive almeno un quarto dei suoi residenti o, per i fogli, della sua superficie. Il codice resta accanto.
- **I vecchi collegamenti** per località ISTAT aprono la zona che la contiene.
- Nelle Memorie vale un’altra regola: [una città sola](../memorie.md), senza confronti fra le sue parti.

## I confronti di Oggi

«Zona per zona», nella pagina iniziale, estrae tre statistiche. Per ognuna mostra dove il valore è più alto, dove è più basso e la città intera. Sotto, una scala con tutte le zone: parte da una zona a caso e si scorre per leggere le altre. Le due frecce passano una zona alla volta, anche fra chi ha lo stesso valore.

- **Una sola unità.** Si parla sempre di zone, tutte insieme. Quartieri e frazioni non fanno due classifiche: lo ha deciso il responsabile il 30 dicembre 2026.
- **Quando cambiano.** A ogni apertura, a ogni nuovo giorno e con «Altri tre confronti». Il dispositivo ricorda che cosa è già uscito e parte da ciò che manca. L’elenco resta nel browser.
- **Dodici statistiche**, con titolo, unità e valori dell’Atlante: residenti, 65 anni e più, fino a 14 anni, stranieri, studi terziari, occupati, automobili, case, vendita, affitto, autobus, bicicletta.
- **Restano fuori** la variazione dei residenti, che nelle zone piccole oscilla troppo, la luce notturna, che ha un’unità difficile da leggere, il voto, la cronaca e gli incidenti raccontati dalla stampa, che dipendono dalla copertura.
- **Pari merito.** Compare chi ha più residenti, con accanto «come Acquafredda» o «come altre 6 zone».
- **Cautela.** Le quotazioni dicono che non sono prezzi di mercato. Se il massimo o il minimo ha meno di mille residenti, la scheda dice che bastano poche famiglie a spostare il valore. Sotto i 300 residenti una zona non partecipa: nell’Atlante densità e quotazioni possono quindi avere un minimo diverso.

La regola è in `src/lib/atlante/confronti.ts`, il disegno in `src/components/home/HomeZone.tsx`. Residenti, aeroporto e clima nel tempo restano nell’apertura della raccolta Dati.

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
- `zone.json`: la versione leggera usata dalle pagine, con la quota di ogni luogo e i valori di ogni statistica.

Per le altre pagine, in `src/data`: `zone.json` (nomi, sezioni, seggi, zone OMI, fogli), `zone-forme.json` (contorni) e `zone-luoghi.json` (le zone di ogni luogo del repertorio). Si leggono con `src/lib/zoneCitta.ts`, `zonaInPunto.ts` e `zoneDiLuogo.ts`.

Ontologia: `lt:AnalysisZone`, sottoclasse di `lt:PlaceIdentity`, in [`territory.ttl`](../../artifacts/lamezia-trasparente/public/semantic/territory.ttl). `lt:composedOfCensusSection` lega la zona alle sue sezioni, `lt:analysisZone` un luogo alle sue zone.

## Aggiornare

```bash
node scripts/build-atlante.mjs
```

Test: `src/lib/atlante/zone.test.ts`, `src/lib/atlante/confronti.test.ts`, `src/lib/civicZones.test.ts`, `src/pages/zone/zone.test.tsx`.
