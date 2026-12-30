import { useMemo } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, Download, X } from "lucide-react";
import {
  civicKinds,
  civicPhases,
  entity,
  geoModes,
  type CivicIndex,
} from "@/lib/civicAtlas";
import {
  territoryLevels,
  territoryComparison,
  territoryLevel,
  type TerritoryLevel,
  type TerritoryProfile,
  minimumUnits,
  residentsFloor,
} from "@/lib/territoryMemory";
import {
  countLabel,
  displayValue,
  indicators,
  hasPopulation,
  num,
  profileUrl,
  ratio,
  type Indicator,
} from "./display";
import { ReadingGuide } from "./MemoryPanel";

const descriptions: Record<Indicator, string> = {
  attention:
    "Ogni atto o seduta conta una volta per luogo. Un punto all’ordine del giorno non prova che sia stato discusso.",
  requests:
    "Proposte e segnalazioni pubbliche localizzate. La propensione a segnalare può variare tra zone.",
  funded:
    "Valore complessivo dei progetti PNRR collegati. Lo stesso progetto può riguardare più aree. Gli importi delle zone non si sommano.",
  delivered:
    "Lotti con esecuzione documentata, distinti per CIG. La conclusione di un lotto non certifica il completamento dell’opera.",
  demandGap:
    "Quota di atti e sedute meno quota di proposte e segnalazioni. Il divario non misura quante richieste hanno ricevuto risposta.",
  populationGap:
    "Quota di atti e sedute meno quota di residenti osservati nel 2023.",
  perThousand:
    "Atti e sedute ripartiti per 1.000 residenti osservati nel 2023.",
};
/** What changes with the unit chosen. */
function caution(measure: Indicator, level: TerritoryLevel) {
  if (measure === "perThousand")
    return " Servono almeno " + residentsFloor(level) + " residenti per area.";
  if (measure === "populationGap" && level === "localita")
    return " I confini ISTAT comprendono Nicastro e Sambiase in un’unica località.";
  return "";
}
const pageSize = 12;
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const byName = (a: string, b: string) =>
  a.localeCompare(b, "it", { numeric: true });
const populationMetric = (key: string) =>
  key === "populationGap" || key === "perThousand";
const fromList = (items: Record<string, string>, key: string) =>
  Object.hasOwn(items, key) ? items[key] : key;

export function comparisonCsv(
  rows: TerritoryProfile[],
  query: URLSearchParams,
) {
  const cell = (n: string | number | null) => {
    if (n == null) return "";
    if (typeof n === "number")
      return String(Number(n.toFixed(7))).replace(".", ",");
    return (
      '"' + (/^[\s]*[=@+\-]/.test(n) ? "'" : "") + n.replaceAll('"', '""') + '"'
    );
  };
  const header = [
    "livello",
    "id",
    "luogo",
    "riferimenti",
    "atti_sedute",
    "richieste",
    "atti_sedute_ripartiti",
    "richieste_ripartite",
    "quota_attenzione_pct",
    "quota_richieste_pct",
    "divario_richieste_pp",
    "residenti_osservati_2023",
    "sezioni_con_dati",
    "sezioni_totali",
    "quota_attenzione_ambiti_con_residenti_pct",
    "quota_residenti_pct",
    "divario_residenti_pp",
    "attenzione_per_1000",
    "progetti_cup",
    "pnrr_interi_progetti_non_sommabili_eur",
    "pagamenti_disponibili_eur",
    "cup_con_pagamenti",
    "data_pnrr",
    "lotti_conclusi",
    "profilo_filtrato",
  ];
  const body = rows.map((p) => [
    p.level,
    p.place.id,
    p.place.label,
    p.records.length,
    p.attention,
    p.requests,
    p.weightedAttention,
    p.weightedRequests,
    p.attentionShare,
    p.demandShare,
    p.demandGap,
    p.residents,
    p.population?.covered ?? null,
    p.population?.sections ?? null,
    p.comparableShare,
    p.populationShare,
    p.populationGap,
    p.perThousand,
    p.projects.length,
    p.funded,
    p.paid,
    p.paidCount,
    p.asOf,
    p.delivered,
    profileUrl(query, p.place.id),
  ]);
  return (
    "\uFEFF" +
    [header, ...body].map((row) => row.map(cell).join(";")).join("\r\n")
  );
}
function download(rows: TerritoryProfile[], query: URLSearchParams) {
  const href = URL.createObjectURL(
    new Blob([comparisonCsv(rows, query)], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = href;
  link.download = "lamezia-confronto-" + rows[0].level + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 30000);
}

type Props = { index: CivicIndex; query: URLSearchParams; refreshing: boolean };
export function TerritoryBoard({ index, query, refreshing }: Props) {
  const [, navigate] = useLocation();
  const pin = query.get("luogo") ?? "";
  const pinned = entity(index, pin);
  const name = query.get("cercaArea") ?? "";
  const raw = query.get("livello") ?? "";
  const level: TerritoryLevel = Object.hasOwn(territoryLevels, raw)
    ? (raw as TerritoryLevel)
    : pinned
      ? territoryLevel(pinned)
      : index.zones
        ? "zone"
        : "quartieri";
  const key = query.get("misura") ?? "";
  const measure: Indicator =
    Object.hasOwn(indicators, key) &&
    (!populationMetric(key) || hasPopulation(level))
      ? (key as Indicator)
      : "attention";
  const diverging = ratio(measure);
  const params = new URLSearchParams(query);
  for (const k of ["cercaArea", "misura", "pagina", "luogo", "conDati"])
    params.delete(k);
  const filters = params.toString();
  const all = useMemo(
    () => territoryComparison(index, new URLSearchParams(filters), level),
    [filters, index, level],
  );
  const t = all[0]?.totals;
  const catalogue = useMemo(
    () => ({
      topics: [
        ...new Map(
          index.records.flatMap((r) =>
            r.themes.map((t) => [t.id, t.label] as const),
          ),
        ),
      ].sort((a, b) => byName(a[1], b[1])),
      years: [
        ...new Set(index.records.map((r) => r.date?.slice(0, 4) || "nd")),
      ].sort((a, b) => (a === "nd" ? 1 : b === "nd" ? -1 : byName(b, a))),
      labels: Object.values(index.places).reduce(
        (map, p) => map.set(p.label, (map.get(p.label) ?? 0) + 1),
        new Map<string, number>(),
      ),
    }),
    [index],
  );
  const onlyWithRecords = query.get("conDati") === "1";
  const terms = fold(name).split(" ");
  const matches = (label: string, id: string) => {
    const key = fold([label, entity(index, id)?.sourceLabel, id].join(" "));
    const numbered = id.startsWith("sez:") || id.startsWith("foglio:");
    return terms.every((w) =>
      numbered && /^\d+$/.test(w)
        ? key.split(" ").includes(w)
        : key.includes(w),
    );
  };
  const elsewhere = name.trim()
    ? new Set(
        [
          ...Object.values(index.zones?.places ?? {}),
          ...Object.values(index.places),
        ]
          .filter((p) => matches(p.label, p.id))
          .map(territoryLevel),
      )
    : new Set<TerritoryLevel>();
  elsewhere.delete(level);
  const rows = all
    .filter(
      (p) =>
        (!onlyWithRecords || p.records.length) &&
        matches(p.place.label, p.place.id),
    )
    .sort((a, b) => {
      const x = a[measure],
        y = b[measure];
      return (
        Number(b.place.id === pin) - Number(a.place.id === pin) ||
        Number(x === null) - Number(y === null) ||
        (y ?? 0) - (x ?? 0) ||
        Number(!a.records.length) - Number(!b.records.length) ||
        byName(a.place.label, b.place.label)
      );
    });
  const available = all.filter((p) => p[measure] != null);
  const max = Math.max(
    0.000001,
    ...available.map((p) => Math.abs(p[measure]!)),
  );
  const pages = Math.ceil(rows.length / pageSize);
  const page = Math.max(
    1,
    Math.min(pages, Math.trunc(Number(query.get("pagina"))) || 1),
  );
  const address = (field: string, value: string) => {
    const p = new URLSearchParams(query);
    p.delete("pagina");
    p.delete("registro");
    if (field === "anno") p.delete("mese");
    if (field === "livello") {
      p.delete("luogo");
      if (!hasPopulation(value) && populationMetric(measure))
        p.delete("misura");
    }
    if (value) p.set(field, value);
    else p.delete(field);
    return "/temi?" + p;
  };
  function change(field: string, value: string) {
    navigate(address(field, value), { replace: field === "cercaArea" });
    if (field === "pagina")
      requestAnimationFrame(() => {
        const heading = document.getElementById("tm-board-heading");
        heading?.focus({ preventScroll: true });
        heading?.scrollIntoView?.({ block: "start" });
      });
  }
  const censusParams = new URLSearchParams(
    address("livello", index.zones ? "zone" : "localita").split("?")[1],
  );
  censusParams.set("misura", "populationGap");
  censusParams.delete("cercaArea");
  const residentLink = "/temi?" + censusParams;
  // The unit of comparison first. The other levels keep the detail of the sources.
  const levels = Object.entries(territoryLevels).filter(
    ([k]) => k !== "zone" || index.zones,
  );
  const extras = [
    ["tipo", civicKinds],
    ["fase", civicPhases],
    ["ambito", geoModes],
    ["q", {}],
    ["mese", {}],
    ["rif", {}],
  ] as const;
  return (
    <section className="ct tm-board" aria-label="Indicatori territoriali">
      <div className="ct-filters tm-filters">
        <label>
          Livello territoriale
          <select
            value={level}
            onChange={(e) => change("livello", e.target.value)}
          >
            {levels.map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Indicatore
          <select
            value={measure}
            onChange={(e) => change("misura", e.target.value)}
          >
            {Object.entries(indicators)
              .filter(([k]) => hasPopulation(level) || !populationMetric(k))
              .map(([k, title]) => (
                <option key={k} value={k}>
                  {title}
                </option>
              ))}
          </select>
        </label>
        <label>
          Tema
          <select
            value={query.get("argomento") ?? ""}
            onChange={(e) => change("argomento", e.target.value)}
          >
            <option value="">Tutti i temi</option>
            {catalogue.topics.map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Anno
          <select
            value={query.get("anno") ?? ""}
            onChange={(e) => change("anno", e.target.value)}
          >
            <option value="">Tutti</option>
            {catalogue.years.map((k) => (
              <option key={k} value={k}>
                {k === "nd" ? "Senza data" : k}
              </option>
            ))}
          </select>
        </label>
        <label>
          Cerca un luogo
          <input
            type="search"
            value={name}
            onChange={(e) => change("cercaArea", e.target.value)}
            placeholder="Nome o codice"
          />
        </label>
      </div>
      <div className="ct-chips">
        <label>
          <input
            type="checkbox"
            checked={onlyWithRecords}
            onChange={(e) => change("conDati", e.target.checked ? "1" : "")}
          />{" "}
          Solo con riferimenti
        </label>
        {extras.map(
          ([k, labels]) =>
            query.get(k) && (
              <button type="button" key={k} onClick={() => change(k, "")}>
                {fromList(labels, query.get(k)!)}{" "}
                <X size={15} aria-label="Rimuovi filtro" />
              </button>
            ),
        )}
        {pinned && (
          <button type="button" onClick={() => change("luogo", "")}>
            In evidenza · {pinned.label}
            <X size={15} aria-label="Rimuovi evidenza" />
          </button>
        )}
        <Link href={"/temi?vista=territori&livello=" + level}>
          Azzera filtri
        </Link>
      </div>
      {elsewhere.size > 0 && (
        <div className="ct-chips">
          Cerca anche in{" "}
          {[...elsewhere].map((l) => (
            <Link key={l} href={address("livello", l)}>
              {territoryLevels[l]}
            </Link>
          ))}
        </div>
      )}
      <div className="tm-results">
        <div className="tm-heading">
          <h2 id="tm-board-heading" tabIndex={-1}>
            {indicators[measure]}
          </h2>
          <button
            type="button"
            disabled={!rows.length}
            onClick={() => download(rows, query)}
          >
            <Download size={16} aria-hidden /> Scarica CSV
          </button>
        </div>
        <p>
          {descriptions[measure]}
          {caution(measure, level)}
        </p>
        {t && (
          <p className="tm-scope">
            {countLabel(t.represented, "area", "aree")} con riferimenti su{" "}
            {num(t.areas)} ·{" "}
            {populationMetric(measure)
              ? num(t.comparableAttention, 2) +
                " atti e sedute ripartiti su " +
                countLabel(t.withPopulation, "area", "aree") +
                " con " +
                num(t.population) +
                " residenti"
              : num(t.attention) +
                " atti e sedute · " +
                countLabel(t.requests, "richiesta civica", "richieste civiche")}
          </p>
        )}
        {(measure === "requests" || measure === "demandGap") &&
          (refreshing || !index.live?.reports) && (
            <p>
              {refreshing
                ? "Verifica delle segnalazioni in corso…"
                : "Segnalazioni in linea non disponibili. Il confronto usa le sole richieste presenti nell’indice."}
            </p>
          )}
        {!hasPopulation(level) && (
          <p>
            Per confrontare i residenti apri{" "}
            <Link href={residentLink}>
              {index.zones ? "le zone" : "località e frazioni ISTAT"}
            </Link>
            .
          </p>
        )}
        {level === "zone" && (
          <p>
            Un atto su più zone si divide in proporzione. Se nomina solo
            Nicastro, Sambiase o Sant’Eufemia, si divide fra le zone comprese,
            in base ai residenti.{" "}
            <Link href="/zone">Come sono fatte le zone</Link>
          </p>
        )}
        {level === "fogli" && (
          <p>
            Le associazioni cartografiche ai fogli indicano dove si trovano
            punti di osservazione o strutture. Possono mancare citazioni
            esplicite negli atti.
          </p>
        )}
        {diverging && (
          <div className="tm-scale">
            <span>− Quota di attenzione minore</span>
            <span>+ Quota maggiore</span>
          </div>
        )}
        {(diverging || measure === "perThousand") &&
          (!available.length ? (
            <p>
              Base insufficiente o non confrontabile. Occorrono almeno{" "}
              {minimumUnits} unità per serie.
            </p>
          ) : (
            <p>
              Leggi con cautela le aree con meno di {minimumUnits} atti e
              sedute. Una lacuna nell’archivio può incidere sul risultato.
            </p>
          ))}
        <div className="tm-row-list">
          {rows.slice((page - 1) * pageSize, page * pageSize).map((p) => {
            const value = p[measure];
            const width =
              value === null
                ? 0
                : (Math.abs(value) / max) * (diverging ? 50 : 100);
            const duplicate = (catalogue.labels.get(p.place.label) ?? 0) > 1;
            return (
              <Link
                key={p.place.id}
                className="tm-row"
                data-pinned={p.place.id === pin}
                href={profileUrl(query, p.place.id)}
              >
                <span>
                  {p.place.label}
                  <small>
                    {duplicate ? p.place.id + " · " : ""}
                    {p.records.length === 0
                      ? "Nessun riferimento"
                      : num(p.records.length) +
                        (p.records.length === 1
                          ? " riferimento"
                          : " riferimenti")}
                    {(diverging || measure === "perThousand") &&
                    p.records.length > 0
                      ? " · " +
                        countLabel(
                          p.attention,
                          "atto o seduta",
                          "atti e sedute",
                        )
                      : ""}
                    {measure === "demandGap" && p.records.length > 0
                      ? " · " + countLabel(p.requests, "richiesta", "richieste")
                      : ""}
                    {populationMetric(measure) && p.residents !== null
                      ? " · " +
                        countLabel(p.residents, "residente", "residenti")
                      : ""}
                  </small>
                </span>
                <span
                  className="tm-track"
                  data-double={diverging}
                  data-empty={value == null}
                  aria-hidden
                >
                  {value !== null && (
                    <i
                      data-negative={value < 0}
                      style={{
                        width: width + "%",
                        left:
                          (diverging ? (value < 0 ? 50 - width : 50) : 0) + "%",
                      }}
                    />
                  )}
                </span>
                <b>{displayValue(p, measure)}</b>
                <ArrowRight aria-hidden size={16} />
              </Link>
            );
          })}
        </div>
        <div className="tm-heading">
          <p role="status">
            {rows.length
              ? num((page - 1) * pageSize + 1) +
                "–" +
                num(Math.min(page * pageSize, rows.length)) +
                " di " +
                (level === "zone"
                  ? countLabel(rows.length, "zona", "zone")
                  : countLabel(rows.length, "luogo", "luoghi"))
              : "Nessun luogo corrispondente"}
          </p>
          {pages > 1 && (
            <nav aria-label="Pagine del confronto" className="ct-pagination">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => change("pagina", String(page - 1))}
              >
                Precedente
              </button>
              <button
                type="button"
                disabled={page === pages}
                onClick={() => change("pagina", String(page + 1))}
              >
                Successiva
              </button>
            </nav>
          )}
        </div>
        <p>
          Zero: nessun documento con i filtri scelti. «n.d.»: dato assente o non
          confrontabile.
        </p>
      </div>
      <ReadingGuide index={index} />
    </section>
  );
}
