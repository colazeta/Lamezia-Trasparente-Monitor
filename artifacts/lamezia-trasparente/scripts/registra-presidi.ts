import { readFileSync, renameSync, writeFileSync, existsSync } from "node:fs";
import { registra } from "../src/lib/presidi/storico";

const file = new URL("../src/lib/presidi/storico.json", import.meta.url);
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
  !dati.misure?.length
)
  throw Error(
    "Rigenerare i presìdi del giorno. Edizione mancante, scaduta o incompleta.",
  );

const prima = existsSync(file) ? readFileSync(file, "utf8") : null;
const archivio = registra(
  prima !== null ? JSON.parse(prima) : { versione: 1, giorni: [] },
  dati,
);
const dopo = JSON.stringify(archivio, null, 2) + "\n";
if (prima !== dopo) {
  const temporaneo = new URL(file.href + "." + process.pid + ".tmp");
  writeFileSync(temporaneo, dopo, { flag: "wx" });
  renameSync(temporaneo, file);
}
console.log(
  "Storico presìdi",
  oggi,
  "· rilevazioni",
  archivio.giorni.length,
  "·",
  prima === dopo ? "invariato" : "salvato",
);
