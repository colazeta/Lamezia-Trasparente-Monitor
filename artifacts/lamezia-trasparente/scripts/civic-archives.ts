import { getPublishedLegalityTimelineEvents } from "../src/content/legalitaTimeline";
import { pollingPlaces } from "./civic-polling";
import { readFileSync } from "node:fs";
import { archiveBuilder } from "../../../lib/civic-atlas/src/archive-places";
import { electoralSource } from "../../../lib/civic-atlas/src/street-areas";
import type { CivicIndex } from "../../../lib/civic-atlas/src/types";
import { events, places } from "../src/lib/vivere";
import { calendar, storyPath } from "../src/lib/civicCalendar";
import { councilSessionV0ReviewedRecords } from "../src/data/councilSessionV0Reviewed";
import { getPublishedTrameFestivalCards } from "../src/content/trameFestival";
import { stops, directory } from "../src/pages/busStops";
import reports from "../src/components/atlas/roads/reports.json";
import { performanceObjectiveRecords } from "../src/data/performanceObjectiveRegistry";
import { LAMEZIA_OPEN_DATA_SERIES } from "../src/data/lameziaOpenDataSeriesStatus";
import { incarichiConsulenze } from "../src/lib/incarichiConsulenze";
import { codedReferences } from "../src/lib/civicCodes";

const venues: Record<string, string> = {
  goretti: "edificio:santa-maria-goretti",
  redentore: "edificio:redentore",
  grandinetti: "edificio:teatro-grandinetti",
  foyer: "edificio:teatro-grandinetti",
  museo: "edificio:museo-archeologico",
  chiostro: "edificio:chiostro-san-domenico",
  complesso: "edificio:san-domenico",
  palazzo: "edificio:palazzo-nicotera",
  biblioteca: "edificio:biblioteca-comunale",
  hub: "edificio:casa-cultura",
  dicembre: "area:piazza-5-dicembre",
  abbazia: "edificio:abbazia-santa-maria",
};
const areas: Record<string, string> = {
  Nicastro: "quartiere:nicastro",
  Sambiase: "quartiere:sambiase",
  "Sant’Eufemia": "loc:07916010011",
  "Sant’Eufemia Vetere": "loc:07916010012",
  Savutano: "quartiere:savutano",
  Zangarona: "loc:07916010014",
};
const publicData = (name: string) =>
  JSON.parse(
    readFileSync(new URL("../public/" + name, import.meta.url), "utf8"),
  );
export function civicArchives(data: CivicIndex) {
  const { archive, index } = archiveBuilder(data.places);
  const event = archive("eventi", "Vivere Lamezia");
  for (const e of events) {
    if (e.status === "cancelled" || e.status === "postponed") continue;
    const p = places[e.place];
    event(
      {
        id: e.id,
        title: e.start.slice(0, 10) + " · " + e.title,
        href: "/vivere-lamezia?evento=" + encodeURIComponent(e.id),
        source: e.sources[0],
      },
      (add, match) => {
        if (venues[e.place]) add("sede", venues[e.place]);
        if (areas[p.area]) add("zona", areas[p.area]);
        if (e.place === "villetta") add("indirizzo", "anncsu:1245792");
        if (e.place === "italia") add("sede", "anncsu:1245549");
        if (p.address)
          match("indirizzo", p.address.replace(/\s+\d+(?:\/\d+)?$/, ""));
      },
    );
  }
  const memory = archive("storie", "Calendario civico");
  for (const e of calendar.episodes) {
    const p = calendar.places[e.place];
    memory(
      {
        id: e.id,
        title: e.title,
        href: storyPath(e),
        source: calendar.sources[e.evidence.sources[0]].url,
      },
      (add) => {
        for (const id of p.atlasIds ?? []) add("memoria", id);
        if (p.locality) add("memoria", "loc:" + p.locality);
        if (e.place === "palazzonicotera")
          add("memoria", "edificio:palazzo-nicotera");
        // The 2011 site was renamed. No polygon or industrial zoning inferred.
        if (e.place === "sir") add("memoria", "area:industriale-papa");
        if (["tre", "centri", "citta"].includes(e.place)) {
          add("memoria", "quartiere:nicastro");
          add("memoria", "quartiere:sambiase");
          if (e.place !== "centri") add("memoria", "loc:07916010011");
        }
      },
    );
  }
  const media = archive("media", "Video e interviste delle sedute");
  const titles = new Map<string, Set<string>>();
  for (const session of councilSessionV0ReviewedRecords) {
    if (session.isDemoFixture) continue;
    for (const m of session.contextResearch.media) {
      if (!m.reviewedAt || !m.publisher.trim()) continue;
      const set = titles.get(m.url) ?? new Set<string>();
      set.add(m.title);
      titles.set(m.url, set);
    }
  }
  for (const [url, set] of titles)
    if (set.size === 1) {
      const title = [...set][0];
      media({ id: url, title, href: url }, (_, match) =>
        match("titolo", title),
      );
    }
  const history = archive("legalita", "Cronistoria pubblicata");
  for (const e of getPublishedLegalityTimelineEvents())
    history(
      {
        id: e.id,
        title: e.title,
        href: "/legalita",
        source: e.primarySource.url,
      },
      (_, match) => {
        for (const place of e.places) match("zona", place);
      },
    );
  const trame = archive("trame", "Trame · video pubblicati");
  for (const v of getPublishedTrameFestivalCards())
    trame(
      { id: v.card_id, title: v.card_title, href: v.video_url },
      (_, match) => match("titolo", v.card_title),
    );
  const report = archive("incidenti", "Incidenti stradali");
  for (const r of reports)
    report(
      {
        id: r.id,
        title: r.month + " · " + r.id,
        href:
          "/atlante-territoriale?tema=incidenti&episodio=" +
          encodeURIComponent(r.id) +
          "#inventario",
        source: r.links[0],
      },
      (_, match) => {
        for (const part of r.place.split("×")) match("cronaca", part);
      },
    );
  const bus = archive("linee", "Trasporto urbano");
  for (const [id, names] of Object.entries(stops))
    bus(
      {
        id,
        title: "Linea " + id,
        href: "/atlante-mobilita?vista=schema&linea=" + encodeURIComponent(id),
        source: directory,
      },
      (add, match) => {
        for (const name of new Set(names)) {
          if (name === "Aeroporto") add("fermata", "loc:07916030011");
          else if (name === "Ospedale")
            add("fermata", "edificio:ospedale-giovanni-paolo-ii");
          else if (name === "Municipio")
            add("fermata", "edificio:palazzo-citta");
          else
            match(
              "fermata",
              name.replace(/\s*\(dir\..*| · (?:ritorno|andata).*$/i, ""),
            );
        }
      },
    );
  const cycling = archive("percorsi", "Percorsi ciclabili");
  for (const { properties: p } of publicData("ciclabilita/rete.geojson")
    .features) {
    cycling(
      {
        id: p.id,
        title: p.nome.replace(/SS 18/g, "Strada statale 18") + " · " + p.id,
        href:
          "/lamezia-ciclabile?vista=rete&traccia=" + encodeURIComponent(p.id),
        source: p.fonte ?? p.fonti?.split(" | ")[0],
      },
      (add, match) => {
        if (p.descrizione) match("tratto", p.descrizione);
        if (p.id === "E1") add("tratto", "edificio:palazzo-citta");
        if (/ospedale/i.test(p.nome))
          add("tratto", "edificio:ospedale-giovanni-paolo-ii");
        if (/Municipio/.test(p.nome)) add("tratto", "edificio:palazzo-citta");
        if (/aeroporto/i.test(p.nome)) add("tratto", "loc:07916030011");
        match("tratto", p.nome.replace("stazioni via ", "stazioni · "));
      },
    );
  }
  const access = archive("accesso", "Accessibilità in bicicletta");
  for (const s of publicData("ciclabilita/accesso.json").sections)
    access(
      {
        id: s.id,
        title: "Accesso ai servizi dalla sezione " + s.id,
        href: "/lamezia-ciclabile?vista=accesso&sezione=" + s.id,
      },
      (add) => add("sezione", "sez:" + s.id),
    );
  pollingPlaces(archive);
  const electoral = archive("elezioni", "Stradario elettorale del 2020");
  const sections = new Map<number, Set<string>>();
  for (const row of data.streetAreas?.spatial?.references.electoral ?? [])
    for (const n of row.sections) {
      const ids = sections.get(n) ?? new Set<string>();
      ids.add(row.odonymId);
      sections.set(n, ids);
    }
  for (const [n, ids] of sections)
    electoral(
      {
        id: String(n),
        title: "Sezione elettorale " + n,
        href: "/atlante-elettorale?turno=1&sezione=" + n,
        source: electoralSource,
      },
      (add) => {
        for (const id of ids) add("stradario", id);
      },
    );
  const open = archive("serie", "Serie di dati aperti");
  for (const s of LAMEZIA_OPEN_DATA_SERIES)
    open(
      {
        id: s.id,
        title: s.label,
        href: "/opendata?tema=" + s.theme_id + "&dataset=" + s.id,
        source: s.source_url,
      },
      (add) => {
        add(
          "serie",
          s.id === "lamezia-air-traffic-monthly"
            ? "loc:07916030011"
            : "comune:079160",
        );
      },
    );
  const performance = archive("obiettivi", "Obiettivi di performance");
  for (const p of performanceObjectiveRecords)
    performance(
      {
        id: p.id,
        title: p.title,
        href: "/performance",
        source: p.evidenceUrl ?? undefined,
      },
      (_, match) => match("titolo", p.title),
    );
  const controls = archive("presidi", "Presìdi di controllo");
  for (const p of publicData("data/presidi.json").schede)
    controls(
      {
        id: p.id,
        title: p.titolo,
        href: "/presidi?scheda=" + encodeURIComponent(p.id),
      },
      (_, match) => match("titolo", p.titolo),
    );
  const consulting = archive("consulenze", "Incarichi e consulenze");
  for (const c of incarichiConsulenze)
    consulting(
      { id: c.id, title: "Incarico · " + c.year, href: c.url },
      (_, match) => match("titolo", c.title),
    );
  const coded = codedReferences(data);
  return {
    coverage: { ...index.coverage, ...coded.coverage },
    references: [...index.references, ...coded.references],
  };
}
