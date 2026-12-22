import type { Articolo, Blocco } from "./tipi";

/** Uniforma apostrofi, virgolette e spazi, che cambiano da un PDF all'altro. */
export function pulisci(testo: string): string {
  return testo
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/<\/?(?:u|em)>/g, "")
    .replace(/\*\*/g, "")
    .replace(/\\([_.*|])/g, "$1")
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”«»]/g, '"')
    .replace(/º/g, "°")
    .replace(/‐/g, "-")
    .replace(/\s+/g, " ")
    // Solo spaziatura: "art.3" e "art. 3", "ipotesi :" e "ipotesi:".
    .replace(/\b(artt?|nn?|L|m)\.(?=\d)/g, "$1. ")
    .replace(/ ([,;:.])(?=\s|$)/g, "$1")
    .replace(/([:;]) - ?(?=\p{L})/gu, "$1 ")
    .trim();
}

/** "-locali, le strutture…": voce di un elenco senza numero. */
const TRATTINO = /^-\s*(\p{L}.*)$/u;
const ARTICOLO = /^ART\.\s*(\d+(?:[ -]?(?:bis|ter|quater))?)\b\s*(.*)$/;
const ALLEGATO = /^_?Allegato\s+(\d+)\s*[-–]\s*([^_]*)_?$/i;
const COMMA = /^(\d+(?:\s*bis|\s*ter)?)\s*-?[.)]\s*(\S.*)$/i;
const COMMA_SENZA_PUNTO = /^(\d+)\s+([A-ZÈ].*)$/;
const VOCE = /^([a-z])\s*\)+\s*(\S.*)$/;

function blocco(testo: string, precedenti: Blocco[]): Blocco {
  const trattino = testo.match(TRATTINO);
  if (trattino) return { segno: "–", testo: trattino[1] };
  const segno = testo.match(COMMA) ?? testo.match(VOCE);
  if (segno)
    return {
      segno: segno[1].toLowerCase().replace(/\s+/g, " "),
      testo: segno[2],
    };
  // "1 Nella determinazione…": accettato solo se è il numero che ci si aspetta.
  const nudo = testo.match(COMMA_SENZA_PUNTO);
  const attesi = precedenti.filter(({ segno: s }) => s && /^\d+$/.test(s));
  if (nudo && Number(nudo[1]) === Number(attesi.at(-1)?.segno ?? 0) + 1)
    return { segno: nudo[1], testo: nudo[2] };
  return { segno: null, testo };
}

/**
 * Divide in articoli e commi il testo estratto da un PDF. Non corregge mai le
 * parole: ricuce soltanto righe e tabelle spezzate dai salti di pagina.
 */
export function leggiArticoli(sorgente: string): Articolo[] {
  const articoli: Articolo[] = [];
  let corrente = null as Articolo | null;
  let righe: string[] = [];
  let tabella = false;
  // Le celle unite su più righe valgono per ogni riga che coprono.
  let primaCella = "";

  const chiudi = () => {
    if (!corrente || !righe.length) return;
    const testo = pulisci(righe.join(" "));
    righe = [];
    if (!testo) return;
    const ultimo = corrente.blocchi.at(-1);
    // Un capoverso che riparte in minuscolo continua quello precedente.
    if (
      ultimo &&
      !tabella &&
      !VOCE.test(testo) &&
      /^[a-zàèéìòù]/.test(testo) &&
      !/[.;:]$/.test(ultimo.testo)
    ) {
      ultimo.testo += " " + testo;
      return;
    }
    // "devono: a) indicare…" sulla stessa riga: la voce a) è un blocco a sé.
    for (const parte of testo.split(/(?<=:) (?=a\) )/))
      corrente.blocchi.push(blocco(parte, corrente.blocchi));
  };

  for (const grezza of sorgente.split(/\r?\n/)) {
    const riga = pulisci(grezza.replace(/^#+\s*/, ""));
    const titolo = /^#/.test(grezza);
    const articolo = riga.match(ARTICOLO);
    const allegato = riga.match(ALLEGATO);

    if (articolo || allegato) {
      chiudi();
      tabella = false;
      primaCella = "";
      const id = articolo
        ? articolo[1].toLowerCase()
        : "allegato-" + allegato![1];
      const rubrica = (articolo ? articolo[2] : allegato![2]).trim() || null;
      if (corrente?.id === id) continue;
      corrente = { id, rubrica, blocchi: [] };
      articoli.push(corrente);
      continue;
    }
    if (!corrente) continue;
    if (!riga || /^-{3,}$/.test(riga)) {
      chiudi();
      continue;
    }
    // Un comma breve può essere estratto come titolo: resta un comma.
    if (titolo && !COMMA.test(riga)) {
      chiudi();
      if (!corrente.blocchi.length) {
        corrente.rubrica = [corrente.rubrica, riga].filter(Boolean).join(" ");
      }
      continue;
    }
    if (riga.startsWith("|")) {
      chiudi();
      if (/^\|(?:\s*:?-+:?\s*\|)+$/.test(riga)) continue;
      const celle = riga
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((cella) => cella.trim());
      const testo = celle.filter(Boolean).join(" · ");
      if (!testo) continue;
      const ultimo = corrente.blocchi.at(-1);
      // Prima cella vuota: la riga prosegue quella interrotta dal salto pagina.
      if (!celle[0] && ultimo && /^[a-zàèéìòù]/.test(testo)) {
        ultimo.testo += " " + testo;
      } else {
        corrente.blocchi.push({
          segno: null,
          testo: celle[0] || !primaCella ? testo : `${primaCella} · ${testo}`,
        });
        primaCella = celle[0] || primaCella;
      }
      tabella = true;
      continue;
    }
    if (tabella) tabella = false;
    if (
      righe.length &&
      (COMMA.test(riga) ||
        VOCE.test(riga) ||
        (TRATTINO.test(riga) && /[:;.]$/.test(righe[righe.length - 1])))
    )
      chiudi();
    righe.push(riga);
  }
  chiudi();
  return articoli;
}
