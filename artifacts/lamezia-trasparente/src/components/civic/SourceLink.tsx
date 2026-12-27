import type { AnchorHTMLAttributes } from "react";

import { isClosedAlboAct } from "@/lib/scadenze";

type SourceLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  now?: Date;
};

/**
 * Collegamento a una fonte. Un atto non più pubblicato all’Albo resta citato
 * con il suo riferimento, senza un link che porta a un errore.
 */
export function SourceLink({ href, now, children, ...anchor }: SourceLinkProps) {
  if (!isClosedAlboAct(href, now)) {
    return (
      <a href={href} {...anchor}>
        {children}
      </a>
    );
  }
  return (
    <span className="source-closed">
      {children} <small>pubblicazione conclusa</small>
    </span>
  );
}
