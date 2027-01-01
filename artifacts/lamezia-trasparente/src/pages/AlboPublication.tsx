import { returnToList } from "@/components/layout/useListReturn";
import { ArrowLeft, ArrowRight, ExternalLink, FileText } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";

import { PublicationRow } from "@/components/acts/PublicationRow";
import { CivicRecordLink } from "@/components/CivicRecordLink";
import { PageMeta } from "@/components/seo/PageMeta";
import {
  ALBO_ARCHIVED_DOCUMENTS_BY_ID,
  ALBO_PUBLIC_RUN_ITEMS,
} from "@/data/alboPublicRun";
import { REVIEWED_DECISIONS } from "@/data/delibereRecenti";
import { amountReadingForPublication } from "@/lib/attoImportoLink";
import {
  familyOf,
  isPersonal,
  kindName,
  officeName,
  officialRecordHref,
  publicationHref,
  publicationId,
  publicationLinks,
  publicationTitle,
  recordSourceLabel,
  relatedPublications,
  sessionsOf,
  themeName,
  themeOf,
  topicOf,
  type AlboRecord,
} from "@/lib/alboRegister";
import "@/components/layout/civicDirectory.css";
import "@/components/acts/acts.css";
import "./alboRegistro.css";
import { ActDossier, dossierFor } from "./ActDossier";
import { SectionCover } from "@/components/layout/SectionCover";

const longDate = (day: string) =>
  new Intl.DateTimeFormat("it-IT", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));

/** Un argomento dentro una frase: minuscola iniziale, nomi propri e sigle intatti. */
const inText = (name: string) =>
  /^\p{Lu}\p{Ll}/u.test(name) ? name[0].toLowerCase() + name.slice(1) : name;

/** Le sedute pesano: si caricano solo per una convocazione. */
function useSessions(record: AlboRecord) {
  const [loaded, setLoaded] = useState<{
    record: AlboRecord;
    ids: string[];
  } | null>(null);
  useEffect(() => {
    if (familyOf(record) !== "convocazioni_istituzionali") return;
    let live = true;
    void import("@/data/councilSessionV0Reviewed")
      .then((module) => {
        if (live)
          setLoaded({
            record,
            ids: sessionsOf(
              record,
              module.councilSessionV0ReviewedRecords.map(({ id }) => id),
            ),
          });
      })
      .catch(() => {
        if (live) setLoaded({ record, ids: [] });
      });
    return () => {
      live = false;
    };
  }, [record]);
  // The route may reuse this component. Never expose a previous act's
  // resolved relationships, even before the next asynchronous lookup.
  return loaded?.record === record ? loaded.ids : [];
}

/** Una pubblicazione dell’Albo, con ciò che la collega al resto del sito. */
export function AlboPublication({ record }: { record: AlboRecord }) {
  const search = useHistoryState<{ alboSearch?: string } | null>()?.alboSearch;
  const id = publicationId(record.number);
  const edition = ALBO_PUBLIC_RUN_ITEMS.find((item) => item.id === id);
  const subject =
    edition?.public_visibility === "publishable"
      ? edition.presentation.display_title
      : null;
  const pdf = edition?.retained_archival_edition
    ? ALBO_ARCHIVED_DOCUMENTS_BY_ID.get(id)
    : undefined;
  const dossier = dossierFor(id);
  const evidence = dossier?.evidence;
  const title =
    evidence?.heading ??
    publicationTitle(record, REVIEWED_DECISIONS.get(id) ?? subject);
  const topic = topicOf(record);
  const theme = themeOf(record);
  const official = officialRecordHref(record);
  const related = isPersonal(record) ? [] : relatedPublications(record);
  const sessions = useSessions(record);
  const amountReading = amountReadingForPublication(record);
  const links = [
    ...(amountReading ? [{
      href: `/atti-con-importo/#${amountReading.id}`,
      label: amountReading.amounts.length ? "Importi documentati" : "Lettura verificata dell’atto",
      detail: amountReading.amounts.length
        ? "Dal PDF originale · gli importi non provano il pagamento"
        : "Dal PDF originale · nessun importo indicato",
    }] : []),
    ...sessions.map((session) => ({
      href: `/convocazioni/${session}`,
      label: "La seduta",
      detail: longDate(/\d{4}-\d\d-\d\d$/.exec(session)?.[0] ?? record.start),
    })),
    ...publicationLinks(record).filter(
      (l) => !dossier?.cigs.length || !l.href.startsWith("/contratti?"),
    ),
  ];
  const facts: [string, ReactNode][] = [
    [
      "Registro generale",
      evidence && evidence.general + " del " + longDate(evidence.registered),
    ],
    ["Data atto", record.act && longDate(record.act.date)],
    [
      "CIG",
      !isPersonal(record) && record.cig && (
        <Link href={"/contratti?q=" + encodeURIComponent(record.cig)}>
          {record.cig}
        </Link>
      ),
    ],
    [
      "Pubblicato il",
      <Link
        href={`/albo/?giorno=${record.start}`}
        aria-label={`Pubblicazioni del ${longDate(record.start)}`}
        className="inline-flex min-h-11 items-center gap-2"
      >
        <time dateTime={record.start}>{longDate(record.start)}</time>
        <ArrowRight aria-hidden="true" />
      </Link>,
    ],
    ["Numero all’Albo", record.number],
    ["Provenienza", !isPersonal(record) && recordSourceLabel(record)],
    ["Fine pubblicazione", longDate(record.end)],
    ["Ufficio", officeName(record)],
    [
      "Tema",
      theme && <Link href={`/albo/?tema=${theme}`}>{themeName(theme)}</Link>,
    ],
  ];

  // L’atto e i suoi dati aprono la scheda. Se è stato letto per intero, apre il dossier.
  const sheet = (
    <div className="albo-paper">
      {subject && subject !== title && !isPersonal(record) ? (
        <p className="acts-subject">{subject}</p>
      ) : null}
      {isPersonal(record) ? (
        <p className="acts-subject">
          Può riguardare una persona: qui restano solo il tipo e la data.
        </p>
      ) : null}

      {isPersonal(record) ? null : (
        <div className="acts-read">
          {official ? (
            <a href={official} target="_blank" rel="noreferrer noopener">
              Leggi l’atto sul sito del Comune{" "}
              <ExternalLink aria-hidden="true" />
            </a>
          ) : null}
          {pdf ? (
            <a
              href={pdf.platform_path}
              target="_blank"
              rel="noreferrer noopener"
            >
              Apri il documento <FileText aria-hidden="true" />
            </a>
          ) : null}
          {!official && !pdf ? (
            <>
              <p>Il testo non è disponibile qui. Si può chiedere al Comune.</p>
              <Link href="/accesso-civico">
                Chiedi il documento <ArrowRight aria-hidden="true" />
              </Link>
            </>
          ) : null}
          {edition ? (
            <CivicRecordLink recordId={`albo:${id}`} title={title} />
          ) : null}
        </div>
      )}

      <dl className="acts-facts">
        {facts.map(([label, value]) =>
          value ? (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
    </div>
  );
  const file = dossier && <ActDossier key={id} d={dossier} sessions={sessions} />;
  const linked = !isPersonal(record) && links.length > 0 && (
    <section aria-labelledby="albo-collegati">
      <h2 id="albo-collegati">Collegato a</h2>
      <ul className="acts-links">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href}>
              <span>
                <strong>{link.label}</strong>
                <small>{link.detail}</small>
              </span>
              <ArrowRight aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <div className="civic-wrap civic-directory acts-page albo-sheet">
      <PageMeta
        title={`${title} · Albo ${record.number}`}
        description={`${kindName(record)} pubblicata all’Albo Pretorio di Lamezia Terme il ${longDate(record.start)}.`}
        path={publicationHref(record)}
        noIndex
      />
      <SectionCover
        section="albo"
        back={
          <Link className="acts-back" onClickCapture={returnToList} href={search ? "/albo/?" + search : "/albo/"}>
            <ArrowLeft aria-hidden="true" /> Albo Pretorio
          </Link>
        }
        kicker={
          <>
            {title === kindName(record)
              ? "Albo · " + record.number
              : kindName(record)}{" "}
            {record.act && <>n. {evidence?.sector ?? record.act.number}</>}
          </>
        }
        title={title}
      >
        {evidence && <p>{evidence.summary}</p>}
      </SectionCover>

      <div className="albo-body">
        <div>{evidence ? file : sheet}</div>
        {(dossier || linked) && (
          <div>
            {evidence && sheet}
            {linked}
            {!evidence && file}
          </div>
        )}
      </div>

      {related.length > 0 && topic ? (
        <section aria-labelledby="albo-argomento">
          <h2 id="albo-argomento">Altri atti: {inText(topic.nome)}</h2>
          <ul>
            {related.map((other) => (
              <PublicationRow
                key={other.number}
                record={other}
                sameTopic
                returnSearch={search}
              />
            ))}
          </ul>
          <Link
            className="acts-back"
            href={`/albo/?q=${encodeURIComponent(topic.nome)}`}
          >
            Vedi tutti <ArrowRight aria-hidden="true" />
          </Link>
        </section>
      ) : null}
    </div>
  );
}
