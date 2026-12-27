// Solo in fase di generazione. Al browser passano conteggi e variazioni,
// mai le impronte del registro o copie dei documenti precedenti.
import { createHash } from "node:crypto";
import { z } from "zod";

const data = z.string().date();
const id = z.string().regex(/^[A-Z]{3,4}-\d{2}$/);
const firma = z.string().regex(/^[a-f0-9]{32}$/);
const numero = z.number().finite().nonnegative();
const testo = z.string().trim().min(1);
const esito = z.enum(["riscontrato", "da_verificare", "non_osservabile"]);
// La finestra di estrazione può avanzare. Il perimetro identifica la
// popolazione, incluse eventuali restrizioni a un esercizio specifico.
const prova = z.object({
  scheda: id,
  id: testo,
  unita: testo,
  regola: testo,
  perimetro: testo,
  casi: z.array(
    z.object({
      id: testo,
      stato: esito,
      fatto: testo,
      atti: z
        .array(
          z.object({
            url: testo,
            data: data.or(z.literal("")),
            dataOsservazione: z.literal(true).optional(),
          }),
        )
        .refine((atti) => atti.some((a) => a.data)),
    }),
  ),
});
const lettura = z.object({
  generata: data,
  schede: z.array(z.object({ id })).min(1),
  prove: z.array(prova).optional(),
  documenti: z.array(z.object({ scheda: id, url: testo })),
  misure: z.array(
    z.object({
      scheda: id,
      fonte: testo,
      titolo: testo,
      unita: testo,
      periodo: testo,
      limite: testo,
      valore: numero,
      totale: numero.positive().nullable(),
    }),
  ),
});
type Lettura = z.input<typeof lettura>;

const serieCasi = z
  .object({
    base: firma,
    casi: z.record(firma, z.object({ stato: esito, evidenza: firma }).strict()),
  })
  .strict();
const stato = z
  .object({
    scheda: id,
    documenti: z.array(firma),
    misure: z.record(firma, numero),
    prove: z.record(firma, serieCasi).optional(),
  })
  .strict();
const archivio = z
  .object({
    versione: z.literal(1),
    giorni: z.array(z.object({ data, schede: z.array(stato) }).strict()),
  })
  .strict();
type Stato = z.infer<typeof stato>;
export type ArchivioPresidi = z.infer<typeof archivio>;
type Mappa = Map<string, Stato>;

function impronta(v: unknown) {
  return createHash("sha256")
    .update(JSON.stringify(v))
    .digest("hex")
    .slice(0, 32);
}

function origine(url: string) {
  const u = new URL(url, "https://lamezia-trasparente.pages.dev/");
  if (u.protocol !== "https:" || u.username || u.password)
    throw Error("URL non pubblico");
  u.hash = "";
  for (const k of Array.from(u.searchParams.keys())) {
    if (/^utm_|^(?:gclid|fbclid)$/i.test(k)) u.searchParams.delete(k);
  }
  u.searchParams.sort();
  return u.href;
}

function ordina<T>(record: Record<string, T>) {
  return Object.fromEntries(
    Object.keys(record)
      .sort()
      .map((k) => [k, record[k]]),
  );
}

function acquisisciCasi(p: z.infer<typeof prova>, giorno: string) {
  const casi: z.infer<typeof serieCasi>["casi"] = {};
  for (const c of p.casi) {
    const chiave = impronta([p.scheda, p.id, c.id]);
    if (Object.hasOwn(casi, chiave))
      throw Error("Caso duplicato nella stessa verifica");
    const fonti = c.atti.map((atto) => {
      if (atto.data > giorno) throw Error("Atto futuro nello storico");
      // La sola data di consultazione o estrazione non aggiorna il caso.
      return impronta([
        origine(atto.url),
        atto.dataOsservazione ? null : atto.data,
      ]);
    });
    casi[chiave] = {
      stato: c.stato,
      evidenza: impronta([
        c.fatto.replace(/\s+/g, " "),
        [...new Set(fonti)].sort(),
      ]),
    };
  }
  return {
    base: impronta([p.unita, p.regola, p.perimetro]),
    casi: ordina(casi),
  };
}

function acquisisci(v: Lettura): Mappa {
  const codici = v.schede.map((s) => s.id).sort();
  const mappa: Mappa = new Map(
    codici.map((scheda) => [scheda, { scheda, documenti: [], misure: {} }]),
  );
  if (codici.length !== mappa.size) throw Error("Schede duplicate");
  function per(codice: string) {
    const s = mappa.get(codice);
    if (!s) throw Error("Fonte o misura senza scheda");
    return s;
  }
  for (const d of v.documenti) {
    const s = per(d.scheda);
    const chiave = impronta(origine(d.url));
    if (!s.documenti.includes(chiave)) s.documenti.push(chiave);
  }
  for (const m of v.misure) {
    const s = per(m.scheda);
    // Una diversa finestra o base del rapporto cambia la serie.
    // Una data di consultazione diversa, da sola, non cambia la misura.
    const chiave = impronta([
      m.fonte,
      m.titolo,
      m.unita,
      m.periodo,
      m.limite,
      m.totale,
    ]);
    if (Object.hasOwn(s.misure, chiave))
      throw Error("Misura ambigua nello storico");
    if (m.totale !== null && m.valore > m.totale)
      throw Error("Numeratore incompatibile");
    s.misure[chiave] = m.valore;
  }
  for (const p of v.prove ?? []) {
    const s = per(p.scheda);
    s.prove ??= {};
    const chiave = impronta([p.scheda, p.id]);
    if (Object.hasOwn(s.prove, chiave))
      throw Error("Verifica duplicata per la stessa scheda");
    s.prove[chiave] = acquisisciCasi(p, v.generata);
  }
  for (const s of mappa.values()) {
    s.documenti.sort();
    s.misure = ordina(s.misure);
    if (s.prove) s.prove = ordina(s.prove);
  }
  return mappa;
}

type DeltaCasi = {
  casiEntrati?: number;
  casiUsciti?: number;
  casiAggiornati?: number;
  casiConNuovoRiscontro?: number;
};

function variazioneCasi(a: Stato, b: Stato): DeltaCasi {
  let casiEntrati = 0,
    casiUsciti = 0,
    casiAggiornati = 0,
    casiConNuovoRiscontro = 0;
  // L'esordio di una regola fissa la prima base. Un nuovo perimetro
  // interrompe il confronto anche se gli identificativi coincidono.
  for (const [id, prima] of Object.entries(a.prove ?? {})) {
    const dopo = b.prove?.[id];
    if (dopo && prima.base !== dopo.base) continue;
    for (const chiave of Object.keys(prima.casi))
      if (!dopo?.casi[chiave]) casiUsciti++;
    if (!dopo) continue;
    for (const [chiave, c] of Object.entries(dopo.casi)) {
      const vecchio = prima.casi[chiave];
      if (!vecchio) {
        casiEntrati++;
      } else if (vecchio.stato !== c.stato || vecchio.evidenza !== c.evidenza) {
        casiAggiornati++;
        if (vecchio.stato !== c.stato && c.stato === "riscontrato")
          casiConNuovoRiscontro++;
      }
    }
  }
  if (!casiEntrati && !casiUsciti && !casiAggiornati) return {};
  return { casiEntrati, casiUsciti, casiAggiornati, casiConNuovoRiscontro };
}

function variazione(a: Stato, b: Stato) {
  const entrate = (x: string[], y: string[]) =>
    x.filter((k) => !y.includes(k)).length;
  const prima = Object.keys(a.misure),
    dopo = Object.keys(b.misure);
  return {
    scheda: b.scheda,
    documentiAggiunti: entrate(b.documenti, a.documenti),
    documentiRimossi: entrate(a.documenti, b.documenti),
    misureAggiunte: entrate(dopo, prima),
    misureRimosse: entrate(prima, dopo),
    misureVariate: dopo.filter(
      (k) => Object.hasOwn(a.misure, k) && a.misure[k] !== b.misure[k],
    ).length,
    ...variazioneCasi(a, b),
  };
}
export type VariazionePresidio = ReturnType<typeof variazione>;
function cambiata(v: VariazionePresidio) {
  return (
    v.documentiAggiunti +
      v.documentiRimossi +
      v.misureAggiunte +
      v.misureRimosse +
      v.misureVariate +
      (v.casiEntrati ?? 0) +
      (v.casiUsciti ?? 0) +
      (v.casiAggiornati ?? 0) >
    0
  );
}

function leggiStorico(input: unknown, base: Lettura, salva: boolean) {
  const registro = archivio.parse(input);
  const presente = lettura.parse(base);
  const attuale = acquisisci(presente);
  const allineato: Mappa = new Map();
  let precedente: string | null = null;
  const periodi: {
    data: string;
    precedente: string | null;
    conRiscontri: number;
    documenti: number;
    misure: number;
    variazioni: VariazionePresidio[];
  }[] = [];
  function valida(g: ArchivioPresidi["giorni"][number]) {
    const viste = new Set<string>();
    for (const s of g.schede) {
      if (
        viste.has(s.scheda) ||
        !attuale.has(s.scheda) ||
        new Set(s.documenti).size !== s.documenti.length
      )
        throw Error("Storico incoerente con il repertorio");
      viste.add(s.scheda);
    }
    if (!allineato.size && viste.size !== attuale.size)
      throw Error("Prima rilevazione incompleta");
  }
  function applica(g: ArchivioPresidi["giorni"][number]) {
    const variazioni: VariazionePresidio[] = [];
    for (const s of g.schede) {
      const prima = allineato.get(s.scheda);
      if (prima) {
        const delta = variazione(prima, s);
        if (cambiata(delta)) variazioni.push(delta);
      }
      allineato.set(s.scheda, s);
    }
    const stati = [...allineato.values()];
    periodi.push({
      data: g.data,
      precedente,
      documenti: stati.reduce((n, s) => n + s.documenti.length, 0),
      misure: stati.reduce((n, s) => n + Object.keys(s.misure).length, 0),
      conRiscontri: stati.filter(
        (s) => s.documenti.length || Object.keys(s.misure).length,
      ).length,
      variazioni,
    });
    precedente = g.data;
  }
  // Ogni data conserva le sole schede mutate, anche in caso di rimozione.
  // Al rilancio si ricostruisce la stessa giornata a partire dal giorno prima.
  const ultima = registro.giorni.at(-1);
  const stessoGiorno = ultima?.data === presente.generata;
  let dataAnteriore = "";
  for (const g of registro.giorni) {
    if (g.data <= dataAnteriore || g.data > presente.generata)
      throw Error("Date dello storico non ordinate o future");
    dataAnteriore = g.data;
    valida(g);
    if (g.data !== presente.generata) applica(g);
  }
  if (stessoGiorno) registro.giorni.pop();
  const schede = [...attuale.values()].filter((s) => {
    const a = allineato.get(s.scheda);
    // Un'edizione senza il campo prove non svuota serie già osservate.
    // Un array esplicito, anche vuoto, descrive il campione corrente.
    if (!presente.prove) {
      const attiva = stessoGiorno
        ? (ultima.schede.find((v) => v.scheda === s.scheda) ?? a)
        : a;
      if (attiva?.prove) s.prove = attiva.prove;
    }
    // Conservare anche l'avvio o la ridefinizione di una serie priva
    // di variazioni conteggiabili. Servirà come base del giorno seguente.
    if (!a || cambiata(variazione(a, s))) return true;
    const regole = Object.keys(s.prove ?? {});
    return (
      regole.length !== Object.keys(a.prove ?? {}).length ||
      regole.some((k) => a.prove?.[k]?.base !== s.prove?.[k]?.base)
    );
  });
  // Un nuovo build senza novità non è una rilevazione. Una lettura
  // deliberatamente registrata senza variazioni conserva la propria data.
  if (salva || stessoGiorno || schede.length) {
    const giorno = { data: presente.generata, schede };
    registro.giorni.push(giorno);
    applica(giorno);
  }
  return { registro, periodi };
}

export function registra(input: unknown, base: Lettura): ArchivioPresidi {
  return leggiStorico(input, base, true).registro;
}

export function cronologia(input: unknown, base: Lettura) {
  const { periodi } = leggiStorico(input, base, false);
  return { date: periodi.map((g) => g.data), periodi: periodi.reverse() };
}
