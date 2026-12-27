import {
  familyOf,
  isPersonal,
  publicationHref,
  publicationId,
  kindName,
  type AlboRecord,
} from "./alboRegister";

// Evidence is bound to the reviewed edition. A replacement PDF needs a new review.
export const gancia = {
  id: "albo-2026-2849",
  hash: "822da6fbc8a64277ca900127733da2cea352cf8cbb976b253f502254cb6c0063",
  heading: "Parco Gancia e piazza Garibaldi, avanzano i lavori",
  sector: "149",
  general: "1383",
  registered: "2026-09-02",
  summary:
    "Il Comune liquida il secondo stato di avanzamento per il parco e la piazza, il primo per percorsi storico-culturali e aree verdi.",
  contractor: "Consorzio Stabile Agoraa SCARL",
  cig: "A0187A63A4",
  cup: "C81B21003520001",
  // Integer cents. Device §§4–12 and accounting endorsement, pp. 8–11.
  gross: 111593400,
  parts: [
    {
      name: "Piazza Garibaldi",
      net: 64750000,
      tax: 14245000,
      sal: 2,
      page: 8,
      place: true,
    },
    {
      name: "Parco Gancia",
      net: 22540000,
      tax: 4958800,
      sal: 2,
      page: 8,
      place: true,
    },
    {
      name: "Aree verdi",
      net: 2550000,
      tax: 561000,
      sal: 1,
      page: 9,
      place: false,
    },
    {
      name: "Percorsi storico-culturali",
      net: 1630000,
      tax: 358600,
      sal: 1,
      page: 9,
      place: false,
    },
  ],
  allocations: [
    { commitment: "1-389-1", number: 5410, cents: 78995000 },
    { commitment: "1-389-1", number: 5411, cents: 27498800 },
    { commitment: "1-389-1", number: 5412, cents: 1740792 },
    { commitment: "1-390-1", number: 5413, cents: 1370208 },
    { commitment: "1-390-1", number: 5414, cents: 1988600 },
  ],
  history: [
    {
      date: "2025-10-08",
      label: "Approvato il progetto esecutivo",
      ref: "Giunta · Delibera n. 271",
      page: 4,
    },
    {
      date: "2025-10-23",
      label: "Rivisto il quadro economico",
      ref: "Determina · R.G. 1792",
      page: 5,
    },
    {
      date: "2025-12-16",
      label: "Liquidata l’anticipazione all’impresa",
      ref: "Determina · R.G. 2212",
      page: 5,
    },
    {
      date: "2026-08-04",
      label: "Approvata la perizia di variante",
      ref: "Determina · R.G. 1239",
      page: 5,
    },
    {
      date: "2026-09-01",
      label: "Liquidati quattro certificati di pagamento",
      ref: "Questo atto · Settore tecnico n. 149",
      page: 8,
    },
  ],
};
export function reviewed(id: string, hash?: string) {
  return id === gancia.id &&
    hash === gancia.hash &&
    gancia.parts.reduce((n, x) => n + x.net + x.tax, 0) === gancia.gross &&
    gancia.allocations.reduce((n, x) => n + x.cents, 0) === gancia.gross
    ? gancia
    : undefined;
}
export type Edition = {
  id: string;
  public_visibility: string;
  presentation: { display_title: string };
};
type Project = {
  cup: string | null;
  amount_eur: number | null;
  source_url: string;
  title: string;
  albo_evidence_ids: readonly string[];
};
const unique = (items: string[]) => [...new Set(items)];
export function identifiers(subject: string) {
  const extract = (pattern: RegExp) =>
    unique(
      [...subject.toUpperCase().matchAll(pattern)]
        .map((m) => m[1])
        .filter((x) => /\d/.test(x) && !/^0+$/.test(x)),
    );
  return {
    cigs: extract(/\bC\.?\s*I\.?\s*G\.?\s*[:–-]?\s*([A-Z0-9]{10})\b/g),
    cups: extract(/\bC\.?\s*U\.?\s*P\.?\s*[:–-]?\s*([A-Z][A-Z0-9]{14})\b/g),
  };
}
export function indexActs(
  records: readonly AlboRecord[],
  editions: readonly Edition[],
  projects: readonly Project[],
) {
  const byId = new Map(editions.map((e) => [e.id, e]));
  const rows = records.flatMap((r) => {
    const id = publicationId(r.number),
      edition = byId.get(id);
    if (
      isPersonal(r) ||
      (edition && edition.public_visibility !== "publishable")
    )
      return [];
    const subject = edition?.presentation.display_title ?? "";
    const { cups, cigs } = identifiers(subject);
    const linked = projects
      .filter((p) => p.albo_evidence_ids.includes(id) && p.cup)
      .map((p) => p.cup!);
    const codes = unique([...cups, ...linked]);
    const contracts = unique([
      ...cigs,
      ...(r.cig && /^[A-Z0-9]{10}$/.test(r.cig) ? [r.cig] : []),
    ]);
    const matches = projects.filter((p) => p.cup && codes.includes(p.cup));
    const project =
      codes.length === 1 && matches.length === 1 ? matches[0] : undefined;
    const decision = familyOf(r) === "deliberazioni";
    return [
      {
        id,
        href: publicationHref(r),
        date: r.act?.date ?? r.start,
        publication: !r.act,
        ref: kindName(r) + (r.act ? " n. " + r.act.number : " · " + r.number),
        subject,
        cups: codes,
        cigs: contracts,
        project,
        decision,
      },
    ];
  });
  const index = new Map<string, typeof rows>();
  for (const row of rows)
    for (const key of [...row.cups, ...row.cigs]) {
      if (!index.has(key)) index.set(key, []);
      index.get(key)!.push(row);
    }
  return new Map(
    rows.map((row) => {
      const related = [
        ...new Set(
          [...row.cups, ...row.cigs].flatMap((k) => index.get(k) ?? []),
        ),
      ]
        .filter((other) => other !== row)
        .sort(
          (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id),
        );
      return [row.id, { ...row, related }] as const;
    }),
  );
}
export type Dossier =
  ReturnType<typeof indexActs> extends Map<string, infer D> ? D : never;
export function monitorIds(
  rules: readonly {
    hits: readonly { cig: string; project?: { cup: string } | null }[];
  }[],
  d: Dossier,
) {
  return unique(
    rules.flatMap((r) =>
      r.hits
        .filter(
          (h) =>
            d.cigs.includes(h.cig) ||
            !!(h.project && d.cups.includes(h.project.cup)),
        )
        .map((h) => (h.project ? "cup:" + h.project.cup : "cig:" + h.cig)),
    ),
  );
}
