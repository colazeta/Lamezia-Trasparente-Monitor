// Original numbering from notice 3221. Notice 3263 starts again at 1 on 12 October.
// These are editorial references, never individual votes or a source for the roll call.
export const octoberSession = "albo-2026-3221-consiglio-comunale-2026-10-09";
export const octoberDay = "2026-10-09";
export const octoberVideo = "36nih-4G2GA";
const opening = {
  ms: 4356600,
  end: 4373639,
  title: "2 · Nomina del Collegio dei revisori",
};
const rules = {
  ms: 6057840,
  end: 6074440,
  title: "3 · Regolamento sui controlli interni",
};
export const references = [opening, rules];
export const continuation =
  "https://albo.tinnvision.cloud/allegati/2026_3263_1_X?ente=00301390795";
const report =
  "https://www.lametino.it/ultime/lamezia-dal-consiglio-comunale-via-libera-a-quattro-debiti-di-bilancio.html";

type Point = {
  outcome: string;
  source?: [string, string];
  notice?: [number, string];
  clips?: [number, string][];
};
const debts: Record<string, [number, string]> = {
  "616/26": [83, "Iu_rLyrWVmeNGiur"],
  "917/25": [84, "AI-vd3peGD4hVenp"],
  "826/24": [85, "lR6DaiV7vQwWz4fB"],
  "889/26": [86, "MuBYr3dSg6_6BeBp"],
};

export function octoberPoint(point: number, title: string): Point | undefined {
  if (point === 1 && title.startsWith("Comunicazioni"))
    return { outcome: "Comunicazioni della presidenza" };
  if (point === 2 && title.includes("Collegio dei Revisori"))
    return {
      outcome: "9 ottobre · Daffinà confermato con 16 voti a scrutinio segreto",
      notice: [81, "cwmGBRLNn9T0nlf8"],
      source: [
        "il Lametino",
        "https://www.lametino.it/ultime/lamezia-nominato-il-collegio-dei-revisori-dei-conti-rieletto-daffina-alla-presidenza.html",
      ],
      clips: [
        [opening.ms, "Presentazione"],
        [4381239, "Scelta del presidente"],
        [5881840, "Scrutinio"],
      ],
    };
  if (point === 3 && title.includes("Controlli Interni"))
    return {
      outcome:
        "9 ottobre · Regolamento approvato con 16 favorevoli, 2 contrari e 3 astenuti",
      source: [
        "LameziaTerme.it",
        "https://www.lameziaterme.it/consiglio-comunale-scordovillo-revisori-al-centro-dei-lavori/",
      ],
      clips: [
        [rules.ms, "Presentazione"],
        [6161679, "Relazione sul regolamento"],
        [7043360, "Il ruolo del Consiglio"],
        [7200840, "Emendamenti"],
        [8174199, "Intervento"],
        [8551520, "Procedura in aula"],
        [8897359, "Pareri sugli emendamenti"],
        [9594560, "Voto sul rinvio"],
        [9851960, "Voto sull’emendamento del sindaco"],
        [10399000, "Voto sul primo emendamento dei consiglieri"],
        [11058239, "Voto sul testo emendato"],
      ],
    };
  const sentence = title.match(/sentenza n\. (\d+\/\d+)/)?.[1];
  if (point >= 4 && point <= 7 && sentence && debts[sentence])
    return {
      outcome: "12 ottobre · Debito riconosciuto",
      source: ["il Lametino", report],
      notice: debts[sentence],
      clips: [
        [11077000, "Dibattito comune ai punti 4–7"],
        [12263359, "Intervento sui quattro debiti"],
      ],
    };
  if (point >= 8 && point <= 10 && title.startsWith("Mozione"))
    return {
      outcome: "12 ottobre · Mozione respinta",
      source: ["il Lametino", report],
    };
  if (point >= 11 && point <= 21 && title.startsWith("Interrogazione"))
    return {
      outcome: "12 ottobre · Risposta all’interrogazione",
      source: ["il Lametino", report],
    };
  return undefined;
}
