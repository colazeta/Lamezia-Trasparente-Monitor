import type { ReactNode } from "react";
import { Link } from "wouter";
import { ExternalLink, ArrowUpRight } from "lucide-react";
import { SourceLink } from "@/components/civic/SourceLink";
import { withPublicBasePath } from "@/lib/publicBasePath";
export const data = (giorno: string) =>
  giorno
    ? new Date(giorno + "T00:00:00Z").toLocaleDateString("it-IT", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "Data non indicata";
export function Fonte({ url, children }: { url: string; children: ReactNode }) {
  if (url.startsWith("/data/"))
    return (
      <a
        href={withPublicBasePath(url as `/${string}`)}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children} <ExternalLink size={13} />
      </a>
    );
  if (/^\/(?!\/)/.test(url))
    return (
      <Link href={url}>
        {children} <ArrowUpRight size={14} />
      </Link>
    );
  if (!/^https:\/\//.test(url)) return <span>{children}</span>;
  return (
    <SourceLink href={url} target="_blank" rel="noopener noreferrer">
      {children} <ExternalLink size={13} />
    </SourceLink>
  );
}
