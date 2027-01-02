import {
  ALBO_FAMILIES,
  ALBO_RECORDS,
  familyOf,
  type AlboRecord,
} from "./alboRegister";

const GIORNO = 86_400_000;
const ms = (day: string) => Date.parse(`${day}T00:00:00Z`);
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
/** Lunedì uguale a zero. */
const giornoSettimana = (day: string) => (new Date(ms(day)).getUTCDay() + 6) % 7;
const lunedi = (day: string) => iso(ms(day) - giornoSettimana(day) * GIORNO);

/** Settimane con almeno un atto nella copia, non prove di lettura completa. */
const settimaneConAtti = new Set(ALBO_RECORDS.map((record) => lunedi(record.start)));

export function perSettimana(records: readonly AlboRecord[]) {
  const totali = new Map<string, number>();
  for (const { start } of records) {
    const chiave = lunedi(start);
    totali.set(chiave, (totali.get(chiave) ?? 0) + 1);
  }
  const estremi = [...settimaneConAtti].sort();
  const righe: { lunedi: string; atti: number; conAttiInArchivio: boolean }[] = [];
  for (let t = ms(estremi[0]); t <= ms(estremi.at(-1)!); t += 7 * GIORNO) {
    const chiave = iso(t);
    righe.push({
      lunedi: chiave,
      atti: totali.get(chiave) ?? 0,
      conAttiInArchivio: settimaneConAtti.has(chiave),
    });
  }
  return righe;
}

export function perGiornoSettimana(records: readonly AlboRecord[]) {
  const righe = Array<number>(7).fill(0);
  for (const { start } of records) righe[giornoSettimana(start)] += 1;
  return righe;
}

/** Conta e ordina dal più frequente. Chi non ha la voce resta fuori. */
export function classifica(
  records: readonly AlboRecord[],
  voce: (record: AlboRecord) => string | undefined,
): [string, number][] {
  const totali = new Map<string, number>();
  for (const record of records) {
    const chiave = voce(record);
    if (chiave) totali.set(chiave, (totali.get(chiave) ?? 0) + 1);
  }
  return [...totali].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "it"));
}

export const ATTESE = [
  { nome: "Stesso giorno", fino: 0 },
  { nome: "1–3 giorni", fino: 3 },
  { nome: "4–7 giorni", fino: 7 },
  { nome: "Oltre 7 giorni", fino: Infinity },
] as const;

/** I giorni tra la data dell’atto e la sua pubblicazione, dove il Comune li indica entrambi. */
export function attesaPerTipo(records: readonly AlboRecord[]) {
  return ALBO_FAMILIES.flatMap(({ id, label }) => {
    const giorni = records
      .filter((record) => familyOf(record) === id && record.act?.date)
      .map((record) => Math.round((ms(record.start) - ms(record.act!.date)) / GIORNO))
      .filter((n) => n >= 0)
      .sort((a, b) => a - b);
    if (giorni.length < 5) return [];
    const classi = ATTESE.map((_, i) =>
      giorni.filter(
        (n) => n <= ATTESE[i].fino && (i === 0 || n > ATTESE[i - 1].fino),
      ).length,
    );
    return [
      {
        id,
        label,
        totale: giorni.length,
        meta: giorni[Math.floor((giorni.length - 1) / 2)],
        classi,
      },
    ];
  });
}

/** Il registro del Comune a blocchi di cento numeri: quanti ne abbiamo letti in ciascuno. */
export function letturaRegistro(year: string, passo = 100) {
  const numeri = ALBO_RECORDS.filter((record) => record.number.startsWith(`${year}/`)).map(
    (record) => Number(record.number.slice(5)),
  );
  const ultimo = Math.max(0, ...numeri);
  return Array.from({ length: Math.ceil(ultimo / passo) }, (_, i) => {
    const da = i * passo + 1;
    const a = Math.min((i + 1) * passo, ultimo);
    return { da, a, letti: numeri.filter((n) => n >= da && n <= a).length };
  });
}
