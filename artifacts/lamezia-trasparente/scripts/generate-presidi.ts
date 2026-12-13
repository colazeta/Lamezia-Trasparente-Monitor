import { writeFileSync } from "node:fs";
import { edizione } from "../src/lib/presidi/edizione";

const oggi = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Rome",
}).format(new Date());
const dati = edizione(oggi);
writeFileSync(
  new URL("../public/data/presidi.json", import.meta.url),
  JSON.stringify(dati) + "\n",
);
console.log(
  "Presìdi comunali",
  dati.schede.length,
  "schede,",
  dati.misure.length,
  "misure,",
  dati.documenti.length,
  "documenti e riferimenti,",
  dati.serie.fonti.length,
  "rubriche,",
  dati.prove.length,
  "verifiche,",
  dati.prove.reduce((s, p) => s + p.casi.length, 0),
  "osservazioni",
);
