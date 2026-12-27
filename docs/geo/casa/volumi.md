# Compravendite, abitazioni e cronologia locale

Il file `volumi.json` contiene le serie allineate a `years`. I codici catastali identificano i dieci comuni. CAL indica la Calabria, SUD comprende Abruzzo, Molise, Campania, Puglia, Basilicata e Calabria. MEZ comprende anche Sicilia e Sardegna. ITA copre i comuni presenti nelle forniture OMI e lascia fuori le aree soggette al sistema tavolare. Il campo `audit` contiene i conteggi annuali dei codici comunali disponibili e le impronte dei CSV.

## Volumi

Fonte Agenzia Entrate - OMI. Si usano le sole abitazioni dei [file comunali annuali normalizzati](https://github.com/addisfederico-web/omi-portale/tree/c6ddaa134ec5ce4c1e079d249f1026d2b9548c20/dati/ntn) e si pubblicano aggregati. Attribuzione e rimando all’intermediario vanno conservati. Le condizioni di riuso attribuite dall’intermediario ai dati vanno ricontrollate per ogni nuova fornitura. I valori IMI provengono da singoli dati delle tabelle pubblicate nei rapporti OMI richiamati in `sources`. Le date e i fatti della cronologia sono estratti documentali con i rispettivi collegamenti.

Le NTN misurano il trasferimento di diritti di proprietà sulle abitazioni in proporzione alla quota ceduta. Un atto può riguardare più abitazioni. I valori annuali includono le cinque classi di superficie. Le somme in centesimi evitano gli errori numerici. Il totale 2015–2016, assente in tutti i record dei CSV, è ricalcolato dalle cinque classi. La verifica nazionale restituisce 435.931 e 517.184 NTN arrotondate, coerenti con la serie Patrigest su dati OMI. Negli altri anni il totale coincide con la somma delle cinque classi in ogni riga. Due righe prive di comune e a volume nullo del 2017 sono escluse. Le variazioni dei confini comunali possono interrompere una serie. A Trapani lo scorporo di Misiliscemi ha effetto dal 2021.

L’IMI pubblicato è disponibile solo per le annualità documentate. La serie per Lamezia è riferita alla macroarea provinciale formata dal solo comune. Le precedenti edizioni 2011–2016 sono separate in `imiArchive` dopo la revisione delle NTN del 2018. Non si stima lo stock invertendo rapporti arrotondati. Anche le edizioni più recenti possono essere riviste. Per il 2024 il rapporto del 2025 indicava 719.578 NTN in Italia e 16.409 in Calabria. Nei file comunali qui impiegati si ottengono rispettivamente 720.521 e 16.442, arrotondati. Le variazioni sono sempre calcolate sulla stessa serie comunale.

## Patrimonio abitativo

Fonte [ISTAT, dati per sezioni di censimento](https://www.istat.it/notizia/dati-per-sezioni-di-censimento/), attribuzione richiesta. Le tavole calabresi sono aggregate per codice comunale includendo le sezioni fittizie nel totale comunale. Si somma P1 per la popolazione e A2 per le abitazioni occupate. Nel 1991 si conta A3 per le non occupate, rispettando la definizione di quel censimento. Nel 2001 si sommano A3 e A4 per le abitazioni senza residenti. Dal 2011 si usa A3, che include le abitazioni utilizzate solo da persone non residenti. I totali sono riconciliati con A1 o A8 dove presenti. Per il 2011 si usa A2 + A3. I mutamenti delle modalità di rilevazione tra censimenti tradizionali e permanenti rendono rischioso interpretare l’incremento censito come nuova edificazione. Le abitazioni senza residenti non costituiscono necessariamente un’offerta disponibile. Lo stock censuario ha definizioni diverse dal denominatore catastale dell’IMI. Nel 1991 non si sono associati automaticamente i vecchi codici di Vibo Valentia e Crotone alle nuove province.

## Aggiornamento

Per Python 3.11 o superiore, `stock.py` richiede xlrd e openpyxl. Le serie ISTAT possono essere aggiornate quando escono i dati per sezioni, verificando il tracciato e le definizioni e aggiungendo l’anno a YEARS. Gli archivi già presenti in cache sono riusati. Una revisione richiede una nuova cartella di cache e il confronto delle impronte con l’edizione pubblicata. Per i volumi, dopo il caricamento dei file OMI annuali ntn_YYYY.csv, rigenerare il JSON. Tenere sotto controllo le revisioni dei dati pregressi e rivedere manualmente gli indicatori IMI e gli eventi. Le verifiche interrompono la generazione se manca un anno, cambia un codice comunale, le classi non sommano al totale o gli anni di controllo divergono dai riferimenti.

```sh
python stock.py --raw /tmp/censimenti --download --output stock.json
python volumi.py --raw /tmp/omi --stock stock.json --output volumi.json
python -m unittest -v test_volumi
```
