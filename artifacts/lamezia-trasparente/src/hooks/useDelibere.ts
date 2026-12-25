import { useMemo } from "react";

import { canonicalDelibereArchiveData } from "@/data/delibereArchive";
import { delibereRecenti } from "@/data/delibereRecenti";
import { useCanonicalCivicSnapshot } from "@/hooks/useCanonicalCivicSnapshot";
import { mergeDelibere } from "@/lib/delibereView";

/** Tutte le delibere conosciute, dalla più recente. */
export function useDelibere() {
  const { snapshot } = useCanonicalCivicSnapshot();
  return useMemo(() => {
    const { items, summary } = canonicalDelibereArchiveData(
      snapshot.alboArchive,
    );
    return { items: mergeDelibere(items, [], delibereRecenti), summary };
  }, [snapshot.alboArchive]);
}
