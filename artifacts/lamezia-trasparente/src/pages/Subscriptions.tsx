import { useState } from "react";
import { useRequestSubscriptionsLink } from "@workspace/api-client-react";
import { toast } from "sonner";
import { ArrowRight, Mail, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { CivicDirectory } from "@/components/layout/CivicDirectory";
import { apiFetch } from "@/lib/apiBaseUrl";
import "./servicePaths.css";

// The static worker explicitly identifies itself. A temporary health-check
// failure on the live service must not prevent a user from requesting a link.
async function isStaticSite(signal: AbortSignal) {
  const response = await apiFetch("/api/healthz", { signal });
  if (
    response.ok &&
    response.headers.get("content-type")?.includes("text/html")
  )
    return true;
  if (response.status !== 503) return false;
  const body: unknown = await response.json();
  return (
    !!body &&
    typeof body === "object" &&
    "scope" in body &&
    body.scope === "static-frontend"
  );
}

export function Subscriptions() {
  const { data: staticSite, isLoading } = useQuery({
    queryKey: ["subscriptions", "static-site"],
    queryFn: ({ signal }) => isStaticSite(signal),
    retry: false,
  });
  const requestLink = useRequestSubscriptionsLink();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error("Email non valida", {
        description: "Inserisci un indirizzo email corretto.",
      });
      return;
    }
    requestLink.mutate(
      { data: { email: value } },
      {
        onSuccess: (res) => {
          if (typeof res?.message !== "string") {
            toast.error("Impossibile confermare la richiesta. Riprova.");
            return;
          }
          setSent(true);
          toast.success("Richiesta inviata", { description: res.message });
        },
        onError: () => {
          toast.error("Errore", {
            description:
              "Non è stato possibile completare la richiesta. Riprova.",
          });
        },
      },
    );
  };

  return (
    <CivicDirectory
      section="Resta informato"
      title="Centro iscrizioni"
      description={
        staticSite
          ? "Segui le novità del Comune anche senza registrarti."
          : "Gestisci gli aggiornamenti via email sui temi che segui."
      }
      related={{ label: "Mappa del sito", href: "/guida" }}
    >
      {sent ? (
        <div className="max-w-xl space-y-4">
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <CheckCircle2 className="text-success" aria-hidden="true" />
            Controlla la tua casella
          </h2>
          <p role="status">
            Se l'indirizzo ha iscrizioni attive, riceverai un'email con il link
            per gestirle. Controlla anche la cartella spam.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setSent(false);
              setEmail("");
            }}
          >
            Usa un altro indirizzo
          </Button>
        </div>
      ) : isLoading ? (
        <p role="status">Verifica del servizio email…</p>
      ) : staticSite ? (
        <>
          <p role="status" className="mb-4 text-muted-foreground">
            La gestione delle iscrizioni via email non è disponibile in questa
            versione del sito.
          </p>
          <nav className="service-paths" aria-label="Aggiornamenti senza email">
            <Link href="/convocazioni">
              <strong>Consulta le sedute del Consiglio</strong>
              <span>Calendario</span>
              <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <Link href="/albo/">
              <strong>Leggi gli atti pubblicati</strong>
              <span>Albo pretorio</span>
              <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <a href="/api/feeds/contratti.xml">
              <strong>Segui gli appalti con un lettore RSS</strong>
              <span>Feed dei contratti (XML)</span>
              <ArrowRight size={19} aria-hidden="true" />
            </a>
          </nav>
        </>
      ) : (
        <form onSubmit={handleSubmit} className="max-w-xl space-y-4">
          <p>
            Inserisci la tua email per ricevere un link sicuro e modificare le
            tue iscrizioni.
          </p>
          <label htmlFor="subscription-email" className="block font-semibold">
            Indirizzo email
          </label>
          <Input
            id="subscription-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="latua@email.it"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button
            type="submit"
            size="lg"
            className="gap-2 h-12 text-base"
            disabled={requestLink.isPending}
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            {requestLink.isPending ? "Invio in corso…" : "Inviami il link"}
          </Button>
        </form>
      )}
    </CivicDirectory>
  );
}
