import type { GeoMatch } from "./geography";

// Explicit editorial expansions only. A house number, historical road number
// or abbreviation from an unrelated authority must never supply a new ID.
const expanded: Record<string, [string, string]> = {
  "edificio:biblioteca-comunale": [
    "Biblioteca comunale Oreste Borrello",
    "https://comune.lamezia-terme.cz.it/it/vivere/702718",
  ],
  "edificio:scuola-borrello": [
    "Scuola Enrico Borrello",
    "https://vecchiosito.icborrellofiorentino.edu.it/istituto/index.html",
  ],
  "edificio:scuola-manzoni": [
    "Scuola Alessandro Manzoni",
    "https://www.regione.calabria.it/website/organizzazione/dipartimento6/subsite/edilizia/scuole/anagrafeediliziascolastica/cz/",
  ],
  "edificio:stadio-dippolito": [
    "Stadio Guido D’Ippolito",
    "https://www.calabriaturistica.it/posti/stadio-comunale-guido-dippolito-lamezia-terme-nicastro/",
  ],
  "edificio:palestra-gatti": [
    "Palestra Saverio Gatti",
    "https://lamezia-terme-api.municipiumapp.it/s3/3458/allegati/sport/gdippolito-20242029/palestre-2024-2025/determina-palestre-proroga-termini.pdf",
  ],
  "edificio:scuola-nicotera": [
    "Scuola Giovanni Nicotera",
    "https://www.scuolanicotera.edu.it/scuola/la-storia/",
  ],
  "area:piano-api": [
    "Piano per l’area polifunzionale integrata",
    "https://comune.lamezia-terme.cz.it/it/page/piano-area-polifunzionale-integrata",
  ],
};
const particles = new Set(
  "di dalla da degli dei del della delle e per il".split(" "),
);
const accents: Record<string, string> = {
  a: "à",
  e: "è",
  i: "ì",
  o: "ò",
  u: "ù",
};
function odonym(label: string) {
  const words = label.toLowerCase().split(/\s+/);
  return words
    .map((word, i) => {
      if (/^(i|xx|xxv)$/.test(word)) return word.toUpperCase();
      if (particles.has(word)) return word;
      if (words[i - 1] === "di" && /^(via|corso|viale|piazza)$/.test(word))
        return word;
      if (word === "de'") return "De’";
      const name = word
        .replace(/([aeiou])'$/, (_, v) => accents[v])
        .replaceAll("'", "’");
      if (/^d’(armi|oro|aosta|altavilla)$/.test(name))
        return name.replace(/^d’./, (s) => "d’" + s.slice(-1).toUpperCase());
      return name.replace(/(^|’)[a-z]/g, (s) => s.toUpperCase());
    })
    .join(" ")
    .replace(/^(Vico (?:Primo|Terzo|Quarto)) Via /, "$1 di via ")
    .replace(/^Strada Statale /, "Strada statale ")
    .replace(
      /(Giuseppe|Luigi|Antonino) di (Vittorio|Sarro|Fiore)\b/g,
      "$1 Di $2",
    )
    .replaceAll("Santa Eufemia", "Sant’Eufemia");
}
export function displayName(id: string, label: string) {
  if (expanded[id]) return expanded[id][0];
  if (id.startsWith("anncsu:")) return odonym(label);
  return label
    .replace(/^SP (?=\d)/, "Strada provinciale ")
    .replace(/^SS (?=\d)/, "Strada statale ")
    .replaceAll("'", "’")
    .replaceAll("Santa Eufemia", "Sant’Eufemia");
}

export function publicPlace(place: GeoMatch): GeoMatch {
  const sourceLabel = place.sourceLabel ?? place.label;
  const label = displayName(place.id, sourceLabel);
  return {
    ...place,
    label,
    ...(sourceLabel !== label && { sourceLabel }),
    ...(expanded[place.id] && { nameSource: expanded[place.id][1] }),
  };
}
