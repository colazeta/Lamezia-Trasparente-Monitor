// Frasi fatte italiane da evitare nei testi del sito (docs/leggerezza.md, regola 7).
// Segnalano una frase da rileggere: non dicono chi l'ha scritta.
// Per aggiungerne una basta una riga: [nome, espressione]. Gli apostrofi curvi valgono come dritti.
const VOCI = [
  // Contrasti a effetto. «Non è una prova, ma un segnale» resta fuori: è una cautela.
  ["non è solo… è", "non (?:(?:è|sono|era|erano) |si tratta (?:di )?)(?:solo|soltanto|semplicemente)\\P{L}[^.!?;]{2,90}[,:;–—] ?(?:ma|è|sono|si tratta)"],
  ["non solo… ma anche", "non (?:solo|soltanto) [^.!?;]{2,90},? ma anche"],
  ["ma non è tutto", "ma non (?:è tutto|finisce qui)"],

  // Aperture che valgono per qualsiasi argomento.
  ["in un mondo…", "in un mondo (?:sempre più|in cui|dove|che|in continu[ao])"],
  ["nell'era…", "nell'era (?:digitale|moderna|dell[ao']|dei|del)"],
  ["nel panorama…", "nel panorama (?:attuale|odierno|contemporaneo)"],
  ["oggi più che mai", "(?:oggi|ora) più che mai|mai come (?:oggi|ora)|al giorno d'oggi"],

  // Enfasi al posto del fatto.
  ["è importante sottolineare", "(?:è (?:importante|fondamentale|essenziale|cruciale|doveroso)|vale la pena) (?:sottolineare|evidenziare|notare|ricordare)|va (?:sottolineato|evidenziato)"],
  ["ruolo fondamentale", "ruolo (?:chiave|cruciale|fondamentale|essenziale|di primo piano)"],
  // Senza articolo resta fuori: sulla mappa «Punto di riferimento» dice la precisione.
  ["punto di riferimento", "(?:un|il|come) (?:\\p{L}+ )?punto di riferimento"],
  ["fare la differenza", "f(?:a|are|anno|atto) la differenza"],
  ["passo importante", "passo (?:importante|decisivo|significativo|fondamentale) (?:verso|per|nel|nella)"],
  ["in conclusione", "in (?:conclusione|definitiva),"],

  // Lingua da brochure turistica.
  ["cuore pulsante", "cuore pulsante"],
  ["scrigno, perla, gioiello", "scrigno di|perla (?:del|della|dello|dell'|nascosta)|(?:tesor[oi]|gioiell[oi]) nascost[oi]"],
  ["un viaggio tra…", "un (?:\\p{L}+ )?viaggio (?:tra|fra|attraverso|alla scoperta|nel tempo|nel cuore|nella storia)"],
  ["alla scoperta di", "alla scoperta (?:di|del|della|dello|dell'|dei|delle|degli)"],
  ["ricco di storia", "ricc(?:o|a|hi|he) di (?:storia|fascino|tradizion[ei]|cultura)"],
  ["mozzafiato", "mozzafiato|angolo di paradiso|(?:fascino|bellezza|luogo|luoghi|sapor[ei]|tradizion[ei]) senza tempo"],
  ["atmosfera magica", "atmosfer[ae] (?:magic(?:a|he)|unic(?:a|he)|suggestiv[ae]|incantat[ae])"],
  ["testimonianza viva", "testimonianza (?:viva|tangibile|silenziosa|preziosa)"],
  ["tra tradizione e innovazione", "tra tradizione e (?:innovazione|modernità)|passato (?:incontra|dialoga con|si fonde con) (?:il )?(?:presente|futuro)"],
  ["connubio perfetto", "(?:perfetto|felice) connubio|connubio (?:perfetto|unico|tra|fra)|mix perfetto"],
  ["lasciati…", "lascia(?:ti|tevi) (?:ispirare|guidare|sorprendere|conquistare|incantare|trasportare)"],

  // Aziendalese.
  ["a 360 gradi", "a (?:360|trecentosessanta) ?(?:gradi|°)"],
  ["in continua evoluzione", "in (?:continua|costante) (?:evoluzione|trasformazione)"],
  ["a portata di clic", "a portata di (?:mano|clic|click)"],
  ["semplice e intuitivo", "semplic[ei] (?:e|ed) intuitiv[oaie]"],
  ["soluzione innovativa", "soluzion[ei] innovativ[ae]|all'avanguardia|al passo con i tempi"],
  // «Valore aggiunto» da solo resta fuori: è anche una voce dei conti economici.
  ["un valore aggiunto", "(?:è|rappresenta|costituisce|offre|dà) un (?:vero )?valore aggiunto"],
  ["fiore all'occhiello", "fiore all'occhiello|cambio di paradigma"],
  ["sinergia", "sinergi[ae]|sinergic[oaie]"],
];

export const CLICHE = VOCI.map(([nome, voce]) => ({
  nome,
  re: new RegExp(`(?<!\\p{L})(?:${voce})(?:(?!\\p{L})|(?<='))`, "iu"),
}));

// Le parole fra «virgolette» sono di chi le ha dette: qui non contano.
export function trovaCliche(testo) {
  const pulito = testo
    .replace(/«[^»]*»/g, "«»")
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, " ");
  return CLICHE.flatMap(({ nome, re }) => {
    const frase = pulito.match(re)?.[0];
    return frase ? [{ nome, frase }] : [];
  });
}
