# Atlante unico

Una sola mappa per nove temi, in [`/esplora/mappe`](../../artifacts/lamezia-trasparente/src/pages/atlante/AtlanteUnico.tsx). Riferimenti #2687 e #2413. Le viste specialistiche restano ai loro indirizzi e diventano approfondimenti.

## Quali statistiche entrano

Una statistica entra se il valore cambia da un posto all’altro e si può confrontare: quote, densità, prezzi, passaggi. Il catalogo è in [`statistiche.ts`](../../artifacts/lamezia-trasparente/src/lib/atlante/statistiche.ts).

| Tema | Statistiche | Tessere |
| --- | --- | --- |
| Territorio | Residenti per km², variazione 2021–2023, anziani, giovani, stranieri, studi terziari, occupati, automobili | Sezioni ISTAT |
| Abitare | Vendita e affitto al m², case ogni 100 famiglie | Zone OMI, sezioni ISTAT |
| Ambiente | Segnali termici VIIRS per km², 2012–2025 | Pixel del satellite |
| Muoversi | Passaggi di autobus entro 400 m, servizi a 15 minuti in bici | Fermate, sezioni ISTAT |
| Incidenti | Incidenti con lesioni per chilometro, incidenti riferiti dalla stampa | Tratti ACI, luoghi |
| Luce | Radianza notturna | Celle VIIRS |
| Atti e proposte | Tutti, proposte, lavori e contratti, in Consiglio | Luoghi |
| Cronaca | Ipotesi di reato, tutta la cronaca | Luoghi |
| Elezioni | Affluenza e voti ai candidati sindaco, due turni | Sezioni elettorali stimate |

Restano fuori:

- i conteggi per sezione (residenti, famiglie, abitazioni, edifici), che dicono soprattutto quanto è grande la sezione;
- gli strati che segnalano soltanto l’esistenza di un confine, come le sezioni censuarie accese o spente;
- la qualità dell’aria, che ha poche stazioni e nessuna distribuzione interna al comune;
- i beni confiscati, finché la fonte espone una sola coordinata comunale.

L’elenco di codici di sezione in Open Data è stato tolto per la stessa ragione.

## Come si distribuisce un fatto

Non c’è una mappa di calore. Il motore è [`spalma.ts`](../../artifacts/lamezia-trasparente/src/lib/atlante/spalma.ts), senza dipendenze.

1. Ogni fatto vale uno. Se nomina più luoghi, si divide fra loro. Un luogo citato insieme a ciò che lo contiene conta una volta, nel più preciso.
2. Ogni luogo ha una forma. Il peso si divide per la superficie della forma: `densità = fatti / km²`.
3. Dentro la forma il valore è uniforme, fuori è zero. Le forme sovrapposte si sommano.
4. La somma sulla mappa torna sempre al numero dei fatti. Lo controllano i test.

Un atto su Nicastro (10,7 km²) aggiunge 0,09 per km². Lo stesso atto su piazza Mazzini (0,1 km²) ne aggiunge circa 10.

Una distribuzione uniforme non dice dove sia avvenuto il fatto dentro la zona. Dice che non lo sappiamo.

## Come si riconosce la forma

Le forme sono costruite da [`build-atlante.mjs`](../../scripts/build-atlante.mjs) a partire dal repertorio territoriale. La pagina mostra quanti fatti ricadono in ogni gruppo.

| Gruppo | Forma | Fonte |
| --- | --- | --- |
| Zona, perimetro ufficiale | Località e sezioni | ISTAT, basi territoriali 2021 |
| | Fogli e sezioni catastali | Agenzia delle Entrate, INSPIRE |
| | Lungomare | Zona OMI E26 |
| | Bella, Capizzaglie, Savutano | [Zone di analisi](zone-di-analisi.md) omonime |
| | Area industriale | Località produttive ISTAT «Zona Industriale I» e «II» |
| Zona, perimetro ricostruito | Nicastro e Sambiase | Sezioni del centro abitato ISTAT, separate con le sezioni catastali A e B |
| | San Teodoro, Anzaro | Sezioni il cui punto interno cade nell’inquadratura documentata |
| | Cafaldo | Zona del centro storico di Sambiase, che lo contiene |
| | Località Calvario | [Zona di analisi](zone-di-analisi.md) omonima |
| Via | Tracciato, più 60 m intorno | OpenStreetMap, ACI per la statale 18 |
| | Celle di 60 m con almeno un civico, solo se manca il tracciato | ANNCSU, 2 giugno 2026 |
| Punto | Intorno di 150 m, o metà dell’inquadratura quando è più larga | Repertorio dei luoghi pubblici |
| Solo il comune | Tutto il territorio comunale | OpenStreetMap |

- Un edificio senza posizione usa la via, il foglio o il quartiere che lo contiene. Se nemmeno questi hanno una forma, resta «senza perimetro» e non entra in mappa.
- Nessun perimetro nasce da un nome. Timpone, i torrenti e le piste in progetto restano senza.
- I perimetri ricostruiti servono solo a questa distribuzione. Non sono confini ufficiali di quartiere.
- **La cronaca non li usa**, né qui né in Cronache. Una zona ha sempre un perimetro di ISTAT, Catasto o Agenzia delle Entrate, dichiarato nell’elenco ([regola](../cronaca.md#luoghi-e-perimetri)). Le vie seguono il tracciato OpenStreetMap. Atti, proposte e contratti usano ancora i perimetri ricostruiti, ma le vie seguono lo stesso tracciato.
- Le coordinate dei civici sono spesso sbagliate: solo il 45% cade entro 150 m dalla via omonima di OpenStreetMap. Valgono solo dentro l’inquadratura verificata della via o, se manca, quando sono almeno otto e quasi tutti vicini fra loro. Altrimenti la via resta senza posizione. [Regole e controlli](zone-di-analisi.md#le-vie-seguono-il-tracciato).
- Sono pubblicate solo celle aggregate, mai l’elenco dei civici.

## Per zona

Ogni statistica si apre per [zona](zone-di-analisi.md), l’unità principale del sito. Fa eccezione il voto, che resta alle sezioni elettorali. Il selettore sotto la mappa porta al dettaglio di partenza: sezioni, zone OMI, celle, fermate, chilometri o singoli segnali. L’indirizzo aggiunge `per=dettaglio`.

- Censimento, atti, cronaca e incidenti si sommano.
- Quotazioni, luce, autobus e bici sono medie pesate su quadretti di 20 m: per case, residenti o superficie.
- Autobus e bici non hanno un valore sotto i 300 residenti.
- Gli incidenti ACI si leggono per chilometro di strada nella zona, da almeno mezzo chilometro. I segnali termici diventano segnali per km².
- Il valore della città, nella scheda, usa lo stesso calcolo.

I nomi di sezioni, zone OMI, seggi e celle usano le stesse zone.

## Cautele per dato

- **Cronaca.** Copertura della stampa, non rischio. Gli episodi noti solo a livello comunale si dividono su 161 km² e danno lo stesso valore ovunque: nessuna posizione. La mappa di Cronache è questa stessa carta, con i filtri della rassegna ([metodo](../cronaca.md#mappa-degli-episodi)).
- **Segnali termici.** Ogni rilevazione occupa il suo pixel, da 262 a 555 m di lato. Dal 2018 i satelliti sono due, quindi gli anni recenti contano più passaggi.
- **Autobus.** Qui non si divide per la superficie: chi sta entro 400 m in linea d’aria conta tutti i passaggi. Molte fermate hanno una posizione indicativa.
- **Sezioni piccole.** Le quote richiedono almeno 50 residenti, la densità almeno mezzo ettaro. Il tratteggio vuol dire senza dato, non zero.
- **Prezzi.** Media fra minimo e massimo OMI. Nella zona rurale, senza abitazioni civili quotate, valgono quelle economiche.
- **Elezioni.** Solo per sezione elettorale, mai per zona. Confini stimati, come nell’[atlante elettorale](atlante-elettorale-2025.md). I candidati seguono l’ordine dei voti e usano la stessa scala di colore.

## Verificare la distribuzione

- La frase in testa all’elenco dice quale quota di territorio, a partire da dove è più fitto, raccoglie metà del totale. Celle di 100 m per i fatti, sezioni per i residenti.
- Per le quote dice fra quali valori sta la metà centrale delle tessere.
- L’elenco riporta conteggio e superficie, così la densità si può rifare a mano. Toccando una riga si vede il perimetro usato.

## Carta

Canvas disegnato alla risoluzione dello schermo, senza tasselli esterni. Mercatore con scala calibrata a 38,93° N. La densità si ricalcola a ogni ingrandimento, quindi i bordi restano netti. Una sola scala di colore per il dato, vermiglio per ciò che si aggiunge sopra. Due superfici colorate insieme non si leggono: un secondo tema si aggiunge come cerchi o linee.

L’indirizzo conserva la statistica e le aggiunte: `/esplora/mappe?dato=atti&sopra=piste`.

## Aggiornare

```bash
node scripts/build-atlante.mjs           # rigenera, Node 22.18 o successivo
node scripts/build-atlante.mjs --check   # confronta con i dati
```

La build del sito lo esegue da sola. Atti e incidenti arrivano da `atlante-civico.fatti.json`, generato con l’indice civico, la cronaca dalle schede di Cronache: un fatto nuovo entra in mappa se il suo luogo è nel repertorio.

Test: `src/lib/atlante/atlante.test.ts`, `src/pages/atlante/AtlanteUnico.test.tsx`, `src/test/cronacaMappa.test.tsx`.
