import { Component, useEffect, useState, useSyncExternalStore, type ErrorInfo, type ReactNode } from "react";
import { useLocation } from "wouter";

import { LumeraSpenta } from "@/components/spenta/LumeraSpenta";
import { keepOfflineScene } from "@/lib/offlineScene";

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

/** Un titolo e un comando: errore, file mancante, rete assente. */
function Unavailable({ kind }: { kind: ErrorKind }) {
  const online = useOnline();
  const [waited, setWaited] = useState(!online);
  if (!online && !waited) setWaited(true);

  // La luce torna, poi la pagina si riapre da sola.
  useEffect(() => {
    if (!online || !waited) return undefined;
    const timer = window.setTimeout(() => window.location.reload(), 2400);
    return () => window.clearTimeout(timer);
  }, [online, waited]);

  if (!online)
    return (
      <LumeraSpenta title="Non c’è rete" awake={false}>
        <div className="sp-actions">
          <button type="button" className="sp-main" onClick={() => window.history.back()}>
            Torna indietro
          </button>
        </div>
      </LumeraSpenta>
    );
  if (waited) return <LumeraSpenta title="La rete è tornata">{null}</LumeraSpenta>;
  const reload = kind === "page-module";
  return (
    <LumeraSpenta title="Questa pagina non si apre" unsteady={!reload}>
      <div className="sp-actions">
        {reload && (
          <button type="button" className="sp-main" onClick={() => window.location.reload()}>
            Ricarica la pagina
          </button>
        )}
        {isSessionDetail(window.location.pathname) ? (
          <a href={sessionsArchivePath} className={reload ? undefined : "sp-main"}>
            Torna all’archivio delle sedute
          </a>
        ) : (
          !reload && (
            <button
              type="button"
              className="sp-main"
              onClick={() => window.location.assign(publicHomePath)}
            >
              Torna alla homepage
            </button>
          )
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
  useEffect(keepOfflineScene, []);
  return <PublicErrorBoundary path={path}>{children}</PublicErrorBoundary>;
}
