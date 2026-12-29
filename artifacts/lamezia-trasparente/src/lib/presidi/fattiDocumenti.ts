import { z } from "zod";
import { linkFonte } from "../piao/fonti";
import { totali } from "../piao/confronto";
import type { ProvaFattuale } from "./fatto";
import patrocini from "./patrocini.json";

const base =
  "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-g";
const id = z.string().regex(/^[1-9]\d{0,11}$/);
const data = z.string().date();
const allegato = z
  .object({
    allegato: id,
    sha256: z.string().regex(/^[a-f0-9]{64}$/),
    centesimi: z.number().int().positive().safe(),
    url: z
      .string()
      .refine(
        (u) =>
          u.startsWith(base + "?") &&
          new URL(u).searchParams.get("p_p_resource_id") === "downloadAllegato",
      ),
  })
  .strict();
const lettura = z
  .object({
    id,
    numero: id,
    data,
    pubblicazione: data,
    fine: data,
    visto: allegato,
    determina: allegato,
  })
  .strict();

export function fattiPatrocini(oggi: string, righe = patrocini): ProvaFattuale {
  const euro = new Intl.NumberFormat("it-IT", {
    style: "currency", useGrouping: "always",
    currency: "EUR",
  });
  const usati = new Set<string>();
  const casi = z
    .array(lettura)
    .min(1)
    .parse(righe)
    .map((r) => {
      const { determina, visto } = r;
      for (const k of [
        r.id,
        "rg-" + r.data.slice(0, 4) + "-" + r.numero,
        ...[determina, visto].flatMap((a) => [
          "file-" + a.allegato,
          a.url,
          a.sha256,
        ]),
      ]) {
        if (usati.has(k)) throw Error("Patrocinio o allegato duplicato");
        usati.add(k);
      }
      if (
        r.data > r.pubblicazione ||
        r.pubblicazione > oggi ||
        r.fine < r.pubblicazione
      )
        throw Error("Date del patrocinio incoerenti");
      const uguali = determina.centesimi === visto.centesimi;
      return {
        id: r.id,
        titolo: "Patrocinio · R.G. " + r.numero + "/" + r.data.slice(0, 4),
        evento: r.pubblicazione,
        stato: uguali ? ("riscontrato" as const) : ("da_verificare" as const),
        fatto: uguali
          ? "Stesso impegno di " +
            euro.format(visto.centesimi / 100) +
            " nei due allegati."
          : "Determina " +
            euro.format(determina.centesimi / 100) +
            " · visto " +
            euro.format(visto.centesimi / 100),
        atti:
          oggi <= r.fine
            ? [
                {
                  titolo: "Pubblicazione " + r.id,
                  data: r.pubblicazione,
                  url: base + "/-/papca/display/" + r.id + "?p_p_state=pop_up",
                },
                {
                  titolo: "Determina · dispositivo, p. 2",
                  data: r.data,
                  url: determina.url + "#page=2",
                },
                {
                  titolo: "Visto contabile · data del registro generale, p. 1",
                  data: r.data,
                  url: visto.url + "#page=1",
                },
              ]
            : [
                {
                  titolo:
                    "Pubblicazione " +
                    r.id +
                    " scaduta · archivio dei riferimenti",
                  data: r.pubblicazione,
                  url: "/presidi/?vista=fonti",
                },
              ],
      };
    });
  return {
    scheda: "BEN-02",
    id: "patrocini-importi",
    unita: "pubblicazioni",
    periodo: "Dicembre 2026",
    domanda: "L’importo impegnato coincide con quello del visto contabile?",
    perimetro:
      "Tre patrocini onerosi della Giunta 306/2026, rubrica 4729. Solo allegati oscurati.",
    regola:
      "Abbiniamo gli allegati per numero e data del registro generale e confrontiamo gli importi in centesimi.",
    limite:
      "Il confronto riguarda l’impegno. Non prova pagamento, rendicontazione, completezza della pubblicazione o rispetto delle soglie.",
    prossimo:
      "Cercare il rendiconto e l’eventuale liquidazione per lo stesso impegno.",
    fonti: [
      { titolo: "Criteri e modalità", url: base + "/-/papca/igrid/4729" },
    ],
    casi,
  };
}

// Il riepilogo del piano ha un perimetro da raccordare con la mappa generale.
// Non sommare il foglio RPCT senza una chiave per eliminare sovrapposizioni.
export function fattiMappa(): ProvaFattuale {
  const dichiarati = 905;
  return {
    scheda: "GOV-02",
    id: "piao-conteggio",
    unita: "edizioni",
    periodo: "PIAO 2026–2028",
    domanda: "Quante schede si leggono rispetto al totale del piano?",
    perimetro:
      "Riepilogo di dicembre e allegato 6 confermato. Escluso il foglio separato dell’ufficio anticorruzione.",
    regola:
      "Confrontiamo il totale pubblicato con le schede dell’allegato 6, mantenendo le occorrenze ripetute.",
    limite:
      "I perimetri possono sovrapporsi. La differenza non dimostra omissioni o mancati controlli.",
    prossimo:
      "Verificare il raccordo con l’allegato 5 e la validazione del modello unico.",
    fonti: [{ titolo: "Confronto fra mappa e registro", url: "/piao/" }],
    casi: [
      {
        id: "piao-301-2026",
        titolo: "PIAO · aggiornamento di dicembre",
        evento: "2026-12-04",
        stato: dichiarati === totali.mappa ? "riscontrato" : "da_verificare",
        fatto:
          dichiarati +
          " processi nel riepilogo, " +
          totali.mappa +
          " schede nella mappa generale.",
        atti: [
          {
            titolo: "Allegato 6 · mappa generale",
            data: "2026-09-30",
            url: linkFonte("a6"),
          },
          {
            titolo: "Allegato 5 · ufficio anticorruzione",
            data: "2026-09-30",
            url: linkFonte("a5"),
          },
          {
            titolo: "Giunta 301 · variazione della sezione 3.3",
            data: "2026-12-04",
            url: linkFonte("variazione", 1),
          },
          {
            titolo: "Piano aggiornato · p. 16",
            data: "2026-12-04",
            url: linkFonte("piano", 16),
          },
        ],
      },
    ],
  };
}
