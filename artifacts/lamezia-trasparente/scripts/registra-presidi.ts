import { readFileSync, renameSync, writeFileSync, existsSync } from "node:fs";
import { registra } from "../src/lib/presidi/storico";
import { registraMandati } from "../src/lib/presidi/storicoMandati";
import { inizioMandato } from "../src/lib/presidi/periodi";

const file = new URL("../src/lib/presidi/storico.json", import.meta.url);
const fileMandati = new URL(
  "../src/lib/presidi/storicoMandati.json",
  import.meta.url,
);
const edizione = new URL("../public/data/presidi.json", import.meta.url);
const dati = JSON.parse(readFileSync(edizione, "utf8"));
const oggi = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Rome",
}).format(new Date());
if (
  dati.generata !== oggi ||
  dati.ente !== "Comune di Lamezia Terme" ||
  dati.versione !== "0.4" ||
  dati.schede?.length !== 59 ||
  !dati.documenti?.length ||
  !dati.prove?.length ||
  !dati.misure?.length ||
  dati.mandati?.inizio !== inizioMandato
)
  throw Error(
    "Rigenerare i presìdi del giorno. Edizione mancante, scaduta o incompleta.",
  );

// Controllare entrambi i registri prima di aggiornare i file.
const prima = existsSync(file) ? readFileSync(file, "utf8") : null;
const primaMandati = readFileSync(fileMandati, "utf8");
const archivio = registra(
  prima !== null ? JSON.parse(prima) : { versione: 1, giorni: [] },
  dati,
);
const mandati = registraMandati(JSON.parse(primaMandati), dati);

function aggiorna(percorso: URL, prima: string | null, dati: unknown) {
  const dopo = JSON.stringify(dati, null, 2) + "\n";
  if (prima === dopo) return "invariato";
  const temporaneo = new URL(percorso.href + "." + process.pid + ".tmp");
  writeFileSync(temporaneo, dopo, { flag: "wx" });
  renameSync(temporaneo, percorso);
  return "salvato";
}
console.log(
  "Storico presìdi",
  oggi,
  "· rilevazioni",
  archivio.giorni.length,
  "·",
  aggiorna(file, prima, archivio),
  "· mandato",
  inizioMandato,
  aggiorna(fileMandati, primaMandati, mandati),
);
