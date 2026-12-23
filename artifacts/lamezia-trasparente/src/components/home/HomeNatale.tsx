import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import skyline from "@/assets/natale-banner.webp";
import { isChristmasSeason } from "@/lib/christmasSeason";
import "./homeNatale.css";

/** Rimando stagionale alla sezione Natale, dall’Immacolata all’Epifania. */
export function HomeNatale({ now = new Date() }: { now?: Date }) {
  if (!isChristmasSeason(now)) return null;
  return (
    <Link className="home-natale" href="/natale">
      <img
        src={skyline}
        width={850}
        height={430}
        alt=""
        loading="lazy"
        decoding="async"
      />
      <span>
        <strong>
          Natale <em>lametino</em>
        </strong>{" "}
        <span>Le&nbsp;feste, i&nbsp;cibi, i&nbsp;canti e una&nbsp;poesia</span>
      </span>
      <ArrowRight size={22} aria-hidden="true" />
    </Link>
  );
}
