import type { ProgrammePromise } from "./promessometro";

// Linee programmatiche 2025–2030 (art. 26 dello Statuto), 60 pagine.
// Il numero è la pagina del PDF. Una misura conta solo se il documento la
// riprende in modo riconoscibile. Un tema generico non basta.
export const lineeMandato = {
  pdf: "https://www.lametino.it/images/LINEE_PROGRAMMATICHE_2025-2030_SINDACO_M_MURONE_250904_053825_fb78d.pdf",
  pagine: 60,
  approvazione: "2025-09-09",
  cronaca:
    "https://www.lametino.it/Ultime/lamezia-consiglio-approva-linee-programmatiche-di-murone-per-il-centrosinistra-documento-privo-di-visione.html",
};

export type RipresaLinee = { pagina: number; inParte: boolean };

// Punto del programma e pagina delle linee. «~» segna una ripresa parziale.
const punti = `
3-1:12 3-2:12 3-3:12 3-4:~12 3-6:12 3-7:12 3-8:12 3-9:12 3-10:~12
4-1:13 4-2:~15 4-3:13 4-4:13 4-5:15 4-6:15 4-7:15 4-8:14 4-9:16 4-10:16 4-12:14
5-2:~32 5-3:~32 5-8:~55 6-5:~19
7-1:29 7-2:29 7-3:29 7-4:30 7-5:30 7-6:30 7-7:30 7-8:30
8-1:30 8-2:30 8-3:16 8-4:31 8-5:31 8-6:31
9-1:32 9-2:32 9-3:32 9-4:32 9-5:32 9-6:32
10-1:20 10-2:20 10-3:~20 10-4:20 10-5:20 10-6:20 10-7:20 10-8:20 10-9:~37 10-10:20 10-11:~19 10-12:19
11-1:33 11-2:33 11-3:33 11-4:33 11-5:33
12-1:35 12-2:35 12-3:35 12-4:~35 12-5:35 12-6:35 12-7:~35 12-8:35 12-9:35 12-10:35 12-11:35 12-12:35 12-13:35
13-1:35 13-2:36
14-1:22 14-2:22 14-3:~17 14-4:22 14-5:~23 14-6:23 14-7:~22 14-8:~20 14-9:23 14-10:~15
15-1:37 15-2:37 15-3:37 15-4:37 15-5:37 15-6:37 15-7:37 15-8:~3 15-10:38
16-1:~38 16-2:~38 16-3:38
17-2:17 17-3:17 17-4:17 17-5:17 17-6:17 17-7:17 17-8:17 17-9:18 17-10:18 17-11:18 17-12:18
18-1:39 18-2:39 18-3:39
19-1:25 19-2:27 19-3:~27 19-4:~26 19-5:~27 19-8:~25
20-1:41 20-2:41 20-3:41 20-4:41 20-5:42 20-6:42 20-7:42 20-9:42
21-1:47 21-2:~47 21-3:~58 21-4:~47 21-6:~47 21-7:6
`;

export const ripreseLinee: ReadonlyMap<ProgrammePromise["id"], RipresaLinee> =
  new Map(
    punti
      .trim()
      .split(/\s+/)
      .map((voce) => {
        const [punto, valore] = voce.split(":");
        const id =
          "murone-2025-" +
          punto
            .split("-")
            .map((n) => n.padStart(2, "0"))
            .join("-");
        return [
          id,
          {
            pagina: Number(valore.replace("~", "")),
            inParte: valore.startsWith("~"),
          },
        ] as const;
      }),
  );
