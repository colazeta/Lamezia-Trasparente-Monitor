import { useCivicAtlas, recordLinks, civicKinds } from "@/lib/civicAtlas";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import snapshot from "../../../../data/public/canonical/civic-snapshot.json";
import {
  ALBO_PUBLIC_RUN_ITEMS,
  ALBO_ARCHIVED_DOCUMENTS_BY_ID,
} from "@/data/alboPublicRun";
import { ALBO_RECORDS } from "@/lib/alboRegister";
import {
  indexActs,
  monitorIds,
  reviewed,
  type Dossier,
} from "@/lib/actDossier";
import { paymentData, matchPayments } from "@/lib/pnrrPayments";
import { withPublicBasePath } from "@/lib/publicBasePath";
import { useContractIndex } from "@/lib/useContractIndex";
import "./actDossier.css";

const projects = snapshot.pnrr.projects;
const payments = matchPayments(
  projects.map((p) => ({ cup: p.cup, key: p.cup ?? "" })),
);
const index = indexActs(ALBO_RECORDS, ALBO_PUBLIC_RUN_ITEMS, projects);
export function dossierFor(id: string) {
  const d = index.get(id);
  if (!d) return;
  const pdf = ALBO_ARCHIVED_DOCUMENTS_BY_ID.get(id);
  const evidence = reviewed(id, pdf?.sha256);
  return { ...d, evidence, pdf };
}
const money = (n: number) =>
  n.toLocaleString("it-IT", {
    style: "currency", useGrouping: "always",
    currency: "EUR",
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
  });
const date = (day: string) =>
  new Date(day + "T12:00:00Z").toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
const monitorHref = (id: string) =>
  "/monitoraggio?fascicolo=" + encodeURIComponent(id);
const contractHref = (cig: string) => "/contratti?q=" + encodeURIComponent(cig);
const park = "https://www.openstreetmap.org/way/916182483";
const osm = (name: string) =>
  name === "Parco Gancia"
    ? park
    : "https://www.openstreetmap.org/search?query=" +
      encodeURIComponent(name + ", Lamezia Terme");
type Data = NonNullable<ReturnType<typeof dossierFor>>;
function Procurement({ d, sessions }: { d: Data; sessions: string[] }) {
  const contracts = useContractIndex("register");
  const [checks, setChecks] = useState<string[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    void fetch(withPublicBasePath("/data/processed/contracts/segnali.json"), {
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => {
        if (s && !controller.signal.aborted) setChecks(monitorIds(s.rules, d));
      })
      .catch(() => {
        /* Optional monitor feed. */
      });
    return () => controller.abort();
  }, [d.id]);
  const names = d.cigs.flatMap((cig) =>
    (contracts?.refs[cig]?.suppliers ?? []).map((s) => ({
      cig,
      name: s.name,
      key: s.key,
    })),
  );
  return (
    <>
      {d.cigs.map((cig) => (
        <div key={cig}>
          <Link href={contractHref(cig)}>Cerca CIG nel registro contratti · {cig} →</Link>
          {names
            .filter((s) => s.cig === cig)
            .map((s) => (
              <p key={s.key}>{s.name} · Registro contratti</p>
            ))}
        </div>
      ))}
      {checks.map((id) => (
        <Link key={id} href={monitorHref(id)}>
          Monitor civico · {id} →
        </Link>
      ))}
      {checks.length > 0 && (
        <p>
          Il collegamento indica una verifica, senza implicare irregolarità.
        </p>
      )}
      <Graph sessions={sessions} d={d} checks={checks} suppliers={names} />
    </>
  );
}
function Graph({
  d,
  sessions,
  checks = [],
  suppliers = [],
}: {
  d: Data;
  sessions: string[];
  checks?: string[];
  suppliers?: { name: string; cig: string; key: string }[];
}) {
  const { data: atlas } = useCivicAtlas();

  const entries = atlas ? [...recordLinks(atlas.records, "albo:" + d.id)] : [];
  const current = entries.find(
    ([r]) => r.id === "albo:" + d.id || r.aliases?.includes("albo:" + d.id),
  )?.[0];
  const places =
    atlas && current && current.geoScope !== "da_verificare"
      ? current.placeIds.flatMap((id) => {
          const place = atlas.places[id];
          if (!place || current.placeConfidence?.[id] === "bassa") return [];
          return [{ ...place, path: "/temi?luogo=" + encodeURIComponent(id) }];
        })
      : [];
  const cross = entries
    .filter(
      ([r]) =>
        r !== current &&
        r.href.startsWith("/") &&
        !r.href.startsWith("//") &&
        r.href !== d.href &&
        !d.related.some((o) => o.href === r.href),
    )
    .sort(([a], [b]) => (a.date ?? "").localeCompare(b.date ?? ""));
  const e = d.evidence;
  const paid = d.project?.cup ? payments.get(d.project.cup) : undefined;
  const link = (url: string) => ({ "@id": location.origin + url });
  const amount = (name: string, value: number, source: string) => ({
    "@type": "MonetaryAmount",
    name,
    value,
    currency: "EUR",
    "prov:wasDerivedFrom": { "@id": source },
  });
  const source = location.origin + (d.pdf?.platform_path ?? d.href);
  const graph = {
    "@context": {
      "@vocab": "https://schema.org/",
      lt: "https://lamezia-trasparente.pages.dev/ontology#",
      prov: "http://www.w3.org/ns/prov#",
    },
    ...link(d.href),
    "@type": "lt:AdministrativeAct",
    identifier: "albo:" + d.id,
    name: e?.heading || d.subject || d.ref,
    "prov:wasDerivedFrom": {
      "@id":
        source === location.origin + d.href
          ? location.origin + "/data/albo-registro.jsonld"
          : source,
    },
    citation: [
      ...d.related.map((r) => link(r.href)),
      ...(e?.history.slice(0, -1).map((h) => ({
        "@type": "lt:AdministrativeAct",
        name: h.ref,
        dateCreated: h.date,
        "prov:wasDerivedFrom": { "@id": source + "#page=" + h.page },
      })) ?? []),
    ],
    relatedLink: [
      ...cross.map(([row]) => location.origin + row.href),
      ...sessions.map((s) => location.origin + "/convocazioni/" + s),
      ...checks.map((id) => location.origin + monitorHref(id)),
      ...(d.decision ? [location.origin + "/delibere/" + d.id] : []),
    ],
    about: [
      ...places.map((place) => ({
        ...link(place.path),
        "@type": "Place",
        name: place.label,
        identifier: place.id,
      })),
      ...d.cigs.map((cig) => ({
        ...link(contractHref(cig)),
        "@type": "lt:PublicProcurementRecord",
        identifier: cig,
        mentions: suppliers
          .filter((s) => s.cig === cig)
          .map((s) => ({
            "@type": "Organization",
            name: s.name,
            identifier: s.key,
          })),
      })),
      ...(d.project?.cup
        ? [
            {
              ...link("/pnrr/" + d.project.cup),
              "@type": "lt:PnrrProject",
              identifier: d.project.cup,
              name: d.project.title,
              subjectOf: [
                ...(d.project.amount_eur != null
                  ? [
                      amount(
                        "Finanziamento",
                        d.project.amount_eur,
                        d.project.source_url,
                      ),
                    ]
                  : []),
                ...(paid?.paidTotal != null
                  ? [
                      amount(
                        "Pagamenti al " + paymentData.referenceDate,
                        paid.paidTotal,
                        paymentData.sourceUrl,
                      ),
                    ]
                  : []),
              ],
            },
          ]
        : []),
      ...(e
        ? [
            { "@type": "Organization", name: e.contractor },
            amount(
              "Liquidazione IVA inclusa",
              e.gross / 100,
              source + "#page=9",
            ),
            ...e.parts
              .filter((x) => x.place)
              .map((x) => ({
                "@type": "Place",
                name: x.name,
                ...(x.name === "Parco Gancia" ? { sameAs: park } : {}),
              })),
            ...e.allocations.map((a) => ({
              ...amount(
                "Liquidazione " + a.number,
                a.cents / 100,
                source + "#page=" + (a.number === 5410 ? 10 : 11),
              ),
              description: "Impegno " + a.commitment,
            })),
          ]
        : []),
    ],
  };
  const json = JSON.stringify(graph).replace(/</g, "\\u003c");
  return (
    <>
      {places.length > 0 && (
        <details>
          <summary>Luoghi nell’Atlante ({places.length})</summary>
          {places.map((place) => (
            <div key={place.id}>
              <Link href={place.path}>{place.label} →</Link>
              {place.precision === "punto" &&
                place.lat != null &&
                place.lon != null && (
                  <a
                    href={
                      "https://www.openstreetmap.org/?mlat=" +
                      place.lat +
                      "&mlon=" +
                      place.lon
                    }
                  >
                    Localizza il luogo su OpenStreetMap ↗
                  </a>
                )}
            </div>
          ))}
          <p>
            Luoghi citati o collegati. La posizione del cantiere può essere
            diversa.
          </p>
        </details>
      )}
      {cross.length > 0 && (
        <details>
          <summary>Collegamenti nell’Atlante ({cross.length})</summary>
          {cross.map(([row, reason]) => (
            <div key={row.id}>
              <small>
                {row.date?.slice(0, 10)} · {civicKinds[row.kind]} · {reason}
              </small>
              <Link href={row.href}>{row.title} →</Link>
            </div>
          ))}
        </details>
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: json }}
      />
      <a
        download={d.id + ".jsonld"}
        href={
          "data:application/ld+json;charset=utf-8," + encodeURIComponent(json)
        }
      >
        Scarica i collegamenti · JSON-LD ↓
      </a>
    </>
  );
}

export function ActDossier({ d, sessions }: { d: Data; sessions: string[] }) {
  const e = d.evidence,
    p = d.project;
  const paid = p?.cup ? payments.get(p.cup) : undefined;
  const [map, setMap] = useState(false);
  const page = (n: number) => d.pdf?.platform_path + "#page=" + n;
  const net = e?.parts.reduce((sum, x) => sum + x.net, 0) ?? 0;
  return (
    <div className="act-dossier">
      {e && (
        <>
          <nav aria-label="Indice del provvedimento">
            {["Importi", "Luoghi", "Cronologia", "Fonti"].map((t) => (
              <a key={t} href={"#atto-" + t.toLowerCase()}>
                {t}
              </a>
            ))}
          </nav>
          <section id="atto-importi">
            <h2>Liquidazione · IVA inclusa</h2>
            <strong>{money(e.gross / 100)}</strong>
            <meter
              aria-label="Quota lavori al netto dell’IVA"
              value={net}
              max={e.gross}
            />
            <div className="ad-line">
              <span>Lavori {money(net / 100)}</span>
              <span>IVA {money((e.gross - net) / 100)}</span>
            </div>
            <p>Impresa affidataria · {e.contractor}</p>
            <a href={page(9)}>Dispositivo · p. 9, punto 12 ↗</a>
            <details>
              <summary>Impegni e liquidazioni</summary>
              {e.allocations.map((a) => (
                <div key={a.number} className="ad-line">
                  <span>
                    {a.commitment} · n. {a.number}
                  </span>
                  <b>{money(a.cents / 100)}</b>
                </div>
              ))}
              <p>
                Le cinque registrazioni ripartiscono lo stesso totale sui due
                impegni. La liquidazione non prova il pagamento.
              </p>
              <a href={page(10)}>Visto contabile · pp. 10–11 ↗</a>
            </details>
          </section>
          <section id="atto-luoghi">
            <h2>Luoghi e interventi</h2>
            {e.parts.map((x) => (
              <div key={x.name} className="ad-line">
                <div>
                  {x.place ? <a href={osm(x.name)}>{x.name} ↗</a> : x.name}
                  <small>{x.sal}° avanzamento · IVA inclusa</small>
                </div>
                <b>{money((x.net + x.tax) / 100)}</b>
              </div>
            ))}
            <a href={page(8)}>Certificati · pp. 8–9 ↗</a>
            <button aria-expanded={map} onClick={() => setMap(!map)}>
              {map ? "Chiudi" : "Apri"} mappa del Parco Gancia · OpenStreetMap
            </button>
            {map && (
              <>
                <iframe
                  title="Parco Gancia · riferimento geografico indicativo"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=16.273%2C38.967%2C16.287%2C38.975&layer=mapnik&marker=38.97076%2C16.28018"
                />
                <p>
                  Il punto indica il parco. Per la piazza è disponibile la
                  ricerca per nome.
                </p>
              </>
            )}
          </section>
        </>
      )}
      {p?.cup && (
        <section>
          <h2>Intero progetto PNRR</h2>
          <Link href={"/pnrr/" + p.cup}>{p.title} →</Link>
          {p.amount_eur != null && (
            <div className="ad-line">
              <span>Finanziamento indicato dal Comune</span>
              <b>{money(p.amount_eur)}</b>
            </div>
          )}
          <a href={p.source_url}>Scheda del Comune · {p.cup} ↗</a>
          {paid?.paidTotal != null && (
            <>
              <div className="ad-line">
                <span>Pagamenti del progetto</span>
                <b>{money(paid.paidTotal)}</b>
              </div>
              <a href={paymentData.sourceUrl}>
                Italia Domani · {date(paymentData.referenceDate)} ↗
              </a>
              <p>
                Totale cumulato del progetto. Non identifica il pagamento di
                questo atto.
              </p>
            </>
          )}
        </section>
      )}
      {(e || d.related.length > 0) && (
        <section id="atto-cronologia">
          <h2>Cronologia</h2>
          {e && (
            <>
              <p>Passaggi citati nella determina</p>
              <ol>
                {e.history.map((h) => (
                  <li key={h.date}>
                    <time>{date(h.date)}</time>
                    <b>{h.label}</b>
                    <a href={page(h.page)}>
                      {h.ref} · p. {h.page} ↗
                    </a>
                  </li>
                ))}
              </ol>
            </>
          )}
          {d.related.length > 0 && (
            <>
              <p>Altri atti con lo stesso CIG o CUP</p>
              <ol>
                {d.related.map((r) => (
                  <li key={r.id}>
                    <time>
                      {r.publication ? "Pubblicazione · " : ""}
                      {date(r.date)}
                    </time>
                    <Link href={r.href}>{r.ref} →</Link>
                    <small>{r.subject}</small>
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      )}
      <section id="atto-fonti">
        <h2>Fonti e collegamenti</h2>
        {d.cigs.length || d.cups.length ? (
          <Procurement sessions={sessions} key={d.id} d={d} />
        ) : (
          <Graph sessions={sessions} d={d} />
        )}
      </section>
    </div>
  );
}
