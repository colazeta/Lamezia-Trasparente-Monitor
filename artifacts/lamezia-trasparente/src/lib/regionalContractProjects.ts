// Reviewed, non-PNRR project evidence. The regional act identifies the CUP,
// not the CIG. Join only to the exact municipal observation that supplies
// both codes; a shared title, locality or amount is not a join key.
type Binding = {
  publicationNumber: string;
  cig: string;
  actDate: string;
  publicationDate: string;
  expiresOn: string;
};
type RegionalProject = {
  binding: Binding;
  cup: string;
  title: string;
  programme: string;
  issuer: string;
  document: string;
  date: string;
  url: string;
  funded: number;
  advanceAuthorized: number;
};

const reviewed: readonly RegionalProject[] = [
  {
    binding: {
      publicationNumber: "2026/4370",
      cig: "BD80348ABC",
      actDate: "2026-12-31",
      publicationDate: "2026-12-31",
      expiresOn: "2027-01-15",
    },
    cup: "C82D26000140004",
    title: "Manutenzione straordinaria stazione Carabinieri · Aeroporto",
    programme: "PAC 2007–2013 · Contratti locali di sicurezza",
    issuer: "Regione Calabria",
    document: "DDG 21881/2026",
    date: "2026-12-11",
    url: "https://www.regione.calabria.it/wp-content/uploads/2026/12/Decreto-21881_2026.pdf",
    funded: 130000,
    advanceAuthorized: 117000,
  },
];

const sameBinding = (a: Binding, b: Binding) =>
  a.publicationNumber === b.publicationNumber &&
  a.cig === b.cig &&
  a.actDate === b.actDate &&
  a.publicationDate === b.publicationDate &&
  a.expiresOn === b.expiresOn;

export function regionalProjectForAct(act: Binding) {
  const matches = reviewed.filter((row) => sameBinding(row.binding, act));
  return matches.length === 1 ? matches[0] : undefined;
}

type EvidenceEvent = {
  publicationNumber?: string | null;
  date?: string | null;
  contractIdentityCigs: readonly string[];
  cups: readonly string[];
  albo?: { provider: string; published?: string; expires?: string };
};

export function regionalProjectForContract(
  cig: string,
  cup: string | null | undefined,
  events: readonly EvidenceEvent[],
) {
  if (!cup) return;
  const matches = reviewed.filter(
    (row) => row.binding.cig === cig && row.cup === cup,
  );
  if (matches.length !== 1) return;
  const row = matches[0]!;
  // Respect contradictions from other municipal events; the regional decree
  // is a project identity source, not a way to override a conflicting CIG/CUP.
  const relevant = events.filter((e) => e.contractIdentityCigs.includes(cig));
  if (relevant.some((e) => e.cups.some((value) => value !== cup))) return;
  const exact = relevant.filter(
    (e) =>
      e.albo?.provider === "jcitygov" &&
      e.contractIdentityCigs.length === 1 &&
      e.cups.length === 1 &&
      e.cups[0] === cup &&
      e.publicationNumber === row.binding.publicationNumber &&
      e.date === row.binding.actDate &&
      e.albo.published === row.binding.publicationDate &&
      e.albo.expires === row.binding.expiresOn,
  );
  return exact.length === 1 ? row : undefined;
}

export function regionalProjectSource(row: RegionalProject) {
  return { label: row.issuer + " · " + row.document, url: row.url };
}

const euro = (value: number) => value.toLocaleString("it-IT") + " €";
export function regionalProjectSummary(row: RegionalProject) {
  return (
    "Finanziamento regionale " +
    euro(row.funded) +
    "; anticipazione autorizzata " +
    euro(row.advanceAuthorized) +
    ". Pagamento e conclusione dei lavori non attestati."
  );
}
