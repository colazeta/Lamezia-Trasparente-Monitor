// Solo in generazione. Non leggere né pubblicare PDF fuori dal perimetro del sito.
import { fileURLToPath } from "node:url";
import { readVerifiedAlboDocument } from "../../../albo-document-serving";
import civico from "../../../../../data/public/canonical/civic-snapshot.json";
import type { CasoFattuale, ProvaFattuale } from "./fatto";

const root = fileURLToPath(new URL("../../../../../", import.meta.url));
const archivio = civico.alboArchive.items;
type Riga = (typeof archivio)[number];
const fonti = [{ titolo: "Archivio delle delibere", url: "/delibere/" }];

// Trascrizione puntuale delle date riportate dopo «Parere firmato digitalmente».
// I pareri tecnico e contabile si riferiscono alla medesima proposta. L'impronta
// rende inutilizzabile la trascrizione se il documento viene sostituito.
type Lettura = {
  seduta: string;
  tecnico: string;
  contabile: string;
  pagine: string;
  sha: string;
};
const letture: Record<string, Lettura> = {
  "giunta-2026-216": {
    seduta: "2026-08-24",
    tecnico: "2026-08-06",
    contabile: "2026-08-06",
    pagine: "6",
    sha: "b02f6768f54f8a9096b21adc7ce1f434bf69ae455dfce05d7124f0e9568b5908",
  },
  "consiglio-2026-65": {
    seduta: "2026-08-13",
    tecnico: "2026-07-22",
    contabile: "2026-07-22",
    pagine: "3",
    sha: "e177180d5b0c5afc8fb87c362ed518bfc4127b68fad2434a39a60ec31812f4c8",
  },
  "consiglio-2026-66": {
    seduta: "2026-08-13",
    tecnico: "2026-08-04",
    contabile: "2026-08-04",
    pagine: "5",
    sha: "c520a61b989b9d54bffd4f84a8dc12b43723e553b83dda97f2dda91786e17d02",
  },
  "consiglio-2026-67": {
    seduta: "2026-08-13",
    tecnico: "2026-08-06",
    contabile: "2026-08-06",
    pagine: "6–7",
    sha: "4a68a39c72ad72032f60d956a05b70a8b6eadeef2a9972800f281dbe0edb214c",
  },
  "consiglio-2026-68": {
    seduta: "2026-08-13",
    tecnico: "2026-06-04",
    contabile: "2026-06-10",
    pagine: "6",
    sha: "1baf2a53b55964d3ee9df9e34a6d0cc03e1a2ba46941358235f4c848ef431ec1",
  },
  "consiglio-2026-78": {
    seduta: "2026-08-13",
    tecnico: "2026-07-09",
    contabile: "2026-07-09",
    pagine: "6",
    sha: "6e58c3d5a9c8baa69c8d603ea0bcffba4fbac36885733cb33e8ef9d410c012b1",
  },
};

const giorno = (d: string) => d.split("-").reverse().join("/");
const dataValida = (d: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) &&
  Number.isFinite(Date.parse(d)) &&
  new Date(d).toISOString().slice(0, 10) === d;

export function verificaDatePareri(
  seduta: string,
  tecnico: string,
  contabile: string,
): CasoFattuale["stato"] {
  if (![seduta, tecnico, contabile].every(dataValida)) return "non_osservabile";
  if (tecnico > seduta || contabile > seduta) return "da_verificare";
  if (tecnico === seduta || contabile === seduta) return "non_osservabile";
  return "riscontrato";
}

export function fattiGoverno(righe: Riga[] = archivio): ProvaFattuale[] {
  const prove: ProvaFattuale[] = [];
  const pareri: CasoFattuale[] = [];
  const viste = new Map<string, string>();
  for (const r of righe) {
    const doc = r.archived_document;
    const data = r.act_date;
    if (
      !doc ||
      !data ||
      !dataValida(data) ||
      !r.act_number ||
      !/^\d+$/.test(r.act_number) ||
      !["giunta", "consiglio"].includes(r.deliberation_body) ||
      r.public_visibility !== "publishable" ||
      r.privacy_risk !== "low" ||
      r.verification_status !== "official_source_acquired" ||
      !/^albo-\d{4}-\d+$/.test(r.id) ||
      r.id !== r.public_id ||
      doc.id !== r.id ||
      !r.publication_number ||
      r.publication_number !== r.id.slice(5).replace("-", "/") ||
      doc.publication_number !== r.publication_number ||
      doc.public_visibility !== "publishable" ||
      doc.privacy_risk !== "low" ||
      doc.preservation_status !== "archived" ||
      doc.verification_status !== "official_source_acquired" ||
      !/^[a-f0-9]{64}$/.test(doc.sha256) ||
      !doc.storage_path.endsWith("/" + doc.sha256 + ".pdf") ||
      !readVerifiedAlboDocument(root, doc.storage_path)
    )
      continue;
    const id = [r.deliberation_body, data.slice(0, 4), r.act_number].join("-");
    const chiave = [
      data,
      doc.sha256,
      r.publication_number,
      r.publication_start,
    ].join("|");
    if (viste.has(id)) {
      if (viste.get(id) !== chiave)
        throw Error("Delibera ambigua nei controlli " + id);
      continue;
    }
    viste.set(id, chiave);
    const url = "/" + doc.storage_path;
    const titolo =
      (r.deliberation_body === "giunta" ? "Giunta" : "Consiglio") +
      " n. " +
      r.act_number +
      " del " +
      giorno(data);
    const lettura = letture[id];
    if (!lettura || doc.sha256 !== lettura.sha) {
      pareri.push({
        id,
        titolo,
        stato: "non_osservabile",
        evento: data,
        fatto: "Date dei due pareri da estrarre da questa versione del PDF.",
        atti: [{ titolo: "Delibera", data, url }],
      });
      continue;
    }
    const { tecnico, contabile, pagine, seduta } = lettura;
    if (data !== seduta) throw Error("Data dell’atto da riconciliare " + id);
    const [prima, seconda = prima] = pagine.split("–");
    pareri.push({
      id,
      titolo,
      evento: data,
      stato: verificaDatePareri(data, tecnico, contabile),
      fatto:
        "Parere tecnico del " +
        giorno(tecnico) +
        ", contabile del " +
        giorno(contabile) +
        ".",
      atti: [
        { titolo: "Seduta e delibera", data, url },
        {
          titolo: "Parere tecnico · p. " + prima,
          data: tecnico,
          url: url + "#page=" + prima,
        },
        {
          titolo: "Parere contabile · p. " + seconda,
          data: contabile,
          url: url + "#page=" + seconda,
        },
      ],
    });
    if (id === "consiglio-2026-66") {
      // Il protocollo è riportato a p. 2, la decisione a p. 4 dello stesso PDF.
      const protocollo = "2026-07-13";
      prove.push({
        id: "partecipate-risposta",
        scheda: "SOC-01",
        domanda: "Il Consiglio ha deliberato dopo la nota della partecipata?",
        unita: "comunicazioni",
        periodo: "Luglio e agosto 2026",
        perimetro:
          "Nota sul ripiano della perdita 2020 richiamata nella delibera n. 66.",
        regola:
          "Confronto fra data di protocollo citata e decisione del Consiglio sulla stessa perdita.",
        limite:
          "Un solo atto documenta entrambi i passaggi. Il versamento resta da verificare.",
        prossimo: "Cercare il mandato e la quietanza.",
        fonti,
        casi: [
          {
            id: "protocollo-2026-56657",
            titolo: "Ripiano della perdita 2020",
            evento: data,
            stato: data > protocollo ? "riscontrato" : "da_verificare",
            fatto:
              "Nota protocollata il " +
              giorno(protocollo) +
              ". Il " +
              giorno(data) +
              " il Consiglio approva il ripiano di 42.712,73 €.",
            atti: [
              {
                titolo: "Consiglio n. 66 · protocollo 56657, p. 2",
                data: protocollo,
                url: url + "#page=2",
              },
              { titolo: "Decisione, p. 4", data, url: url + "#page=4" },
            ],
          },
        ],
      });
    }
    if (id === "giunta-2026-216") {
      // Superfici territoriali a p. 3 della copia verificata sopra.
      const area = 6745,
        lotto = 5755,
        standard = 990;
      prove.push({
        id: "piano-superfici",
        scheda: "URB-02",
        unita: "piani",
        periodo: "Agosto 2026",
        domanda: "Lotto e aree per servizi coprono la superficie del piano?",
        perimetro: "Piano approvato dalla Giunta n. 216/2026.",
        regola:
          "Somma delle superfici del lotto e degli standard urbanistici confrontata con l’area territoriale dichiarata.",
        limite:
          "Verifica aritmetica interna alla delibera. La cessione al Comune e la destinazione effettiva restano da documentare.",
        prossimo:
          "Confrontare frazionamento, planimetria e atto di cessione con i 990 m² previsti.",
        fonti,
        casi: [
          {
            id,
            titolo,
            evento: data,
            stato: lotto + standard === area ? "riscontrato" : "da_verificare",
            fatto:
              "Lotto " +
              lotto.toLocaleString("it-IT") +
              " m² e standard " +
              standard +
              " m² su " +
              area.toLocaleString("it-IT") +
              " m².",
            atti: [
              {
                titolo: "Superfici previste · p. 3",
                data,
                url: url + "#page=3",
              },
              {
                titolo: "Frazionamento e area da cedere · p. 4",
                data,
                url: url + "#page=4",
              },
              {
                titolo: "Schema di convenzione · pp. 5–6",
                data,
                url: url + "#page=5",
              },
            ],
          },
        ],
      });
      const inizio = r.publication_start;
      const letta = r.first_observed_at.slice(0, 10);
      if (!dataValida(letta)) throw Error("Data di osservazione non valida");
      prove.push({
        id: "piano-pubblicazione",
        scheda: "URB-01",
        domanda: "Il piano approvato ha una delibera rintracciabile nell’Albo?",
        unita: "piani",
        periodo: "Agosto 2026",
        perimetro:
          "Piano attuativo della Giunta n. 216, limitatamente alla delibera.",
        regola:
          "Confronto tra disposizione di pubblicazione, data iniziale nell’Albo e prima osservazione.",
        limite:
          "La copia della delibera non attesta la pubblicazione delle tavole o della convenzione.",
        prossimo:
          "Confrontare gli elaborati approvati con quelli disponibili per la consultazione.",
        fonti,
        casi: [
          {
            id,
            titolo,
            evento: data,
            stato:
              !inizio || !dataValida(inizio)
                ? "non_osservabile"
                : inizio < data || inizio > letta
                  ? "da_verificare"
                  : "riscontrato",
            fatto:
              "Albo " +
              r.publication_number +
              " osservato il " +
              giorno(letta) +
              (inizio && dataValida(inizio)
                ? ". Inizio pubblicazione " + giorno(inizio) + "."
                : ". Data iniziale da verificare."),
            atti: [
              {
                titolo: "Pubblicazione disposta · pp. 5–6",
                data,
                url: url + "#page=5",
              },
              {
                titolo: "Registro · prima osservazione",
                data: letta,
                dataOsservazione: true,
                url: "/delibere/?q=" + encodeURIComponent(r.publication_number),
              },
            ],
          },
        ],
      });
    }
  }
  if (pareri.length)
    prove.unshift({
      id: "pareri-preventivi",
      scheda: "CTL-02",
      domanda: "I pareri tecnico e contabile precedono la seduta?",
      unita: "delibere",
      periodo: [...new Set(pareri.map((c) => c.atti[0].data.slice(0, 4)))]
        .sort()
        .join(", "),
      perimetro:
        "Delibere di Giunta e Consiglio con data, numero e PDF verificato e pubblicabile nell’archivio.",
      regola:
        "Confronto fra le date di firma trascritte dal PDF e il giorno della seduta. A parità di data l’ordine resta incerto.",
      limite:
        "Il campione è parziale. Le date non provano validità delle firme o correttezza dei pareri.",
      prossimo:
        "Verificare il fascicolo e gli orari delle firme nei casi dubbi.",
      fonti,
      casi: pareri.sort((a, b) => a.id.localeCompare(b.id)),
    });
  return prove;
}
