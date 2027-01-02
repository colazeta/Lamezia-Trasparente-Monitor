import {
  methods as methodLabels,
  unlinkedLabels,
  type UnlinkedReason,
} from "../../../../../lib/civic-atlas/src/archive-places";
import { useState } from "react";
import { Link } from "wouter";
import type { CivicIndex, GeoMatch } from "@/lib/civicAtlas";
import { countLabel, profileUrl, dateLabel } from "./display";
type Edge = NonNullable<CivicIndex["placeLinks"]>[number];
const labels: Record<Edge["type"], [string, string]> = {
  districtContext: [
    "Nucleo citato dalla fonte",
    "Quartieri associati dalle fonti",
  ],
  parkAccess: [
    "Parco interessato dal progetto di collegamento",
    "Quartiere interessato dal progetto",
  ],
  districtService: [
    "Zona di servizio storica",
    "Rioni inclusi nel servizio storico",
  ],
  disputedDistrict: [
    "Associazione da verificare",
    "Rioni con attribuzione incerta",
  ],
  streetGroup: [
    "Zona possibile · gruppo senza numerazione",
    "Vicoli e traverse da verificare",
  ],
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
  housedIn: ["Edificio che ospita la sede", "Sedi ospitate"],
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
  register: [
    "Stradario comunale · area da documentare",
    "Voci dello stradario con area da documentare",
  ],
  gazetteer: [
    "Repertorio dell’Atlante · area da documentare",
    "Altri luoghi con area da documentare",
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
      {index.archiveIndex && (
        <ArchiveLinks data={index.archiveIndex} id={place.id} />
      )}
      {articles.length > 0 && (
        <details className="tm-funding tm-relations">
          <summary>
            Rassegna delle sedute ·{" "}
            {countLabel(articles.length, "articolo", "articoli")}
          </summary>
          <p>
            Il luogo compare nel titolo o nel testo. La citazione può riguardare
            anche la sede della riunione. Gli articoli restano separati dai
            conteggi amministrativi e dai filtri sugli atti.
          </p>
          {articles.map((a) => {
            const m = a.mentions.find((m) => m.id === place.id)!;
            return (
              <div key={a.url}>
                <small>
                  {a.publisher}
                  {a.publishedAt && " · " + dateLabel(a.publishedAt)} ·{" "}
                  {m.bodyReviewedAt
                    ? (m.headline ? "Titolo e testo" : "Testo") +
                      " · verifica del " +
                      dateLabel(m.bodyReviewedAt)
                    : "Titolo · certezza " + m.confidence}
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
            );
          })}
        </details>
      )}
    </>
  );
}

function ArchiveLinks({
  data,
  id,
}: {
  data: NonNullable<CivicIndex["archiveIndex"]>;
  id: string;
}) {
  const rows = data.references.filter((r) =>
    r.links.some((link) => link.id === id),
  );
  return (
    <>
      {id === "comune:079160" && (
        <details className="tm-funding tm-relations">
          <summary>Copertura degli altri archivi</summary>
          <p>
            Schede collegate su schede esaminate in tutta la città. Una scheda
            può richiamare più luoghi. Un campo ambiguo resta escluso anche
            quando è nota la zona.
          </p>
          <p>I rimandi mancanti non indicano imprese o progetti assenti.</p>
          <ul>
            {Object.entries(data.coverage).map(([key, c]) => (
              <li key={key} data-coverage={key}>
                {c.label} · {c.linked} su {c.examined}
                {c.ambiguous > 0 ? " · con ambiguità " + c.ambiguous : ""}
                {c.unlinked && c.examined > c.linked && (
                  <small>
                    {(Object.keys(unlinkedLabels) as UnlinkedReason[])
                      .filter((reason) => (c.unlinked?.[reason] ?? 0) > 0)
                      .map((reason) =>
                        c.unlinked![reason] + " " +
                        unlinkedLabels[reason].toLocaleLowerCase("it"),
                      )
                      .join(" · ")}
                  </small>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}
      {rows.length > 0 && (
        <details className="tm-funding tm-relations">
          <summary>
            Altri archivi · {countLabel(rows.length, "scheda", "schede")}
          </summary>
          <p>
            I rimandi descrivono il rapporto con il luogo. Restano separati dai
            conteggi degli atti e dagli importi.
          </p>
          {Object.entries(data.coverage).map(([key, c]) => {
            const items = rows.filter((r) => r.archive === key);
            if (!items.length) return null;
            return (
              <details key={key} data-archive={key}>
                <summary>
                  {c.label} · {items.length}
                </summary>
                <ul>
                  {items.map((r) => (
                    <li key={r.id}>
                      {r.href.startsWith("/") ? (
                        <Link href={r.href}>{r.title}</Link>
                      ) : (
                        <a href={r.href}>{r.title} ↗</a>
                      )}
                      <small>
                        {methodLabels[r.links.find((l) => l.id === id)!.method]}
                        {r.source && (
                          <>
                            {" "}
                            ·{" "}
                            {r.source.startsWith("/") ? (
                              <Link href={r.source}>Fonte</Link>
                            ) : (
                              <a href={r.source}>Fonte ↗</a>
                            )}
                          </>
                        )}
                      </small>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </details>
      )}
    </>
  );
}
