import {
  CalendarDays,
  Database,
  Feather,
  Gavel,
  HeartHandshake,
  Info,
  Landmark,
  Map,
  Scale,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import "./branches.css";

const symbols: Record<string, LucideIcon> = {
  oggi: CalendarDays,
  decisioni: Gavel,
  spesa: Wallet,
  "chi-governa": Landmark,
  mappe: Map,
  tradizioni: Feather,
  legalita: Scale,
  dati: Database,
  partecipa: HeartHandshake,
  progetto: Info,
};

export function DirectorySymbol({ branch }: { branch: string }) {
  const Icon = symbols[branch] ?? Info;
  return (
    <span className="directory-symbol" data-ramo={branch} aria-hidden="true">
      <Icon size={18} />
    </span>
  );
}
