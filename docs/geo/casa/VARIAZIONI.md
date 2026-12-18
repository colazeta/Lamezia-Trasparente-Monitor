# Variazioni delle quotazioni per microarea

[Apri la mappa](https://lamezia-trasparente.pages.dev/atlante-territoriale/?tema=casa&scala=variazioni). Il confronto iniziale riguarda lo stesso semestre di due anni consecutivi. Premi le date per scegliere i due semestri. I comandi per mercato e valuta permettono di passare alle locazioni o agli euro del 2025. I pulsanti da sei mesi a dieci anni indicano la durata che precede la data finale selezionata. L’unità rimane l’euro per metro quadrato, al mese per i canoni. La tipologia è fissa per rendere leggibili i confronti.

## Mappa dei fogli catastali

La vista principale mostra solo i fogli catastali, allegati inclusi. È una scelta di navigazione. La precisione del valore resta quella delle zone di mercato. Su 237 fogli il confronto di vendita fra i primi semestri 2025 e 2026 è disponibile per 125. Di questi, 117 mostrano un aumento e 8 un calo. I restanti 112 non entrano nella mediana. Mancano abbinamenti per 90 fogli e per altri 22 gli accessi sono meno di tre. Il grigio e la sigla N.d. distinguono un confronto assente da uno zero.

La scala cromatica va dall’arancio al blu con saturazione alle soglie di −8% e +8%. Le etichette mostrano la variazione effettiva, con densità variabile allo zoom. Il filtro scelto si applica alla mappa, alla mediana, alla tabella e al CSV. Il filtro per cambio di zona si sovrappone alle categorie per segno. Le barre della tabella usano una scala simmetrica comune, fissata sul massimo assoluto dell’intero periodo selezionato. La selezione in evidenza presenta fino a quattro esempi con almeno dieci civici, privilegiando due aumenti e due cali quando disponibili. A parità di variazione si preferisce il maggior numero di civici. Il filtro non cambia il valore di un foglio.

Il nome locale indica la zona OMI che copre la maggiore quota della superficie del foglio nella cartografia attuale. La ricerca considera anche le zone secondarie e i codici nazionali. Gli abbinamenti per via servono a orientarsi. Si usano solo le [celle di 50 metri](MICRO.md) con almeno tre accessi della via. Si escludono i centri che non ricadono in un solo poligono del foglio o che distano al massimo 38 metri da un bordo, inclusi fori e altri fogli. La distanza approssimata localmente usa 86.000 e 110.800 metri per grado di longitudine e latitudine. Con la cartografia corrente restano 720 abbinamenti per 656 nomi stradali. Una strada può rinviare a più fogli o mancare dai risultati. Il dato economico usa i conteggi già verificati del foglio, indipendenti da questo ausilio di ricerca.

Le viste già condivise con un’area esplicita restano consultabili per compatibilità. Gli indirizzi generici aprono i fogli catastali. Sono disponibili i [controlli dei perimetri e delle sovrapposizioni](FOGLI.md).

## Cosa misura la mappa

L’[Agenzia Entrate - OMI](https://telematici.agenziaentrate.gov.it/pdf/guidaFornitureOMI.pdf) pubblica un intervallo per zona, tipologia e stato. Per le abitazioni civili in stato normale si calcola il punto medio come semisomma degli estremi. I prezzi di rogito, i prezzi richiesti negli annunci e i canoni concordati restano esclusi.

| Vista | Valori confrontati | Denominatore della copertura |
|---|---|---|
| Vie, sezioni ISTAT, fogli catastali | Media dei punti medi delle zone in cui ricadono gli stessi accessi alle due date | Civici abbinati all’unità territoriale |
| Zone OMI | Punto medio ricostruito sui confini del 2026 S1, con ponderazione per superficie se necessaria | Superficie della zona di riferimento |

La variazione è il rapporto tra il secondo valore e il primo, meno uno, in percentuale. Si calcola sulla precisione disponibile prima degli arrotondamenti. La mediana nella scheda riepilogativa dà lo stesso peso a ciascuna unità con confronto disponibile. L’eventuale differenza fra due medie locali non identifica un effetto causale della strada. Se tutti i civici di due aree appartengono alla stessa zona nei due periodi, quelle aree hanno la stessa variazione OMI.

La [ricostruzione delle zone per ciascun accesso](PANEL.md) usa un insieme fisso di 22.585 accessi ANNCSU del primo dicembre 2026. Si richiedono tre accessi confrontabili e il 95% di copertura, sulla stessa base di superficie. Meno di dieci accessi fanno scattare un avviso. Le soglie sono scelte di presentazione del progetto. Ogni ingresso ha peso unitario a prescindere dal numero di abitazioni. I [simboli delle vie](MICRO.md) sono centri di celle con almeno tre accessi della stessa strada. Un simbolo esprime la variazione della via, senza localizzare un affare.

Le zone usano i [raccordi geografici dell’Atlante](GEOGRAFIE.md) e richiedono il 95% di superficie coperta a ciascun estremo. In entrambe le letture gli intervalli con dati insufficienti restano vuoti. Le variazioni delle medie tra periodi diversi possono riguardare insiemi diversi di civici confrontabili. Nel grafico del singolo periodo, invece, gli accessi restano gli stessi anche nei semestri intermedi. L’opzione in euro 2025 applica il [FOI](CONTESTO.md) ai valori di partenza e arrivo.

Le revisioni della qualità e dell’estensione delle zone possono modificare i valori di riferimento. Il conteggio dei cambi riguarda solo codici diversi alle due date, anche al di fuori della revisione del secondo semestre 2024. Un codice uguale non implica necessariamente confini invariati. In via Vincenzo Tucci, per esempio, il passaggio di un solo accesso da D20 a R2 incide sul risultato semestrale. Il filtro dei cambi di zona aiuta a individuare questi casi.

## Controllo con Zornade del 12 dicembre 2026

Dati elaborati da [Zornade](https://zornade.com) su Agenzia Entrate - OMI, limitatamente al riscontro campionario della trascrizione. La [documentazione dell’API](https://app.zornade.com/api/) descrive il campo `series_origin` della sezione `valuation_history`. Sono state verificate altre cinque serie di 23 semestri dal 2015 S1 al 2026 S1, riferite a particelle associate alle attuali B5, D22 ed E21. Il servizio ha sempre restituito origine `omi_zone_facts`, tipologia Abitazioni civili e stato NORMALE. Le 115 righe comprendono 69 chiavi distinte di zona e semestre. Per tutte le 69 chiavi coincidono i due estremi sia delle vendite sia delle locazioni. Anche i punti medi restituiti corrispondono alla semisomma entro mezzo centesimo. La verifica integra il [precedente riscontro](NOTE.md). I conteggi dei due controlli non vanno sommati perché possono sovrapporsi.

Zornade e l’archivio [OMI del progetto](OMI.md) derivano dalla stessa fonte. Il riscontro verifica la trascrizione, senza validare statisticamente i prezzi a livello di strada o il peso dei civici. Il sito usa l’archivio di quotazioni OMI e la cartografia [GeoPOI](https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/index.htm) elaborata localmente. Non redistribuisce risposte grezze, identificativi di particelle o chiavi di accesso. Nel CSV delle variazioni `fonte` identifica la provenienza dei valori; `verifica_trascrizione` e `verifica_url` riportano soltanto il credito e il collegamento del riscontro campionario, non una verifica di ogni riga esportata. Per ripetere il riscontro usare un accesso autorizzato nel rispetto delle [condizioni di Zornade](https://zornade.com/terms), confrontando tipologia, stato, semestre e codice zona prima dei valori.

## Verifiche

La verifica indipendente su cinque durate di vendita in euro correnti ha riprodotto i risultati per 8.490 combinazioni di area e periodo. 6.113 danno luogo a un confronto, le altre 2.377 conservano una motivazione. I controlli automatici in `change.test.ts` comprendono variazioni di segno opposto nella stessa via, cambi di classificazione, copertura, superficie, arrotondamenti e lettura dei link. I controlli Python e le modalità di aggiornamento sono descritti in [PANEL.md](PANEL.md).
