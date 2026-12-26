# Regolamenti: versioni e confronto

La sezione `/regolamenti` mostra come cambia un regolamento comunale: testo per
testo, parola per parola, con l'atto che ha introdotto la modifica. Il legame
vale nei due sensi. Da una delibera si arriva agli articoli che ha cambiato; da
un articolo agli atti che lo hanno cambiato.

## Fonte

- Amministrazione trasparente del Comune di Lamezia Terme, sezione
  [Atti amministrativi generali, Regolamenti](https://trasparenza.tinnvision.cloud/traspamm/documenti/interactive/00301390795/?idsezione=243&idperiodosezioni=2&idannopubblicazione=-1&rows=100&page=1).
- La pagina del Comune che rimanda alla sezione indica la licenza «Pubblico dominio».
- Gli atti che hanno modificato il regolamento TARI sono elencati nelle premesse
  della delibera di Consiglio n. 62 del 21 luglio 2026 (`albo-2026-2503`).

## File

| File | Contenuto | Si modifica a mano |
| --- | --- | --- |
| `data/public/norme/registro.json` | Norme, atti, versioni, note | sì |
| `data/public/norme/testi/<norma>/<versione>.md` | Testo letto dal PDF ufficiale | no, lo scrive `estrai.py` |
| `data/public/norme/<norma>.json` | Articoli e commi di ogni versione | no, generato |
| `data/public/norme/indice.json` | Per ogni atto, gli articoli cambiati | no, generato |

Dopo ogni modifica al registro o ai testi:

```sh
pnpm norme:genera
```

## Aggiungere una versione

1. Scaricare il PDF ufficiale e leggerne il testo (servono Python con
   `pdfplumber` e il comando `pdftotext`):

   ```sh
   python3 scripts/norme/estrai.py regolamento.pdf > data/public/norme/testi/<norma>/<versione>.md
   ```

2. Aggiungere l'atto e la versione a `registro.json`, in ordine di data, con
   l'indirizzo e l'impronta SHA-256 del PDF.
3. Se la delibera è stata letta, indicare in `articoli_dichiarati` gli articoli
   che il dispositivo dice di modificare. Altrimenti lasciare `null`.
4. Eseguire `pnpm norme:genera` e leggere il diff prima di pubblicare.

Per una nuova norma va aggiunta anche l'importazione in
`artifacts/lamezia-trasparente/src/pages/Regolamento.tsx`.

## Come si legge il PDF

`estrai.py` legge i caratteri contenuti nel PDF, mai l'immagine della pagina.
Prima di scrivere conta i caratteri del risultato e quelli letti da `pdftotext`:
se ne manca o ne avanza uno solo, si ferma. Non usare OCR o convertitori basati
su modelli: in prova hanno introdotto refusi e cifre che nel documento non ci
sono. Un PDF scansionato, senza testo, va trascritto e riletto a mano.

## Come funziona il confronto

- Il testo è diviso in articoli, poi in commi, lettere e righe di tabella.
- I blocchi si abbinano per somiglianza, senza cambiarne l'ordine. Dentro ogni
  coppia il confronto è parola per parola.
- Sono «di forma» i refusi, le maiuscole e la punteggiatura. Ogni differenza che
  tocca una cifra o una parola breve resta di sostanza, anche quando è
  probabilmente un errore di battitura.
- Prima del confronto si uniformano soltanto spazi, apostrofi e virgolette.

## Quando il testo e la delibera non coincidono

Se un articolo cambia ma il dispositivo non lo cita, la pagina lo segnala. È una
differenza fra due documenti, non un giudizio: può dipendere da un allegato, da
un emendamento o da un errore materiale. Le `note` del registro aggiungono il
contesto e vanno scritte solo dopo aver controllato le pagine del PDF.

## Limiti noti

- I testi TARI sono stati letti il 22 dicembre 2026. Nel testo 2026 gli articoli
  23 e 25 sono stati controllati anche a vista, alle pagine 12 e 14 del PDF.
- Il testo coordinato dopo la delibera n. 17 del 10 giugno 2023 non risulta
  pubblicato. Le differenze fra 2022 e 2024 non si possono attribuire a un solo atto.
- `articoli_dichiarati` è compilato solo per la delibera n. 62/2026. Comprende
  l'art. 35 perché il dispositivo fissa gli effetti dal 2026.
- Fa fede il documento ufficiale.
