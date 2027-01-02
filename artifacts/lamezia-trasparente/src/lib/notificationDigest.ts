import {
  ALBO_RECORDS,
  isPersonal,
  publicationHref,
  familyOf,
} from "./alboRegister";
import { publicPublicationTitle } from "./alboPublicTitles";
import type { ContractIndex } from "./contractIndex";
import type { StaticContractsDataset } from "./staticContractsDataset";

export function notificationDigest(
  index: ContractIndex,
  data: StaticContractsDataset,
  titles?: ReadonlyMap<string, string>,
) {
  const acts = ALBO_RECORDS.filter((a) => !isPersonal(a)).map((a) => ({
    date: a.start,
    end: a.end,
    url: publicationHref(a),
    title: [publicPublicationTitle(a, titles), a.number].join(" · "),
    kind: familyOf(a) === "deliberazioni" ? "delibere" : "albo",
  }));
  const contracts = data.contracts.flatMap((c) => {
    const ref = c.cig ? index.register.refs[c.cig] : undefined;
    return ref?.day
      ? [
          {
            date: ref.day,
            url: "/contratti/" + c.id,
            title: ref.title || c.title,
            kind: "contratti",
          },
        ]
      : [];
  });
  const recent = <T extends { date: string }>(rows: T[]) =>
    rows.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 500);
  return [...recent(acts), ...recent(contracts)];
}
