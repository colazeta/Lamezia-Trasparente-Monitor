import { withPublicBasePath } from "./publicBasePath";

const FILE = "/senza-rete.js";

/**
 * Prepara la pagina che si vede aprendo il sito senza rete: 40 KB, a pagina
 * ferma e mai con il risparmio dati. Se il dispositivo ha già un altro
 * programma del sito, come le notifiche, non lo sostituisce.
 */
export function keepOfflineScene() {
  if (window.location.protocol !== "https:" || !("serviceWorker" in navigator)) return undefined;
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData) return undefined;
  const timer = window.setTimeout(async () => {
    try {
      const current = await navigator.serviceWorker.getRegistration();
      const running = current?.active ?? current?.waiting ?? current?.installing;
      if (running && !new URL(running.scriptURL).pathname.endsWith(FILE)) return;
      await navigator.serviceWorker.register(withPublicBasePath(FILE), { updateViaCache: "none" });
    } catch {
      // Senza, il sito funziona come prima: resta la pagina del browser.
    }
  }, 5000);
  return () => window.clearTimeout(timer);
}
