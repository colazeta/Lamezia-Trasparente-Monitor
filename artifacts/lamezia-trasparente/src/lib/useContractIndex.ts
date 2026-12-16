import { configuredApiBaseUrl } from "./apiBaseUrl";
import { withPublicBasePath } from "./publicBasePath";
import { useEffect, useState } from "react";
import {
  CONTRACT_INDEX_PATH,
  CONTRACT_NEWS_PATH,
  type ContractIndex,
} from "./contractIndex";

// The home fetches only three entries, without the national source files or dossiers.
export function useContractIndex<K extends keyof ContractIndex>(kind: K) {
  const [data, setData] = useState<ContractIndex[K]>();
  useEffect(() => {
    // External servers own their record IDs, dates and amounts.
    if (kind === "register" && configuredApiBaseUrl) return;
    const controller = new AbortController();
    const path = kind === "news" ? CONTRACT_NEWS_PATH : CONTRACT_INDEX_PATH;
    void fetch(withPublicBasePath(`/${path}`), {
      signal: controller.signal,
      cache: "no-cache",
    })
      .then(async (response) => {
        if (!response.ok) return;
        const value = await response.json();
        if (controller.signal.aborted) return;
        if (kind === "news" ? Array.isArray(value?.latest) : !!value?.refs)
          setData(value);
      })
      .catch(() => {
        /* Keep the main register and navigation available. */
      });
    return () => controller.abort();
  }, [kind]);
  return data;
}
