import { ArrowRight, Quote } from "lucide-react";
import { Link } from "wouter";
import vocabolario from "@/assets/vocabolario.webp";
import { Reveal } from "./motion/reveal";

/** The dictionary, with one of its words. */
export function HomeVocabolario() {
  return (
    <Reveal
      as="nav"
      className="home-voc"
      aria-label="Lingua e tradizioni del Lametino"
    >
      <Link href="/vocabolario" className="home-dictionary">
        <span>
          <strong>Vocabolario <em>lametino</em></strong>
          <span className="home-words">
            <b>stiavuccu</b>
            <small>
              Il pranzo del bracciante, annodato in una tovaglietta e legato
              alla zappa.
            </small>
          </span>
        </span>
        <img width={1380} height={460} src={vocabolario} loading="lazy" alt="" />
      </Link>
      <div className="home-traditions">
        <Link href="/vocabolario?vista=proverbi">
          <Quote size={19} aria-hidden />
          <span>Proverbi e modi di dire</span>
          <ArrowRight size={17} aria-hidden />
        </Link>
      </div>
    </Reveal>
  );
}
