import { Link } from "wouter";
import { Plus } from "lucide-react";
export function Participation({ current }: { current: boolean }) {
  return (
    <Link
      href="/segnalazioni"
      className="civic-participate"
      data-current={current || undefined}
      aria-label="Prepara una segnalazione"
    >
      <Plus size={18} strokeWidth={2.4} aria-hidden="true" />
      <span className="hidden min-[1120px]:inline">Segnala</span>
    </Link>
  );
}
