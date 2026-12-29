import { Link, useLocation } from "wouter";
import { Search } from "lucide-react";
import { PageMeta } from "@/components/seo/PageMeta";
import { openCivicSearch } from "@/components/search/searchLauncher";
import { LumeraSpenta } from "@/components/spenta/LumeraSpenta";
import { nearestPage } from "@/lib/nearestPage";

export default function NotFound() {
  const [path] = useLocation();
  const near = nearestPage(path);
  return (
    <>
      <PageMeta
        title="Pagina non trovata"
        description="Usa la ricerca o la mappa del sito per ritrovare la pagina."
        noIndex
      />
      <LumeraSpenta title="Pagina non trovata">
        <p>
          {near ? (
            <>
              Forse cercavi <Link href={near.href}>{near.label}</Link>.
            </>
          ) : (
            "L’indirizzo è cambiato o contiene un errore."
          )}
        </p>
        <div className="sp-actions">
          <button type="button" className="sp-main" onClick={() => openCivicSearch("")}>
            <Search size={18} aria-hidden="true" /> Cerca nel sito
          </button>
          <Link href="/guida">Mappa del sito</Link>
          <Link href="/">Torna alla home</Link>
        </div>
      </LumeraSpenta>
    </>
  );
}
