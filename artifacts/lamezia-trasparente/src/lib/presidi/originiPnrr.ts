// Solo in generazione. Un precedente documenta un passaggio del progetto.
// Non retrodata l’atto in esame, l’avvio dei lavori o una spesa cumulata.
import { z } from "zod";
import civico from "../../../../../data/public/canonical/civic-snapshot.json";
import type { Riferimento } from "./tipi";

const progetti = civico.pnrr.projects;
const giorno = z.string().date();
const allegati =
  "https://municipium-images-production.s3-eu-west-1.amazonaws.com/s3/3458/allegati/";
const openCup =
  "https://www.opencup.gov.it/portale/it/web/opencup/home/progetto/-/cup/";

// Lettura dei PDF comunali del 13/12/2026. Le pagine indicano dove
// riscontrare ciascun CUP. Per le determine vale la data dell’atto di
// settore, distinta da quella del registro generale. Eccezione esplicita
// per il Renda, dove si data l’accordo richiamato dalla determina.
// Le impronte permettono di ricontrollare le copie in sede di aggiornamento.
// La build non scarica i documenti né verifica sostituzioni sullo stesso URL.
type Lettura = {
  titolo: string;
  data: string;
  file: string;
  sha256: string;
  pagine: Record<string, number>;
};
export const lettureOriginiPnrr: Lettura[] = [
  {
    titolo: "Commissario prefettizio n. 92 · approvazione del progetto PINQuA",
    data: "2021-04-15",
    file: "pnrr/pinqua/2396-marinella-cafarone/attopubblicato_2021_100_92.pdf",
    sha256: "85efb491394ad092ccb3f0912313313e2f53864512c681a1c406acfb1ef95831",
    pagine: {
      C84E21000290001: 3,
      C87H21000520001: 3,
      C87H21000530001: 3,
      C81B21003450001: 4,
      C81B21003460001: 4,
      C81B21003470001: 4,
      C81B21003480001: 4,
      C81B21003490001: 4,
      C87H21000540001: 4,
      C81B21003510001: 4,
      C81B21003520001: 4,
      C81B21003500001: 4,
      C81B21003560001: 4,
      C81B21003570001: 4,
      C81B21003550001: 5,
      C81B21003540001: 5,
    },
  },
  {
    titolo: "Determina n. 211 · approvazione dello schema di avviso",
    data: "2022-11-24",
    file: "pnrr/pnrr_12-percorsi-di-autonomia/determina.pdf",
    sha256: "9348e8492e88e409848e9c68a013db240e0b24eec6be67c068382f521a4c61a1",
    pagine: { C34H22000300006: 4 },
  },
  {
    titolo: "Accordo di finanziamento del Renda · determina R.G. 799/2023",
    data: "2023-02-07",
    file: "pnrr/grenda/determina-aggiudicazione-e-stipula-contratto.pdf",
    sha256: "12cac670b512118bb5646078000ecb943f8ce5f964ce9e81af8aedb2143bcfa9",
    pagine: { C88C22000350006: 1 },
  },
  {
    titolo: "Determina n. 57 · indizione della gara per l’appalto integrato",
    data: "2023-06-06",
    file: "pnrr/miglioramento-della-qualit-del-decoro-urbano-e-del-tessuto-sociale-e-amb-anche-mediante-interventi-di-ristrutt-di-edilizia-immobili-con-riferimento-allo-sviluppo-dei-servizi-sociali-culturali-e-sportivi/03-indizione-gara-lavori-appalto-integrato-determina_2023_3_547.pdf",
    sha256: "9d4296f6c46c09f1851e9ae65debf50d258b40d72fa644fffe171698f13b7440",
    pagine: { C88I21000370001: 10 },
  },
  {
    titolo: "Determina n. 39 · affidamento dei servizi digitali",
    data: "2023-06-30",
    file: "pnrr/141/det-affidamento-impegno-attopubblicato_2023_3_676.pdf",
    sha256: "1665a0fbd83bdb6ad77af4cf8a62c5a2bcde76393ab113af5dfaa37ed743729b",
    pagine: { C81F22000650006: 1 },
  },
  {
    titolo: "Determina n. 79 · accertamento dell’entrata per il nido Ligea",
    data: "2023-06-30",
    file: "pnrr/intervento-di-realizzazione-asilo-dinfanzia-ligea/attopubblicato_2023_3_680.pdf",
    sha256: "c087dcd62308200eea14cc441b7b94c824bda47c7ba23d21130e6ef1ce2f9277",
    pagine: { C85E22000130006: 1 },
  },
  {
    titolo: "Determina n. 117 · accertamento dell’entrata per via delle Rose",
    data: "2023-09-06",
    file: "pnrr/dellintervento-di-demolizione-e-ricostruzione-del-plesso-scolastico-di-via-delle-rose-appartenente-allistituto-comprensivo-nicotera-costabile/03-accertamento-entrate-determina_2023_3_916.pdf",
    sha256: "d3cdd4c76783b75ddfa309a1f0e003cce10836fadbf81bafe398610cc1abcc4b",
    pagine: { C82C22000050006: 1 },
  },
  {
    titolo: "Determina n. 66 · affidamento del servizio cloud",
    data: "2023-10-25",
    file: "pnrr/digitale/attopubblicato_2023_3_1157.pdf",
    sha256: "748e138d2691ff7924b5f6bf4a2883e599b47bc9aa21f8482041eebdfc1776c6",
    pagine: { C81C22001090006: 1 },
  },
  {
    titolo: "Giunta n. 197 · indirizzi di progettazione per i due nidi",
    data: "2024-06-10",
    file: "pnrr/realizzazione-asilo-nido-estia/approvazione-dip-delibera_attopubblicato_2024_1_197.pdf",
    sha256: "45058774bdb35bf040d2e6d23ed66b83013adec6b7db2dbbe40aec8b70342470",
    pagine: { C86F24000180006: 4, C86F24000150006: 4 },
  },
  {
    titolo: "Giunta n. 256 · candidatura per la mensa scolastica",
    data: "2024-09-05",
    file: "pnrr-mensa/dgc-n-256-del-05-09-2024-formalizzazione-candidatura.pdf",
    sha256: "f6878c61e4db4f554469a95a09fee76697594a1c927a4d8f135132c7e999b577",
    pagine: { C85E24000220006: 3 },
  },
  {
    titolo: "Giunta n. 301 · progetto definitivo dello stadio Riga",
    data: "2024-10-18",
    file: "pnrr/rriga/dgc-approvazione-progettazione-definitiva.pdf",
    sha256: "831276c2f1076f62a786ef2b68a08bdc44e69ce19e2435c995cabdc9050f81fc",
    pagine: { C83I22000170006: 1 },
  },
  {
    titolo: "Determina n. 27 · affidamento per l’anagrafe digitale",
    data: "2025-05-06",
    file: "pnrr/144/copia_attoesecutivo_n_682_prop_2025_1183_3.pdf",
    sha256: "d1cc92cfe908cf775451844bb454f7fe26ead54f36767e783fcecdb18687010f",
    pagine: { C51F24004830006: 3 },
  },
  {
    titolo: "Determina n. 79 · decisione a contrarre tramite Invitalia",
    data: "2025-06-05",
    file: "pnrr/miglioramento-raccolta-differenziata-citt-di-lamezia-terme-attraverso-strutture-intelligenti/attoesecutivo_n_910_prop_2025_1729_1.pdf",
    sha256: "1045bfa6a78dba20babe76187a7ffc7d8cb8c81b9397403e1d2a5e03af6dd657",
    pagine: { C81E23000070006: 1 },
  },
];

function comunali(fonte: typeof progetti) {
  if (
    civico.reconciliation.status !== "verified" ||
    civico.reconciliation.unexplained_differences
  )
    throw Error("Perimetro PNRR non riconciliato");
  const chiave = (s: string) => s.trim().toUpperCase();
  return fonte.filter(
    (p) =>
      /^[A-Z][A-Z0-9]{14}$/.test(p.cup) &&
      fonte.filter((q) => chiave(q.cup) === p.cup).length === 1 &&
      p.verification_status === "official_municipal_project_page" &&
      p.published_at &&
      p.source_url &&
      chiave(p.attuatore) === "COMUNE DI LAMEZIA TERME",
  );
}

export function originiPnrr(fonte = progetti): Map<string, Riferimento[]> {
  const validi = comunali(fonte);
  const riscontri = new Map<string, Riferimento[]>();
  for (const { titolo, data, file, pagine } of lettureOriginiPnrr) {
    const url = allegati + file;
    // Un allegato può documentare più progetti. Serve il CUP letto nella
    // pagina corrispondente e la copia censita in una delle schede pertinenti.
    if (
      !validi.some(
        (p) =>
          Object.hasOwn(pagine, p.cup) &&
          p.attachments.some((a) => a.url === url),
      )
    )
      continue;
    for (const p of validi) {
      const pagina = pagine[p.cup];
      if (!pagina) continue;
      const atti = riscontri.get(p.cup) ?? [];
      atti.push({
        titolo: titolo + " · p. " + pagina,
        data: giorno.parse(data),
        url: url + "#page=" + pagina,
      });
      riscontri.set(p.cup, atti);
    }
  }
  for (const atti of riscontri.values())
    atti.sort((a, b) => a.data.localeCompare(b.data));
  return riscontri;
}

// Il codice risultava già censito. Nessuna inferenza sull’atto di spesa.
export function anagrafichePnrr(fonte = progetti): Map<string, Riferimento> {
  const riferimenti = new Map<string, Riferimento>();
  for (const p of comunali(fonte)) {
    const r = p.opencup;
    const acquisita = p.opencup_acquisition?.acquired_at?.slice(0, 10);
    if (
      !r ||
      r.cup !== p.cup ||
      r.verification_status !== "official_opencup_project_page" ||
      r.holder?.tax_code !== "00301390795" ||
      r.source_url !== openCup + p.cup ||
      !giorno.safeParse(r.generated_at).success ||
      !giorno.safeParse(acquisita).success ||
      !acquisita ||
      r.generated_at > acquisita
    )
      continue;
    riferimenti.set(p.cup, {
      titolo: "OpenCUP · generazione del codice " + p.cup,
      data: r.generated_at,
      url: r.source_url,
    });
  }
  return riferimenti;
}
