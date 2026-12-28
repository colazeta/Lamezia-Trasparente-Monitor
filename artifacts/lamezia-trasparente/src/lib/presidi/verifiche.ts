import { fattiMappa, fattiPatrocini } from "./fattiDocumenti";
import { fattiRinvii } from "./fattiRinvii";
// La validazione è eseguita durante la generazione. Nessuna valutazione di conformità.
import { z } from "zod";
import { colloca } from "./attribuzione";
import { ambiti, gestione } from "./periodi";
import type { ProvaFattuale } from "./fatto";
import { fattiContratti } from "./fattiContratti";
import { fattiGoverno } from "./fattiGoverno";
import { fattiPnrr } from "./fattiPnrr";
import { fattiInventario } from "./fattiInventario";
import { fattiBeni } from "./fattiBeni";
import { fattiSeguiti } from "./fattiSeguiti";
import type { Serie } from "./tipi";

const testo = z.string().trim().min(1);
const url = testo.refine((s) => {
  if (/[\s\\]/.test(s)) return false;
  if (/^\/(?!\/)/.test(s)) return true;
  if (!s.startsWith("https://") || !URL.canParse(s)) return false;
  const u = new URL(s);
  return !u.username && !u.password;
});
const fonte = z.object({ titolo: testo, url }).strict();
const atto = fonte
  .extend({
    data: z.string().date(),
    dataOsservazione: z.literal(true).optional(),
  })
  .strict();
const istante = z.string().date().nullable();
const tempo = z
  .object({
    ambito: z.enum(ambiti),
    gestione: testo,
    data: istante,
    criterio: testo,
    precedente: atto.optional(),
    primaTraccia: atto.optional(),
    anagrafica: atto.optional(),
  })
  .strict();
const schema = z.array(
  z
    .object({
      scheda: testo,
      id: testo.regex(/^[a-z0-9-]+$/),
      domanda: testo,
      unita: testo,
      periodo: testo,
      perimetro: testo,
      regola: testo,
      limite: testo,
      prossimo: testo,
      fonti: z.array(fonte).min(1),
      casi: z
        .array(
          z
            .object({
              id: testo,
              titolo: testo,
              stato: z.enum([
                "riscontrato",
                "da_verificare",
                "non_osservabile",
              ]),
              fatto: testo,
              evento: istante.optional(),
              tempo: tempo.optional(),
              atti: z.array(atto).min(1),
            })
            .strict(),
        )
        .min(1),
    })
    .strict(),
);

export function validaProve(
  input: unknown,
  codici: Set<string>,
  oggi: string,
): ProvaFattuale[] {
  const prove = schema.parse(input);
  const controlli = new Set<string>();
  for (const p of prove) {
    if (controlli.has(p.id) || !codici.has(p.scheda))
      throw Error("Verifica duplicata o fuori repertorio");
    controlli.add(p.id);
    const unita = new Set<string>();
    for (const c of p.casi) {
      if (unita.has(c.id)) throw Error("Unità ripetuta in " + p.id);
      if (c.atti.some((a) => a.data > oggi))
        throw Error("Riferimento futuro in " + p.id);
      if (
        c.stato !== "non_osservabile" &&
        c.atti.every((a) => a.dataOsservazione)
      )
        throw Error("Sola consultazione in " + p.id);
      if (c.evento && c.evento > oggi) throw Error("Evento futuro");
      if (c.tempo) {
        const t = c.tempo;
        const periodo = gestione(c.evento);
        if (
          t.data !== c.evento ||
          t.ambito !== periodo.ambito ||
          t.gestione !== periodo.nome ||
          [t.precedente, t.primaTraccia, t.anagrafica].some(
            (a) => a && (a.data > oggi || a.dataOsservazione),
          ) ||
          (t.precedente && t.data && t.precedente.data >= t.data)
        )
          throw Error("Attribuzione temporale incoerente");
      }
      unita.add(c.id);
    }
  }
  return prove;
}
export function verifiche(serie: Serie, codici: Set<string>, oggi: string) {
  return validaProve(
    colloca(
      [
        ...fattiContratti(),
        ...fattiBeni(),
        ...fattiInventario(serie, oggi),
        ...fattiPnrr(),
        ...fattiGoverno(),
        fattiRinvii(serie, oggi),
        fattiPatrocini(oggi),
        fattiMappa(),
        ...fattiSeguiti(serie),
      ],
      oggi,
    ),
    codici,
    oggi,
  );
}
