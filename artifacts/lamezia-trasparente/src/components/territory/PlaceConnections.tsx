import { useState } from "react";
import { Link } from "wouter";
import type { CivicIndex, GeoMatch } from "@/lib/civicAtlas";
import { countLabel, profileUrl, dateLabel } from "./display";
type Edge = NonNullable<CivicIndex["placeLinks"]>[number];
const labels: Record<Edge["type"], [string, string]> = {
  directory: [
    "Repertorio comunale · nucleo storico da verificare",
    "Altri quartieri e rioni del repertorio, senza nucleo storico assegnato",
  ],
  municipality: [
    "Comune di appartenenza",
    "Unità territoriali e nuclei collegati al Comune",
  ],
  census: [
    "Località statistica di appartenenza",
    "Sezioni di censimento comprese",
  ],
  sheet: ["Sezione catastale di appartenenza", "Fogli catastali compresi"],
  historic: ["Nucleo storico di appartenenza", "Rioni del nucleo storico"],
  statistical: [
    "Località statistica di riferimento",
    "Nuclei associati per la consultazione",
  ],
  area: ["Area di riferimento", "Luoghi associati a quest’area"],
  address: [
    "Strada o piazza di riferimento",
    "Luoghi con sede o accesso sulla strada",
  ],
  pointSection: [
    "Sezione censuaria del punto",
    "Edifici con un punto nella sezione",
  ],
  pointSheet: ["Foglio catastale del punto", "Edifici con un punto nel foglio"],
  formerName: [
    "Denominazione precedente condivisa",
    "Plessi che condividevano la denominazione",
  ],
  cadastralName: [
    "Riferimento storico del nome",
    "Sezione catastale con nome corrispondente",
  ],
};
function Group({
  heading,
  items,
  query,
}: {
  heading: string;
  items: { other: GeoMatch; link: Edge }[];
  query: URLSearchParams;
}) {
  const [more, setMore] = useState(false);
  const first = items[0].link;
  const shared = items.every(
    ({ link }) => link.url === first.url && link.source === first.source,
  );
  const source = (link: Edge) => (
    <small>
      Fonte · <a href={link.url}>{link.source} ↗</a>
    </small>
  );
  const sorted = items
    .slice()
    .sort(
      (a, b) =>
        a.other.label.localeCompare(b.other.label, "it", { numeric: true }) ||
        a.other.id.localeCompare(b.other.id),
    );
  return (
    <div>
      <strong>
        {heading} · {items.length}
      </strong>
      <ul>
        {sorted.slice(0, more ? undefined : 10).map(({ other, link }) => (
          <li key={other.id}>
            <Link href={profileUrl(query, other.id)}>{other.label}</Link>
            {!shared && source(link)}
          </li>
        ))}
      </ul>
      {shared && source(first)}
      {items.length > 10 && (
        <button
          type="button"
          aria-expanded={more}
          onClick={() => setMore(!more)}
        >
          {more
            ? "Mostra meno"
            : "Mostra tutti i collegamenti (" + items.length + ")"}
        </button>
      )}
    </div>
  );
}
export function PlaceConnections({
  index,
  place,
  query,
}: {
  index: CivicIndex;
  place: GeoMatch;
  query: URLSearchParams;
}) {
  const groups = new Map<string, { other: GeoMatch; link: Edge }[]>();
  for (const link of index.placeLinks ?? []) {
    const dir = link.from === place.id ? 0 : link.to === place.id ? 1 : null;
    if (dir === null) continue;
    const other = index.places[dir ? link.from : link.to];
    const heading =
      link.type === "municipality" && dir === 1
        ? other.id.startsWith("loc:")
          ? "Località statistiche"
          : other.id.startsWith("catasto:")
            ? "Sezioni catastali"
            : other.id.startsWith("sez:")
              ? "Sezioni di case sparse"
              : "Nuclei storici documentati"
        : labels[link.type]?.[dir];
    if (!other || !heading) continue;
    if (!groups.has(heading)) groups.set(heading, []);
    groups.get(heading)!.push({ other, link });
  }
  const articles = (index.articleIndex?.articles ?? [])
    .filter((a) => a.mentions.some((m) => m.id === place.id))
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  const total = Array.from(groups.values()).reduce(
    (n, list) => n + list.length,
    0,
  );
  return (
    <>
      {place.sourceLabel && (
        <details className="tm-funding tm-relations">
          <summary>Denominazione nella fonte</summary>
          <p>
            {place.sourceLabel} ·{" "}
            <a href={place.sourceUrl}>Fonte originale ↗</a>
            {place.nameSource && (
              <>
                {" "}
                · <a href={place.nameSource}>Nome esteso ↗</a>
              </>
            )}
          </p>
        </details>
      )}
      {total > 0 && (
        <details className="tm-funding tm-relations">
          <summary>
            Relazioni fra luoghi · {countLabel(total, "legame", "legami")}
          </summary>
          <p>
            I riferimenti storici non delimitano confini. Un indirizzo o un
            punto sulla mappa non stabilisce l’estensione di un luogo. Le fonti
            possono riferirsi a sedi precedenti.
          </p>
          {[...groups]
            .sort(([a], [b]) => a.localeCompare(b, "it"))
            .map(([heading, items]) => (
              <Group
                key={heading}
                heading={heading}
                items={items}
                query={query}
              />
            ))}
        </details>
      )}
      {articles.length > 0 && (
        <details className="tm-funding tm-relations">
          <summary>
            Rassegna delle sedute ·{" "}
            {countLabel(articles.length, "articolo", "articoli")}
          </summary>
          <p>
            Il titolo cita questo luogo. La citazione può riguardare anche la
            sede della riunione. Gli articoli restano separati dai conteggi
            amministrativi e dai filtri sugli atti.
          </p>
          {articles.map((a) => (
            <div key={a.url}>
              <small>
                {a.publisher}
                {a.publishedAt && " · " + dateLabel(a.publishedAt)} · certezza
                del riconoscimento{" "}
                {a.mentions.find((m) => m.id === place.id)?.confidence}
              </small>
              <a href={a.url} target="_blank" rel="noreferrer">
                {a.title} ↗
              </a>
              <small>
                {a.sessions.map((id, i) => (
                  <Link
                    key={id}
                    href={
                      "/convocazioni/" +
                      encodeURIComponent(id) +
                      "#contenuti-collegati"
                    }
                  >
                    Rassegna della seduta
                    {a.sessions.length > 1 ? " " + (i + 1) : ""} ↗{" "}
                  </Link>
                ))}
              </small>
            </div>
          ))}
        </details>
      )}
    </>
  );
}
