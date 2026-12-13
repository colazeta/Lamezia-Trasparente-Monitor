// Solo in fase di generazione. Al browser passano conteggi e variazioni,
// mai le impronte del registro o copie dei documenti precedenti.
import { createHash } from "node:crypto";
import { z } from "zod";

const data = z.string().date();
const id = z.string().regex(/^[A-Z]{3,4}-\d{2}$/);
const firma = z.string().regex(/^[a-f0-9]{32}$/);
const numero = z.number().finite().nonnegative();
const testo = z.string().trim().min(1);
const lettura = z.object({
  generata: data,
  schede: z.array(z.object({ id })).min(1),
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

const stato = z
  .object({
    scheda: id,
    documenti: z.array(firma),
    misure: z.record(firma, numero),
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
  for (const s of mappa.values()) {
    s.documenti.sort();
    s.misure = Object.fromEntries(
      Object.keys(s.misure)
        .sort()
        .map((k) => [k, s.misure[k]]),
    );
  }
  return mappa;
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
  };
}
export type VariazionePresidio = ReturnType<typeof variazione>;
function cambiata(v: VariazionePresidio) {
  return (
    v.documentiAggiunti +
      v.documentiRimossi +
      v.misureAggiunte +
      v.misureRimosse +
      v.misureVariate >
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
    return !a || cambiata(variazione(a, s));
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
