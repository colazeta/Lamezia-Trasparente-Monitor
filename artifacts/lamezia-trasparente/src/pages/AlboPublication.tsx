import { ArrowLeft, ArrowRight, ExternalLink, FileText } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";

import {
  PublicationIcon,
  PublicationRow,
} from "@/components/acts/PublicationRow";
import { CivicRecordLink } from "@/components/CivicRecordLink";
import { PageMeta } from "@/components/seo/PageMeta";
import {
  ALBO_ARCHIVED_DOCUMENTS_BY_ID,
  ALBO_PUBLIC_RUN_ITEMS,
} from "@/data/alboPublicRun";
import { REVIEWED_DECISIONS } from "@/data/delibereRecenti";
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
  relatedPublications,
  sessionsOf,
  themeName,
  themeOf,
  topicOf,
  type AlboRecord,
} from "@/lib/alboRegister";
import "@/components/layout/civicDirectory.css";
import "@/components/acts/acts.css";

const longDate = (day: string) =>
  new Intl.DateTimeFormat("it-IT", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));

/** Le sedute pesano: si caricano solo per una convocazione. */
function useSessions(record: AlboRecord) {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    if (familyOf(record) !== "convocazioni_istituzionali") return;
    let live = true;
    void import("@/data/councilSessionV0Reviewed").then((module) => {
      if (live)
        setIds(
          sessionsOf(
            record,
            module.councilSessionV0ReviewedRecords.map(({ id }) => id),
          ),
        );
    });
    return () => {
      live = false;
    };
  }, [record]);
  return ids;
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
  const title = REVIEWED_DECISIONS.get(id) ?? publicationTitle(record);
  const topic = topicOf(record);
  const theme = themeOf(record);
  const official = officialRecordHref(record);
  const related = relatedPublications(record);
  const sessions = useSessions(record);
  const links = [
    ...sessions.map((session) => ({
      href: `/convocazioni/${session}`,
      label: "La seduta",
      detail: longDate(/\d{4}-\d\d-\d\d$/.exec(session)?.[0] ?? record.start),
    })),
    ...publicationLinks(record),
  ];
  const act = record.act
    ? `${kindName(record)} n. ${record.act.number} del ${longDate(record.act.date)}`
    : kindName(record);
  const facts: [string, ReactNode][] = [
    ["Atto", act !== title && act],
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
    ["Ufficio", officeName(record)],
    [
      "Tema",
      theme && (
        <Link href={`/albo/?tema=${theme}`}>{themeName(theme)}</Link>
      ),
    ],
  ];

  return (
    <div className="civic-wrap civic-directory acts-page">
      <PageMeta
        title={`${title} · Albo ${record.number}`}
        description={`${kindName(record)} pubblicata all’Albo Pretorio di Lamezia Terme il ${longDate(record.start)}.`}
        path={publicationHref(record)}
        noIndex
      />
      <Link className="acts-back" href={search ? "/albo/?" + search : "/albo/"}>
        <ArrowLeft aria-hidden="true" /> Albo Pretorio
      </Link>
      <header className="acts-head">
        <PublicationIcon record={record} />
        <h1 className="civic-title">{title}</h1>
      </header>

      {subject ? <p className="acts-subject">{subject}</p> : null}
      {isPersonal(record) ? (
        <p className="acts-subject">
          Può riguardare una persona: qui restano solo il tipo e la data.
        </p>
      ) : null}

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

      {isPersonal(record) ? null : (
        <div className="acts-read">
          {official ? (
            <a href={official} target="_blank" rel="noreferrer noopener">
              Leggi l’atto sul sito del Comune{" "}
              <ExternalLink aria-hidden="true" />
            </a>
          ) : null}
          {pdf ? (
            <a href={pdf.platform_path} target="_blank" rel="noreferrer noopener">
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

      {links.length > 0 ? (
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
      ) : null}

      {related.length > 0 && topic ? (
        <section aria-labelledby="albo-argomento">
          <h2 id="albo-argomento">Altri atti: {topic.nome.toLowerCase()}</h2>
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
