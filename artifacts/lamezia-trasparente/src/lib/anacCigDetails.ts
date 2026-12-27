import { z } from "zod";
import { verifiedCalvario } from "./contractCalvario";

// Minimal public projection. Never persist the personal incaricati collection,
// supplier identities, arbitrary links, text of the lot or the raw response.
export const cigEndpoint =
  "https://api.anticorruzione.it/apicig/1.0.0/getSmartCig/";
const day = z
  .string()
  .regex(/^\d{4}-\d\d-\d\d$/)
  .refine(
    (v) =>
      Number.isFinite(Date.parse(v)) && new Date(v).toISOString().startsWith(v),
  );
const cig = z.string().regex(/^[A-Z\d]{10}$/);
const label = z
  .string()
  .trim()
  .min(1)
  .max(400)
  .regex(/^[^<>\u0000-\u001f]+$/u);
const code = z.string().regex(/^(?!99999999|00000000)\d{8}(?:-\d)?$/);
const cpv = z.object({ code, description: label.optional() }).strict();
const buyer = z
  .string()
  .regex(
    /^https:\/\/(?:saq-lameziamultiservizi|cmdrc)\.tuttogare\.it\/gare\/dettaglio\.php\?codice=\d{1,12}$/,
  );
const municipality = "00301390795";
const detail = z
  .object({
    cig,
    acquiredAt: z.string().datetime(),
    delegated: z.literal(true).optional(),
    contractType: z.enum(["Lavori", "Servizi", "Forniture"]).optional(),
    tenderId: z
      .string()
      .regex(/^[a-zA-Z0-9_@./:-]{1,140}$/)
      .optional(),
    lotCount: z.number().int().positive().safe().optional(),
    frameworkCig: cig.optional(),
    cui: z
      .string()
      .regex(/^[LSF]\d{17,23}$/)
      .optional(),
    cups: z
      .array(z.string().regex(/^[A-Z][A-Z0-9]{14}$/))
      .nonempty()
      .optional(),
    primary: cpv.optional(),
    secondary: z.array(cpv).nonempty().optional(),
    procedure: label.optional(),
    tender: z.number().finite().positive().optional(),
    tenderTotal: z.number().finite().positive().optional(),
    ordinaryProcurement: z.boolean().optional(),
    creation: day.optional(),
    perfected: day.optional(),
    invitation: day.optional(),
    publication: day.optional(),
    deadline: day.optional(),
    outcomeDate: day.optional(),
    outcome: label.optional(),
    cancelled: z.literal(true).optional(),
    buyerUrl: buyer.optional(),
  })
  .strict();
export type CigDetail = z.infer<typeof detail>;
export const cigDetailsSchema = z
  .object({
    source: z.literal(cigEndpoint),
    records: z
      .array(detail)
      .refine(
        (rows) => new Set(rows.map((r) => r.cig)).size === rows.length,
        "CIG duplicato",
      ),
  })
  .strict();
export type CigDetails = z.infer<typeof cigDetailsSchema>;

export function usableCpv(value?: string | null) {
  return code.safeParse(value?.trim()).data;
}

const object = (item: unknown): Record<string, unknown> =>
  item && typeof item === "object" && !Array.isArray(item)
    ? (item as Record<string, unknown>)
    : {};
const value = <T>(schema: z.ZodType<T>, raw: unknown) =>
  schema.safeParse(typeof raw === "string" ? raw.trim() : raw).data;
function readDay(raw: unknown) {
  return value(day, raw);
}
export function readCigDetail(
  expected: string,
  payload: unknown,
  acquiredAt: string,
): CigDetail | null {
  const root = object(payload),
    b = object(root.bando),
    sa = object(root.stazione_appaltante),
    p = object(root.pubblicazioni);
  // NOKSN is also used for ordinary CIGs. A successful HTTP response alone
  // is never a match. NOKCN, empty notices and other municipalities fail closed.
  if (
    (root.codice_risposta !== "OK" && root.codice_risposta !== "NOKSN") ||
    !value(cig, expected) ||
    b.CIG !== expected
  )
    return null;
  const delegated = sa.CF_AMMINISTRAZIONE_APPALTANTE !== municipality;

  const codes = (Array.isArray(b.CPV) ? b.CPV : []).flatMap((entry) => {
    const row = object(entry),
      code = usableCpv(typeof row.COD_CPV === "string" ? row.COD_CPV : null);
    if (!code) return [];
    return [
      {
        cpv: { code, description: value(label, row.DESCRIZIONE_CPV) },
        flag: row.FLAG_PREVALENTE,
      },
    ];
  });
  const primary = codes.filter((x) => x.flag === 1 || x.flag === "1");
  const secondary = codes
    .filter((x) => x.flag === 0 || x.flag === "0")
    .map((x) => x.cpv);
  const cups = [
    ...new Set(
      (Array.isArray(b.CUP) ? b.CUP : [])
        .map((item) => object(item).CUP)
        .filter(
          (v): v is string =>
            typeof v === "string" && /^[A-Z][A-Z0-9]{14}$/.test(v),
        ),
    ),
  ];
  if (
    delegated &&
    !(
      b.CF_SA_DELEGANTE === municipality &&
      /^\d{11}$/.test(String(sa.CF_AMMINISTRAZIONE_APPALTANTE))
    ) &&
    !(
      b.CF_SA_DELEGANTE == null &&
      verifiedCalvario(expected, sa.CF_AMMINISTRAZIONE_APPALTANTE, cups)
    )
  )
    return null;
  const type = b.OGGETTO_PRINCIPALE_CONTRATTO;
  const lots =
    typeof b.N_LOTTI_COMPONENTI === "string" &&
    /^\d+$/.test(b.N_LOTTI_COMPONENTI)
      ? Number(b.N_LOTTI_COMPONENTI)
      : b.N_LOTTI_COMPONENTI;
  const id =
    typeof b.NUMERO_GARA === "number" && Number.isSafeInteger(b.NUMERO_GARA)
      ? String(b.NUMERO_GARA)
      : b.NUMERO_GARA;
  const result = detail.safeParse({
    cig: expected,
    acquiredAt,
    delegated: delegated || undefined,
    contractType:
      type === "SERVIZI"
        ? "Servizi"
        : type === "LAVORI"
          ? "Lavori"
          : type === "FORNITURE"
            ? "Forniture"
            : undefined,
    tenderId: value(detail.shape.tenderId, id),
    lotCount: value(detail.shape.lotCount, lots),
    frameworkCig:
      b.CIG_ACCORDO_QUADRO !== expected
        ? value(cig, b.CIG_ACCORDO_QUADRO)
        : undefined,
    cui: value(detail.shape.cui, b.CUI_PROGRAMMA),
    cups: cups.length ? cups : undefined,
    primary: primary.length === 1 ? primary[0]?.cpv : undefined,
    secondary: secondary.length ? secondary : undefined,
    procedure: value(label, b.TIPO_SCELTA_CONTRAENTE),
    tender: value(detail.shape.tender, b.IMPORTO_LOTTO),
    tenderTotal: value(detail.shape.tenderTotal, b.IMPORTO_COMPLESSIVO_GARA),
    ordinaryProcurement:
      b.SETTORE && b.MODALITA_REALIZZAZIONE && b.STATO && b.FLAG_ESCLUSO != null
        ? b.SETTORE === "SETTORI ORDINARI" &&
          b.MODALITA_REALIZZAZIONE === "CONTRATTO D'APPALTO" &&
          b.STATO === "ATTIVO" &&
          (b.FLAG_ESCLUSO === 0 || b.FLAG_ESCLUSO === "0")
        : undefined,
    creation: readDay(p.DATA_CREAZIONE),
    perfected: readDay(object(b.DETTAGLIO_STATO).DATA_ULTIMO_PERFEZIONAMENTO),
    invitation: readDay(p.DATA_LETTERA_INVITO),
    publication: readDay(p.DATA_PUBBLICAZIONE),
    deadline: readDay(b.DATA_SCADENZA_OFFERTA),
    outcomeDate: readDay(b.DATA_COMUNICAZIONE_ESITO),
    outcome: value(label, b.ESITO),
    cancelled: b.STATO === "ANNULLATO" ? true : undefined,
    buyerUrl: value(buyer, p.LINK_SITO_COMMITTENTE),
  });
  if (!result.success) return null;
  const r = result.data;
  if (
    !r.tenderId &&
    !r.primary &&
    !r.creation &&
    !r.publication &&
    !r.contractType
  )
    return null;
  return r;
}
