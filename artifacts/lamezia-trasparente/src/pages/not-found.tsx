import { Link } from "wouter";
import { PageMeta } from "@/components/seo/PageMeta";
import { Map, Search } from "lucide-react";
import { openCivicSearch } from "@/components/search/searchLauncher";

export default function NotFound() {
  return (
    <div className="civic-wrap py-16">
      <PageMeta
        title="Pagina non trovata"
        description="Usa la ricerca o la mappa del sito per ritrovare la pagina."
      />
      <p className="mb-3 text-sm font-medium text-muted-foreground">
        Errore 404
      </p>
      <h1 className="civic-title">Pagina non trovata</h1>
      <p className="civic-intro-text">
        Il collegamento potrebbe essere cambiato. Puoi cercare un documento o
        sfogliare le sezioni del sito.
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-2 font-medium text-primary">
        <Link
          href="/guida"
          className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-primary px-4 text-primary-foreground"
        >
          <Map size={18} aria-hidden="true" /> Mappa del sito
        </Link>
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 hover:underline"
          onClick={() => openCivicSearch("")}
        >
          <Search size={18} aria-hidden="true" /> Cerca nel sito
        </button>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center hover:underline"
        >
          Torna alla home
        </Link>
      </div>
    </div>
  );
}
