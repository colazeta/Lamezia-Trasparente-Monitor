import { z } from "zod";
import { BDNCP_APPALTI_URL, bdncpUrlForCig } from "../bdncp";
import fasi from "../../../../../data/public/contracts/anac-execution/latest.json";
import lettura from "./rinvii.json";
import type { ProvaFattuale } from "./fatto";
import type { Serie } from "./tipi";

export function fattiRinvii(
  serie: Serie,
  oggi: string,
  dati = lettura,
): ProvaFattuale {
  const griglia = serie.fonti.find((f) => f.id === "4705");
  const giorno = z.string().date();
  const data = giorno.parse(dati.osservata);
  const totale = serie.letture.find(
    (l) => l.id === "4705" && l.data === data,
  )?.totale;
  if (!griglia || data > oggi || totale !== dati.atti.length || !totale)
    throw Error("Rinvii senza griglia coeva completa");
  const base = griglia.url.replace(/igrid\/4705$/, "display/");
  const visti = new Set<string>();
  const casi = dati.atti.flatMap((a) => {
    const atteso = bdncpUrlForCig(a.cig);
    if (
      !/^[A-Z0-9]{10}$/.test(a.cig) ||
      !atteso ||
      !/^[1-9]\d{0,11}$/.test(a.id) ||
      visti.has(a.id) ||
      !/^[1-9]\d{0,8}$/.test(a.numero) ||
      giorno.parse(a.data) > giorno.parse(a.pubblicazione) ||
      a.pubblicazione > data
    )
      throw Error("Metadati del rinvio non validi");
    visti.add(a.id);
    const generico = a.destinazione === BDNCP_APPALTI_URL.slice(0, -1);
    if (
      !generico &&
      !/^https:\/\/dati\.anticorruzione\.it\/superset\/dashboard\/dettaglio_cig\/\?cig=[A-Z0-9]{10}$/.test(
        a.destinazione,
      )
    )
      throw Error("Destinazione inattesa");
    if (new Set<string>(fasi.withheldCigs).has(a.cig)) return [];
    const coincide = a.destinazione === atteso;
    return [
      {
        id: a.id,
        titolo: "Determina n. " + a.numero + " · CIG " + a.cig,
        evento: a.pubblicazione,
        stato: coincide ? ("riscontrato" as const) : ("da_verificare" as const),
        fatto: coincide
          ? "Il rinvio contiene il CIG dell’atto."
          : generico
            ? "Il rinvio apre la pagina generale degli appalti."
            : "Il rinvio indica un altro CIG.",
        atti: [
          {
            titolo: "Atto n. " + a.numero,
            data: a.data,
            url: base + a.id + "?p_p_state=pop_up",
          },
          {
            titolo: "Inizio pubblicazione · scheda " + a.id,
            data: a.pubblicazione,
            url: base + a.id + "?p_p_state=pop_up",
          },
          {
            titolo: "Rinvio nella griglia comunale",
            data,
            dataOsservazione: true as const,
            url: griglia.url,
          },
          {
            titolo: "Destinazione indicata",
            data,
            dataOsservazione: true as const,
            url: a.destinazione,
          },
        ],
      },
    ];
  });
  return {
    id: "rinvii-bdncp",
    scheda: "APP-13",
    domanda: "Il link del Comune punta al CIG dell’atto?",
    unita: "pubblicazioni",
    periodo: "Griglia del " + data.split("-").reverse().join("/"),
    perimetro:
      "Rubrica 4705, determine con un CIG univoco. Esclusi i codici sospesi.",
    regola:
      "Confronto del CIG nell’oggetto della scheda e nell’indirizzo BDNCP collegato dalla griglia.",
    limite:
      "La data identifica la pubblicazione. Il link è osservato alla lettura e può cambiare. Restano da verificare accessibilità e trasmissione dei dati.",
    prossimo:
      "Verificare il dettaglio del lotto nella BDNCP e chiedere la correzione di eventuali rinvii generici o difformi.",
    fonti: [{ titolo: griglia.titolo, url: griglia.url }],
    casi,
  };
}
