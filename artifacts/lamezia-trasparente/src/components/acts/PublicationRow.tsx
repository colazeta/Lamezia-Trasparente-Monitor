import { CalendarDays, Lock } from "lucide-react";
import { Link } from "wouter";

import {
  familyOf,
  isPersonal,
  kindName,
  officeName,
  publicationHref,
  publicationLine,
  publicationTitle,
  themeOf,
  type AlboRecord,
} from "@/lib/alboRegister";
import { ThemeIcon } from "./ThemeIcon";
import "./acts.css";

export function PublicationIcon({ record }: { record: AlboRecord }) {
  return (
    <ThemeIcon
      theme={themeOf(record)}
      icon={
        isPersonal(record)
          ? Lock
          : familyOf(record) === "convocazioni_istituzionali"
            ? CalendarDays
            : undefined
      }
    />
  );
}

const dayName = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long",
  timeZone: "UTC",
});

/** `sameTopic`: l’argomento è già nel titolo della lista, qui conta l’atto. */
export function PublicationRow({
  record,
  register = false,
  sameTopic = false,
  returnSearch,
  returnId,
  title = publicationTitle(record),
}: {
  record: AlboRecord;
  register?: boolean;
  sameTopic?: boolean;
  returnSearch?: string;
  returnId?: string;
  /** Una sintesi controllata, quando c’è. */
  title?: string;
}) {
  if (register)
    return (
      <li className="acts-row register-entry">
        <Link
          href={publicationHref(record)}
          state={{ alboSearch: returnSearch, lumeraFrom: returnId }}
        >
          <span>
            {kindName(record)}
            <b>
              {record.act
                ? "n. " + record.act.number
                : "Pub. " + record.number.split("/").pop()}
            </b>
          </span>
          <span>
            <strong>
              {isPersonal(record) ? "Oggetto non pubblicato" : title}
            </strong>
            <small>
              {isPersonal(record)
                ? "Dati personali"
                : [officeName(record), record.cig && "CIG " + record.cig]
                    .filter(Boolean)
                    .join(" · ")}
            </small>
          </span>
        </Link>
      </li>
    );
  return (
    <li className="acts-row">
      <Link
        href={publicationHref(record)}
        state={returnSearch ? { alboSearch: returnSearch } : undefined}
      >
        <PublicationIcon record={record} />
        <span>
          <strong>
            {sameTopic
              ? kindName(record) +
                (record.act ? ` n. ${record.act.number}` : "")
              : title}
          </strong>
          <small>
            {sameTopic
              ? [
                  dayName.format(new Date(`${record.start}T00:00:00Z`)),
                  officeName(record),
                ]
                  .filter(Boolean)
                  .join(" · ")
              : publicationLine(record)}
          </small>
        </span>
      </Link>
    </li>
  );
}
