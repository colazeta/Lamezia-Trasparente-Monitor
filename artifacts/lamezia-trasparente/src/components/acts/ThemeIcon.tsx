import {
  Building2,
  Coins,
  FileText,
  GraduationCap,
  Hammer,
  HeartHandshake,
  Landmark,
  Leaf,
  Store,
  Ticket,
  TrafficCone,
  Users,
  type LucideIcon,
} from "lucide-react";
import "./acts.css";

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

/** Un’icona per tema, la stessa nell’Albo e nelle Delibere. */
export function ThemeIcon({
  theme,
  icon,
}: {
  theme?: string | null;
  icon?: LucideIcon;
}) {
  const Icon = icon ?? THEME_ICONS[theme ?? ""] ?? FileText;
  return (
    <span className="acts-icon" aria-hidden="true">
      <Icon />
    </span>
  );
}
