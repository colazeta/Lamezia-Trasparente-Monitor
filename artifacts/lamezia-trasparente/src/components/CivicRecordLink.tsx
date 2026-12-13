import { MapPinned } from "lucide-react";
import { Link } from "wouter";

/** Only pass a public, namespaced identifier. Never include the source text in the URL. */
export function CivicRecordLink({
  recordId,
  title,
}: {
  recordId: string;
  title: string;
}) {
  return (
    <Link
      href={`/temi?rif=${encodeURIComponent(recordId)}`}
      aria-label={`Temi e luoghi nell’atlante per ${title}`}
      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
    >
      <MapPinned size={16} aria-hidden="true" />
      Temi e luoghi
    </Link>
  );
}
