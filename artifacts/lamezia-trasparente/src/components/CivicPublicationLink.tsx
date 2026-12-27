import { useCanonicalCivicSnapshot } from "@/hooks/useCanonicalCivicSnapshot";
import { CivicRecordLink } from "./CivicRecordLink";

// Older API detail routes can return records outside the public atlas edition.
// Never use a database key, a title match or a nearby date to infer identity.
export function CivicPublicationLink({
  publicId,
  title,
}: {
  publicId: string;
  title: string;
}) {
  const { snapshot } = useCanonicalCivicSnapshot();
  const recordId = snapshot.albo.items.some((item) => item.id === publicId)
    ? `albo:${publicId}`
    : snapshot.alboArchive.items.some((item) => item.public_id === publicId)
      ? `delibera:${publicId}`
      : null;
  return recordId ? <CivicRecordLink recordId={recordId} title={title} /> : null;
}
