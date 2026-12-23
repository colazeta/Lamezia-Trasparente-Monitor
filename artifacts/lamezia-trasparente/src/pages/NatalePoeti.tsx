import { ArrowRight } from "lucide-react";
import { poeti } from "@/data/natale";
import { poems } from "@/data/poesie";

const localPoems = poeti.flatMap((id) => poems.filter((p) => p.id === id));

/** A parte perché la raccolta di poesie porta con sé l’intero Vocabolario. */
export default function NatalePoeti() {
  return (
    <ul className="na-poets">
      {localPoems.map((poem) => (
        <li key={poem.id}>
          <blockquote cite={poem.url} lang="it-x-lametino">
            {poem.excerpt}
          </blockquote>
          <p>
            <cite>{poem.title}</cite>
            {poem.author}
          </p>
          <a className="na-link" href={"/poesie/?testo=" + poem.id}>
            Apri la scheda<span className="sr-only"> di {poem.title}</span>{" "}
            <ArrowRight size={15} aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}
