import { Link } from "wouter";
import { ArrowRight } from "lucide-react";

type CivicMonitorReturnProps = {
  percorso?: "riuso" | "contratto";
};

const link =
  "inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline";

export function CivicMonitorReturn({ percorso }: CivicMonitorReturnProps) {
  return (
    <nav aria-label="Monitor civico" className="mt-4 flex flex-wrap gap-x-5">
      {percorso && (
        <Link className={link} href={"/presidi?vista=schede&percorso=" + percorso}>
          {percorso === "riuso"
            ? "Segui le verifiche sul riuso"
            : "Segui i controlli sull’appalto"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
      <Link className={link} href="/monitoraggio">
        Monitor civico
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </nav>
  );
}
