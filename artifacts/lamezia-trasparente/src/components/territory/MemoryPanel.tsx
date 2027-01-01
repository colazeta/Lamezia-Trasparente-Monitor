import { PlaceConnections } from "./PlaceConnections";
import { useMemo, useState } from "react";
import {
  cadastralContexts,
  electoralSource,
} from "../../../../../lib/civic-atlas/src/street-areas";
import { Link } from "wouter";
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  CheckCheck,
  Landmark,
  MessagesSquare,
  Wallet,
} from "lucide-react";
import {
  recordsForPlace,
  type CivicIndex,
  type CivicRecord,
  type GeoMatch,
} from "@/lib/civicAtlas";
import {
  activitySeries,
  comparableBase,
  territoryLevels,
  territoryProfile,
  minimumResidents,
  minimumUnits,
  type MemoryGroup,
  type TerritoryProfile,
} from "@/lib/territoryMemory";
import { territoryDestinations } from "@/lib/territoryDestinations";
import { withPublicBasePath } from "@/lib/publicBasePath";
import {
  countLabel,
  compactEuros,
  comparisonUrl,
  dateLabel,
  euros,
  gapText,
  hasPopulation,
  num,
  percent,
  profileUrl,
} from "./display";

export function ReadingGuide({ index }: { index: CivicIndex }) {
  const coverage = index.streetAreas?.coverage;
  return (
    <details className="tm-guide">
      <summary>Come leggere gli indicatori</summary>
      <p>
        <b>Attenzione amministrativa.</b> Un atto, una determina o una delibera
        valgono una volta. Una seduta con più punti vale una volta anche se
        compare sia in agenda sia in una discussione documentata. Le sole
        convocazioni senza ordine del giorno e le ricostruzioni editoriali sono
        escluse. Un punto in agenda non prova che sia stato discusso.
      </p>
      <p>
        <b>Richieste civiche.</b> Contiamo proposte e segnalazioni pubbliche.
        Restano separati impegni elettorali, monitoraggi e rilievi dell’Atlante
        notturno. La capacità di segnalare problemi può variare da zona a zona.
      </p>
      <p>
        <b>Equità territoriale.</b> Confrontiamo la quota di attenzione con la
        quota di richieste o di residenti. Il divario è la prima quota meno la
        seconda, in punti percentuali (p.p.). Per esempio, 12% di attenzione e
        10% di richieste danno +2 p.p. Queste differenze descrivono l’archivio.
        Da sole non misurano il bisogno, la qualità dei servizi o la risposta
        alla singola richiesta.
      </p>
      <p>
        Per questi indicatori usiamo solo i luoghi indicati dalle fonti, inclusi
        i siti ricondotti all’area. I collegamenti tramite CUP o CIG restano nel
        registro. Nei conteggi ogni zona vede l’intera voce. Per le quote, un
        atto, una seduta o una richiesta che riguarda tre zone dello stesso
        livello pesa un terzo in ciascuna. Le quote si ricalcolano con i filtri.
        La ricerca del nome di un’area cambia solo le righe visibili.
      </p>
      {coverage && (
        <p>
          <b>Copertura dello stradario.</b> Su {num(coverage.roads)} strade e
          piazze dell’edizione ANNCSU, {num(coverage.documentedRoads)} hanno un
          riferimento territoriale in un documento,{" "}
          {num(coverage.spatialOnlyRoads)} solo un riscontro geografico dagli
          accessi e per {num(coverage.unresolvedRoads)} manca un collegamento
          verificabile. Le altre {num(coverage.otherRoadProfiles)} schede
          stradali dell’Atlante provengono da fonti diverse e sono escluse da
          questo calcolo. I collegamenti non incidono sugli indicatori.
        </p>
      )}
      <p>
        <b>Residenti.</b> A parità di livello consideriamo le sole aree con
        popolazione positiva osservata nel 2023. Le località nominate escludono
        le case sparse. Nel confronto temporale 2021–2023 usiamo solo le sezioni
        presenti in entrambi gli anni. Per 1.000 residenti usiamo il conteggio
        ripartito, con almeno {minimumResidents} residenti osservati.{" "}
        {index.population && (
          <a href={index.population.source.url}>
            {index.population.source.label} ↗
          </a>
        )}
      </p>
      <p>
        <b>Basi ridotte.</b> Omettiamo i divari se una delle serie di atti e
        sedute o richieste ha meno di {minimumUnits} unità nel confronto. Per i
        tassi vale lo stesso minimo sull’attenzione. Sono soglie di lettura
        prudenziale. Anche sopra soglia le differenze possono dipendere da pochi
        documenti. «n.d.» indica un dato assente o non confrontabile.
      </p>
      <p>
        <b>Progetti e opere.</b> I fondi PNRR e i pagamenti cumulati riguardano
        il progetto intero, una volta per CUP. Un progetto su più siti può
        comparire in più schede. Evita di sommare le aree. Il filtro temporale
        riguarda la data delle schede, non la data dei pagamenti. L’esecuzione
        di un lotto vale esclusivamente per il relativo CIG.
      </p>
    </details>
  );
}

function Pair({
  a,
  b,
  gap,
  caption,
  total,
}: {
  a: number;
  b: number;
  gap: number;
  caption: string;
  total: string;
}) {
  const max = Math.max(a, b, 1);
  return (
    <div className="tm-pair">
      <div>
        <h4>
          Rispetto {caption === "Residenti" ? "ai residenti" : "alle richieste"}
        </h4>
        <strong>{gapText(gap)}</strong>
      </div>
      {[
        ["Attenzione", a],
        [caption, b],
      ].map(([label, v]) => (
        <div key={label} className="tm-measure">
          <span>{label}</span>
          <span className="tm-track" aria-hidden>
            <i style={{ width: (100 * Number(v)) / max + "%" }} />
          </span>
          <b>{percent(Number(v))}</b>
        </div>
      ))}
      <p>{total}</p>
    </div>
  );
}

function Equity({
  profile: p,
  query,
  reportsOnline,
}: {
  profile: TerritoryProfile;
  query: URLSearchParams;
  reportsOnline: boolean;
}) {
  const t = p.totals;
  const census = hasPopulation(p.level);
  const needs = p.demandGap !== null;
  const citizens = p.populationGap !== null;
  return (
    <div className="tm-equity">
      <div className="tm-heading">
        <h3>Equità territoriale</h3>
        <Link
          href={comparisonUrl(
            query,
            p.place,
            citizens ? "populationGap" : needs ? "demandGap" : "attention",
          )}
        >
          Confronta{" "}
          {territoryLevels[p.level].toLowerCase().replace("istat", "ISTAT")}{" "}
          <ArrowRight size={15} aria-hidden />
        </Link>
      </div>
      {(needs || citizens) && (
        <p>
          Quota di attenzione meno quota di confronto. Un valore positivo indica
          una quota di attenzione maggiore.
        </p>
      )}
      <div className="tm-pairs">
        {needs && (
          <Pair
            a={p.attentionShare!}
            b={p.demandShare!}
            gap={p.demandGap!}
            caption="Richieste"
            total={
              num(t.attention) +
              " atti e sedute · " +
              num(t.requests) +
              " richieste nel confronto"
            }
          />
        )}
        {citizens && (
          <Pair
            a={p.comparableShare!}
            b={p.populationShare!}
            gap={p.populationGap!}
            caption="Residenti"
            total={
              num(t.comparableAttention, 2) +
              " atti e sedute ripartiti · " +
              num(t.population) +
              " residenti osservati"
            }
          />
        )}
      </div>
      {needs && !reportsOnline && (
        <p>
          Segnalazioni in linea non disponibili. Confronto limitato alle
          richieste in archivio.
        </p>
      )}
      {!needs && (
        <p>
          {!comparableBase(t.attention) || !comparableBase(t.requests)
            ? "Base insufficiente per il confronto con le richieste."
            : "Nessun confronto con le richieste per questa selezione."}
        </p>
      )}
      {census && !citizens && (
        <p>Confronto per residenti non disponibile con questi dati.</p>
      )}
      {!census && (
        <p>
          Per il confronto con i residenti scegli una{" "}
          <Link
            href={
              comparisonUrl(query, undefined, "populationGap") +
              "&livello=zone"
            }
          >
            zona della città
          </Link>
          . Le altre aree hanno confini diversi.
        </p>
      )}
      {(needs || citizens) && p.attention < minimumUnits && (
        <p>
          Il dato locale si basa su meno di {minimumUnits} atti e sedute. Leggi
          il divario con cautela.
        </p>
      )}
    </div>
  );
}

function Activity({
  profile: p,
  query,
}: {
  profile: TerritoryProfile;
  query: URLSearchParams;
}) {
  const monthly = !!query.get("anno");
  const periods = activitySeries(p.records, monthly);
  if (periods.length < 2) return null;
  const max = Math.max(...periods.flatMap((d) => [d.attention, d.requests]));
  return (
    <details className="tm-activity">
      <summary>Atti e richieste nel tempo</summary>
      <p>Sono visibili solo i periodi con attività documentata.</p>
      {periods.map((d) => {
        const url = new URLSearchParams(query);
        url.delete("registro");
        url.delete("pagina");
        url.set(monthly ? "mese" : "anno", d.period);
        const label =
          d.period === "nd"
            ? "Senza data"
            : monthly
              ? new Date(d.period + "-01T00:00:00Z").toLocaleDateString(
                  "it-IT",
                  { month: "long", year: "numeric", timeZone: "UTC" },
                )
              : d.period;
        return (
          <Link key={d.period} href={"/temi?" + url}>
            {label} <ArrowRight size={13} aria-hidden />
            {(["attention", "requests"] as const).map((key) => (
              <span className="tm-measure" key={key}>
                <span>
                  {key === "attention" ? "Atti e sedute" : "Richieste"}
                </span>
                <span className="tm-track" aria-hidden>
                  <i style={{ width: (100 * d[key]) / max + "%" }} />
                </span>
                <b>{num(d[key])}</b>
              </span>
            ))}
          </Link>
        );
      })}
    </details>
  );
}

function Population({
  profile: p,
  index,
}: {
  profile: TerritoryProfile;
  index: CivicIndex;
}) {
  const pop = p.population;
  if (!pop || !index.population) return null;
  const n = pop.population;
  const delta =
    pop.comparablePopulation !== null && pop.comparablePrevious !== null
      ? pop.comparablePopulation - pop.comparablePrevious
      : null;
  return (
    <div className="tm-residents">
      <h4>Residenti osservati · 2023</h4>
      <div className="tm-pop">
        <b>{n === null ? "n.d." : num(n)}</b>
        <span>
          {pop.covered} di {countLabel(pop.sections, "sezione", "sezioni")} con
          dati
        </span>
      </div>
      {n !== null && (
        <p>
          {pop.children !== null && num(pop.children) + " tra 0 e 14 anni"}{" "}
          {pop.seniors !== null &&
            " · " + num(pop.seniors) + " di almeno 65 anni"}
        </p>
      )}
      {delta !== null && (
        <p>
          Dal 2021 al 2023{" "}
          <b>
            {delta > 0 ? "+" : ""}
            {num(delta)}
          </b>{" "}
          residenti su{" "}
          {countLabel(pop.matched, "sezione comune", "sezioni comuni")}.
        </p>
      )}
      {p.perThousand !== null && (
        <p>
          <b>{num(p.perThousand, 2)}</b> atti e sedute ripartiti ogni 1.000
          residenti
        </p>
      )}
      <a href={index.population.source.url}>Fonte ISTAT ↗</a>
    </div>
  );
}

export function RecordContext({ row: r }: { row: CivicRecord }) {
  const f = r.funding;
  return (
    <>
      {r.proponent && (
        <p>
          <b>Proponente</b> · {r.proponent}
        </p>
      )}
      {r.sessionEvidence === "discussion" && <p>Discussione documentata</p>}
      {r.sessionEvidence === "reported" && (
        <p>Ricostruzione da fonti pubbliche</p>
      )}
      {r.sessionEvidence === "notice" && (
        <p>Convocazione senza ordine del giorno disponibile</p>
      )}
      {r.sessionEvidence === "agenda" && (
        <p>In agenda · discussione da verificare</p>
      )}
      {(r.reportStatus || r.firstReported) && (
        <p>
          {r.reportStatus}{" "}
          {r.firstReported &&
            "· Prima segnalazione pubblica del " + dateLabel(r.firstReported)}
        </p>
      )}
      {f && (
        <p className="tm-money">
          CUP {f.cup} · <b>{euros(f.funded)}</b> finanziati dal PNRR ·{" "}
          {f.paid == null
            ? "pagamenti non disponibili"
            : euros(f.paid) + " pagati"}{" "}
          · <a href={f.source.url}>Dati al {dateLabel(f.asOf)} ↗</a>
        </p>
      )}
    </>
  );
}

type PanelProps = {
  index: CivicIndex;
  place: GeoMatch;
  query: URLSearchParams;
  open: (key: MemoryGroup) => void;
};
function StreetAreas({
  index,
  place,
  query,
}: {
  index: CivicIndex;
  place: GeoMatch;
  query: URLSearchParams;
}) {
  const [expanded, setExpanded] = useState(false);
  if (!index.streetAreas) return null;
  const isRegistered = place.id.startsWith("anncsu:");
  const isArea =
    ["quartiere", "frazione", "localita"].includes(place.kind) ||
    /^(catasto:|sez:)/.test(place.id);
  if (!isRegistered && place.kind === "strada")
    return (
      <p className="tm-guide">
        Questa scheda proviene da un’altra fonte. Non è associata a un codice
        dello stradario ANNCSU del 2 giugno 2026.
        {place.sourceUrl && <a href={place.sourceUrl}> Vedi la fonte</a>}
      </p>
    );
  if (!isRegistered && !isArea) return null;
  const groups = new Map<string, typeof index.streetAreas.associations>();
  for (const a of index.streetAreas.associations) {
    const other =
      a.odonymId === place.id
        ? a.areaId
        : a.areaId === place.id
          ? a.odonymId
          : null;
    if (other) groups.set(other, [...(groups.get(other) ?? []), a]);
  }
  const entries = [...groups].sort(
    ([a, left], [b, right]) =>
      Number(left.every((row) => row.support)) -
        Number(right.every((row) => row.support)) ||
      index.places[a].label.localeCompare(index.places[b].label, "it") ||
      a.localeCompare(b),
  );
  const { ambiguousLabels, spatial, recentSpatial } = index.streetAreas;
  const newer =
    isRegistered &&
    entries.some(([, rows]) =>
      rows.some((a) => a.method === "anncsu-recent-aggregate-context"),
    );
  const homonyms = isRegistered
    ? ambiguousLabels?.[place.sourceLabel ?? place.label]
    : undefined;
  const disposition = spatial?.dispositions.find(
    (d) => d.odonymId === place.id,
  )?.status;
  const reasons: Record<string, string> = {
    "no-registered-access": "Lo stradario non riporta accessi per questa voce.",
    "no-eligible-position":
      "Le posizioni disponibili non superano i controlli di qualità.",
    "no-unambiguous-polygon":
      "Le posizioni non individuano un’area con sufficiente certezza.",
    "disconnected-positions":
      "Gli accessi formano gruppi distanti senza un’area comune verificabile.",
  };
  const named = index.streetAreas.spatial?.references.named.find(
    (x) => x.odonymId === place.id,
  );
  const electoral = index.streetAreas.spatial?.references.electoral.find(
    (x) => x.odonymId === place.id,
  );
  const contexts = index.placeLinks
    ? []
    : Object.entries(cadastralContexts).filter(
        ([, c]) => c.historicalArea === place.id,
      );
  const labels = {
    "declared-locality": "Località dichiarata",
    "service-context": "Contesto di servizio",
    "document-context": "Contesto documentale",
    "cadastral-section-context": "Accessi nella sezione catastale",
    "statistical-locality-context": "Accessi nella località ISTAT",
    "census-section-context": "Accessi nella sezione censuaria",
  };
  return (
    <details className="tm-guide">
      <summary>
        Stradario e territorio ·{" "}
        {countLabel(groups.size, "collegamento", "collegamenti")}
      </summary>
      <p>
        Ogni fonte descrive un contesto. I collegamenti non delimitano quartieri
        o tratti di strada e non aggiungono atti ai conteggi.
      </p>
      {homonyms && (
        <p>
          Più voci hanno questo nome. Stai consultando il codice ANNCSU{" "}
          {place.id.slice(7)}.
          {homonyms
            .filter((id) => id !== place.id)
            .map((id) => (
              <Link key={id} href={profileUrl(query, id)}>
                {" "}
                Vedi anche il codice {id.slice(7)}
              </Link>
            ))}
        </p>
      )}
      {contexts.map(
        ([id, c]) =>
          index.places[id] && (
            <p key={id}>
              <Link href={profileUrl(query, id)}>
                {c.label} · esplora lo stradario catastale
              </Link>
            </p>
          ),
      )}
      {!groups.size && (
        <p>Nessuna associazione nello stradario per questa scheda.</p>
      )}
      {disposition && reasons[disposition] && (
        <p>
          {newer ? "Nell’edizione del 2 giugno 2026: " : ""}
          {reasons[disposition]}
        </p>
      )}
      {newer && recentSpatial && (
        <p>
          Il successivo estratto ANNCSU diffuso da AgID del{" "}
          {dateLabel(recentSpatial.date)} permette un contesto coerente per gli
          accessi osservati. Le coordinate non sono state verificate sul campo.
        </p>
      )}
      {entries
        .slice(0, expanded ? entries.length : 20)
        .map(([id, evidence]) => (
          <div key={id} style={{ marginTop: "0.85rem" }}>
            <Link
              href={profileUrl(query, id)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
              }}
            >
              {index.places[id].label}
              {ambiguousLabels?.[
                index.places[id].sourceLabel ?? index.places[id].label
              ]?.includes(id) && " · ANNCSU " + id.slice(7)}{" "}
              <ArrowRight size={14} aria-hidden />
            </Link>
            {evidence.map((a) => (
              <p key={a.id}>
                {labels[a.scope]} ·{" "}
                <a href={a.source.url}>
                  {a.scope === "cadastral-section-context"
                    ? "Fogli INSPIRE"
                    : a.support
                      ? "ISTAT 2021"
                      : a.source.label}
                </a>
                {a.additionalSources?.map((url) => (
                  <span key={url}>
                    {" "}
                    e{" "}
                    <a href={url}>
                      {a.method === "anncsu-recent-aggregate-context"
                        ? "ANNCSU · AgID"
                        : "ANNCSU"}
                    </a>
                  </span>
                ))}
                {" · "}
                {a.source.date.length === 4
                  ? a.source.date
                  : dateLabel(a.source.date)}
                {a.confidence === "limited-positions"
                  ? " · riscontro limitato"
                  : ""}
              </p>
            ))}
          </div>
        ))}
      {entries.length > 20 && (
        <button type="button" onClick={() => setExpanded((v) => !v)}>
          {expanded
            ? "Mostra meno"
            : "Mostra tutti i collegamenti (" + entries.length + ")"}
        </button>
      )}
      {named && (
        <p>
          Rinvio nello stradario:{" "}
          <Link href={profileUrl(query, named.targetId)}>
            {index.places[named.targetId]?.label}
          </Link>{" "}
          · non prova di appartenenza.
        </p>
      )}
      {electoral && (
        <p>
          <a href={electoralSource}>Registro elettorale 2020</a>: sezioni{" "}
          {electoral.sections.join(", ")} · non quartieri.
        </p>
      )}
    </details>
  );
}

export function MemoryPanel({ index, place, query, open }: PanelProps) {
  const params = query.toString();
  const p = useMemo(
    () => territoryProfile(index, new URLSearchParams(params), place.id),
    [index, params, place.id],
  );
  const all = useMemo(
    () => recordsForPlace(index, place.id),
    [index, place.id],
  );
  const destinations = useMemo(
    () => territoryDestinations(place, all),
    [place, all],
  );
  const dated = p.records.filter((r) => r.date);
  const oldest = dated.at(-1)?.date;
  const latest = dated[0]?.date;
  const upper =
    !index.placeLinks && place.parentId
      ? index.places[place.parentId]
      : undefined;
  const metrics = [
    [
      "attenzione",
      Landmark,
      "Atti e sedute",
      num(p.attention),
      countLabel(p.attention - p.sessions, "atto", "atti") +
        " · " +
        countLabel(p.sessions, "seduta", "sedute"),
      p.attention,
    ],
    [
      "richieste",
      MessagesSquare,
      "Richieste civiche",
      num(p.requests),
      "Proposte e segnalazioni",
      p.requests,
    ],
    [
      "risorse",
      Wallet,
      "Fondi PNRR",
      p.funded === null ? "n.d." : compactEuros(p.funded),
      p.projects.length
        ? p.projects.length === 1
          ? "1 progetto collegato"
          : num(p.projects.length) + " progetti collegati"
        : "Nessun importo verificato",
      p.projects.length,
    ],
    [
      "conclusi",
      CheckCheck,
      "Lotti conclusi",
      num(p.delivered),
      "Per singolo CIG",
      p.delivered,
    ],
  ] as const;
  if (place.kind === "comune")
    return (
      <section className="tm-profile" aria-label="Territorio comunale">
        <h2>Territorio comunale</h2>
        <p>
          Gli atti che valgono per tutto il Comune stanno a parte, senza attribuirli
          a ogni quartiere.
        </p>
        <Link href="/temi?ambito=comunale">
          Consulta i riferimenti di ambito comunale{" "}
          <ArrowRight size={14} aria-hidden />
        </Link>
        <PlaceConnections index={index} place={place} query={query} />
      </section>
    );
  return (
    <section className="tm-profile" aria-label="Memoria amministrativa">
      <div className="tm-heading">
        <h2>
          <BookOpen size={19} aria-hidden /> Memoria amministrativa
        </h2>
        {oldest && latest && (
          <span>
            {oldest === latest
              ? dateLabel(latest)
              : dateLabel(oldest) + " – " + dateLabel(latest)}
          </span>
        )}
      </div>
      <PlaceConnections
        key={"relations-" + place.id}
        index={index}
        place={place}
        query={query}
      />
      <StreetAreas key={place.id} index={index} place={place} query={query} />
      {p.level === "fogli" && (
        <p>
          Collegamento indicativo: non identifica particelle.{" "}
          <a href={place.sourceUrl}>Agenzia delle Entrate tramite AgID</a> ·{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> ·
          intersezioni e semplificazione di Lumera.
        </p>
      )}
      {p.records.length === 0 && (
        <p>
          {all.length
            ? "Nessun riferimento con questi filtri."
            : "Nessun riferimento locale nell’archivio."}{" "}
          L’assenza di schede non indica assenza di attività.
        </p>
      )}
      <div className="tm-stats">
        {metrics.map(([key, Icon, label, value, caption, count]) => (
          <button
            type="button"
            key={key}
            disabled={!count}
            onClick={() => open(key)}
          >
            <span>
              <Icon size={16} aria-hidden />
              {label}
            </span>
            <strong>
              {value}
              {!!count && <ArrowUpRight size={16} aria-hidden />}
            </strong>
            <small>{caption}</small>
          </button>
        ))}
      </div>
      {p.projects.length > 0 && (
        <details className="tm-funding">
          <summary>
            Importi dei progetti interi, anche su più siti{" "}
            {p.asOf ? "· " + dateLabel(p.asOf) : "· date diverse"}
          </summary>
          <p>
            Pagamenti cumulati{" "}
            {p.paid == null
              ? "non disponibili"
              : euros(p.paid) +
                " su " +
                p.paidCount +
                " di " +
                countLabel(p.projects.length, "progetto", "progetti")}
            . Il totale dei progetti collegati non permette di isolare la spesa
            per questa zona.
          </p>
          {p.projects.map((r) => (
            <div key={r.id}>
              <Link href={r.href}>{r.title} ↗</Link>
              <RecordContext row={r} />
            </div>
          ))}
        </details>
      )}
      <div className="tm-chips">
        {(
          [
            ["discussioni", "Discussioni documentate", p.discussions],
            ["segnalazioni", "Segnalazioni e monitoraggi", p.reports],
            ["impegni", "Impegni di mandato", p.commitments],
          ] as const
        ).map(([key, label, n]) => (
          <button
            key={key}
            type="button"
            disabled={!n}
            onClick={() => open(key)}
          >
            {label} <b>{n}</b>
          </button>
        ))}
        {p.linked > 0 && (
          <span>
            {countLabel(p.linked, "riferimento", "riferimenti")} tramite CUP o
            CIG
          </span>
        )}
      </div>
      <div className="tm-context">
        <Equity
          profile={p}
          query={query}
          reportsOnline={!!index.live?.reports}
        />
        <div className="tm-related">
          <Population profile={p} index={index} />
          <Activity profile={p} query={query} />
          {!index.placeLinks &&
            place.sheetId &&
            place.precision === "punto" &&
            place.kind === "edificio" && (
              <Link href={profileUrl(query, "foglio:" + place.sheetId)}>
                Foglio {place.sheetId} · incrocio indicativo{" "}
                <ArrowRight size={14} aria-hidden />
              </Link>
            )}
          {upper && (
            <Link href={profileUrl(query, upper.id)}>
              Memoria di {upper.label} <ArrowRight size={14} aria-hidden />
            </Link>
          )}
          {destinations.length > 0 && (
            <details>
              <summary>Esplora il territorio ({destinations.length})</summary>
              {destinations.map((d) => (
                <a
                  href={withPublicBasePath(d.href as `/${string}`)}
                  key={d.href}
                >
                  {d.label} ↗<small>{d.detail}</small>
                </a>
              ))}
            </details>
          )}
        </div>
      </div>
      <ReadingGuide index={index} />
    </section>
  );
}
