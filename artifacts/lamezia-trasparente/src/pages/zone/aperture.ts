/**
 * La veduta di ogni zona, disegnata dal rilievo e dalle case vere da
 * `scripts/territorio/zone/aperture.py`. È accesa solo la zona. `tutte` è la città intera.
 */
const vedute = Object.fromEntries(
  Object.entries(import.meta.glob<string>("../../assets/zone/*.webp", { eager: true, import: "default" }))
    .map(([file, url]) => [file.split("/").at(-1)!.replace(".webp", ""), url]),
);
export const apertura = (zona = "tutte"): string | undefined => vedute[zona];
