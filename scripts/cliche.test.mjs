import assert from "node:assert/strict";
import test from "node:test";
import { CLICHE, trovaCliche } from "./cliche.mjs";

// Un esempio per ogni voce: una voce nuova senza esempio fa fallire il controllo.
const ESEMPI = {
  "non è solo… è": "Non è solo un sito, è un movimento.",
  "non solo… ma anche": "Un luogo non solo da visitare, ma anche da vivere.",
  "ma non è tutto": "Ma non è tutto.",
  "in un mondo…": "In un mondo in continuo cambiamento serve chiarezza.",
  "nell'era…": "La trasparenza nell’era digitale",
  "nel panorama…": "Un unicum nel panorama attuale.",
  "oggi più che mai": "Partecipare conta, oggi più che mai.",
  "è importante sottolineare": "È importante sottolineare che i dati sono pubblici.",
  "ruolo fondamentale": "Il Comune gioca un ruolo cruciale.",
  "punto di riferimento": "Il teatro è un punto di riferimento per la città.",
  "fare la differenza": "Ogni segnalazione può fare la differenza.",
  "passo importante": "Un passo importante verso la trasparenza.",
  "in conclusione": "In conclusione, la spesa cresce.",
  "cuore pulsante": "Il corso è il cuore pulsante della città.",
  "scrigno, perla, gioiello": "Il museo è uno scrigno di memorie.",
  "un viaggio tra…": "Un affascinante viaggio tra borghi e castelli.",
  "alla scoperta di": "Alla scoperta dell’antica Nicastro",
  "ricco di storia": "Un territorio ricco di storia.",
  mozzafiato: "Un panorama mozzafiato.",
  "atmosfera magica": "Le strade si riempiono di atmosfere magiche.",
  "testimonianza viva": "Il bastione è testimonianza viva del passato.",
  "tra tradizione e innovazione": "Una cucina tra tradizione e innovazione.",
  "connubio perfetto": "Il perfetto connubio di mare e collina.",
  "lasciati…": "Lasciati guidare dai profumi.",
  "a 360 gradi": "Una visione a 360° del bilancio.",
  "in continua evoluzione": "Un progetto in continua evoluzione.",
  "a portata di clic": "Gli atti a portata di clic.",
  "semplice e intuitivo": "Una mappa semplice ed intuitiva.",
  "soluzione innovativa": "Soluzioni innovative per il territorio.",
  "un valore aggiunto": "La biblioteca rappresenta un vero valore aggiunto.",
  "fiore all'occhiello": "La villa è il fiore all’occhiello del quartiere.",
  sinergia: "Il progetto nasce in sinergia con le scuole.",
};

test("ogni frase fatta ha un esempio che la trova", () => {
  assert.deepEqual(Object.keys(ESEMPI).sort(), CLICHE.map(({ nome }) => nome).sort());
  for (const [nome, testo] of Object.entries(ESEMPI))
    assert.ok(trovaCliche(testo).some((c) => c.nome === nome), `${nome}: ${testo}`);
});

test("le cautele del sito non sono frasi fatte", () => {
  for (const testo of [
    "Un indicatore non è una prova, ma un segnale da verificare.",
    "I campi mancanti restano vuoti: non valgono zero.",
    "Una convocazione non prova che la seduta si sia svolta.",
    "Solo fonti editoriali",
    "Non è la spesa pagata: è l’importo aggiudicato.",
    "Una proroga prevista come opzione non prova che sia stata esercitata.",
  ])
    assert.deepEqual(trovaCliche(testo), [], testo);
});

test("parole comuni e termini economici restano fuori", () => {
  for (const testo of [
    "Residenti senza tempo stimabile",
    "Punto di riferimento",
    "Il valore aggiunto dell’agricoltura è salito del 2%.",
    "La popolazione è in costante crescita dal 2011.",
    "Atti fondamentali del Consiglio",
    "Il viaggio dura 40 minuti.",
  ])
    assert.deepEqual(trovaCliche(testo), [], testo);
});

test("le parole citate fra virgolette non contano", () => {
  assert.deepEqual(trovaCliche("Il bando parla di «cuore pulsante» della città."), []);
});
