import { useHistoryState } from "wouter/use-browser-location";
import "./delibereRegistro.css";
import { ArrowLeft, ArrowRight, ExternalLink, FileText } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link, useRoute } from "wouter";

import { DeliberaRow } from "@/components/acts/DeliberaRow";
import { Plus } from "lucide-react";
import "./decisionStory.css";

import { PageMeta } from "@/components/seo/PageMeta";
import { ALBO_VERIFICATION_LABELS } from "@/data/alboStatus";
import { elencoArticoli, normeCambiateDa } from "@/data/norme";
import { decisionOf } from "@/data/sessionVotes";
import { VoteResult } from "@/components/launch/SessionVotes";
import { useDelibere } from "@/hooks/useDelibere";
import {
  findPublication,
  officeName,
  publicationHref,
} from "@/lib/alboRegister";
import {
  deliberaDay,
  deliberaHref,
  deliberaName,
  NO_SUBJECT,
  type DeliberaListItem,
} from "@/lib/delibereView";
import { isCurrent } from "@/lib/scadenze";
import "@/components/acts/acts.css";
import "@/components/layout/civicDirectory.css";
import { SectionCover } from "@/components/layout/SectionCover";

const LONG_SUBJECT = 60;
const RELATED = 5;

const longDate = (day: string) =>
  new Intl.DateTimeFormat("it-IT", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(day));

/** La seduta del Consiglio in quel giorno. I dati pesano: arrivano dopo. */
function useCouncilSession(item: DeliberaListItem) {
  const [id, setId] = useState<string>();
  const day = item.organ === "consiglio" ? item.actDate?.slice(0, 10) : null;
  useEffect(() => {
    if (!day) return;
    let live = true;
    void import("@/data/councilSessionV0Reviewed").then((module) => {
      if (live)
        setId(
          module.councilSessionV0ReviewedRecords.find((session) =>
            session.id.endsWith(`-consiglio-comunale-${day}`),
          )?.id,
        );
    });
    return () => {
      live = false;
    };
  }, [day]);
  return id;
}

/** `/delibere/:id`: una decisione, con ciò che la collega al resto del sito. */
export function DeliberaDetail() {
  const search = useHistoryState<{ decisionsSearch?: string } | null>()
    ?.decisionsSearch;
  const [, params] = useRoute("/delibere/:id");
  const { items } = useDelibere();
  const item = items.find(({ publicId }) => publicId === params?.id);
  const back = (
    <Link
      className="acts-back"
      href={search ? "/delibere?" + search : "/delibere"}
    >
      <ArrowLeft aria-hidden="true" /> Delibere
    </Link>
  );
  return (
    <div className="civic-wrap civic-directory acts-page decision-sheet decision-story">
      {item ? (
        <Delibera key={item.publicId} item={item} items={items} back={back} />
      ) : (
        <>
          {back}
          <PageMeta
            title="Delibera non trovata"
            description="Questa delibera non è nell’archivio."
            path="/delibere"
            noIndex
          />
          <h1 className="civic-title">Delibera non trovata</h1>
          <p className="civic-intro-text">
            Non è nel nostro archivio, che è parziale.
          </p>
        </>
      )}
    </div>
  );
}

function Delibera({
  item,
  items,
  back,
}: {
  back: ReactNode;
  item: DeliberaListItem;
  items: readonly DeliberaListItem[];
}) {
  const name = deliberaName(item);
  const known = item.subject !== NO_SUBJECT;
  const long = item.subject.length > LONG_SUBJECT;
  // Keep the whole approved subject unless an editorial split is unambiguous.
  const reviewed =
    item.origin === "jcitygov" &&
    item.publicVisibility !== "metadata_only" &&
    known;
  const split = reviewed ? /^([^:]{4,48}):\s+(.+)$/.exec(item.subject) : null;
  const title = split?.[1] ?? (known && !long ? item.subject : name);
  const last = title.lastIndexOf(" ");
  const twoTones = last > 0 && title !== name && title.length < 52;
  const canile =
    reviewed &&
    item.publicId === "albo-2026-4287" &&
    item.subject ===
      "Canile comunale: scelta la gestione in house della Lamezia Multiservizi";
  const day = item.actDate?.slice(0, 10) ?? item.publicationStart?.slice(0, 10);
  const record = findPublication(item.publicId);
  const session = useCouncilSession(item);
  const vote = decisionOf(item.publicId);
  const citation = item.origin === "citation";
  const provision = item.origin === "trasparenza";
  const published = item.publicationStart?.slice(0, 10);
  const official =
    item.sourceUrl &&
    (!item.publicationEnd || isCurrent({ until: item.publicationEnd }))
      ? item.sourceUrl
      : null;
  const related = items
    .filter(
      (other) =>
        item.themeId &&
        other.themeId === item.themeId &&
        other.publicId !== item.publicId,
    )
    .slice(0, RELATED);

  const facts: [string, ReactNode][] = [
    ["Data dell’atto", item.actDate && longDate(item.actDate.slice(0, 10))],
    [
      provision ? "Nel registro dal" : "Pubblicata il",
      published && longDate(published),
    ],
    ["Numero all’Albo", item.publicationNumber],
    ["Ufficio", record && officeName(record)],
  ];
  const links = [
    ...normeCambiateDa(item).map(({ norma, titolo, versione, articoli }) => ({
      href: `/regolamenti/${norma}${versione ? `?a=${versione}` : ""}`,
      label: `Cambia il ${titolo}`,
      detail: articoli.length > 0 ? elencoArticoli(articoli) : "Regolamento",
    })),
    ...(session
      ? [
          {
            href: `/convocazioni/${session}`,
            label: "La seduta del Consiglio",
            detail: longDate(deliberaDay(item)!),
          },
        ]
      : []),
    ...(record
      ? [
          {
            href: publicationHref(record),
            label: "La pubblicazione all’Albo",
            detail: `Numero ${record.number}`,
          },
        ]
      : []),
  ];

  return (
    <>
      <PageMeta
        title={title}
        description={`${name}, Comune di Lamezia Terme.`}
        path={deliberaHref(item)}
        noIndex
      />
      <SectionCover
        section="delibere"
        back={back}
        kicker={title !== name && name}
        title={twoTones ? title.slice(0, last) : title}
        accent={twoTones ? title.slice(last + 1) : undefined}
      />
      <div className="decision-body">
        <div className="decision-lead">
          {day && (
            <time dateTime={day}>
              {!item.actDate && "Pubblicazione · "}
              {longDate(day)}
            </time>
          )}
          {canile ? (
            <p>
              La Giunta ha scelto la gestione in house del canile comunale
              tramite <b>Lamezia Multiservizi</b>.
            </p>
          ) : split ? (
            <p>{split[2].charAt(0).toUpperCase() + split[2].slice(1)}</p>
          ) : long ? (
            <p>{item.subject}</p>
          ) : null}
          {citation ? (
            <p className="decision-note">
              La conosciamo perché un altro atto la cita. Non sappiamo quando è
              stata pubblicata.
            </p>
          ) : item.publicVisibility === "metadata_only" ? (
            <p className="decision-note">
              {known
                ? "Per ora c’è solo l’argomento. Che cosa decide si legge nell’atto."
                : "Conosciamo solo numero e data. L’oggetto si legge nell’atto."}
            </p>
          ) : null}

          <div className="acts-read">
            {item.archivedDocumentPath ? (
              <a
                href={item.archivedDocumentPath}
                target="_blank"
                rel="noreferrer noopener"
              >
                Leggi la delibera, PDF <FileText aria-hidden="true" />
              </a>
            ) : null}
            {official ? (
              <a href={official} target="_blank" rel="noreferrer noopener">
                {provision
                  ? "Registro ufficiale"
                  : citation
                    ? official.endsWith(".pdf")
                      ? "Documento che la cita, PDF"
                      : "Registro dei provvedimenti"
                    : "Leggi l’atto sul sito del Comune"}{" "}
                <ExternalLink aria-hidden="true" />
              </a>
            ) : null}
            {!official && !item.archivedDocumentPath ? (
              <>
                <p>
                  Il testo non è disponibile qui. Si può chiedere al Comune.
                </p>
                <Link href="/accesso-civico">
                  Chiedi il documento <ArrowRight aria-hidden="true" />
                </Link>
              </>
            ) : null}
          </div>
          {vote && (
            <section
              id="votazioni"
              className="sv-vote scroll-mt-36"
              aria-labelledby="delibera-voto"
            >
              <h2 id="delibera-voto">Voto in Consiglio</h2>
              <VoteResult d={vote} />
            </section>
          )}
        </div>
        <div className="decision-side">
          <details className="decision-data">
            <summary>
              Dati dell’atto
              <Plus aria-hidden="true" />
            </summary>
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
          </details>
          <section aria-labelledby="delibera-collegati">
            <h2 id="delibera-collegati">Collegamenti</h2>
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
              {item.themeId && (
                <li>
                  <Link
                    href={"/delibere?tema=" + encodeURIComponent(item.themeId)}
                    aria-label={item.themeLabel ?? "Delibere sullo stesso tema"}
                  >
                    <span>
                      <strong>Delibere sullo stesso tema</strong>
                      <small>{item.themeLabel}</small>
                    </span>
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </li>
              )}
              <li>
                <Link
                  href={
                    "/temi?rif=" +
                    encodeURIComponent("delibera:" + item.publicId)
                  }
                >
                  <span>
                    <strong>Atlante civico</strong>
                    <small>Temi e luoghi collegati</small>
                  </span>
                  <ArrowRight aria-hidden="true" />
                </Link>
              </li>
            </ul>
          </section>
        </div>
      </div>
      {related.length > 0 ? (
        <section aria-labelledby="delibera-tema">
          <h2 id="delibera-tema">Sullo stesso tema</h2>
          <ul>
            {related.map((other) => (
              <DeliberaRow key={other.publicId} item={other} dated />
            ))}
          </ul>
          <Link className="acts-back" href={`/delibere?tema=${item.themeId}`}>
            Vedi tutte <ArrowRight aria-hidden="true" />
          </Link>
        </section>
      ) : null}

      <details className="acts-method">
        <summary>Da dove vengono questi dati</summary>
        <p>Codice nel sito: {item.publicId}</p>
        {item.verificationStatus ? (
          <p>{ALBO_VERIFICATION_LABELS[item.verificationStatus]}.</p>
        ) : null}
        {item.publicVisibility === "publishable_with_minimisation" ? (
          <p>I dati personali sono ridotti.</p>
        ) : null}
        {item.lastObservedAt ? (
          <p>
            {citation
              ? "Citazione verificata il"
              : provision
                ? "Vista nel registro il"
                : "Vista all’Albo il"}{" "}
            {longDate(item.lastObservedAt.slice(0, 10))}.
          </p>
        ) : null}
      </details>
    </>
  );
}
