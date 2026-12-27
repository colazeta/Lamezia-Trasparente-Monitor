import { withPublicBasePath } from "@/lib/publicBasePath";
import { build, type Network, type Section, type Trip } from "./routing";
export const asset = (name: string) =>
  withPublicBasePath(("/data/mobilita/" + name) as `/${string}`);
async function read<T>(file: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(asset(file), { signal });
  if (!response.ok) throw Error(file);
  const blob = await response.blob();
  const magic = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
  // Alcuni server hanno già applicato Content-Encoding.
  const source =
    magic[0] === 31 && magic[1] === 139
      ? new Response(blob.stream().pipeThrough(new DecompressionStream("gzip")))
      : new Response(blob);
  return (await source.json()) as T;
}
export const readNetwork = (signal: AbortSignal) =>
  read<Network>("rete.json.gz", signal);

export async function load(signal: AbortSignal) {
  const [network, sections, trips] = await Promise.all([
    readNetwork(signal),
    read<Section[]>("sezioni.json.gz", signal),
    read<Trip[]>("orari.json", signal),
  ]);
  if (
    !network.stops?.fs ||
    sections.length !== 317 ||
    trips.some(([, , c]) => c.some(([k]) => !network.stops[k]))
  )
    throw Error("Versioni incompatibili");
  return { graph: build(network), sections, trips };
}
export type Data = Awaited<ReturnType<typeof load>>;
