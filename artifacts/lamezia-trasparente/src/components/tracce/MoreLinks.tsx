import { BookOpen, CalendarDays, Landmark, Languages } from "lucide-react";
import { Link } from "wouter";
import type { Related } from "@/data/tracce";

const kinds = {
  leggenda: ["Leggenda", BookOpen],
  calendario: ["Calendario", CalendarDays],
  vocabolario: ["Vocabolario", Languages],
  comune: ["Oggi", Landmark],
} as const;

/** Links to the other sections of the site that tell of the same subject. */
export function MoreLinks({ items }: { items: Related[] }) {
  return items.map((item) => {
    const [name, Icon] = kinds[item.kind];
    return (
      <Link className="tr-more" key={item.href} href={item.href}>
        <Icon size={16} aria-hidden="true" />
        <span>
          {name} · {item.label}
        </span>
      </Link>
    );
  });
}
