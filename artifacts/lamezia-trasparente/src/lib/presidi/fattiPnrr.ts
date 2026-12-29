// Solo in generazione. Dalle schede entrano CUP, etichette civiche e fonti,
// mai i titoli liberi dell'Albo, i dati dei soggetti o l'intero fascicolo.
import civico from "../../../../../data/public/canonical/civic-snapshot.json";
import pagamenti from "../../data/generated/pnrrPagamenti.json";
import { pnrrLiquidations } from "../pnrrSpending";
import { describeProject } from "../pnrrTopics";
import type { CasoFattuale, ProvaFattuale } from "./fatto";
import type { Riferimento } from "./tipi";

const indice = {
  titolo: "Progetti del Comune",
  url: civico.pnrr.metadata.source_url,
};
const euro = new Intl.NumberFormat("it-IT", {
  style: "currency", useGrouping: "always",
  currency: "EUR",
});
const normalizza = (testo: string | null) => testo?.trim().toUpperCase() ?? "";
const comune = "COMUNE DI LAMEZIA TERME";
const giorno = (s: string) => s.split("-").reverse().join("/");
type Progetto = Pick<
  (typeof civico.pnrr.projects)[number],
  "cup" | "verification_status" | "source_url" | "published_at" | "attuatore"
>;
type Scheda = { id: string; titolo: string; fonte: Riferimento };
type Pagamento = Pick<
  (typeof pagamenti.projects)[number],
  "cup" | "implementer" | "paidPnrr"
>;
type Liquidazione = Pick<
  (typeof pnrrLiquidations)[number],
  "cup" | "scope" | "date" | "source" | "amount" | "url"
>;

// Si verifica l'univocità nell'intera fonte, prima di selezionare l'attuatore.
function municipali(progetti: Progetto[]): Scheda[] {
  return progetti
    .flatMap((p) => {
      const id = normalizza(p.cup);
      if (
        !/^[A-Z0-9]{15}$/.test(id) ||
        progetti.filter((v) => normalizza(v.cup) === id).length !== 1 ||
        p.verification_status !== "official_municipal_project_page" ||
        !p.published_at ||
        !p.source_url ||
        normalizza(p.attuatore) !== comune
      )
        return [];
      return [
        {
          id,
          titolo: describeProject({ cup: id, title: "Progetto PNRR" }).name,
          fonte: {
            titolo: "Scheda comunale",
            url: p.source_url,
            data: p.published_at.slice(0, 10),
          },
        },
      ];
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

function verificaPagamento(
  { id, titolo, fonte }: Scheda,
  righe: Pagamento[],
): CasoFattuale {
  const match = righe.filter((r) => normalizza(r.cup) === id);
  const r = match.length === 1 ? match[0] : null;
  const atti = [
    fonte,
    {
      titolo: "Pagamenti per CUP · data di riferimento",
      data: pagamenti.referenceDate,
      url: "/pnrr?vista=pagamenti&q=" + id,
    },
  ];
  const base = { id, titolo, atti, evento: null };
  if (!r)
    return {
      ...base,
      stato: "non_osservabile",
      fatto: match.length
        ? match.length + " righe per lo stesso CUP nell’estratto."
        : "CUP assente dall’estratto al " +
          giorno(pagamenti.referenceDate) +
          ".",
    };
  if (!normalizza(r.implementer))
    return {
      ...base,
      stato: "non_osservabile",
      fatto: "Attuatore non indicato nell’estratto.",
    };
  if (normalizza(r.implementer) !== comune)
    return {
      ...base,
      stato: "da_verificare",
      fatto: "CUP coincidente, denominazione dell’attuatore diversa.",
    };
  if (r.paidPnrr === null || !Number.isFinite(r.paidPnrr))
    return {
      ...base,
      stato: "non_osservabile",
      fatto:
        "CUP e attuatore coincidenti. Importo assente al " +
        giorno(pagamenti.referenceDate) +
        ".",
    };
  // Zero esplicito è un dato osservabile. Non indica un trasferimento eseguito.
  return {
    ...base,
    stato: "riscontrato",
    fatto: "Quota PNRR pagata sul progetto · " + euro.format(r.paidPnrr),
  };
}

// scope è la prestazione letta nel dispositivo delle determine censite,
// non il titolo di un allegato. Gli anticipi e gli stati finali restano distinti.
function verificaSal(
  { id, titolo, fonte }: Scheda,
  atti: Liquidazione[],
): CasoFattuale[] {
  const pertinenti = atti
    .filter((a) => normalizza(a.cup) === id)
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || a.source.localeCompare(b.source),
    );
  if (!pertinenti.length) return [];
  const sal = pertinenti.filter((a) =>
    /^(?:(?:Parco|Scuola) · )?(?:primo|secondo|terzo|quarto|quinto|sesto|settimo|ottavo|nono|decimo) stato di avanzamento\b/i.test(
      a.scope,
    ),
  );
  const ultimo = sal[0];
  return [
    {
      id,
      titolo,
      evento: (ultimo ?? pertinenti[0]).date,
      stato: ultimo ? "riscontrato" : "non_osservabile",
      fatto: ultimo
        ? "Ultimo atto censito su SAL · " +
          giorno(ultimo.date) +
          " · " +
          euro.format(ultimo.amount)
        : (pertinenti.length === 1
            ? "Un atto censito"
            : pertinenti.length + " atti censiti") +
          " al " +
          giorno(pertinenti[0].date) +
          " senza SAL identificato.",
      atti: [
        fonte,
        ...(ultimo ? sal : pertinenti).map((a) => ({
          titolo: a.source + " · " + a.scope,
          data: a.date,
          url: a.url,
        })),
      ],
    },
  ];
}

// Lettura puntuale del dispositivo e dell'intestazione dell'allegato già
// documentata in pnrrEvidenceTimeline. Aggiornare in caso di rettifica.
const rendiconti = [
  {
    dispositivo: "C88C22000350006",
    allegato: "C83I22000170006",
    atto: {
      titolo: "Determina R.G. 1975/2026 e relazione",
      data: "2026-12-07",
      url: "https://lameziaterme.trasparenza-valutazione-merito.it/web/trasparenza/papca-ap/-/papca/display/290202?p_p_state=pop_up",
    },
  },
];

export function fattiPnrr(
  progetti: Progetto[] = civico.pnrr.projects,
  liquidazioni: Liquidazione[] = pnrrLiquidations,
  pagati: Pagamento[] = pagamenti.projects,
  confronti = rendiconti,
): ProvaFattuale[] {
  if (
    civico.reconciliation.status !== "verified" ||
    civico.reconciliation.unexplained_differences
  )
    throw Error("Perimetro PNRR non riconciliato");
  const schede = municipali(progetti);
  if (!schede.length) return [];
  const regole: ProvaFattuale[] = [
    {
      id: "pnrr-pagamenti",
      scheda: "APP-16",
      domanda:
        "Per quali progetti comunali è noto l’importo pagato sulla quota PNRR?",
      unita: "progetti",
      periodo: "ReGiS al " + giorno(pagamenti.referenceDate),
      perimetro:
        "Schede ufficiali datate con CUP univoco e Comune attuatore. Sono esclusi i progetti regionali.",
      regola:
        "Una riga nazionale per CUP, stesso attuatore e importo esplicito, anche zero.",
      limite:
        "Cumulato del progetto, inclusi eventuali anticipi. Non identifica il singolo pagamento o il CIG. La data proviene dalla nota tecnica.",
      prossimo: "Raccordare mandati e quietanze ai singoli contratti e CUP.",
      fonti: [
        indice,
        { titolo: "Italia Domani", url: pagamenti.sourceUrl },
        { titolo: "Copia DataCivicLab", url: pagamenti.mirrorUrl },
        { titolo: "Nota tecnica", url: pagamenti.notesUrl },
      ],
      casi: schede.map((p) => verificaPagamento(p, pagati)),
    },
  ];
  const pertinenti = liquidazioni.filter((a) =>
    schede.some((s) => s.id === normalizza(a.cup)),
  );
  // Una copia del medesimo provvedimento non deve creare un secondo riscontro.
  const unici = new Map<string, Liquidazione>();
  for (const a of pertinenti) {
    const chiave = a.url.split("#")[0];
    const prima = unici.get(chiave);
    if (
      prima &&
      (a.cup !== prima.cup ||
        a.date !== prima.date ||
        a.scope !== prima.scope ||
        a.amount !== prima.amount)
    )
      throw Error("Liquidazione PNRR ambigua");
    if (!Number.isFinite(a.amount) || a.amount <= 0)
      throw Error("Importo di liquidazione non valido");
    if (!prima) unici.set(chiave, a);
  }
  const atti = [...unici.values()];
  const date = atti.map((a) => a.date).sort();
  if (atti.length)
    regole.push({
      id: "pnrr-sal",
      scheda: "APP-17",
      domanda:
        "Quali progetti hanno una liquidazione legata a uno stato di avanzamento?",
      unita: "progetti",
      periodo: giorno(date[0]) + " – " + giorno(date[date.length - 1]),
      perimetro:
        "Progetti comunali con CUP univoco e almeno una liquidazione esaminata. Archivio parziale.",
      regola:
        "Almeno un dispositivo con stato di avanzamento lavori (SAL) numerato. Data del registro o dell’Albo.",
      limite:
        "Importo lordo dell’ultimo atto su SAL censito. Il provvedimento non prova il pagamento o la correttezza dei conteggi.",
      prossimo:
        "Confrontare certificato di pagamento, fattura, ritenute e liquidazione per lo stesso SAL.",
      fonti: [
        indice,
        { titolo: "Liquidazioni verificate", url: "/pnrr?vista=liquidazioni" },
      ],
      casi: schede.flatMap((p) => verificaSal(p, atti)),
    });
  const casi: CasoFattuale[] = confronti.flatMap(
    ({ dispositivo, allegato, atto }) => {
      const p = schede.find((s) => s.id === dispositivo);
      if (!p) return [];
      const altro = schede.find((s) => s.id === allegato);
      const stesso = dispositivo === allegato;
      return [
        {
          id: p.id,
          titolo: p.titolo,
          evento: atto.data,
          stato: stesso ? "riscontrato" : "da_verificare",
          fatto: stesso
            ? "Stesso CUP nel dispositivo e nell’allegato."
            : "La relazione indica " +
              allegato +
              (altro ? " (" + altro.titolo + ")" : "") +
              ".",
          atti: [
            atto,
            { ...p.fonte, titolo: "CUP del dispositivo · " + p.id },
            ...(altro && !stesso
              ? [
                  {
                    ...altro.fonte,
                    titolo: "CUP della relazione · " + altro.id,
                  },
                ]
              : []),
          ],
        },
      ];
    },
  );
  if (casi.length)
    regole.push({
      id: "pnrr-rendiconti",
      scheda: "DAT-01",
      domanda: "Il CUP del rendiconto coincide con quello della determina?",
      unita: "rendiconti",
      periodo:
        "Registro generale · " +
        casi
          .map((c) => c.atti[0].data.slice(0, 4))
          .filter((anno, i, a) => a.indexOf(anno) === i)
          .sort()
          .join(", "),
      perimetro:
        "Confronto puntuale sui rendiconti esaminati. Nessuna stima sul totale dei progetti.",
      regola:
        "Confronto tra CUP nel dispositivo e CUP in testa alla relazione allegata, con rinvio alle schede comunali.",
      limite:
        "Una discordanza di intestazione non dimostra l’attribuzione della spesa a un altro progetto.",
      prossimo:
        "Cercare una rettifica o il riscontro dell’ente che riceve il rendiconto.",
      fonti: [indice],
      casi,
    });
  return regole;
}
