import { ListSkeleton } from "@/components/layout/LoadingSkeleton";

export function Waiting({ state }: { state: "loading" | "error" }) {
  return state === "loading"
    ? <ListSkeleton label="Caricamento dei dati…" />
    : <p role="status" className="text-sm text-muted-foreground">
        Il file non si è aperto. Puoi scaricarlo dai pulsanti in alto.
      </p>;
}
