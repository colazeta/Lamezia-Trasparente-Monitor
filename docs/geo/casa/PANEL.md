# Variazioni delle quotazioni OMI a civici costanti

Una strada può attraversare più zone immobiliari. Anche restando nello stesso punto della strada, la zona può cambiare quando l’Agenzia delle Entrate ridisegna i confini. Per ogni semestre disponibile l’Atlante ritrova la zona di ciascun accesso dello stesso stradario. Confronta così le quotazioni di riferimento per gli stessi luoghi.

**È un indicatore costruito da Lamezia Trasparente.** Il prezzo di partenza è il punto medio dell’intervallo zonale OMI, per tipologia, stato e mercato. Gli accessi determinano il peso delle zone. Nessuna osservazione misura la vendita di un’abitazione o la quotazione di un singolo civico. La media può variare in seguito alla revisione dei perimetri e delle fasce di quotazione, anche se le case della via restano le stesse.

## Esempio a Nicastro

Confronto fra i primi semestri 2021 e 2026 per le abitazioni civili in stato normale. Valori di vendita in euro correnti per metro quadrato lordo. Tutti gli accessi delle tre strade sono abbinati in entrambi i semestri.

| Strada | Civici per zona nel 2021 | Civici per zona nel 2026 | Media 2021 | Media 2026 | Variazione |
|---|---|---|---:|---:|---:|
| Via Aldo Moro | 67 B3, 2 B2 | 69 B6 | 968,99 | 1.020,00 | +5,3% |
| Via Capitano Manfredi | 81 B1, 23 C1 | 104 B6 | 1.030,10 | 1.020,00 | −1,0% |
| Corso Giovanni Nicotera | 124 B1, 74 B2, 40 D5 | 170 B6, 68 B5 | 947,02 | 908,57 | −4,1% |

Via Aldo Moro e via Capitano Manfredi condividono la stessa quotazione nel 2026. La differenza fra le variazioni quinquennali dipende dalle zone di partenza e dal cambiamento della zonizzazione, in particolare nel 2024. Dal primo semestre 2025 al primo semestre 2026 entrambe le strade passano da 980 a 1.020 €/m², pari a +4,1%. Dove le zone di riferimento coincidono in entrambi i periodi questa fonte non può evidenziare differenze fra le strade.

### Come si ottiene la variazione

Per ciascuna coppia di semestri si tengono soltanto i civici con una zona identificata in modo univoco a entrambe le date e quotazioni omogenee. Si calcola in ciascun periodo la media dei punti medi delle zone, pesati con il numero di accessi abbinati. La variazione percentuale è il rapporto fra la media finale e quella iniziale, meno uno, moltiplicato per cento. Si arrotonda solo nel risultato. Le unità nette e lorde non si mescolano. Un dato mancante non vale zero.

Per via Aldo Moro, il punto medio del 2021 è 970 €/m² in B3 e 935 €/m² in B2. La media è (67 × 970 + 2 × 935) / 69. Nel 2026 tutti i punti sono in B6, dove la media degli estremi 890 e 1.150 vale 1.020 €/m². Un condominio con un accesso pesa quanto una casa con un accesso. I pesi descrivono la distribuzione degli ingressi, non il numero di alloggi, le superfici abitate o i contratti.

La vista richiede almeno tre civici con due quotazioni confrontabili sulla stessa base di superficie e una copertura di almeno il 95% degli accessi assegnati all’area. Le soglie servono a limitare le variazioni di composizione. Non misurano il numero di compravendite o l’accuratezza statistica. Il grafico fra le due date usa gli stessi civici del confronto. Se manca una quotazione compatibile per uno dei profili inclusi, la serie si interrompe in quel semestre.

| Periodo di confronto con il 2026 S1 | Vie confrontabili | Sezioni confrontabili | Fogli confrontabili |
|---|---:|---:|---:|
| Vendita · 2025 S1 | 951 | 185 | 125 |
| Vendita · 2021 S1 | 862 | 172 | 115 |
| Locazione · 2025 S1 | 845 | 121 | 54 |
| Locazione · 2021 S1 | 67 | 19 | 11 |

Il calo di copertura negli affitti dipende anche dalla diversa indicazione della superficie netta o lorda. Per le vendite, in via Adda i 91 civici confrontabili su 122 fra 2021 S1 e 2026 S1 non bastano per pubblicare la variazione. Anche una copertura del 100% lascia aperto il problema delle revisioni. In via Guido Dorso, ad esempio, tutti i 41 civici passano da E4 a D18. Il +96,1% sul quinquennio misura il salto fra riferimenti di mercato diversi. Non dimostra che i prezzi effettivi della via siano quasi raddoppiati.

## Dati e verifiche del 12 dicembre 2026

La base è lo [stradario ANNCSU al 1° dicembre 2026](MICRO.md). Su 22.757 civici si escludono 124 coordinate già segnalate come sospette e 48 casi senza appartenenza univoca a una sezione ISTAT 2021 e una zona OMI 2026 S1. Si controllano tutte le 1.968 combinazioni di strada, sezione e zona, compresi i conteggi. La denominazione stradale può comprendere tratti discontinui. L’uso retrospettivo delle coordinate attuali prescinde dall’esistenza o dall’uso dell’edificio nel periodo storico.

| Livello | Unità in archivio | Con almeno un accesso assegnato | Accessi assegnati |
|---|---:|---:|---:|
| Vie e località | 1.115 | 1.115 | 22.585 |
| Sezioni ISTAT | 317 | 212 | 22.585 |
| Fogli catastali e allegati | 237 | 147 | 22.397 |

Per i [fogli catastali](FOGLI.md) si escludono 105 accessi entro più fogli e 83 senza foglio univoco per mancata inclusione. Questi 188 accessi restano nella propria strada e sezione. Le unità senza accessi hanno una lista vuota. La copertura spaziale precede il controllo delle quotazioni, quindi da sola non garantisce il confronto.

Si usano i [perimetri integrali OMI](GEOGRAFIE.md) in proiezione UTM 33N, EPSG 32633. Sono disponibili 28 semestri dal primo 2012 al primo 2026, con una lacuna nel primo 2014. Il punto deve ricadere strettamente all’interno di un solo perimetro del semestre. In presenza di più candidati la zona resta indeterminata. Sono esclusi anche i perimetri critici E6 da 2014 S2 a 2016 S1 e R1 nel 2018 S2. La verifica delle sovrapposizioni avviene prima dell’esclusione per evitare di attribuire una seconda zona per esclusione della prima. Non si prolunga una zonizzazione mancante. Per 19.989 civici si dispone di una collocazione univoca in tutti i 28 semestri.

### Formato di panel.json

- `periods` elenca in ordine i semestri cartografici, con quattro cifre per l’anno e una per il semestre. Le posizioni si trovano per codice del periodo, mai per distanza fissa nell’elenco.
- `profiles` contiene le 676 sequenze distinte di codici zonali. Ogni riga segue l’ordine di `periods`. Un valore nullo indica che non si può usare quel semestre per il profilo.
- `vie`, `sezioni` e `fogli` usano le chiavi dello stradario e delle due cartografie. Ogni valore è una lista di coppie con indice del profilo a partire da zero e numero di accessi. Le tre ripartizioni descrivono la stessa popolazione e non si sommano fra loro.
- `audit` contiene data degli accessi, conteggi per semestre e impronte delle fonti. `unique` indica le assegnazioni valide, `multiple` quelle ambigue, `outside` quelle senza un poligono contenente il punto, `critical` quelle con un solo perimetro critico.

Si conservano soltanto conteggi aggregati. Il file non contiene coordinate, numeri civici, prezzi individuali o identificativi di particelle.

## Fonti e aggiornamento

Elaborazione Lamezia Trasparente su [Agenzia delle Entrate – OMI](https://www1.agenziaentrate.gov.it/servizi/geopoi_omi/index.htm), [ANNCSU di Agenzia delle Entrate e ISTAT](https://www.dati.gov.it/node/view-dataset/dataset?id=c069fc68-1d79-4eb4-a01f-c78da6bd053f), [basi territoriali ISTAT](https://www.istat.it/notizia/basi-territoriali-e-variabili-censuarie/) e [cartografia catastale dell’Agenzia delle Entrate tramite AgID](https://www.dati.gov.it/node/view-dataset/dataset?id=71aeb3d2-499d-4fa8-b4ef-91ff7e5d66e4). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.it), con le precisazioni sulla fonte riportate nelle schede dei singoli archivi. Le [quotazioni](OMI.md) provengono dal dataset semestrale dell’Atlante. Il [riscontro campionario](NOTE.md) riguarda la trascrizione degli intervalli OMI. Dati elaborati da [Zornade](https://zornade.com) (solo riscontro; non fonte del pannello). Il pannello viene calcolato direttamente sulle cartografie di fonte pubblica senza ridistribuzione di risposte dell’API.

Da radice del progetto, con le dipendenze del modulo Casa e una cache inizializzata, il comando seguente prepara una versione candidata in una cartella nuova.

```sh
python -B scripts/territorio/casa/refresh.py --mode locked --cache /percorso/cache --out /percorso/candidata
PANEL_DIR=/percorso/candidata/web python -B scripts/territorio/casa/incroci/test_panel.py
```

Con `--mode offline` e cache locale completa il calcolo si ripete senza richieste di rete. Se mancano i dati puntuali originari si ricontrollano i pesi pubblicati rispetto alle impronte storiche e agli indici territoriali già verificati. Ogni aggiornamento dei confini, delle anomalie o dei dati catastali richiede una nuova verifica dei collegamenti e dei risultati di confronto.
