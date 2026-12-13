import { z } from "zod";
import inventario from "./inventario.json";
import type { ProvaFattuale } from "./fatto";
import type { Serie } from "./tipi";

export function fattiInventario(
  serie: Serie,
  oggi: string,
  archivio = inventario,
): ProvaFattuale[] {
  const sorgente = serie.fonti.find((f) => f.id === "4893");
  if (
    !sorgente ||
    archivio.rubrica !== sorgente.id ||
    z.string().date().parse(archivio.osservata) > oggi
  )
    throw Error("Inventario non riconosciuto");
  const viste = new Set<string>();
  const casi = archivio.edizioni.map((e) => {
    const mese = z
      .string()
      .date()
      .parse(e.mese + "-01");
    if (mese > archivio.osservata || !e.schede.length)
      throw Error("Edizione inventario non valida");
    const titolo = new Intl.DateTimeFormat("it-IT", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(mese));
    const atti = e.schede.map((s) => {
      if (
        !/^[1-9]\d{0,11}$/.test(s.id) ||
        viste.has(s.id) ||
        s.url !==
          sorgente.url.replace(
            /igrid\/4893$/,
            "display/" + s.id + "?p_p_state=pop_up",
          ) ||
        !Number.isSafeInteger(s.allegati) ||
        s.allegati < 0 ||
        s.data > archivio.osservata
      )
        throw Error("Dettaglio inventario non valido");
      viste.add(s.id);
      return {
        data: s.data,
        titolo: "Pubblicazione " + s.id + " · allegati indicati " + s.allegati,
        url: s.url,
      };
    });
    const conFile = e.schede.filter((s) => s.allegati > 0).length;
    return {
      id: e.mese,
      evento: atti.map((a) => a.data).sort()[0],
      titolo: "Elenco di " + titolo,
      stato: conFile
        ? ("da_verificare" as const)
        : ("non_osservabile" as const),
      fatto:
        (e.schede.length === 1
          ? "Una registrazione"
          : e.schede.length + " registrazioni") +
        (conFile ? ". Allegati da esaminare." : " senza allegati indicati."),
      atti,
    };
  });
  return [
    {
      id: "inventario-beni",
      scheda: "CONF-01",
      domanda: "Si può ricostruire l’elenco dei beni confiscati?",
      unita: "edizioni",
      periodo:
        "Rubrica al " + archivio.osservata.split("-").reverse().join("/"),
      perimetro:
        "Elenchi mensili riconoscibili nella rubrica Patrimonio immobiliare.",
      regola:
        "Raggruppamento per mese indicato nel titolo. Controllo degli allegati dichiarati in ciascuna registrazione.",
      limite:
        "Il numero di pubblicazioni non misura i beni trasferiti. Possibili altre copie o rinvii.",
      prossimo:
        "Cercare l’elenco, verificarne il contenuto e confrontarlo con gli atti di destinazione.",
      fonti: [{ titolo: sorgente.titolo, url: sorgente.url }],
      casi,
    },
  ];
}
