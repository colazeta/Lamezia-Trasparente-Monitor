import {
  fonteProposta,
  programmaMandato,
  type PropostaMandato,
} from "@/data/programmaMandato";
import { lineeMandato, ripreseLinee } from "@/data/programmaLinee";
import { REGISTRO_ALBO } from "@/data/programmaRiscontri";
import type { ProgrammePromise, PromiseActLink } from "@/data/promessometro";
import { PUBLIC_SITE_ORIGIN } from "@/data/publicRoutes";
import { updateAlboReaderSearch } from "@/lib/alboReaderState";

export type Voce = {
  proposal: PropostaMandato;
  promise: ProgrammePromise;
  acts: PromiseActLink[];
};

// Dal documento più lontano dai fatti al fatto osservato. L'ordine decide
// quale luce mostrare, ma nessun passo dimostra gli altri.
export const passi = [
  { key: "risultato", nome: "Risultato", filtro: "Con risultati" },
  { key: "atto", nome: "Atto", filtro: "Con atti" },
  { key: "citazione", nome: "Se ne parla", filtro: "Se ne parla" },
  {
    key: "linee",
    nome: "Linee di mandato",
    filtro: "Nelle linee di mandato",
  },
  { key: "nessuno", nome: "Programma", filtro: "Senza riscontri" },
] as const;
export type Passo = (typeof passi)[number]["key"];

/** Una proposta può avere più passi e contare in più filtri. */
export function haPasso({ proposal, acts }: Voce, passo: Passo): boolean {
  if (passo === "linee") return ripreseLinee.has(proposal.id);
  if (passo === "nessuno")
    return acts.length === 0 && !ripreseLinee.has(proposal.id);
  return acts.some((a) => a.evidenceStage === passo);
}

/** Il passo più concreto tra quelli documentati. */
export function luce(voce: Voce): Passo {
  return passi.find(({ key }) => haPasso(voce, key))!.key;
}

/** Data dell'ultimo documento che regge la luce mostrata. */
const ultima = (voce: Voce) => {
  const passo = luce(voce);
  return voce.acts.reduce(
    (d, a) => (a.evidenceStage === passo && a.date > d ? a.date : d),
    "",
  );
};
const peso = new Map<Passo, number>(passi.map(({ key }, i) => [key, i]));

/** Prima i documenti più concreti, poi i più recenti, poi il programma. */
export function perConcretezza(voci: Voce[]): Voce[] {
  return voci
    .map((voce, i) => ({ voce, i, p: peso.get(luce(voce))!, d: ultima(voce) }))
    .sort((a, b) => a.p - b.p || b.d.localeCompare(a.d) || a.i - b.i)
    .map(({ voce }) => voce);
}

export type Tappa = {
  passo: Passo;
  data: string;
  titolo: string;
  nota?: string;
  href: string;
  /** Pagina del sito, da aprire senza lasciare a Lumera. */
  interna?: boolean;
};

/** Gli atti pubblicati si aprono nei lettori del sito, mai in /albo/:id. */
function destinazione(a: PromiseActLink): Pick<Tappa, "href" | "interna"> {
  if (a.externalUrl) return { href: a.externalUrl };
  const id = a.internalId ?? "";
  if (a.actType === "contratto")
    return { href: "/contratti?q=" + encodeURIComponent(id), interna: true };
  if (a.actType === "delibera")
    return { href: "/delibere?q=" + encodeURIComponent(id), interna: true };
  return {
    href: "/albo/?" + updateAlboReaderSearch("", { selectedActId: id }),
    interna: true,
  };
}

/** La storia di una proposta, in ordine di data. */
export function percorso({ proposal: p, acts }: Voce): Tappa[] {
  const ripresa = ripreseLinee.get(p.id);
  const tappe: Tappa[] = [
    {
      passo: "nessuno",
      data: programmaMandato.dataPubblicazione,
      titolo: `Pagina ${p.pagina} · ${p.riferimento}`,
      href: fonteProposta(p),
    },
  ];
  if (ripresa)
    tappe.push({
      passo: "linee",
      data: lineeMandato.approvazione,
      titolo: `Linee programmatiche 2025–2030 · p. ${ripresa.pagina}`,
      nota: ripresa.inParte
        ? "Le linee riprendono solo una parte della proposta."
        : undefined,
      href: `${lineeMandato.pdf}#page=${ripresa.pagina}`,
    });
  for (const a of acts)
    tappe.push({
      passo: a.evidenceStage ?? "citazione",
      data: a.date,
      titolo: a.title,
      nota: a.technicalComment,
      ...destinazione(a),
    });
  return tappe.sort((a, b) => a.data.localeCompare(b.data));
}

const nomi = new Map(passi.map(({ key, nome }) => [key, nome] as const));
export const nomePasso = (passo: Passo) => nomi.get(passo)!;

const cella = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`;

/** Una riga per documento, così ogni passo conserva la propria fonte. */
export function esportaCsv(voci: Voce[]): string {
  const righe = voci.flatMap((voce) =>
    percorso(voce).map((t) => [
      voce.proposal.id,
      voce.proposal.tema,
      voce.proposal.titolo,
      nomePasso(t.passo),
      t.data,
      t.titolo,
      t.nota ?? "",
      t.interna ? new URL(t.href, PUBLIC_SITE_ORIGIN).href : t.href,
    ]),
  );
  return [
    ["id", "tema", "proposta", "passo", "data", "documento", "nota", "fonte"],
    ...righe,
  ]
    .map((r) => r.map(cella).join(";"))
    .join("\r\n");
}

export const fuoriAlbo = (t: Tappa) => t.href === REGISTRO_ALBO;
