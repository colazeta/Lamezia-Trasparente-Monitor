/** Public recording and document references only. No draft text or nominal votes. */
export type IndexedCouncil = {
  id: string;
  day: string;
  video: string;
  publisher: string;
  opening?: number;
  end: number;
  points: readonly {
    at: number;
    title: string;
    note?: string;
    number?: string;
    results?: readonly number[];
    decision?: { number: number; document: string; votes: [number, number, number]; speaker: string };
  }[];
};

export const indexedCouncils: readonly IndexedCouncil[] = [{
  id: "editorial-consiglio-2026-05-19",
  day: "2026-05-19",
  publisher: "LameziaTerme.it",
  video: "NcoMFxDtCtE",
  end: 25134,
  points: [
    { at: 231, title: "Comunicazioni della presidenza", note: "Verbali delle sedute precedenti e composizione dei gruppi." },
    { at: 275, title: "Commissione pari opportunità", note: "Elezione delle componenti della commissione.",
      decision: { number: 37, document: "aXKnM3-n7dXpvIwG", votes: [23, 0, 1], speaker: "Annalisa Spinelli" } },
    { at: 1657, title: "Mensa scolastica", note: "Il Consiglio modifica e approva il regolamento del servizio e della commissione mensa.",
      decision: { number: 38, document: "yNGvYJIZ_JJEbJAh", votes: [24, 0, 0], speaker: "Davide Mastroianni" } },
    { at: 7015, title: "Convenzioni urbanistiche · proposta 3401", note: "Inizio della discussione congiunta sulle cinque convenzioni. Il Consiglio vota separatamente." },
    { at: 13176, title: "Convenzione urbanistica · proposta 3623", note: "Cessione di un’area e utilizzo dei diritti edificatori." },
    { at: 13417, title: "Convenzione Autolife 2.0", note: "Cessione di un’area e ripartizione delle superfici edificabili.",
      decision: { number: 41, document: "4e7tlZ3R_UQb5MnX", votes: [18, 2, 0], speaker: "Michelangelo Cardamone" } },
    { at: 15299, title: "Convenzione Omega Costruzioni", note: "Intervento residenziale in via Boccioni.",
      decision: { number: 42, document: "ynmm9Cz3wy30XK4W", votes: [17, 2, 3], speaker: "Michelangelo Cardamone" } },
    { at: 15517, title: "Convenzione GIPA", note: "Cessione di un’area e utilizzo dei diritti edificatori.",
      decision: { number: 43, document: "fPpdc2XpFN8JbCfb", votes: [18, 2, 3], speaker: "Michelangelo Cardamone" } },
    { at: 15684, title: "Piano strutturale comunale", note: "Nuovi termini per gli atti unilaterali d’obbligo.",
      decision: { number: 44, document: "84g8_VYmvYhFIj1u", votes: [18, 0, 5], speaker: "Michelangelo Cardamone" } },
    { at: 17676, title: "Voto fuori sede", note: "Mozione sulle agevolazioni per gli elettori lontani dal comune di residenza." },
    { at: 19112, title: "Manutenzione delle strade", note: "Mozione sulla rete viaria e sulla programmazione degli interventi." },
    { at: 20168, title: "Tirocinanti di inclusione sociale", note: "Mozione sulle prospettive occupazionali dei tirocinanti." },
    { at: 22178, title: "Illuminazione della zona industriale di Rotoli", note: "Mozione sull’illuminazione nell’area delle attività produttive." },
    { at: 22985, title: "Affidamenti diretti", note: "Interrogazione sul principio di rotazione nei lavori pubblici." },
    { at: 23072, title: "Le 29 ecoisole intelligenti", note: "Interrogazione sul progetto PNRR e sulla raccolta dei rifiuti nelle periferie." },
    { at: 23743, title: "Sicurezza nelle scuole", note: "Interrogazione sull’edilizia scolastica e sui finanziamenti per la sicurezza." },
    { at: 24105, title: "Accessi e sosta in aeroporto", note: "Interrogazione sulle nuove regole di accesso e sulla gestione dei parcheggi." },
    { at: 24505, title: "Acqua potabile a Richetti", note: "Interrogazione sul serbatoio e sulle comunicazioni ai cittadini." },
  ],
}, {
  "id": "editorial-consiglio-2026-12-28",
  "day": "2026-12-28",
  "video": "R51NsBJswlo",
  "publisher": "City One",
  "opening": 1723,
  "end": 23409,
  "points": [
    {
      "at": 2024,
      "title": "Verbali delle sedute precedenti"
    },
    {
      "at": 2043,
      "title": "Composizione della Consulta dei giovani"
    },
    {
      "at": 2200,
      "title": "Addizionale comunale IRPEF 2027",
      "results": [
        6925
      ]
    },
    {
      "at": 6943,
      "title": "Aliquote IMU 2027",
      "results": [
        8754
      ]
    },
    {
      "at": 8770,
      "title": "Tariffe TARI 2027",
      "results": [
        9955
      ]
    },
    {
      "at": 9966,
      "title": "Prima variazione al bilancio 2026–2028",
      "results": [
        11754
      ]
    },
    {
      "at": 11781,
      "title": "Seconda variazione al bilancio 2026–2028",
      "results": [
        13709
      ]
    },
    {
      "at": 13722,
      "title": "Terza variazione al bilancio 2026–2028",
      "results": [
        15362
      ]
    },
    {
      "at": 15375,
      "title": "Revisione delle partecipazioni societarie",
      "results": [
        17696
      ]
    },
    {
      "at": 17710,
      "title": "Sanzioni edilizie e paesaggistiche",
      "results": [
        20113,
        20253
      ]
    },
    {
      "at": 20259,
      "title": "Programma triennale dei lavori pubblici",
      "results": [
        20641
      ]
    },
    {
      "at": 20659,
      "title": "Debiti fuori bilancio",
      "number": "12–19",
      "results": [
        21155
      ]
    },
    {
      "at": 21168,
      "title": "Debito fuori bilancio",
      "number": "20",
      "results": [
        21394,
        21540
      ]
    },
    {
      "at": 21549,
      "title": "Debiti fuori bilancio",
      "number": "21–26",
      "results": [
        21731
      ]
    },
    {
      "at": 21745,
      "title": "Affidamento del trasporto scolastico",
      "number": "27",
      "results": [
        22805
      ]
    },
    {
      "at": 22813,
      "title": "Regolamento edilizio urbanistico",
      "number": "28",
      "results": [
        23403
      ]
    }
  ]
}];

export function councilDay(day: string) {
  return new Date(day + "T12:00:00Z").toLocaleDateString("it-IT", { dateStyle: "long", timeZone: "UTC" });
}
