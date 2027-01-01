import { z } from "zod";

import rawRegistry from "../../../../data/curated/atti-con-importo/atti-con-importo.json";

export const ATTI_CON_IMPORTO_DATA_PATH =
  "/data/curated/atti-con-importo/atti-con-importo.json" as const;

const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "expected an ISO calendar date");

const alboUrlSchema = z
  .string()
  .url()
  .refine(
    (value) =>
      value.startsWith(
        "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/",
      ),
    "document URL must be the municipal Albo detail page",
  );

const amountSchema = z.object({
  valueEur: z.number().positive(),
  covers: z.string().min(1),
  kind: z.enum(["autorizzato", "impegnato", "liquidato", "contributo", "accertato"]),
});

const beneficiarySchema = z
  .object({
    name: z.string().min(1),
    kind: z.enum(["company", "public-body", "public-figure"]),
  })
  .nullable();

const recordSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    actType: z.enum(["determina", "delibera-giunta", "delibera-consiglio"]),
    registroGenerale: z.string().regex(/^\d+$/),
    settoreNumber: z.string().regex(/^\d+$/).nullable(),
    date: isoDateSchema,
    organ: z.string().min(1),
    subject: z.string().min(1),
    amounts: z.array(amountSchema),
    beneficiary: beneficiarySchema,
    documentUrl: alboUrlSchema,
    alboDetailId: z.string().regex(/^\d+$/),
    alboPublication: z.string().regex(/^\d{4}\/\d+$/),
    publicationEnd: isoDateSchema,
    verificationLevel: z.enum([
      "verificato-su-fonte",
      "da-verificare",
      "controllo-fonte",
    ]),
    relatedActs: z.array(z.string().min(1)),
    followUpNotes: z.array(z.string().min(1)),
    verificationNote: z.string().min(1),
  })
  .superRefine((record, context) => {
    if (!record.documentUrl.endsWith("/" + record.alboDetailId)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["documentUrl"],
        message: "document URL must match the Albo detail id",
      });
    }
    if (record.publicationEnd < record.date) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["publicationEnd"],
        message: "publication end cannot precede the act date",
      });
    }
    if (record.beneficiary?.kind === "public-figure" && record.amounts.length === 0) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["beneficiary"],
        message: "a public figure is recorded only with a documented amount",
      });
    }
  });

const registrySchema = z
  .object({
    schemaVersion: z.literal("atti-con-importo.v1"),
    municipality: z.literal("Lamezia Terme"),
    lastVerifiedAt: isoDateSchema,
    coverage: z.literal("partial"),
    source: z.object({
      albo: z.string().url(),
      delibo: z.string().url(),
    }),
    limits: z.string().min(1),
    records: z.array(recordSchema).min(1),
  })
  .superRefine((registry, context) => {
    const ids = new Set<string>();
    const details = new Set<string>();
    registry.records.forEach((record, index) => {
      if (ids.has(record.id)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["records", index, "id"],
          message: `duplicate record id: ${record.id}`,
        });
      }
      if (details.has(record.alboDetailId)) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["records", index, "alboDetailId"],
          message: `duplicate Albo detail id: ${record.alboDetailId}`,
        });
      }
      ids.add(record.id);
      details.add(record.alboDetailId);
    });
    registry.records.forEach((record, index) => {
      for (const related of record.relatedActs) {
        if (related.startsWith("dgc-309-")) continue;
        if (!ids.has(related)) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["records", index, "relatedActs"],
            message: `related act is not in the registry: ${related}`,
          });
        }
      }
    });
  });

export type AttiConImportoRegistry = z.infer<typeof registrySchema>;
export type AttoConImporto = AttiConImportoRegistry["records"][number];
export type AttoImporto = AttoConImporto["amounts"][number];

export function parseAttiConImportoRegistry(
  value: unknown,
): AttiConImportoRegistry {
  return registrySchema.parse(value);
}

export const attiConImportoRegistry = parseAttiConImportoRegistry(rawRegistry);

export const ACT_TYPE_LABELS: Record<AttoConImporto["actType"], string> = {
  determina: "Determina",
  "delibera-giunta": "Delibera di Giunta",
  "delibera-consiglio": "Delibera di Consiglio",
};

export const AMOUNT_KIND_LABELS: Record<AttoImporto["kind"], string> = {
  autorizzato: "Autorizzato",
  impegnato: "Impegnato",
  liquidato: "Liquidato",
  contributo: "Contributo",
  accertato: "Accertato",
};

export function actTitle(record: AttoConImporto) {
  const type = ACT_TYPE_LABELS[record.actType];
  const settore = record.settoreNumber
    ? ` · settore ${record.settoreNumber}`
    : "";
  return `${type} ${record.registroGenerale}${settore}`;
}
