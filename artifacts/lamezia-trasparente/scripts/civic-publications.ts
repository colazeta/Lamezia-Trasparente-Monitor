/** Projection shared by the static edition and a verified public API edition.
 * Use only public presentation fields. Never recover a withheld title from
 * the subject, the search string, attachments or another copy of the act.
 */
import type { CivicInput } from "../../../lib/civic-atlas/src/types";
import {
  assertCivicPublicSnapshot,
  type CivicPublicSnapshot,
} from "@workspace/publication-standardisation/canonical-public";
import { canonicalDelibereArchiveData } from "../src/data/delibereArchive";
import {
  ALBO_DELIBERE_URL,
  delibereRecenti,
} from "../src/data/delibereRecenti";
import { mergeDelibere } from "../src/lib/delibereView";
import { describeProject } from "../src/lib/pnrrTopics";
import payments from "../src/data/generated/pnrrPagamenti.json";
import type { LameziaPnrrStaticProject } from "../src/data/lameziaPnrr";

const reduced = "Oggetto non riprodotto";
const municipality = "Comune di Lamezia Terme";
const clean = (x: unknown) => (typeof x === "string" ? x.trim() : "");

// These fields can describe a person's circumstances, home or legal case.
// The existing reader remains the place to inspect the approved public copy.
export function sensitiveTitle(title: string) {
  return /\b(?:proprietari[aoie]|iniziativa privata|sanatoria|condono|permesso di costruire|residenza|domicilio|abitazione privata|notifiche?|diffida|abusiv\w*|decreto ingiuntivo|contenzioso|dimissioni|dipendente|minori|beneficiari|assistenza domiciliare|disabili|ben[ei] confiscat[oi]|codice fiscale|[A-Z]{6}\d\d[A-Z]\d\d[A-Z]\d{3}[A-Z])\b|@/iu.test(
    title,
  );
}

function description(
  title: string,
  label: string,
  visible: boolean,
  themeId: unknown,
) {
  if (!visible || !title || title === reduced) {
    return { title: label + " · " + reduced, noGeo: true };
  }
  const restricted = sensitiveTitle(title);
  return {
    title: restricted ? label + " · Oggetto nella scheda" : title,
    noGeo: restricted,
    themeIds: clean(themeId) ? [clean(themeId)] : [],
  };
}

function publications(snapshot: CivicPublicSnapshot): CivicInput[] {
  const archive = canonicalDelibereArchiveData(snapshot.alboArchive);
  const decisions = mergeDelibere(archive.items, [], delibereRecenti);
  const withheld = new Set(
    [...snapshot.albo.items, ...snapshot.alboArchive.items]
      .filter(
        (row) =>
          row.public_visibility !== "publishable" || row.privacy_risk !== "low",
      )
      .map((row) => row.id),
  );
  const rows: CivicInput[] = decisions.map((item) => {
    const body =
      item.organ === "giunta"
        ? "Giunta comunale"
        : item.organ === "consiglio"
          ? "Consiglio comunale"
          : municipality;
    const label =
      item.origin === "citation"
        ? "Citazione in altro documento"
        : item.origin === "trasparenza"
          ? "Amministrazione trasparente"
          : "Albo pretorio";
    const number = item.publicationNumber || item.actNumber || item.publicId;
    const visible =
      !withheld.has(item.publicId) && item.publicVisibility !== "metadata_only";
    const aliases = item.publicationNumber ? ["albo:" + item.publicId] : [];
    if (item.actNumber && item.actDate && item.organ !== "altro")
      aliases.push(
        ["delibera", item.organ, item.actDate.slice(0, 4), item.actNumber].join(
          ":",
        ),
      );
    return {
      id: "delibera:" + item.publicId,
      aliases,
      kind: "delibera",
      body,
      date: item.actDate ?? item.publicationStart,
      href: "/delibere?q=" + encodeURIComponent(item.publicId),
      ...description(item.subject, "Delibera " + number, visible, item.themeId),
      // Only the reader can check the current publication window at click time.
      sources: [
        {
          label: label + " · " + number,
          url:
            item.origin === "jcitygov"
              ? ALBO_DELIBERE_URL
              : item.sourceUrl || ALBO_DELIBERE_URL,
        },
      ],
      ...(item.origin === "citation"
        ? {
            phase: "menzione" as const,
            phaseEvidence:
              "Il riferimento proviene da una citazione in un altro documento.",
          }
        : {}),
    };
  });
  const seen = new Set(decisions.map((item) => item.publicId));
  for (const row of snapshot.albo.items) {
    const id = clean(row.id);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const number = clean(row.publication_number) || id;
    const act = clean(row.act_type);
    const visible = !withheld.has(id);
    const presentation = row.presentation as {
      display_title?: unknown;
      area_theme?: { theme_id?: unknown };
    } | null;
    rows.push({
      id: "albo:" + id,
      kind: /^DETERMIN/i.test(act)
        ? "determina"
        : /^DELIBER/i.test(act)
          ? "delibera"
          : "atto",
      date: clean(row.act_date) || clean(row.publication_start) || null,
      body: (visible && clean(row.office)) || municipality,
      href: "/albo/?atto=" + encodeURIComponent(id),
      ...description(
        clean(presentation?.display_title),
        "Albo " + number,
        visible,
        presentation?.area_theme?.theme_id,
      ),
      sources: [
        {
          label: "Albo pretorio · " + number,
          url: /\/papca\/display\/|\/data\/public\/albo\/documents\//i.test(
            clean(row.source_url),
          )
            ? ALBO_DELIBERE_URL
            : clean(row.source_url) || ALBO_DELIBERE_URL,
        },
      ],
    });
  }
  return rows;
}

function projects(snapshot: CivicPublicSnapshot): CivicInput[] {
  const data = snapshot.pnrr.projects as unknown as LameziaPnrrStaticProject[];
  const evidence = new Set(snapshot.pnrr.albo_evidence.map((row) => row.id));
  return data.map((project) => {
    const cup = clean(project.cup).toUpperCase();
    const unique =
      /^[A-Z0-9]{15}$/.test(cup) &&
      data.filter((p) => clean(p.cup).toUpperCase() === cup).length === 1;
    const { name, topic } = describeProject(project);
    const funds = unique ? payments.projects.filter((p) => p.cup === cup) : [];
    // Neither the project budget nor its payments or CUP status establish
    // that the intervention has been delivered. Match the implementer too.
    const funded =
      funds.length === 1 &&
      funds[0].implementer === project.attuatore &&
      funds[0].fundedPnrr > 0;
    return {
      id: unique ? "progetto:" + cup : "progetto:pnrr:" + project.source_id,
      aliases: unique ? ["progetto:pnrr:" + project.source_id] : [],
      kind: "progetto",
      body: project.attuatore || municipality,
      title: name,
      text: project.title,
      date: project.published_at,
      href: unique ? "/pnrr/" + cup : "/pnrr",
      themeIds: topic ? [topic] : [],
      relations: (project.albo_evidence_ids ?? [])
        .filter((id) => evidence.has(id))
        .map((id) => "albo:" + id),
      sources: [
        {
          label: "Scheda comunale PNRR · " + (cup || project.source_id),
          url: project.source_url,
        },
        ...(funded
          ? [
              {
                label: "Italia Domani · " + payments.referenceDate,
                url: payments.sourceUrl,
              },
            ]
          : []),
      ],
      phase: funded ? "finanziato" : "menzione",
      phaseEvidence: funded
        ? "Finanziamento PNRR registrato per il CUP al " +
          payments.referenceDate +
          ". La data della scheda è quella di pubblicazione."
        : "Il progetto compare nel registro comunale. Fase da verificare.",
    };
  });
}

export function civicPublications(snapshot: CivicPublicSnapshot): CivicInput[] {
  assertCivicPublicSnapshot(snapshot);
  return [...publications(snapshot), ...projects(snapshot)];
}
