import riferimenti from "@/data/cronacaLuoghi.json";

export interface Luogo {
  id: string;
  nome: string;
  livello: "Comune" | "Zona" | "Strada" | "Piazza";
  // South-west and north-east of a viewing window, never an occurrence point.
  bounds: [[number, number], [number, number]];
}

const comune: Luogo = {
  id: "istat:079160", nome: "Lamezia Terme", livello: "Comune",
  bounds: [[38.846, 16.211], [39.025, 16.369]],
};
export const luoghi: Record<string, Luogo> = {
  comune,
  marinella: { id: "loc:07916010007", nome: "Marinella", livello: "Zona", bounds: [[38.9212253, 16.2169864], [38.9300642, 16.2330738]] },
  nicotera: { id: "anncsu:1245418", nome: "Corso Giovanni Nicotera", livello: "Strada", bounds: [[38.966, 16.315], [38.976, 16.322]] },
  marconi: { id: "anncsu:1245459", nome: "Viale Guglielmo Marconi", livello: "Strada", bounds: [[38.964, 16.282], [38.973, 16.315]] },
  maggio: { id: "anncsu:1245486", nome: "Viale Primo Maggio", livello: "Strada", bounds: [[38.968, 16.319], [38.975, 16.323]] },
  miceli: { id: "anncsu:1245828", nome: "Via Salvatore Miceli", livello: "Strada", bounds: [[38.964, 16.307], [38.972, 16.314]] },
  settembre: { id: "anncsu:1246068", nome: "Via XX Settembre", livello: "Strada", bounds: [[38.966, 16.318], [38.973, 16.322]] },
  piave: { id: "anncsu:1245744", nome: "Via Piave", livello: "Strada", bounds: [[38.968, 16.318], [38.973, 16.322]] },
  fusco: { id: "anncsu:1245975", nome: "Via Tommaso Maria Fusco", livello: "Strada", bounds: [[38.966, 16.32], [38.973, 16.325]] },
  ospedale: { id: "edificio:ospedale-giovanni-paolo-ii", nome: "Zona dell’ospedale Giovanni Paolo II", livello: "Zona", bounds: [[38.954, 16.295], [38.963, 16.306]] },
  industriale: { id: "area:industriale-papa", nome: "Area industriale Papa Benedetto XVI", livello: "Zona", bounds: [[38.8537264, 16.2256094], [38.8739096, 16.2603561]] },
  ippolito: { id: "anncsu:1245903", nome: "Via Saverio D’Ippolito", livello: "Strada", bounds: [[38.955, 16.301], [38.96, 16.305]] },
  nicastro: { id: "quartiere:nicastro", nome: "Nicastro", livello: "Zona", bounds: [[38.9678, 16.3075], [38.9838, 16.3295]] },
  sambiase: { id: "quartiere:sambiase", nome: "Sambiase", livello: "Zona", bounds: [[38.95736, 16.27373], [38.97336, 16.29573]] },
  teodoro: { id: "quartiere:san-teodoro", nome: "San Teodoro", livello: "Zona", bounds: [[38.978, 16.321], [38.983, 16.325]] },
  eufemia: { id: "loc:07916010011", nome: "Sant’Eufemia", livello: "Zona", bounds: [[38.9124776, 16.2404057], [38.926479, 16.2653683]] },
  aeroporto: { id: "loc:07916030011", nome: "Aeroporto", livello: "Zona", bounds: [[38.9009502, 16.2251899], [38.9123347, 16.2669515]] },
  litorale: { id: "area:litorale-lametino", nome: "Litorale lametino", livello: "Zona", bounds: [[38.847, 16.212], [38.93, 16.225]] },
  progresso: { id: "anncsu:1245251", nome: "Via del Progresso", livello: "Strada", bounds: [[38.90795, 16.32247], [38.96781, 16.33526]] },
  bizantini: { id: "anncsu:1245223", nome: "Via dei Bizantini", livello: "Strada", bounds: [[38.93618, 16.28967], [38.96393, 16.31107]] },
  rose: { id: "anncsu:1245266", nome: "Via delle Rose", livello: "Strada", bounds: [[38.92621, 16.27112], [38.96285, 16.27921]] },
  terme: { id: "anncsu:1245267", nome: "Via delle Terme", livello: "Strada", bounds: [[38.95816, 16.26199], [38.96656, 16.28289]] },
  bruno: { id: "anncsu:1245330", nome: "Viale San Bruno", livello: "Strada", bounds: [[38.92468, 16.24208], [38.959, 16.262]] },
  manfredi: { id: "anncsu:1245103", nome: "Via Capitano Manfredi", livello: "Strada", bounds: [[38.97, 16.312], [38.974, 16.317]] },
  gorizia: { id: "anncsu:1245445", nome: "Via Gorizia", livello: "Strada", bounds: [[38.964, 16.28], [38.968, 16.285]] },
  mazzini: { id: "anncsu:1245434", nome: "Piazza Mazzini", livello: "Piazza", bounds: [[38.971, 16.314], [38.975, 16.319]] },
  fiorentino: { id: "anncsu:1245327", nome: "Piazza Fiorentino", livello: "Piazza", bounds: [[38.965, 16.281], [38.969, 16.285]] },
};
const indice: Record<string, string> = riferimenti;
export function localizza(id: string): Luogo {
  return luoghi[indice[id]] ?? comune;
}
