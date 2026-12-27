import { geo, type Network } from "../../pages/mobilita/routing";

export type PointKey = "fermate" | "notte";
export type AtlasPoint = { id: string; name: string; center: [number, number] };
type Priority = {
  posizione: number;
  titolo: string;
  centro_lat: number;
  centro_lon: number;
};

// Same checks at build time and when reading a possibly stale public asset.
export function checkedPoints(key: PointKey, data: unknown): AtlasPoint[] {
  const ids = new Set<string>();
  if (
    !Array.isArray(data) ||
    !data.length ||
    (key === "notte" && data.length !== 30)
  )
    throw Error("Elenco incompleto");
  for (const { id, name, center } of data) {
    if (
      typeof id !== "string" ||
      ids.has(id) ||
      !(key === "notte" ? /^(?:[1-9]|[12]\d|30)$/ : /^[a-z0-9_-]+$/i).test(
        id,
      ) ||
      typeof name !== "string" ||
      !name.trim() ||
      !Array.isArray(center) ||
      center.length !== 2 ||
      !center.every(Number.isFinite) ||
      center[0] < 38.8 ||
      center[0] > 39.1 ||
      center[1] < 16.1 ||
      center[1] > 16.5
    )
      throw Error("Punto non valido");
    ids.add(id);
  }
  return data;
}

export function busPoints(network: Network) {
  const points: AtlasPoint[] = [];
  for (const [id, stop] of Object.entries(network.stops)) {
    if (stop.quality !== "fermata" || stop.node === null) continue;
    if (
      !Number.isSafeInteger(stop.node) ||
      stop.node < 0 ||
      !stop.ref?.match(/^n\d+$/)
    )
      throw Error("Fermata senza nodo OSM");
    points.push({ id, name: stop.name, center: geo(network, stop.node) });
  }
  return checkedPoints(
    "fermate",
    points.sort((a, b) => a.name.localeCompare(b.name, "it")),
  );
}

export function nightPoints(rows: Priority[]) {
  return checkedPoints(
    "notte",
    rows.map((r, i) => {
      if (r.posizione !== i + 1)
        throw Error("Dossier e graduatoria non allineati");
      return {
        id: String(r.posizione),
        name: r.titolo,
        center: [r.centro_lat, r.centro_lon],
      };
    }),
  );
}
