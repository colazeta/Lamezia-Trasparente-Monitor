import { useQuery } from "@tanstack/react-query";
import spoglio from "@/data/cronacaSpoglio.json";
import { archivio, periodo, type Episodio } from "./cronaca";
import { minimoPercentuale } from "./cronacaConfronto";
import { copertura, indice, type Livello } from "./presidi/osservatorio";
import { inizioMandato } from "./presidi/periodi";
import { osservazioni } from "./presidi/quadro";
import { perMandato } from "./presidi/selezioneMandato";
import type { Edizione } from "./presidi/tipi";
import { withPublicBasePath } from "./publicBasePath";

type Spoglio = { al: string; verifiche: { mese: string; stato: string }[] };

// Il termine è la data dello spoglio, non l'ultima notizia né il giorno di build.
export function confrontaC8(eventi: Episodio[] | null, fonte: Spoglio) {
  const fino = fonte.al;
  if (
    !eventi ||
    !/^\d{4}-\d{2}-\d{2}$/.test(fino) ||
    !Number.isFinite(Date.parse(fino)) ||
    new Date(fino).toISOString().slice(0, 10) !== fino
  )
    return null;
  const [anno, mese, giorno] = fino.split("-").map(Number);
  const verificati = new Set(
    fonte.verifiche.filter((v) => v.stato === "riscontro").map((v) => v.mese),
  );
  const distinti = new Map(
    eventi
      .filter((e) => e.catalogo === "criminologico")
      .map((e) => [e.event_id, e]),
  );
  const mesi = Array.from({ length: mese }, (_, i) => i + 1);
  // Se uno dei due febbraio ha un giorno in più, il confronto termina il 28 in entrambi.
  const ultimo = (a: number) => new Date(Date.UTC(a, mese, 0)).getUTCDate();
  const limite = Math.min(giorno, ultimo(anno), ultimo(anno - 1));
  const parziale = limite < Math.max(ultimo(anno), ultimo(anno - 1));
  const chiave = (a: number, m: number) => a + "-" + String(m).padStart(2, "0");
  function riepilogo(a: number) {
    const fine = chiave(a, mese) + "-" + String(limite).padStart(2, "0");
    const righe = [...distinti.values()].filter(
      ({ temporal: { start, end = start } }) =>
        start >= a + "-01-01" && end <= fine,
    );
    const valori = mesi.map((m) => {
      const k = chiave(a, m);
      return verificati.has(k)
        ? righe.filter((e) => periodo(e) === k).length
        : null;
    });
    const intervalli = righe.filter((e) => periodo(e) === "intervallo");
    const precedenti = parziale ? valori.slice(0, -1) : valori;
    return {
      valori,
      totale: valori.includes(null) ? null : righe.length,
      plurimensili: valori.includes(null) ? null : intervalli.length,
      completi:
        !precedenti.length || precedenti.includes(null)
          ? null
          : righe.filter(
              (e) =>
                !parziale ||
                (e.temporal.end ?? e.temporal.start).slice(0, 7) <
                  chiave(a, mese),
            ).length,
    };
  }
  const adesso = riepilogo(anno),
    scorso = riepilogo(anno - 1);
  const ora = adesso.totale,
    prima = scorso.totale;
  const differenza = ora === null || prima === null ? null : ora - prima;
  const percentuale =
    differenza === null || prima === null || prima < minimoPercentuale
      ? null
      : Math.sign(differenza) *
        Math.round((100 * Math.abs(differenza)) / prima);
  return {
    fino: chiave(anno, mese) + "-" + String(limite).padStart(2, "0"),
    anno,
    ora,
    prima,
    differenza,
    percentuale,
    parziale,
    mesi: mesi.map((mese, i) => ({
      mese,
      ora: adesso.valori[i],
      prima: scorso.valori[i],
    })),
    plurimensili: { ora: adesso.plurimensili, prima: scorso.plurimensili },
    completi: { ora: adesso.completi, prima: scorso.completi },
    href: "/cronaca/?catalogo=criminologico",
  };
}

export const cronacaC8 = confrontaC8(archivio, spoglio);
export type CronacaC8 = NonNullable<typeof cronacaC8>;

const legenda = [
  [
    "fatti",
    "Casi esaminati",
    "Ogni scheda presenta almeno un caso esaminato. La verifica può riguardare un solo passaggio.",
  ],
  [
    "fonti",
    "Fonti senza esempi",
    "Le fonti descrivono il controllo previsto. Manca un esempio della sua applicazione.",
  ],
  [
    "lacune",
    "Dati insufficienti",
    "La raccolta è incompleta. La mancanza di documenti non dimostra che il Comune abbia omesso il controllo.",
  ],
  [
    "interne",
    "Dati interni",
    "Per ricostruire il controllo servono informazioni interne al Comune. Le fonti pubbliche da sole non bastano.",
  ],
] as const satisfies readonly (readonly [Livello, string, string])[];

function verificaEdizione(archivio: Edizione) {
  if (
    archivio.mandati?.inizio !== inizioMandato ||
    archivio.versione !== "0.4" ||
    !archivio.schede?.length ||
    !archivio.cronologia?.periodi ||
    new Set(archivio.schede.map((s) => s.id)).size !== archivio.schede.length
  )
    throw Error("Edizione dei presìdi non valida");
  return archivio;
}

export function raggruppaC8(archivio: Edizione) {
  const d = perMandato(verificaEdizione(archivio), "attuale");
  const righe = d.schede.map((s) => osservazioni(d, s));
  return legenda.map(([id, titolo, spiegazione]) => ({
    id,
    titolo,
    spiegazione,
    schede: righe
      .filter((q) => copertura(q) === id)
      .map((q) => {
        const { s } = q;
        const preferita =
          s.id === "APP-14"
            ? "anac-avvio"
            : s.id === "CTL-02"
              ? "pareri-preventivi"
              : null;
        const prova = q.prove.find((p) => p.id === preferita);
        const params = new URLSearchParams({ scheda: s.id });
        if (prova) params.set("prova", prova.id);
        return {
          id: s.id,
          titolo: s.titolo,
          domanda: s.domanda,
          href: "/presidi?" + params,
          ricerca: indice(q),
          prova,
        };
      }),
  }));
}
export type GruppoC8 = ReturnType<typeof raggruppaC8>[number];
export type SchedaC8 = GruppoC8["schede"][number];

export function usePresidiC8() {
  const url = withPublicBasePath("/data/presidi.json");
  return useQuery({
    queryKey: ["presidi", url],
    queryFn: async ({ signal }): Promise<Edizione> => {
      const res = await fetch(url, { signal, cache: "no-cache" });
      if (!res.ok) throw Error("Presìdi non disponibili");
      return verificaEdizione(await res.json());
    },
    select: raggruppaC8,
  });
}
