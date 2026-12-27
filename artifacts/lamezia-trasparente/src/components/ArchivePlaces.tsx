import { useEffect, useState } from "react";
import { Link } from "wouter";
import { withPublicBasePath } from "@/lib/publicBasePath";
type Lookup = Record<
  string,
  { title: string; places: { id: string; label: string }[] }
>;
let cache: Promise<Lookup> | undefined;
function load() {
  return (cache ??= fetch(
    withPublicBasePath("/data/atlante-civico.rimandi.json"),
    { cache: "no-cache" },
  )
    .then((r) => {
      if (!r.ok) throw Error("Rimandi non disponibili");
      return r.json();
    })
    .catch(() => {
      cache = undefined;
      return {};
    }));
}
export function ArchivePlaces({
  archive,
  id,
  title,
}: {
  archive: string;
  id: string;
  title?: string;
}) {
  const [lookup, setLookup] = useState<Lookup>({});
  useEffect(() => {
    let active = true;
    load().then((data) => {
      if (active) setLookup(data);
    });
    return () => {
      active = false;
    };
  }, []);
  const row = lookup?.[archive + ":" + id];
  if (!row || !Array.isArray(row.places) || (title && row.title !== title))
    return null;
  return (
    <details>
      <summary>Luoghi nell’atlante · {row.places.length}</summary>
      <ul>
        {row.places.map((p) => (
          <li key={p.id}>
            <Link href={"/temi?luogo=" + encodeURIComponent(p.id)}>
              {p.label}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
