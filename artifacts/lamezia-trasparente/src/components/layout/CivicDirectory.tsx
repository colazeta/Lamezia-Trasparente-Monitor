import { ArrowRight } from "lucide-react";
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
          <p className="sr-only">{section}</p>
          <h1 className="civic-title">{title}</h1>
          <p className="civic-intro-text">
            {description}
          </p>
        </div>
        <Link
          href={related.href}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline underline-offset-4"
        >
          {related.label} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </header>
      {children}
    </div>
  );
}
