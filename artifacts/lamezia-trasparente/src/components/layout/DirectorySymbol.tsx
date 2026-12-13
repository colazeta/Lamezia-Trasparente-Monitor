import {
  Compass,
  Database,
  FileText,
  HeartHandshake,
  Landmark,
  Map,
  Wallet,
  type LucideIcon,
} from "lucide-react";

const symbols: Record<string, LucideIcon> = {
  "Spesa e progetti": Wallet,
  Decisioni: FileText,
  "Dati e fonti": Database,
  "Comune e risultati": Landmark,
  "Territorio e legalità": Map,
  Partecipa: HeartHandshake,
};

export function DirectorySymbol({ label }: { label: string }) {
  const Icon = symbols[label] ?? Compass;
  return (
    <span className="directory-symbol" data-topic={label} aria-hidden="true">
      <Icon size={18} />
    </span>
  );
}
