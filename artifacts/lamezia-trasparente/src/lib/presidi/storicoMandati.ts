// Solo in generazione. Le tre cronologie sono indipendenti dallo storico
// integrale e cambiano base quando cambia la data del mandato di riferimento.
import { z } from "zod";
import { ambiti, inizioMandato, type Ambito, type TempoCaso } from "./periodi";
import { cronologia, registra } from "./storico";
import archivio from "./storicoMandati.json";

type Lettura = Parameters<typeof cronologia>[1];
type Prova = NonNullable<Lettura["prove"]>[number];
type ProvaTemporale = Omit<Prova, "casi"> & {
  casi: (Prova["casi"][number] & { tempo?: Partial<TempoCaso> })[];
};
type EdizioneConAmbiti = Pick<Lettura, "generata" | "schede"> & {
  documenti: (Lettura["documenti"][number] & { ambito: Ambito })[];
  prove: ProvaTemporale[];
  mandati: {
    inizio: string;
    ambiti: Record<Ambito, Pick<Lettura, "misure">>;
  };
};

const ambitoValido = z.enum(ambiti);
const data = z.string().date();
const serie = z
  .object({
    versione: z.literal(1),
    giorni: z.array(z.object({ data, schede: z.array(z.unknown()) }).strict()),
  })
  .strict();
const schema = z
  .object({
    versione: z.literal(1),
    mandati: z.record(
      data,
      z
        .object({
          attuale: serie,
          precedenti: serie,
          incerti: serie,
        })
        .strict(),
    ),
  })
  .strict();
const vuota = { versione: 1, giorni: [] };

function leggi(input: unknown, inizio: string, oggi: string) {
  if (data.parse(inizio) > data.parse(oggi))
    throw Error("Inizio del mandato futuro");
  const registro = schema.parse(input);
  const date = Object.keys(registro.mandati).sort();
  for (const [i, dal] of date.entries()) {
    if (dal > inizio) throw Error("Mandato successivo a quello in esame");
    const fino = date[i + 1] ?? (dal < inizio ? inizio : null);
    const gruppo = registro.mandati[dal];
    const giorni = gruppo.attuale.giorni.map((g) => g.data);
    if (
      !giorni.length ||
      giorni.some((g) => g < dal || g > oggi || (fino && g >= fino))
    )
      throw Error("Rilevazione fuori mandato");
    for (const ambito of ambitoValido.options) {
      const serie = gruppo[ambito].giorni;
      if (
        serie.length !== giorni.length ||
        serie.some((g, j) => g.data !== giorni[j])
      )
        throw Error("Rilevazioni per ambito non allineate");
    }
  }
  return registro;
}

// Inserire nel confronto anche la data del fatto e le fonti che ne
// ricostruiscono gli antecedenti. Una nuova origine documentata aggiorna
// il caso senza cambiarne lo stato né simulare un nuovo riscontro.
function conOrigini(prove?: ProvaTemporale[]) {
  return prove?.map((p) => ({
    ...p,
    casi: p.casi.map((c) => {
      const t = c.tempo;
      if (!t) return c;
      const fonti = [t.precedente, t.primaTraccia, t.anagrafica].flatMap((f) =>
        f ? [f] : [],
      );
      return {
        ...c,
        fatto: t.data ? data.parse(t.data) + " · " + c.fatto : c.fatto,
        atti: [...c.atti, ...fonti],
      };
    }),
  }));
}

export function cronologiaAmbito(
  ambito: Ambito,
  lettura: Lettura,
  input: unknown = archivio,
  inizio: string = inizioMandato,
) {
  const registro = leggi(input, inizio, lettura.generata);
  return cronologia(registro.mandati[inizio]?.[ambito] ?? vuota, {
    ...lettura,
    prove: conOrigini(lettura.prove),
  });
}

export function registraMandati(input: unknown, dati: EdizioneConAmbiti) {
  const {
    generata,
    schede,
    documenti,
    prove,
    mandati: { inizio, ambiti },
  } = dati;
  const registro = leggi(input, inizio, generata);
  for (const d of documenti) ambitoValido.parse(d.ambito);
  for (const p of prove)
    for (const c of p.casi) ambitoValido.parse(c.tempo?.ambito);
  // Un vecchio registro viene soltanto validato. Le sue impronte non
  // diventano mai la base di un nuovo confronto tra amministrazioni.
  for (const [dal, v] of Object.entries(registro.mandati)) {
    if (dal === inizio) continue;
    for (const a of ambitoValido.options)
      cronologia(v[a], { generata, schede, documenti: [], misure: [] });
  }
  function salva(a: Ambito) {
    return registra(registro.mandati[inizio]?.[a] ?? vuota, {
      generata,
      schede,
      documenti: documenti.filter((d) => d.ambito === a),
      prove: conOrigini(
        prove.flatMap((p) => {
          const casi = p.casi.filter((c) => c.tempo?.ambito === a);
          return casi.length ? [{ ...p, casi }] : [];
        }),
      ),
      misure: ambiti[a].misure,
    });
  }
  registro.mandati[inizio] = {
    attuale: salva("attuale"),
    precedenti: salva("precedenti"),
    incerti: salva("incerti"),
  };
  return registro;
}
