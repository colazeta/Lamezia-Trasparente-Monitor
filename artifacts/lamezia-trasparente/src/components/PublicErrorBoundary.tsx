import { Component, useEffect, useState, useSyncExternalStore, type ErrorInfo, type ReactNode } from "react";
import { useLocation } from "wouter";

import { keepDarkScene, LumeraSpenta } from "@/components/spenta/LumeraSpenta";

const publicHomePath = import.meta.env.BASE_URL || "/";
const sessionsPath = `${publicHomePath.replace(/\/?$/, "/")}convocazioni/`;
const sessionsArchivePath = `${sessionsPath}#archivio-sedute`;

function isSessionDetail(pathname: string): boolean {
  return pathname.startsWith(sessionsPath) &&
    /^[^/]+\/?$/.test(pathname.slice(sessionsPath.length));
}

function useOnline() {
  return useSyncExternalStore(
    (listener) => {
      window.addEventListener("online", listener);
      window.addEventListener("offline", listener);
      return () => {
        window.removeEventListener("online", listener);
        window.removeEventListener("offline", listener);
      };
    },
    () => navigator.onLine !== false,
    () => true,
  );
}

type ErrorKind = "none" | "section" | "page-module";

/** Che cosa si vede quando una pagina non si apre: errore, file mancante, rete assente. */
function Unavailable({ kind }: { kind: ErrorKind }) {
  const online = useOnline();
  const [waited, setWaited] = useState(!online);
  if (!online && !waited) setWaited(true);
  if (!online)
    return (
      <LumeraSpenta title="Non c’è rete" awake={false}>
        <p role="status">Quando torna, la lumera si riaccende e puoi ricaricare la pagina.</p>
        <div className="sp-actions">
          <button type="button" onClick={() => window.history.back()}>
            Torna indietro
          </button>
        </div>
      </LumeraSpenta>
    );
  const canReloadPage = waited || kind === "page-module";
  const homeStyle = canReloadPage ? undefined : "sp-main";
  return (
    <LumeraSpenta
      title={waited ? "La rete è tornata" : "Questa sezione non è disponibile al momento"}
      unsteady={!canReloadPage}
    >
      <p role="status">
        {canReloadPage
          ? "Ricarica la pagina: l’indirizzo e i filtri salvati nel link restano."
          : "Questa pagina ha un errore. Il resto del sito resta consultabile."}
      </p>
      <div className="sp-actions">
        {canReloadPage && (
          <button type="button" className="sp-main" onClick={() => window.location.reload()}>
            Ricarica la pagina
          </button>
        )}
        {isSessionDetail(window.location.pathname) ? (
          <a href={sessionsArchivePath} className={homeStyle}>
            Torna all’archivio delle sedute
          </a>
        ) : (
          <button
            type="button"
            className={homeStyle}
            onClick={() => window.location.assign(publicHomePath)}
          >
            Torna alla homepage
          </button>
        )}
      </div>
    </LumeraSpenta>
  );
}

type PublicErrorBoundaryProps = {
  children: ReactNode;
  /** Dentro la cornice del sito: il menu resta, e cambiare pagina toglie l’errore. */
  path?: string;
};

type PublicErrorBoundaryState = {
  errorKind: ErrorKind;
};

export class PublicErrorBoundary extends Component<
  PublicErrorBoundaryProps,
  PublicErrorBoundaryState
> {
  state: PublicErrorBoundaryState = { errorKind: "none" };

  static getDerivedStateFromError(error: unknown): PublicErrorBoundaryState {
    // A cached page can request a versioned module that the new release no
    // longer serves. Preserve the current URL and let the visitor retry it.
    const failedModuleLoad =
      error instanceof Error &&
      /^(?:Failed to fetch dynamically imported module(?::|$)|error loading dynamically imported module(?::|$)|Importing a module script failed[.]?$)/i.test(error.message);
    return { errorKind: failedModuleLoad ? "page-module" : "section" };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Public preview render error", error, errorInfo);
  }

  componentDidUpdate(previous: PublicErrorBoundaryProps) {
    if (previous.path !== this.props.path && this.state.errorKind !== "none")
      this.setState({ errorKind: "none" });
  }

  render() {
    if (this.state.errorKind === "none") return this.props.children;
    const page = <Unavailable kind={this.state.errorKind} />;
    return this.props.path === undefined ? <main>{page}</main> : page;
  }
}

/** Ferma l’errore di una pagina senza togliere testata, menu e piè di pagina. */
export function PageErrorBoundary({ children }: { children: ReactNode }) {
  const [path] = useLocation();
  useEffect(keepDarkScene, []);
  return <PublicErrorBoundary path={path}>{children}</PublicErrorBoundary>;
}
