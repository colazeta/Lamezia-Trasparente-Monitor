# Quanto costa abitare a Lamezia Terme?

[Apri Casa](https://lamezia-trasparente.pages.dev/atlante-territoriale/?tema=casa). La mappa mostra le variazioni delle quotazioni medie di riferimento per foglio catastale. Cerca un codice come B-75, una località o una via. Per i risultati della ricerca conta il foglio intero. I riferimenti locali aiutano a orientarsi.

## Variazioni per foglio catastale

[Centro di Sambiase · B-75](https://lamezia-trasparente.pages.dev/atlante-territoriale/?tema=casa&scala=variazioni&livello=fogli&area=B-75&dal=20251&al=20261) e [Sant’Eufemia · C-14](https://lamezia-trasparente.pages.dev/atlante-territoriale/?tema=casa&scala=variazioni&livello=fogli&area=C-14&dal=20251&al=20261) hanno lo stesso valore di partenza, 885 €/m² nel primo semestre 2025. Un anno dopo i punti medi ponderati sono 930 e 840 €/m². Leggi il [metodo e i riscontri con Zornade](VARIAZIONI.md) e il [calcolo sugli stessi civici](PANEL.md).

## Collegamenti delle edizioni precedenti

Restano disponibili le [analisi per zona OMI](https://lamezia-trasparente.pages.dev/atlante-territoriale/?tema=casa&modo=0) e i collegamenti già condivisi come [corso Giovanni Nicotera](https://lamezia-trasparente.pages.dev/atlante-territoriale/?tema=casa&scala=vie&via=CORSO+GIOVANNI+NICOTERA). La scelta delle diverse geografie non compare più nel percorso principale.

- [Strade e sezioni, criteri di abbinamento e verifiche](MICRO.md) e [fogli catastali](FOGLI.md).
- [Annunci e servizi, campione e metodo](ANNUNCI.md).
- [Dove trovare gli annunci per via](STRADE.md), [canone concordato](ACCORDO.md) e [limiti della precisione geografica](PRECISIONE.md).

## Come leggere la prima edizione

- [Risultati, confronti e robustezza](RISULTATI.md) e [associazioni con il territorio](RELAZIONI.md). In cinque anni la mediana delle variazioni reali è −13,4% a copertura 95% e −13,3% a copertura 99%. Il salto in C4 e D18 coincide con la revisione del 2024. Evitare di attribuirlo a uno specifico investimento.
- [Quotazioni di vendita e locazione](OMI.md). 2.968 osservazioni lametine in 41 semestri dal 2006 S1 al 2026 S1. I primi sei semestri sono parziali. Le categorie sono specifiche per stato e tipologia. I dati mancanti non valgono zero.
- [Geografie di ciascun semestre e confini costanti](GEOGRAFIE.md). 28 edizioni dal 2012, con un vuoto nel primo semestre 2014. I confini odierni includono l'aeroporto, privo di quotazione residenziale. La ponderazione per superficie è una stima. Le geometrie web sono semplificate.
- [Scambi e intensità del mercato](volumi.md), [annunci, atti e controllo Zornade](NOTE.md), [redditi, costo del denaro, inflazione e prezzi delle abitazioni](CONTESTO.md). Un annuncio, un intervallo zonale e un atto misurano fenomeni diversi. Le transazioni sono comunali. Nessun prezzo di compravendita è imputato al singolo edificio. Dati elaborati da [Zornade](https://zornade.com) solo per il riscontro campionario della trascrizione OMI; non sono la fonte delle serie, delle geometrie o delle elaborazioni dell’Atlante. Il CSV delle variazioni mantiene il credito del riscontro separato dalla fonte dei valori. Gli archivi OMI originali e i raccordi geografici non contengono dati restituiti da Zornade.
- [Popolazione, abitazioni, servizi e trasformazioni](INCROCI.md) e [proposte per l'illuminazione](NOTTE.md). Le schede indicano la data di riferimento e la natura stimata dei dati territoriali. I punti di intervento non misurano la luce presente.
- Per le verifiche di dettaglio consultare [audit delle quotazioni](omi_audit.json), [campi anomali](omi_issues.csv), [verifiche geografiche](audit.json) e [controlli](controlli.json).

### Limiti dei livelli tematici

Al 12 dicembre 2026 le pagine del [SUE](https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/20151) e del [SUAP](https://www.comune.lamezia-terme.cz.it/it/unita_organizzative/20177) documentano le competenze degli uffici. Da queste pagine e dai [dati aperti comunali](https://comune.lamezia-terme.cz.it/it/documenti_pubblici/opendata-del-comune-di-lamezia-terme) non è stata ricavata una serie geocodificata completa di permessi, fine lavori o attività economiche aperte e cessate. Una pratica non prova che i lavori siano terminati. Il numero di residenti e il consumo di suolo non permettono di stimare il numero di nuovi alloggi.

[Urban Atlas 2021 di Copernicus](https://land.copernicus.eu/en/products/urban-atlas/urban-atlas-2021) è organizzato per aree urbane funzionali. Copertura locale, anno e corrispondenza tra categorie d'uso e verde effettivamente accessibile restano da verificare prima di produrre un indicatore. Nessun punteggio ambientale sintetico. Le distanze geometriche non misurano il tempo di percorrenza. I dati catastali non sono usati per attribuire valori agli indirizzi.

## Aggiornamento e controlli

Dalla radice del progetto, in un ambiente Python 3.12 separato, con i dati preesistenti degli atlanti disponibili, usare una cartella di destinazione ancora libera.

```sh
python -m pip install -r scripts/territorio/casa/requirements.txt
python -B scripts/territorio/casa/refresh.py --mode locked --cache /tmp/lt-cache --out /tmp/edizione
```

Con `locked` l'archivio delle quotazioni segue il manifest versionato. I servizi geografici e censuari possono restituire rettifiche. Con `offline` servono cache OMI e GeoPOI già popolate e un'impronta geografica uguale a quella della ripartizione censuaria pubblicata. La modalità offline riusa tale ripartizione e la fotografia degli annunci. Per cercare novità eseguire il comando seguente.

```sh
python -B scripts/territorio/casa/refresh.py --mode refresh --macro --cache /tmp/lt-cache --out /tmp/nuova-edizione
```

1. Controllare ogni mese le uscite e le revisioni. Verificare FOI e TAEG mensili, IPAB trimestrale, OMI semestrale, transazioni, dichiarazioni e censimenti annuali alle rispettive pubblicazioni. Confrontare `changes.json`, impronte dei file, massimi temporali, conteggi, anomalie e perimetri. Rinnovare la cache geografica per una verifica retrospettiva. Un errore interrompe la generazione della candidata senza cambiare l'edizione pubblicata.
2. Verificare separatamente i materiali con aggiornamento editoriale, tra cui annunci, atti, redditi MEF, serie anteriori al 2009, IMI storico, sezioni, servizi e cronologia. Conservare fonte, licenza, data, data di riferimento e motivazione di ogni revisione. Per i portali non procedere ad acquisizioni automatiche senza un canale autorizzato.
3. Controllare la copertura degli incroci sulle nuove geometrie, anche con codici uguali. Rivedere etichette, periodi, riferimenti fissi, discontinuità e note. Copiare solo dopo la verifica i file di `web/` in `artifacts/lamezia-trasparente/src/data/casa/`, il pacchetto compresso in `artifacts/lamezia-trasparente/public/data/casa/` e il nuovo manifest in `scripts/territorio/casa/omi/`. Versionare insieme gli eventuali input macroeconomici rivisti, le verifiche e le note. Il registro delle revisioni è la cronologia Git di queste cartelle.
4. Eseguire i test di regressione e controllare sia la mappa sia le tabelle da tastiera e su telefono. La sezione carica codice e dati su richiesta. Il GeoPackage si scarica separatamente. Le interrogazioni delle fonti non avvengono nel browser del visitatore.

```sh
pnpm --filter @workspace/lamezia-trasparente exec vitest run src/components/atlas/housing/housing.test.ts src/components/atlas/housing/micro.test.ts src/components/atlas/housing/change.test.ts src/test/atlante-territoriale.test.tsx src/test/atlante-accessibility.test.tsx --maxWorkers=1
pnpm run typecheck
pnpm run build
```

Per questa edizione il controllo di ripetibilità offline ha riprodotto i dodici oggetti JSON pubblicabili. La verifica interattiva ha incluso le nove viste di dettaglio, le due mappe sincronizzate, i periodi privi di confini, la selezione da tastiera nel grafico, la riproduzione temporale e gli scaricamenti. Le prove a 320, 390, 768, 1.024 e 1.440 pixel riguardano il modulo dell'atlante. Non costituiscono una certificazione di accessibilità dell'intero sito.
