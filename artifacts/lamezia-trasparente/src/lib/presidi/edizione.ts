// Build only. Never send source payloads or internal evaluations to the browser.
import { verifiche } from "./verifiche";
import { livelliDocumento } from "./fatto";
import { z } from "zod";
import canonica from "../../../../../data/public/canonical/civic-snapshot.json";
import albo from "../../../../../data/public/albo/jcitygov-current.json";
import { parseJCityGovAlboSnapshot } from "../jcitygovAlboSnapshot";
import { documentedConfiscatedAssetsRegistry as beni } from "../../data/documentedConfiscatedAssets";
import { performanceSourceDocuments } from "../../data/performanceObjectiveRegistry";
import { osservaAppalti } from "./appalti";
import { approfondimenti } from "./approfondimenti";
import { funzioni, nature, type Misura, type Serie } from "./tipi";
import { valuta } from "./valutazioni";
import { registro } from "./registro";
import repertorio from "./repertorio.json";
import documenti from "./documenti.json";
import { cronologia } from "./storico";
import { cronologiaAmbito } from "./storicoMandati";
import { dataDocumento } from "./attribuzione";
import {
  gestione,
  inizioMandato,
  periodi,
  fontiMandati,
  type Ambito,
} from "./periodi";
import { filtraProve } from "./selezioneMandato";
import archivio from "./storico.json";
import serieAT from "./serie.json";

const data = z.string().date();
const link = z
  .string()
  .refine(
    (s) =>
      /^\/(?!\/)[^\\\s]*$/.test(s) ||
      (/^https:\/\/[^\s\\]+$/.test(s) &&
        URL.canParse(s) &&
        !new URL(s).username &&
        !new URL(s).password),
  );

export function validaSerie(serie: Serie, codici: Set<string>, oggi: string) {
  z.object({
    fonti: z
      .array(
        z
          .object({
            id: z.string(),
            titolo: z.string().min(1),
            url: link,
            schede: z.array(z.string()),
          })
          .strict(),
      )
      .min(1),
    letture: z.array(
      z
        .object({
          id: z.string(),
          data,
          totale: z.number().int().nonnegative().nullable(),
        })
        .strict(),
    ),
  })
    .strict()
    .parse(serie);
  const ids = new Set<string>();
  for (const f of serie.fonti) {
    if (
      ids.has(f.id) ||
      !/^\d+$/.test(f.id) ||
      !f.schede.length ||
      f.schede.some((id) => !codici.has(id)) ||
      !/^https:\/\/lameziaterme\.trasparenza-valutazione-merito\.it\/web\/trasparenza\/[a-z-]+\/-\/[a-z]+\/igrid\/\d+$/.test(
        f.url,
      ) ||
      !f.url.endsWith("/" + f.id)
    )
      throw Error("Rubrica AT inattesa");
    ids.add(f.id);
  }
  const viste = new Set<string>();
  for (const r of serie.letture) {
    const chiave = r.id + "/" + r.data;
    if (
      !ids.has(r.id) ||
      viste.has(chiave) ||
      data.parse(r.data) > oggi ||
      (r.totale !== null && (!Number.isSafeInteger(r.totale) || r.totale < 0))
    )
      throw Error("Lettura AT non valida");
    viste.add(chiave);
  }
}

function altreMisure(oggi: string) {
  const corrente = parseJCityGovAlboSnapshot(albo);
  if (
    !corrente ||
    canonica.reconciliation.status !== "verified" ||
    canonica.reconciliation.unexplained_differences
  )
    throw Error("Verificare le fonti pubbliche");
  const { pnrr } = canonica;
  const misure: Misura[] = [
    {
      scheda: "DAT-01",
      titolo: "Pubblicazioni nella finestra corrente dell’Albo",
      fonte: "Albo pretorio · JCityGov",
      url: corrente.officialUrl,
      valore: corrente.total,
      unita: "pubblicazioni",
      totale: null,
      periodo: "Alla rilevazione",
      osservata: corrente.observedAt.slice(0, 10),
      limite:
        "Solo il totale dell’elenco. L’indice contratti è un estratto separato. Non è possibile collegare i due insiemi atto per atto.",
    },
  ];
  const progetti = pnrr.projects.filter(
    (p) => p.verification_status === "official_municipal_project_page",
  );
  for (const [scheda, fase, titolo] of [
    [
      "APP-07",
      "planning_authorisations",
      "Progetti con allegati di pianificazione o autorizzazione",
    ],
    [
      "APP-17",
      "execution_spending",
      "Progetti con allegati di esecuzione o spesa",
    ],
    [
      "APP-18",
      "completion_verification",
      "Progetti con allegati di chiusura o verifica",
    ],
  ]) {
    if (!progetti.length) continue;
    const conAllegati = progetti.filter((p) =>
      p.attachments.some((a) => a.phase === fase),
    );
    misure.push({
      scheda,
      titolo,
      fonte: "PNRR · schede del Comune",
      url: pnrr.metadata.source_url,
      periodo: "Edizione PNRR",
      osservata: pnrr.metadata.materialized_at.slice(0, 10),
      valore: conAllegati.length,
      totale: progetti.length,
      unita: "progetti",
      limite:
        "Classificazione degli allegati per titolo. Il denominatore include progetti in corso. Per verificare la prestazione occorre esaminare gli atti.",
      riferimenti: conAllegati.slice(0, 5).map((p) => ({
        titolo: "Progetto " + p.cup,
        data: p.published_at?.slice(0, 10) || "",
        url: p.source_url,
      })),
    });
  }
  misure.push({
    scheda: "CONF-02",
    titolo: "Siti di riuso con fonti istituzionali e del gestore",
    fonte: "Registro locale di riuso",
    url: "/beni-confiscati",
    osservata: beni.last_verified_at,
    periodo: "Registro pilota",
    valore: beni.records.length,
    totale: null,
    unita: "siti",
    limite:
      "Il sito di riuso può comprendere più immobili. Mancano abbinamenti univoci con i dati nazionali. Nessuna percentuale sul patrimonio trasferito.",
  });
  const piani = performanceSourceDocuments.filter((d) =>
    d.roles.includes("programming"),
  );
  if (piani.length)
    misure.push({
      scheda: "GOV-01",
      titolo: "Fonti di programmazione con obiettivi estratti e verificati",
      fonte: "Registro della performance",
      osservata: oggi,
      periodo: "Registro locale alla generazione",
      url: "/performance",
      valore: piani.filter((p) => p.objectiveExtractionStatus === "verified")
        .length,
      totale: piani.length,
      unita: "fonti",
      limite:
        "Il conteggio riguarda il lavoro di lettura dell’osservatorio. Comprende anche schemi e consultazioni. Non misura gli obiettivi adottati dal Comune.",
      riferimenti: piani.slice(0, 5).map((p) => ({
        titolo: p.title,
        data: p.publishedAt ?? "",
        url: p.officialUrl,
      })),
    });
  return misure;
}

export function edizione(oggi: string) {
  data.parse(oggi);
  const schede = repertorio.map((s) => {
    const codice = s.id.split("-")[0];
    if (
      !funzioni[codice] ||
      !nature[s.natura] ||
      Object.values(s).some((v) => !v.trim())
    )
      throw Error("Scheda incompleta " + s.id);
    return { ...s, funzione: funzioni[codice] };
  });
  const codici = new Set(schede.map((s) => s.id));
  if (codici.size !== 59 || schede.length !== 59)
    throw Error("Repertorio v0.4 incompleto");
  const serie: Serie = serieAT;
  validaSerie(serie, codici, oggi);
  z.array(
    z
      .object({
        scheda: z.string(),
        titolo: z.string().min(1),
        url: link,
        data: z.string(),
        osservata: data,
        fatto: z.string().min(1),
        limite: z.string().min(1),
        tipo: z.enum(["documento", "rilievo", "organizzazione"]),
        seguito: z.string().optional(),
        livello: z.string().refine((s) => Object.hasOwn(livelliDocumento, s)),
        passaggio: z.string().min(1).optional(),
        copia: link.optional(),
      })
      .strict(),
  ).parse(documenti);
  const contesto = altreMisure(oggi);
  const extra = approfondimenti();
  const misure = [...osservaAppalti(), ...contesto, ...extra];
  const perAmbito = {
    attuale: [...osservaAppalti("attuale"), ...approfondimenti("attuale")],
    precedenti: [
      ...osservaAppalti("precedenti"),
      ...approfondimenti("precedenti"),
    ],
    incerti: [
      ...contesto,
      ...extra.filter((m) => m.fonte === "PNRR · schede del Comune"),
    ],
  };
  for (const voce of [
    ...documenti,
    ...misure,
    ...Object.values(perAmbito).flat(),
  ]) {
    link.parse(voce.url);
    if (!codici.has(voce.scheda) || data.parse(voce.osservata) > oggi)
      throw Error("Fonte o data non valida " + voce.scheda);
    if ("valore" in voce) {
      if (
        !Number.isFinite(voce.valore) ||
        voce.valore < 0 ||
        (voce.totale !== null &&
          (!Number.isFinite(voce.totale) ||
            voce.totale <= 0 ||
            voce.valore > voce.totale))
      )
        throw Error("Rapporto non valido");
      for (const r of voce.riferimenti ?? []) {
        link.parse(r.url);
        if (r.data) data.parse(r.data);
      }
    } else {
      if (
        !["rilievo", "organizzazione", "documento"].includes(voce.tipo) ||
        (voce.data && data.parse(voce.data) > voce.osservata) ||
        (voce.tipo !== "documento" && (!voce.data || !voce.seguito))
      )
        throw Error("Documento incompleto");
    }
  }
  const prove = verifiche(serie, codici, oggi);
  const atti = documenti.map((f) => {
    const dataFatto = dataDocumento(f);
    const { ambito, nome } = gestione(dataFatto);
    return { ...f, ambito, gestione: nome, dataFatto };
  });
  function sezione(ambito: Ambito) {
    const selezione = filtraProve(prove, ambito);
    const misure = perAmbito[ambito];
    return {
      misure,
      cronologia: cronologiaAmbito(ambito, {
        generata: oggi,
        schede,
        misure,
        prove: selezione,
        documenti: atti.filter((d) => d.ambito === ambito),
      }),
    };
  }
  return {
    mandati: {
      inizio: inizioMandato,
      periodi,
      fonti: fontiMandati,
      ambiti: {
        attuale: sezione("attuale"),
        precedenti: sezione("precedenti"),
        incerti: sezione("incerti"),
      },
    },
    prove,
    versione: "0.4",
    ente: "Comune di Lamezia Terme",
    generata: oggi,
    schede,
    documenti: atti,
    misure,
    serie,
    cronologia: cronologia(archivio, {
      prove,
      generata: oggi,
      schede,
      documenti,
      misure,
    }),
    ...valuta(schede, registro, oggi),
  };
}
