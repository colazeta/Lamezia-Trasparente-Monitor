// Solo in generazione. Le due verifiche seguono gli stessi siti in fasi diverse.
import { z } from "zod";
import datiCig from "../../../../../data/public/contracts/anac-bdncp/latest.json";
import fasi from "../../../../../data/public/contracts/anac-execution/latest.json";
import {
  documentedConfiscatedAssetsRegistry,
  type DocumentedConfiscatedAssetsRegistry,
  type DocumentedConfiscatedAssetSource,
} from "../../data/documentedConfiscatedAssets";
import {
  ANAC_OPEN_DATA_CATALOG_URL,
  validateAnacBdncpSyncSnapshot,
} from "../anacBdncpSync";
import type { CigDetail } from "../anacCigDetails";
import { buildBdncpSearchUrl } from "../bdncp";
import type { CasoFattuale, ProvaFattuale } from "./fatto";
type Riferimento = CasoFattuale["atti"][number];

const giorno = z.string().date();
const data = (v: string) => v.split("-").reverse().join("/");
const elenco = {
  titolo: "Siti di riuso · registro pilota",
  url: "/beni-confiscati",
};

type Fasi = {
  generatedAt: string;
  records: { cig: string; kind: string; date: string }[];
  withheldCigs: string[];
};

export function verificaSiti(
  registro: DocumentedConfiscatedAssetsRegistry,
  dettagli: CigDetail[],
  esecuzione: Fasi,
): ProvaFattuale[] {
  const verifica = giorno.parse(registro.last_verified_at);
  const anac = giorno.parse(esecuzione.generatedAt.slice(0, 10));
  const lavori: CasoFattuale[] = [];
  const servizi: CasoFattuale[] = [];

  function riferimento(
    f: DocumentedConfiscatedAssetSource,
    titolo: string,
  ): Riferimento {
    return {
      titolo: f.published_at
        ? titolo
        : titolo + " · data di verifica della fonte",
      url: f.url,
      data: f.published_at ?? verifica,
      ...(!f.published_at ? { dataOsservazione: true as const } : {}),
    };
  }
  for (const sito of registro.records) {
    const { cup, completion_date: conclusione } = sito.refunctionalization;
    giorno.parse(conclusione);
    const base = {
      id: sito.id.slice("reuse-site:".length),
      titolo: sito.name.split(" — ")[0],
    };
    const istituzioni = sito.sources.filter(
      (f) =>
        f.source_kind === "institutional" &&
        (!f.published_at ||
          (giorno.safeParse(f.published_at).success &&
            f.published_at <= verifica)),
    );
    const progetto = istituzioni.find((f) => f.supports.includes("CUP " + cup));
    const notizia = istituzioni.find(
      (f) =>
        f.published_at &&
        f.published_at >= conclusione &&
        f.supports.includes("conclusione della rifunzionalizzazione"),
    );
    const fonti: Riferimento[] = [];
    if (progetto)
      fonti.push(riferimento(progetto, "Elenco dei progetti · CUP " + cup));
    if (notizia && notizia.url !== progetto?.url)
      fonti.push(riferimento(notizia, "Comunicazione di fine intervento"));
    if (!fonti.length)
      fonti.push({
        ...elenco,
        titolo: "Registro pilota · data di verifica",
        data: verifica,
        dataOsservazione: true,
      });

    // Un CUP non individua sempre un lotto. Nessun abbinamento per indirizzo o denominazione.
    const gare = dettagli.filter(
      (d) =>
        d.contractType === "Lavori" &&
        !d.cancelled &&
        !d.delegated &&
        d.cups?.includes(cup),
    );
    const univoco =
      registro.records.filter((r) => r.refunctionalization.cup === cup)
        .length === 1 &&
      gare.length === 1 &&
      gare[0].cups?.length === 1 &&
      gare[0].lotCount === 1;
    const cig = univoco ? gare[0].cig : null;
    const fine = new Set(
      esecuzione.records
        .filter(
          (f) =>
            cig &&
            f.cig === cig &&
            !esecuzione.withheldCigs.includes(cig) &&
            f.kind === "completion" &&
            giorno.safeParse(f.date).success &&
            f.date <= anac,
        )
        .map((f) => f.date),
    );
    const atti = [...fonti];
    let stato: CasoFattuale["stato"] = "non_osservabile";
    let fatto =
      "CUP " +
      cup +
      " · manca un collegamento univoco fra opera, fine contratto e comunicazione istituzionale.";
    if (cig && fine.size > 1) {
      stato = "da_verificare";
      fatto = "CIG " + cig + " · più date di fine contratto da riconciliare.";
      atti.push({
        titolo: "ANAC · data di estrazione",
        url: buildBdncpSearchUrl(cig),
        data: anac,
        dataOsservazione: true,
      });
    } else if (cig && fine.size === 1 && progetto && notizia?.published_at) {
      const [termine] = fine;
      atti.push({
        titolo: "ANAC · fine contratto " + cig,
        url: buildBdncpSearchUrl(cig),
        data: termine,
      });
      stato = termine > notizia.published_at ? "da_verificare" : "riscontrato";
      fatto =
        "CIG " +
        cig +
        " · fine contratto " +
        data(termine) +
        ". Comunicazione di fine intervento · " +
        data(notizia.published_at) +
        ".";
    }
    lavori.push({
      ...base,
      stato,
      fatto,
      atti,
      evento: cig && fine.size === 1 ? [...fine][0] : null,
    });

    // L'etichetta «riutilizzato», un avviso e perfino una pubblicazione recente
    // non datano un’attività. Solo la fonte può attestare il giorno effettivo.
    const riscontri = sito.sources.filter(
      (f) =>
        (f.source_kind === "manager" || f.source_kind === "service_provider") &&
        (!f.published_at ||
          (giorno.safeParse(f.published_at).success &&
            f.published_at <= verifica)),
    );
    // Campo supports ammesso solo dopo riscontro esplicito nella fonte del sito.
    const attivita = riscontri
      .flatMap((f) =>
        f.supports.flatMap((s) => {
          const svolta = /^attività svolta il (\d{4}-\d{2}-\d{2})$/u.exec(
            s,
          )?.[1];
          if (
            !notizia?.published_at ||
            f.url === notizia.url ||
            f.url === progetto?.url ||
            !svolta ||
            !giorno.safeParse(svolta).success ||
            !f.published_at ||
            svolta > f.published_at ||
            svolta <= notizia.published_at
          )
            return [];
          return [{ svolta, f }];
        }),
      )
      .sort((a, b) => b.svolta.localeCompare(a.svolta))[0];
    const prove = [...fonti];
    for (const f of attivita ? [attivita.f] : riscontri) {
      if (!prove.some((p) => p.url === f.url))
        prove.push(
          riferimento(
            f,
            f.source_kind === "manager"
              ? "Gestore · servizi"
              : "Ente erogatore · attività",
          ),
        );
    }
    servizi.push({
      ...base,
      evento: attivita?.svolta ?? null,
      stato: attivita ? "riscontrato" : "non_osservabile",
      fatto: attivita
        ? "Attività successiva alla comunicazione · " +
          data(attivita.svolta) +
          "."
        : notizia?.published_at
          ? "Fine lavori comunicata il " +
            data(notizia.published_at) +
            ". Attività successiva da documentare."
          : "Manca la comunicazione datata di fine intervento.",
      atti: prove,
    });
  }
  const comune = {
    scheda: "CONF-02",
    unita: "siti",
    perimetro:
      "Siti del registro pilota, esclusi gli avvisi. Un sito può comprendere più immobili.",
  };
  return [
    {
      ...comune,
      id: "riuso-lavori",
      domanda: "ANAC registra la fine dei contratti di lavori?",
      periodo: "Registro al " + data(verifica) + " · ANAC al " + data(anac),
      regola:
        "Un solo lotto di lavori per CUP. Fine contratto ANAC entro la comunicazione istituzionale di fine intervento.",
      limite:
        "Estratti parziali. La fine del contratto non dimostra l’apertura del servizio.",
      prossimo: "Verificare l’avvio delle attività nella sede rinnovata.",
      fonti: [
        elenco,
        {
          titolo: "ANAC · dati elaborati, CC BY-SA 4.0",
          url: ANAC_OPEN_DATA_CATALOG_URL,
        },
      ],
      casi: lavori,
    },
    {
      ...comune,
      id: "riuso-attivita",
      domanda: "Quali siti documentano attività dopo i lavori?",
      periodo: "Registro al " + data(verifica),
      regola:
        "Una fonte datata del gestore o dell’ente erogatore deve indicare un’attività svolta dopo la comunicazione di fine intervento.",
      limite:
        "La data di pubblicazione da sola non basta. Una singola attività non prova continuità del servizio o vigilanza comunale.",
      prossimo:
        "Cercare il rendiconto delle attività e il verbale della verifica comunale.",
      fonti: [elenco],
      casi: servizi,
    },
  ];
}

export function fattiBeni(): ProvaFattuale[] {
  const dettagli =
    validateAnacBdncpSyncSnapshot(datiCig).cigDetails?.records ?? [];
  if (fasi.schemaVersion !== "anac-execution.v1")
    throw Error("Fasi del contratto non verificabili");
  return verificaSiti(documentedConfiscatedAssetsRegistry, dettagli, fasi);
}
