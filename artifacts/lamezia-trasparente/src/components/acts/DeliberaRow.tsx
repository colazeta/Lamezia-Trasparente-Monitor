import { Link } from "wouter";

import {
  deliberaDay,
  deliberaHref,
  deliberaName,
  NO_SUBJECT,
  type DeliberaListItem,
} from "@/lib/delibereView";
import "./acts.css";

const dayMonth = new Intl.DateTimeFormat("it-IT", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

/** `dated`: fuori dagli elenchi per giorno la data va nella riga. */
export function DeliberaRow({
  item,
  dated = false,
  register = false,
  returnSearch,
}: {
  item: DeliberaListItem;
  dated?: boolean;
  register?: boolean;
  returnSearch?: string;
}) {
  const day = deliberaDay(item);
  const known = item.subject !== NO_SUBJECT;
  const line = [
    known ? deliberaName(item) : "Oggetto non riportato",
    dated && day && dayMonth.format(new Date(day)),
    !dated && !item.actDate && day && "data di pubblicazione",
    item.origin === "citation" && "citata in un altro atto",
  ];
  if (register)
    return (
      <li
        className="acts-row decision-entry"
        data-testid="delibera-card"
        data-organ={item.organ}
      >
        <Link
          href={deliberaHref(item)}
          state={{ decisionsSearch: returnSearch }}
        >
          <span className="decision-act">
            {item.organ === "giunta"
              ? "Giunta"
              : item.organ === "consiglio"
                ? "Consiglio"
                : "Delibera"}
            {item.actNumber && <b>n. {item.actNumber}</b>}
          </span>
          <div>
            <strong>{known ? item.subject : "Oggetto non riportato"}</strong>
            {item.themeLabel && <small>{item.themeLabel}</small>}
            {!item.actDate && day && <small>data di pubblicazione</small>}
            {item.origin === "citation" && (
              <small>Citata in un altro atto</small>
            )}
          </div>
        </Link>
      </li>
    );
  return (
    <li className="acts-row" data-testid="delibera-card">
      <Link href={deliberaHref(item)}>
        <span>
          <strong className="line-clamp-3">
            {known ? item.subject : deliberaName(item)}
          </strong>
          <small>{line.filter(Boolean).join(" · ")}</small>
        </span>
      </Link>
    </li>
  );
}
