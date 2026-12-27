import type { ReactNode } from "react";
import { atlases } from "./editions";

type Atlas = (typeof atlases)[keyof typeof atlases];

const mobility = [atlases.mobility, atlases.bike, atlases.roads];
const civic = [atlases.themes, atlases.elections];
// New territorial views remain visible by default, including those sharing a route.
const territory = Object.values(atlases).filter(
  (item) => !mobility.includes(item) && !civic.includes(item),
);

const groups = [
  { title: "Territorio e ambiente", items: territory },
  { title: "Mobilità e sicurezza", items: mobility },
  { title: "Atti ed elezioni", items: civic },
];

export function AtlasGroups({
  children,
}: {
  children: (item: Atlas) => ReactNode;
}) {
  return groups.map(({ title, items }) => (
    <div key={title} role="group" aria-label={title} className="atlas-group">
      <div className="atlas-group-title" aria-hidden="true">
        {title}
      </div>
      {items.map(children)}
    </div>
  ));
}
