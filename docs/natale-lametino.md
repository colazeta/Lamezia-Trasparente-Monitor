# Natale lametino

Sezione pubblica `/natale/`, aperta il 23 dicembre 2026. Racconta le feste dall’Immacolata all’Epifania, i cibi, i canti e i versi di Nicastro, Sambiase e Sant’Eufemia. La raccolta è parziale e non stabilisce origine, antichità o diffusione di un’usanza.

- Testi e fonti: `artifacts/lamezia-trasparente/src/data/natale.ts`
- Pagina: `artifacts/lamezia-trasparente/src/pages/Natale.tsx`
- Estratti dei poeti: `artifacts/lamezia-trasparente/src/pages/NatalePoeti.tsx`, caricato a parte perché porta con sé il Vocabolario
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
| Strina | Martina Falvo, italiani.it, 28 dicembre 2018. La formula in dialetto viene da Lamezia Oggi, 31 dicembre 2015 |
| Fhocara | Lamezia Oggi, 31 dicembre 2015, e il Lametino, 28 dicembre 2023 |
| Presepe vivente di Sambiase | il Lametino, 14 dicembre 2026, e l’agenda Vivere Lamezia |
| Zampogna | il Lametino, 23 dicembre 2023 |
| Pastorali di Francesco Fiorentino | Gianna Maione, italiani.it, 24 dicembre 2018 |

## Versi

«La strina dei tre portoni» è un testo originale, scritto con IA il 23 dicembre 2026 per questa pagina. Sono sei quartine di endecasillabi in italiano, con alcune parole lametine. Non è un canto della tradizione e la pagina lo dice accanto al titolo. Una versione in dialetto va affidata a chi lo parla.

Gli estratti di Borelli, Muraca e La Scala vengono da `src/data/poesie.ts` e non sono ricopiati qui. Il testo completo resta nella fonte.

Le pastorali di Fiorentino non sono trascritte. La foto pubblicata da italiani.it mostra le pagine di un libretto di cui non sono noti titolo, curatore e anno. Per pubblicarle serve sapere da quale edizione vengono.

## Limiti noti

- Le fonti sono quasi tutte giornalistiche. Manca un riscontro su studi etnografici o su testimonianze registrate.
- Il numero delle pietanze della Vigilia viene da un solo racconto. Un articolo del 2026 parla di tredici, ma riguarda i paesi del Savuto e non è stato usato.
- Sui turdilli le ricette divergono. La scheda segue quella con vino rosso e vino cotto.
- La Focara di Natale al Redentore era in programma il 30 dicembre 2023. Che cosa sia successo nelle edizioni seguenti resta da verificare.
- Il numero dell’edizione del presepe vivente cambia da una fonte all’altra e non compare nella pagina.
- L’attribuzione delle pastorali a Fiorentino segue la fonte citata.

## Illustrazioni

Le immagini sono originali, disegnate via codice con IA nello stesso stile. La veduta iniziale accosta il castello, San Teodoro, la cattedrale e il corso. È una composizione di fantasia. I due palazzi a sinistra non esistono. L’avviso è nella pagina, sotto «Fonti e illustrazioni».

La veduta iniziale è composta da livelli WebP mossi via CSS (luci, mezzi, primo piano, neve). Non usare un file video: `scripts/archivio_sedute/guard.py` blocca ogni file audio o video nel sito distribuito, a tutela delle registrazioni delle sedute. L’animazione si può fermare e resta ferma quando il dispositivo chiede di ridurre il movimento.

## Banner nella pagina iniziale

`src/components/home/HomeNatale.tsx` mostra il rimando verso la fine, dopo gli atlanti. Compare da solo dall’8 dicembre al 6 gennaio di ogni anno, con il calendario italiano, e poi sparisce. Le date sono in `src/lib/christmasSeason.ts`. È un panorama animato a tutta larghezza con i tre paesi: Sant’Eufemia con il mare, la stazione e il treno, Nicastro con il castello e la cattedrale, Sambiase con le vigne, la fhocara e i cantori della strina.

- Livelli WebP in `src/assets/natale-banner/`, più i tre mezzi già usati nella sezione. Le posizioni nel CSS sono percentuali del panorama, 3000 per 1400.
- Sotto i 64rem l’inquadratura scorre da un paese all’altro. Sugli schermi larghi si vede tutto.
- Le immagini si caricano quando il banner si avvicina. L’animazione si ferma fuori dallo schermo, con il pulsante e quando il dispositivo chiede meno movimento.
- È una composizione di fantasia. Distanze, edifici e ferrovia non corrispondono al vero.

## Aggiornare la sezione

1. Leggere la fonte e verificare che parli di Lamezia prima di aggiungere una scheda.
2. Conservare gli `id`, usati anche come ancore, per esempio `/natale/#vigilia`.
3. Collegare voci del Vocabolario, poesie, storie del Calendario ed eventi già presenti. Il test controlla che esistano.
4. A dicembre aggiornare i collegamenti agli eventi del presepe vivente e la data `checked`.
5. Per testimonianze di famiglia documentare consenso e attribuzione prima della pubblicazione.
