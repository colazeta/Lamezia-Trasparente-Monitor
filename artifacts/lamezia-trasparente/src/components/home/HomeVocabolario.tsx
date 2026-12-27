import { ArrowRight, Quote } from "lucide-react";
import { Link } from "wouter";
import vocabolario from "@/assets/vocabolario.webp";
import { Reveal } from "./motion/reveal";

/** The dictionary of Nicastro and Sambiase, with a word that changes. */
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
          <span>Come si dice «alto» a Nicastro e a Sambiase?</span>
          <span className="home-words">
            <span>
              <small>Nicastro</small> <b>atu</b>
            </span>{" "}
            <span>
              <small>Sambiase</small>{" "}
              <b>
                <span className="sr-only">autu</span>
                <span aria-hidden="true">
                  a<i>u</i>
                  <i>tu</i>
                </span>
              </b>
            </span>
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
