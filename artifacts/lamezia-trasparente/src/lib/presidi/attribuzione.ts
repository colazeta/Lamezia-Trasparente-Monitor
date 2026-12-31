// Solo in generazione. Attribuire i passaggi in base alla domanda, non al
// fascicolo nel suo complesso né alla data dell'ultimo file pubblicato.
import type { ProvaFattuale } from "./fatto";
import type { Riferimento } from "./tipi";
import { gestione, type TempoCaso } from "./periodi";
import { originiContratti } from "./originiContratti";
import { originiPnrr, anagrafichePnrr } from "./originiPnrr";

const criteri: Record<string, string> = {
  "patrocini-importi": "Pubblicazione degli allegati della determina",
  "piao-conteggio": "Aggiornamento del piano",
  "rinvii-bdncp": "Inizio pubblicazione dell’atto",
  "piano-superfici": "Approvazione del piano",
  "anac-avvio": "Inizio effettivo",
  "anac-chiusura": "Certificazione o, se non riscontrata, ultimazione",
  "anac-varianti": "Data comune o prima modifica nello stesso periodo",
  "anac-gara": "Atto di gara, se la data ANAC ricade nella stessa gestione",
  "anac-subappalto": "Prima autorizzazione",
  "anac-liquidazione":
    "Liquidazione successiva o, se assente, regolare esecuzione",
  "riuso-lavori": "Fine del contratto di lavori",
  "riuso-attivita": "Attività svolta nella sede",
  "inventario-beni": "Prima pubblicazione dell’elenco mensile",
  "pnrr-pagamenti": "Importo cumulato senza data dei singoli pagamenti",
  "pnrr-sal":
    "Ultima liquidazione su SAL o, in mancanza, ultimo atto esaminato",
  "pnrr-rendiconti": "Determina di rendicontazione",
  "pareri-preventivi": "Seduta di approvazione",
  "piano-pubblicazione": "Delibera che dispone la pubblicazione",
  "partecipate-risposta": "Decisione del Consiglio",
  "seguito-anac":
    "Richiesta di riscontro dell’Autorità su incarichi precedenti",
  "seguito-piao": "Piano oggetto del riesame",
  "seguito-accessi": "Fine del semestre da verificare",
  "seguito-controlli": "Relazione di fine mandato",
};
// La data del provvedimento dell'autorità è distinta da quella degli incarichi.
// ANAC 335/2025, p. 2, determina n. 56. Il periodo dei fatti è anteriore.
export const prorogaLegali = "2024-03-22";
export function dataDocumento(f: { passaggio?: string; data: string }) {
  return f.passaggio === "anac-335" ? prorogaLegali : f.data;
}
export function colloca(prove: ProvaFattuale[], oggi: string): ProvaFattuale[] {
  const cig = originiContratti(prove),
    cup = originiPnrr(),
    anagrafiche = anagrafichePnrr();
  const siti = new Map(
    prove
      .find((p) => p.id === "riuso-lavori")
      ?.casi.map((c) => [
        c.id,
        c.atti.flatMap((a) =>
          URL.canParse(a.url)
            ? (new URL(a.url).searchParams.get("cig") ?? [])
            : [],
        )[0],
      ]),
  );
  return prove.map((p) => {
    if (!Object.hasOwn(criteri, p.id))
      throw Error("Manca il criterio del mandato per " + p.id);
    return {
      ...p,
      casi: p.casi.map((c) => {
        const data = c.evento;
        if (data === undefined || (data && data > oggi))
          throw Error("Data del controllo mancante o futura " + p.id);
        const { ambito, nome } = gestione(data);
        const tempo: TempoCaso = {
          data,
          criterio: criteri[p.id],
          ambito,
          gestione: nome,
        };
        let fonti: Riferimento[] = [];
        const piano = c.atti.find((a) =>
          a.url
            .split("#")[0]
            .endsWith(
              "/b02f6768f54f8a9096b21adc7ce1f434bf69ae455dfce05d7124f0e9568b5908.pdf",
            ),
        );
        if (c.id === "giunta-2026-216" && piano) {
          fonti = [
            {
              titolo: "Istanza prot. 977 citata dalla Giunta · p. 2",
              data: "2025-01-07",
              url: piano.url.split("#")[0] + "#page=2",
            },
          ];
        } else if (p.unita === "CIG") fonti = cig.get(c.id) ?? [];
        else if (p.id.startsWith("riuso-"))
          fonti = cig.get(siti.get(c.id) ?? "") ?? [];
        else if (p.id.startsWith("pnrr-")) {
          fonti = cup.get(c.id) ?? [];
          const anagrafica = anagrafiche.get(c.id);
          if (anagrafica) tempo.anagrafica = anagrafica;
        } else if (p.id === "seguito-anac") {
          const atto = c.atti.find((a) => a.data === data);
          if (!atto) throw Error("Richiesta ANAC senza atto");
          fonti = [
            {
              titolo: "Proroga n. 56 richiamata da ANAC · p. 2",
              url: atto.url.split("#")[0] + "#page=2",
              data: prorogaLegali,
            },
          ];
        } else if (p.id === "seguito-piao") fonti = [c.atti[0]];
        // Conservare una traccia esplicita solo se è precedente al fatto o
        // se manca una data di evento. Mai usare l'anagrafica come atto.
        const prima = fonti
          .filter((f) => !data || f.data < data)
          .sort((a, b) => a.data.localeCompare(b.data))[0];
        if (prima) {
          if (!data || gestione(prima.data).nome !== nome)
            tempo.precedente = prima;
          else tempo.primaTraccia = prima;
        }
        return { ...c, tempo };
      }),
    };
  });
}
