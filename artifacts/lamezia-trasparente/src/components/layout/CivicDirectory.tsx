import type { ReactNode } from "react";
import { Link } from "wouter";
import "./civicDirectory.css";

type CivicDirectoryProps = {
  section: string;
  title: string;
  description: string;
  related: { href: string; label: string };
  children: ReactNode;
};

/** Shared heading and reading width for the three directories linked from home. */
export function CivicDirectory({
  section,
  title,
  description,
  related,
  children,
}: CivicDirectoryProps) {
  return (
    <div className="civic-wrap civic-directory">
      <header className="civic-directory-head">
        <div>
          <p className="civic-directory-section">{section}</p>
          <h1>{title}</h1>
          <p className="mt-2 max-w-3xl leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
        <Link
          href={related.href}
          className="inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-primary underline decoration-primary/35 underline-offset-4 hover:decoration-current"
        >
          {related.label}
        </Link>
      </header>
      {children}
    </div>
  );
}
