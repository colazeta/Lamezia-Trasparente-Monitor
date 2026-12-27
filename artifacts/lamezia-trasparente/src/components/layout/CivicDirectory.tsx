import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { SectionCover, type CoverSection } from "./SectionCover";
import { findPlace } from "./navState";
import { Link, useLocation } from "wouter";
import "./civicDirectory.css";

type CivicDirectoryProps = {
  section: string;
  illustration?: CoverSection;
  title: string;
  description: string;
  related: { href: string; label: string };
  children: ReactNode;
};

/** Shared heading and reading width for the public directories. */
export function CivicDirectory({
  section,
  illustration,
  title,
  description,
  related,
  children,
}: CivicDirectoryProps) {
  const [path] = useLocation();
  const branch = findPlace(path)?.branch.slug;
  const cover: CoverSection =
    path.startsWith("/convocazioni") ? "sedute" :
    branch === "chi-governa" || branch === "mappe" || branch === "decisioni" ||
    branch === "partecipa" || branch === "dati" ? branch : "progetto";
  return (
    <div className="civic-wrap civic-directory">
      <SectionCover section={illustration ?? cover} title={title}>
        <span className="sr-only">{section}</span>
        <p>{description}</p>
        <Link href={related.href}>
          {related.label} <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </SectionCover>
      {children}
    </div>
  );
}
