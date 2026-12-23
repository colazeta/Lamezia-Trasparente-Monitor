# Natale lametino

Sezione pubblica `/natale/`, aperta il 23 dicembre 2026. Racconta le feste dall’Immacolata all’Epifania, i cibi e i canti di Nicastro, Sambiase e Sant’Eufemia. La raccolta è parziale e non stabilisce origine, antichità o diffusione di un’usanza.

- Testi e fonti: `artifacts/lamezia-trasparente/src/data/natale.ts`
- Pagina: `artifacts/lamezia-trasparente/src/pages/Natale.tsx`
- Immagini: `artifacts/lamezia-trasparente/src/assets/natale/`

## Fonti

I testi sono riscritture brevi di articoli della stampa locale, con autore, testata, data e collegamento in ogni scheda. Non riportano passaggi copiati. La pubblicazione online di un articolo non concede diritti di riproduzione.

| Tema | Fonte |
| --- | --- |
| Immacolata, grispelle | Francesco Ielà, il Lametino, 8 dicembre 2025 |
| Santa Lucia a Nicastro | Anna Colistra, italiani.it, 13 dicembre 2018 |
| Novena a Sambiase | Francesco Gaspare La Scala, Sambiase.com, già nel Vocabolario |
| Vigilia, nove pietanze | LameziaTerme.it, 24 dicembre 2018 |
| Pranzo di Natale, turduni, torrone | Francesco Ielà, il Lametino, 24 dicembre 2018 |
| Crocette, pignolata, turdilli | Gianna Maione, italiani.it, 26 dicembre 2018 |
| Strina | Martina Falvo, italiani.it, 28 dicembre 2018 |
| Fhocara | Lamezia Oggi, 31 dicembre 2015, e il Lametino, 28 dicembre 2023 |
| Presepe vivente di Sambiase | il Lametino, 14 dicembre 2026, e l’agenda Vivere Lamezia |
| Zampogna | il Lametino, 23 dicembre 2023 |
| Pastorali di Francesco Fiorentino | Gianna Maione, italiani.it, 24 dicembre 2018 |

## Limiti noti

- Le fonti sono quasi tutte giornalistiche. Manca un riscontro su studi etnografici o su testimonianze registrate.
- Il numero delle pietanze della Vigilia viene da un solo racconto. Un articolo del 2026 parla di tredici, ma riguarda i paesi del Savuto e non è stato usato.
- Sui turdilli le ricette divergono. La scheda segue quella con vino rosso e vino cotto.
- Il numero dell’edizione del presepe vivente cambia da una fonte all’altra e non compare nella pagina.
- L’attribuzione delle pastorali a Fiorentino segue la fonte citata.

## Illustrazioni

Le immagini sono originali, disegnate via codice con IA nello stesso stile. La veduta iniziale accosta il castello, San Teodoro, la cattedrale e il corso. È una composizione di fantasia. I due palazzi a sinistra non esistono. L’avviso è nella pagina, sotto «Fonti e illustrazioni».

La veduta iniziale è composta da livelli WebP mossi via CSS (luci, mezzi, primo piano, neve). Non usare un file video: `scripts/archivio_sedute/guard.py` blocca ogni file audio o video nel sito distribuito, a tutela delle registrazioni delle sedute. L’animazione si può fermare e resta ferma quando il dispositivo chiede di ridurre il movimento.

## Aggiornare la sezione

1. Leggere la fonte e verificare che parli di Lamezia prima di aggiungere una scheda.
2. Conservare gli `id`, usati anche come ancore, per esempio `/natale/#vigilia`.
3. Collegare voci del Vocabolario, poesie, storie del Calendario ed eventi già presenti. Il test controlla che esistano.
4. A dicembre aggiornare i collegamenti agli eventi del presepe vivente e la data `checked`.
5. Per testimonianze di famiglia documentare consenso e attribuzione prima della pubblicazione.
