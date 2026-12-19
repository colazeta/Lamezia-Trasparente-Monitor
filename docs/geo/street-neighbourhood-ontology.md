# Stradario e territorio di Lamezia Terme

Riferimenti [#2257](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2257) e [#2254](https://github.com/colazeta/Lamezia-Trasparente-Monitor/issues/2254).

## Copertura verificata

L’edizione ANNCSU del 2 giugno 2026 contiene 1.320 voci. Le 1.078 strade e piazze sono il denominatore della tabella. Il grafo contiene anche 17 schede stradali di altre fonti (15 dai dossier notturni, Piazza 5 Dicembre e Via Pietro Mennea). Le 1.095 identità di tipo `lt:Street` comprendono quindi 1.078 voci di tipo `lt:RegisteredOdonym`. Le altre 242 voci ANNCSU comprendono contrade, località, vocaboli e otto rioni. Il repertorio conserva 69 località statistiche nominate da ISTAT nelle basi territoriali 2021 e 317 sezioni di censimento. Le 99 sezioni di case sparse restano senza nome di località.

| Riscontro per strada | Strade |
| --- | ---: |
| Solo documentale | 50 |
| Documentale e spaziale | 228 |
| Solo spaziale | 647 |
| Solo rinvio nominale o elettorale | 90 |
| Nessuno dei precedenti | 63 |
| **Totale** | **1.078** |

Per 925 strade (85,8%) esiste almeno un’associazione. Delle 278 con fonti documentali, 274 hanno un riferimento a quartiere o località e quattro solo a una sezione catastale nei documenti. Le 875 con riscontri spaziali comprendono 766 strade con contesto catastale e 831 con località statistica, con sovrapposizioni. La copertura dei confini dei quartieri rimane indeterminata.

Le 153 strade senza associazione comprendono 85 voci senza accessi nel registro, 65 con gruppi distanti senza riscontro comune, due senza poligono univoco e una senza posizioni idonee. I rinvii aiutano la ricerca e non contano come associazioni. La coda di 93 denominazioni non riconciliate riguarda le liste di servizio originarie e può includere più fonti per lo stesso nome. Non va sommata alle 153 strade.

Sull’intero registro risultano 3.169 attestazioni per 3.139 coppie distinte. Le 332 attestazioni documentali riguardano 290 voci. Di queste attestazioni, 20 provengono dal campo LOCALITA’ di ANNCSU, 276 da elenchi di servizio e 36 da altri documenti. Le restanti 2.837 attestazioni derivano dagli accessi.

## Criteri di identificazione

L’identità di una voce dipende dal codice nazionale. Via Calia, Piazza Stocco e Contrada Annunziata hanno ciascuna due codici. Le schede consentono il confronto delle voci omonime. Un nome ambiguo non seleziona un codice in base all’ordine, alla presenza di accessi o al seggio. Per esempio, Piazza Stocco nell’ordinanza 35/2026 resta esclusa dalle associazioni.

I rioni Santa Lucia e Caruso e i quartieri Pietraliscia e Orto di Renda sono toponimi documentati in `geo-landmarks.ts`. I riferimenti CNR, comunali e cartografici valgono per la denominazione. Nessun perimetro deriva dal nome. Le tre sezioni catastali A, B e C mantengono identificatori propri, separati dai quartieri storici e dalle località ISTAT. I richiami storici ai nomi di Nicastro, Sambiase e Sant’Eufemia servono alla navigazione.

## Fonti e aggiornamento

- `street-area-evidence.ts` conserva le liste di servizio 2016, 2022 e luglio 2025, i metodi di riconciliazione e i casi in revisione. I tipi stradali, le abbreviazioni e l’ordine dei nomi sono verificati sul registro. In assenza di tipo serve una denominazione completa univoca.
- `street-extra-evidence.ts` riporta per ogni gruppo fonte, data, URL e riferimenti verificati. Le integrazioni comprendono gli avvisi di Lamezia Multiservizi del 19 aprile e 20 giugno 2011, l’inventario comunale del 18 settembre 2013, la scheda 6 del piano di protezione civile del 2018, il piano tecnico-economico 2019 (zone 7–10), la cronaca del 18 ottobre 2019 su Piazza Benedetto Croce, gli avvisi comunali 2025 e l’ordinanza 35 del 7 luglio 2026. Si registrano riferimenti fattuali selezionati a luoghi pubblici, con attribuzione e collegamento all’originale. I documenti e le mappe di terzi non sono ripubblicati e conservano le proprie condizioni di riuso.
- Le date sono quelle delle fonti. Una sede storica o un elenco di servizio documenta un contesto puntuale. Ad esempio, via Sabotino compare sotto Sant’Eufemia nella scheda dell’ex CIAPI e a San Pietro Lametino nell’avviso sulla fermata del 2025. L’avviso identifica esplicitamente le vie alla partenza. Nessuna relazione è dedotta dal seggio. Le indicazioni di foglio dell’inventario sono associate alla sezione catastale.
- A ogni nuova edizione controllare i documenti originali e i diritti di riuso, aggiungere solo i riferimenti verificati, conservare data e provenienza e riesaminare omonimie e denominazioni cambiate. Aggiornare le impronte dei file solo dopo verifica. Il flusso di generazione ricalcola gli esiti e blocca riferimenti mancanti o duplicati.

## Riscontri spaziali

La procedura associa gli accessi allo stradario tramite identificativo nazionale. Verifica 22.757 righe, esclude i 345 accessi segnalati dal controllo qualità, le coordinate fuori dalla finestra di plausibilità e le posizioni condivise da più di due odonimi. Conta posizioni distinte, senza pubblicare coordinate, numeri civici o identificativi degli accessi.

Per evitare che coppie lontane di punti si convalidino a vicenda, si usano le soglie di 250 m e del 75% già adottate per le inquadrature dell’Atlante, applicate qui alle posizioni. Le soglie sono scelte metodologiche. Il calcolo non usa i riquadri cartografici. Si formano gruppi connessi per distanze fino a 250 m. Se un gruppo contiene almeno il 75% delle posizioni, si considera solo quello. Altrimenti, con almeno tre posizioni si scartano gli isolati e si mantengono solo le aree riscontrate in ogni gruppo rimasto. Con due posizioni distanti si richiede un riscontro comune. Un singolo punto resta un riscontro limitato. Per via Abruzzi rimangono le fonti su Bella e vengono esclusi i contesti spaziali discordanti.

Si controllano i poligoni ISTAT e i 237 fogli INSPIRE, inclusi i fori. Si escludono prima le appartenenze multiple a sezioni diverse, poi i punti a meno di 5 m dai bordi. Più fogli della stessa sezione non moltiplicano i riscontri. Le geometrie semplificate, le coordinate incerte e i tratti realmente discontinui possono causare omissioni. Le fasce 1, 2 e 3+ descrivono il supporto della singola associazione.

## Verifica e pubblicazione

Eseguire `pnpm --filter @workspace/lamezia-trasparente run atlante` e `pnpm --filter @workspace/civic-atlas test`. Verificare anche `pnpm run typecheck` e `pnpm run build`. Non modificare gli output generati.

L’indice `streetAreas` in `/data/atlante-civico.json` mantiene risoluzione per ID, motivi di esclusione, omonimie e copertura. Il grafo `/data/atlante-civico.jsonld` collega ciascuna attestazione ai due estremi, con metodo, fonte, data ed estensione indeterminata. Il vocabolario è in `/semantic/territory.ttl`. I collegamenti sono consultabili in entrambe le direzioni nelle schede. Nessuna menzione si propaga lungo queste relazioni. Gli indicatori di attenzione conservano il loro perimetro.

Per i casi residui servono tratti stradali ufficiali identificati e delimitazioni o raccordi documentati del Comune. Vedere lo [schema di richiesta al SIT](richiesta-raccordo-stradario-quartieri.md).
