import {
  Building2,
  CalendarDays,
  Coins,
  FileText,
  GraduationCap,
  Hammer,
  HeartHandshake,
  Landmark,
  Leaf,
  Lock,
  Store,
  Ticket,
  TrafficCone,
  Users,
  type LucideIcon,
} from "lucide-react";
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
import "./publication.css";

const THEME_ICONS: Record<string, LucideIcon> = {
  mobilita_sicurezza: TrafficCone,
  territorio_edilizia: Building2,
  lavori_infrastrutture: Hammer,
  scuola_educazione: GraduationCap,
  welfare_salute: HeartHandshake,
  ambiente_energia: Leaf,
  cultura_sport_turismo: Ticket,
  bilancio_tributi: Coins,
  amministrazione_personale: Landmark,
  patrimonio_economia: Store,
  servizi_civici: Users,
};

export function PublicationIcon({ record }: { record: AlboRecord }) {
  const Icon = isPersonal(record)
    ? Lock
    : familyOf(record) === "convocazioni_istituzionali"
      ? CalendarDays
      : (THEME_ICONS[themeOf(record) ?? ""] ?? FileText);
  return (
    <span className="pub-icon" aria-hidden="true">
      <Icon />
    </span>
  );
}

const dayName = new Intl.DateTimeFormat("it-IT", {
  dateStyle: "long",
  timeZone: "UTC",
});

/** `sameTopic`: l’argomento è già nel titolo della lista, qui conta l’atto. */
export function PublicationRow({
  record,
  sameTopic = false,
}: {
  record: AlboRecord;
  sameTopic?: boolean;
}) {
  return (
    <li className="pub-row">
      <Link href={publicationHref(record)}>
        <PublicationIcon record={record} />
        <span>
          <strong>
            {sameTopic
              ? kindName(record) + (record.act ? ` n. ${record.act.number}` : "")
              : publicationTitle(record)}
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
