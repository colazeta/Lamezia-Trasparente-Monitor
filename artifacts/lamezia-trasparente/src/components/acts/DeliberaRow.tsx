import { Link } from "wouter";

import {
  deliberaDay,
  deliberaHref,
  deliberaName,
  NO_SUBJECT,
  type DeliberaListItem,
} from "@/lib/delibereView";
import { ThemeIcon } from "./ThemeIcon";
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
}: {
  item: DeliberaListItem;
  dated?: boolean;
}) {
  const day = deliberaDay(item);
  const known = item.subject !== NO_SUBJECT;
  const line = [
    known ? deliberaName(item) : "Oggetto non riportato",
    dated && day && dayMonth.format(new Date(day)),
    !dated && !item.actDate && day && "data di pubblicazione",
    item.origin === "citation" && "citata in un altro atto",
  ];
  return (
    <li className="acts-row" data-testid="delibera-card">
      <Link href={deliberaHref(item)}>
        <ThemeIcon theme={item.themeId} />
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
