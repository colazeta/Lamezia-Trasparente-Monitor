import { Component, type ErrorInfo, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

const publicHomePath = import.meta.env.BASE_URL || "/";
const sessionsPath = `${publicHomePath.replace(/\/?$/, "/")}convocazioni/`;
const sessionsArchivePath = `${sessionsPath}#archivio-sedute`;

function isSessionDetail(pathname: string): boolean {
  return pathname.startsWith(sessionsPath) &&
    /^[^/]+\/?$/.test(pathname.slice(sessionsPath.length));
}

type PublicErrorBoundaryProps = {
  children: ReactNode;
};

type PublicErrorBoundaryState = {
  errorKind: "none" | "section" | "page-module";
};

export class PublicErrorBoundary extends Component<
  PublicErrorBoundaryProps,
  PublicErrorBoundaryState
> {
  state: PublicErrorBoundaryState = { errorKind: "none" };
  private failedPath = "";
  private updateNetwork = () => this.forceUpdate();

  private stopWatching() {
    window.removeEventListener("popstate", this.recoverOnTraversal);
    window.removeEventListener("online", this.updateNetwork);
    window.removeEventListener("offline", this.updateNetwork);
  }

  private recoverOnTraversal = () => {
    if (window.location.pathname + window.location.search === this.failedPath) return;
    this.stopWatching();
    this.setState({ errorKind: "none" });
  };

  componentWillUnmount() {
    this.stopWatching();
  }

  static getDerivedStateFromError(error: unknown): PublicErrorBoundaryState {
    // A cached page can request a versioned module that the new release no
    // longer serves. Preserve the current URL and let the visitor retry it.
    const failedModuleLoad =
      error instanceof Error &&
      /^(?:Failed to fetch dynamically imported module(?::|$)|error loading dynamically imported module(?::|$)|Importing a module script failed[.]?$)/i.test(error.message);
    return { errorKind: failedModuleLoad ? "page-module" : "section" };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // The failed lazy component is cached. A different history entry can still
    // render from memory, even without a connection or a full page reload.
    this.failedPath = window.location.pathname + window.location.search;
    window.addEventListener("popstate", this.recoverOnTraversal);
    window.addEventListener("online", this.updateNetwork);
    window.addEventListener("offline", this.updateNetwork);
    console.error("Public preview render error", error, errorInfo);
  }

  render() {
    if (this.state.errorKind !== "none") {
      const offline = typeof navigator !== "undefined" && navigator.onLine === false;
      const canReloadPage = offline || this.state.errorKind === "page-module";
      const returnToSessions = typeof window !== "undefined" &&
        isSessionDetail(window.location.pathname);
      return (
        <main className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-12">
          <section className="max-w-xl rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm">
            <h1 className="text-2xl font-bold">
              Questa sezione non è disponibile al momento
            </h1>
            <p className="mt-4 text-muted-foreground">
              {offline
                ? "Sei offline. Usa Indietro per tornare alla pagina precedente o ricarica quando torna la connessione."
                : canReloadPage
                ? "Non è stato possibile caricare la pagina. Ricaricala per riprovare senza perdere l’indirizzo o i filtri salvati nel link."
                : "Questa pagina ha un errore. Il resto del sito resta consultabile."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {canReloadPage && (
                <Button type="button" disabled={offline} className="min-h-11" onClick={() => window.location.reload()}>
                  Ricarica la pagina
                </Button>
              )}
              {offline ? null : returnToSessions ? (
                <Button asChild variant={canReloadPage ? "outline" : "default"} className="min-h-11">
                  <a href={sessionsArchivePath}>Torna all’archivio delle sedute</a>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant={canReloadPage ? "outline" : "default"}
                  className="min-h-11"
                  onClick={() => window.location.assign(publicHomePath)}
                >
                  Torna alla homepage
                </Button>
              )}
            </div>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
