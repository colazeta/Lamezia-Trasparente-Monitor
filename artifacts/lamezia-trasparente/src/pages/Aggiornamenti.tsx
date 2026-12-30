import { useEffect, useRef, useState } from "react";
import { Bell, Check, Plus, X, Landmark, FileText, Search } from "lucide-react";
import { apiFetch, configuredApiBaseUrl } from "../lib/apiBaseUrl";
import {
  lumeraTopics,
  parseLumeraFeed,
  type LumeraFeedEntry,
} from "../lib/lumeraFeed";
import "./aggiornamenti.css";
type Mode = "local" | "now" | "daily";
type Prefs = Record<string, Mode>;
type Entry = LumeraFeedEntry;
type Data = {
  items: Entry[];
  topics: Record<string, string>;
  key: string | null;
};
const path =
  !configuredApiBaseUrl && location.hostname === "lamezia-trasparente.pages.dev"
    ? "https://lamezia-trasparente-api.onrender.com/api/device-push"
    : "/api/device-push";
const storage = "lumera.alerts.1";
function stored() {
  try {
    return JSON.parse(localStorage.getItem(storage) || "{}");
  } catch {
    return {};
  }
}
const modes: Record<Mode, string> = {
  local: "Solo su ’a Lumera",
  now: "Avvisi sul telefono",
  daily: "Riepilogo dalle 19",
};
const categories: Record<string, string[]> = {
  Luoghi: ["sambiase", "nicastro", "eufemia", "caronte"],
  Comune: ["albo", "delibere", "contratti"],
  Temi: ["scuole", "ambiente", "strade", "pnrr"],
};
function remotePrefs(prefs: Prefs) {
  return Object.fromEntries(
    Object.entries(prefs).filter(([, mode]) => mode !== "local"),
  );
}
function encode(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}
async function sync(prefs: Prefs, key: string | null) {
  const remote = remotePrefs(prefs);
  const token = localStorage.getItem(storage + ".token");
  async function send(suffix: string, body: object) {
    const r = await apiFetch(path + suffix, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw Error();
  }
  if (!Object.keys(remote).length) {
    if (token) {
      await send("/remove", { token });
      localStorage.removeItem(storage + ".token");
      try {
        await (
          await (
            await navigator.serviceWorker.getRegistration()
          )?.pushManager.getSubscription()
        )?.unsubscribe();
      } catch {
        /* server already detached */
      }
    }
    return;
  }
  if (!key) throw Error("offline");
  if (
    /iPhone|iPad|iPod/.test(navigator.userAgent) &&
    !matchMedia("(display-mode: standalone)").matches
  )
    throw Error("home");
  if (
    !window.isSecureContext ||
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  )
    throw Error("support");
  if ((await Notification.requestPermission()) !== "granted")
    throw Error("denied");
  const owner = token || encode(crypto.getRandomValues(new Uint8Array(32)));
  localStorage.setItem(storage + ".token", owner);
  await navigator.serviceWorker.register("/lumera-push.js");
  const reg = await navigator.serviceWorker.ready;
  const applicationServerKey = Uint8Array.from(
    atob(key.replaceAll("-", "+").replaceAll("_", "/")),
    (c) => c.charCodeAt(0),
  );
  const subscription = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey,
  });
  await send("", { subscription, prefs: remote, token: owner });
}

/** Update an existing registration without asking for permission again. */
async function syncExistingPreferences(prefs: Prefs) {
  const remote = remotePrefs(prefs);
  if (!Object.keys(remote).length) {
    await sync(prefs, null);
    return true;
  }
  const token = localStorage.getItem(storage + ".token");
  if (!token) return false;
  const response = await apiFetch(path + "/prefs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, prefs: remote }),
  });
  if (response.status === 404) return false;
  if (!response.ok) throw Error();
  return true;
}

export function Aggiornamenti() {
  const [data, set] = useState<Data>(),
    [failed, fail] = useState(false),
    [unavailable, setUnavailable] = useState(false),
    [tab, show] = useState(0),
    [only, personal] = useState(location.search.includes("seguiti=1"));
  const [prefs, update] = useState<Prefs>(() => stored().prefs || {}),
    [read, mark] = useState<string[]>(() => stored().read || []);
  const [term, search] = useState(""),
    [category, choose] = useState(""),
    [id, pick] = useState(""),
    [mode, select] = useState<Mode>("local"),
    [busy, wait] = useState(false),
    [error, warn] = useState("");
  const [delivery, status] = useState("");
  async function reactivate() {
    wait(true);
    status("Riattivazione in corso…");
    try {
      await sync(prefs, data?.key ?? null);
      status(
        "Iscrizione aggiornata. Invia una prova per verificare la ricezione.",
      );
    } catch (e) {
      status(
        (e as Error).message === "denied"
          ? "Consenti le notifiche nelle impostazioni del dispositivo e riprova."
          : "Riattivazione non riuscita. Controlla la connessione e i permessi.",
      );
    } finally {
      wait(false);
    }
  }
  async function testPush() {
    if (!data?.key) {
      status("Web Push non disponibile. Riprova quando l’API è raggiungibile.");
      return;
    }
    wait(true);
    status("Invio in corso…");
    try {
      const response = await apiFetch(path + "/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: localStorage.getItem(storage + ".token"),
        }),
      });
      status(
        response.status === 202
          ? "Prova inviata. Controlla il telefono."
          : response.status === 429
            ? "Attendi un minuto. Se il problema continua, riattiva gli avvisi."
            : response.status === 404
              ? "Iscrizione scaduta. Riattiva gli avvisi."
              : "Invio non riuscito. Riattiva gli avvisi.",
      );
    } catch {
      status("Connessione non disponibile. Riprova.");
    } finally {
      wait(false);
    }
  }
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let active = true;
    let loading = false;
    let hasFeed = false;
    let controller: AbortController | undefined;
    const refresh = async () => {
      if (loading) return;
      loading = true;
      controller = new AbortController();
      const timeout = window.setTimeout(() => controller?.abort(), 90000);
      // Serve local interests while a sleeping API wakes up. A late static
      // response must never replace a live key.
      let live = false;
      const fallback = async () => {
        try {
          const response = await fetch("/data/aggiornamenti.json", {
            signal: AbortSignal.timeout(15000),
          });
          if (!response.ok) throw Error();
          const items = parseLumeraFeed(await response.json());
          if (!active || live) return;
          hasFeed = true;
          set({ items, topics: lumeraTopics, key: null });
          setUnavailable(false);
        } catch {
          // Show an error only if both sources fail.
        }
      };
      const local = hasFeed ? undefined : fallback();
      try {
        const response = await apiFetch(path, {
          signal: controller.signal,
        });
        if (!response.ok) throw Error();
        const value = await response.json();
        if (
          typeof value?.key !== "string" ||
          !Array.isArray(value.items) ||
          !value.topics
        )
          throw Error();
        if (!active) return;
        live = true;
        hasFeed = true;
        set(value);
        fail(false);
        setUnavailable(false);
      } catch {
        if (!active) return;
        fail(true);
        await (local ?? fallback());
        if (active && !hasFeed) setUnavailable(true);
      } finally {
        window.clearTimeout(timeout);
        loading = false;
      }
    };
    void refresh();
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      controller?.abort();
      window.removeEventListener("focus", refresh);
    };
  }, []);
  if (!data)
    return (
      <div className="luAlerts" role="status">
        {unavailable ? (
          <button onClick={() => location.reload()}>
            Aggiornamenti non disponibili. Riprova
          </button>
        ) : (
          "Caricamento…"
        )}
      </div>
    );
  const { items, topics, key } = data;
  const ids = Object.keys(prefs).filter((k) => topics[k]);
  const filtered = items.filter((e) => e.tags.some((t) => prefs[t]));
  const list = only && ids.length ? filtered : items;
  const unread = list.filter((e) => !read.includes(e.id)).length;
  function persist(next: Prefs, seen: string[]) {
    localStorage.setItem(
      storage,
      JSON.stringify({ prefs: next, read: seen.slice(-1000) }),
    );
  }
  function viewed(all: string[]) {
    const next = [...new Set([...read, ...all])];
    mark(next);
    try {
      persist(prefs, next);
    } catch {}
  }
  function edit(k: string) {
    warn("");
    pick(k);
    select(prefs[k] || "local");
    modal.current?.showModal();
  }
  async function save(remove = false) {
    const next = { ...prefs };
    if (remove) delete next[id];
    else next[id] = mode;
    status("");
    wait(true);
    warn("");
    try {
      const wasRemote = prefs[id] === "now" || prefs[id] === "daily";
      const willRemote = !remove && mode !== "local";
      if (wasRemote) {
        if ((await syncExistingPreferences(next)) === false) {
          if (willRemote) throw Error("expired");
          status(
            "Iscrizione scaduta. Riattiva gli avvisi per gli altri interessi.",
          );
        }
      } else if (!remove && willRemote) await sync(next, key);
      persist(next, read);
      update(next);
      if (!Object.keys(next).length) personal(false);
      modal.current?.close();
    } catch (e) {
      const reason = (e as Error).message;
      const messages: Record<string, string> = {
        expired:
          "Iscrizione scaduta. Chiudi e scegli Riattiva gli avvisi in Seguiti.",
        offline:
          "Web Push non disponibile. Scegli Solo su ’a Lumera o riprova quando l’API è raggiungibile.",
        home: "Su iPhone apri in Safari, scegli Condividi → Aggiungi alla schermata Home e riapri dall’icona.",
        support:
          "Questo browser non supporta gli avvisi. Scegli Solo su ’a Lumera.",
        denied:
          "Permesso non concesso. Controlla le impostazioni del dispositivo.",
      };
      warn(
        messages[reason] ??
          "Salvataggio non riuscito. Riprova o controlla i permessi del browser.",
      );
    } finally {
      wait(false);
    }
  }
  const row = (k: string) => (
    <button disabled={busy} key={k} className="luRow" onClick={() => edit(k)}>
      <span>
        {topics[k]}
        {prefs[k] && <small>{modes[prefs[k]]}</small>}
      </span>
      {prefs[k] ? <Check /> : <Plus />}
    </button>
  );
  const results = Object.keys(topics).filter(
    (k) =>
      (!category || categories[category]?.includes(k)) &&
      (topics[k] + k)
        .toLowerCase()
        .replace(/[^a-z]/g, "")
        .includes(term.toLowerCase().replace(/[^a-z]/g, "")),
  );
  return (
    <div className="luAlerts">
      <div>
        <h1>
          Aggiornamenti<span>.</span>
        </h1>
        <nav className="civic-views" aria-label="Aggiornamenti">
          {["Novità", "Seguiti"].map((s, i) => (
            <button
              key={s}
              aria-pressed={tab === i || (i === 1 && tab === 2)}
              onClick={() => show(i)}
            >
              {s}
              {i === 1 && ids.length ? " · " + ids.length : ""}
            </button>
          ))}
        </nav>
        {!key && !failed && (
          <p role="status">Verifica degli avvisi sul telefono in corso…</p>
        )}
        {failed && (
          <p role="status">
            {key
              ? "Aggiornamento non riuscito. Vedi gli ultimi dati caricati."
              : "Puoi leggere gli ultimi dati. Gli avvisi sul telefono non sono disponibili: nessun invio né conferma di consegna."}
          </p>
        )}
        {tab === 0 ? (
          <button
            className="luHero"
            onClick={() => (ids.length ? personal(!only) : show(2))}
          >
            <span>Mentre eri via</span>
            <strong>
              {unread ? unread + " da leggere" : "Hai letto tutto"}
            </strong>
            <b>
              {ids.length
                ? only
                  ? "Mostra tutto"
                  : filtered.length + " per te"
                : "Scegli cosa seguire"}{" "}
              →
            </b>
          </button>
        ) : (
          <>
            <button
              className="luAction"
              onClick={() => show(tab === 1 ? 2 : 1)}
            >
              {tab === 1 ? "＋ Cerca interessi" : "← Torna ai seguiti"}
            </button>
            <p>
              Le preferenze restano su questo dispositivo. Per le push salviamo
              anche iscrizione e interessi sul server.
            </p>
            {key && ids.some((k) => prefs[k] !== "local") && (
              <>
                <button disabled={busy} className="luRow" onClick={testPush}>
                  <Bell />
                  Invia una notifica di prova
                </button>
                <button disabled={busy} className="luRow" onClick={reactivate}>
                  Riattiva gli avvisi
                </button>
                <small role="status">{delivery}</small>
              </>
            )}
          </>
        )}
      </div>
      <section>
        {tab === 0 ? (
          <>
            <div className="luLine">
              <h2>{only && ids.length ? "Per te" : "Ultimi 7 giorni"}</h2>
              {!!unread && (
                <button onClick={() => viewed(list.map((e) => e.id))}>
                  Segna tutte lette
                </button>
              )}
            </div>
            {!list.length && <p>Nessun aggiornamento recente.</p>}
            {list.map((e) => (
              <a
                className="luRow"
                href={e.url}
                key={e.id}
                onClick={() => viewed([e.id])}
              >
                {e.tags.includes("contratti") ? <FileText /> : <Landmark />}
                <span>
                  <small>
                    {topics[e.tags[0]!]} ·{" "}
                    {new Date(e.date).toLocaleDateString("it-IT", {
                      day: "numeric",
                      month: "long",
                    })}
                  </small>
                  {e.title}
                </span>
                {!read.includes(e.id) && <i aria-label="Da leggere" />}
              </a>
            ))}
          </>
        ) : tab === 1 ? (
          <>
            <h2>{ids.length ? "I tuoi interessi" : "Da dove iniziare?"}</h2>
            {(ids.length ? ids : ["albo", "caronte", "contratti"]).map(row)}
          </>
        ) : (
          <>
            <h2>Cosa vuoi seguire?</h2>
            <label className="civic-search">
              <Search />
              <input
                type="search"
                placeholder="Cerca luoghi, atti o temi"
                aria-label="Cerca interessi"
                value={term}
                onChange={(e) => {
                  search(e.target.value);
                  choose("");
                }}
              />
            </label>
            <div
              className="luChoices civic-switch"
              role="group"
              aria-label="Filtra gli interessi"
            >
              {Object.keys(categories).map((c) => (
                <button
                  key={c}
                  aria-pressed={category === c}
                  onClick={() => {
                    choose(c === category ? "" : c);
                    search("");
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
            <p>
              Luoghi e temi sono riconosciuti nel titolo degli atti e dei
              contratti.
            </p>
            {results.length ? (
              results.map(row)
            ) : (
              <p>Nessun interesse trovato.</p>
            )}
          </>
        )}
      </section>
      <dialog
        ref={modal}
        aria-labelledby="luTitle"
        onCancel={(e) => {
          if (busy) e.preventDefault();
        }}
      >
        <div className="luLine">
          <Bell />
          <button
            disabled={busy}
            aria-label="Chiudi"
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
        </div>
        <h2 id="luTitle">{topics[id]}</h2>
        {(Object.keys(modes) as Mode[]).map((k) => (
          <button
            disabled={busy}
            key={k}
            className="luRow"
            aria-pressed={mode === k}
            onClick={() => {
              select(k);
              warn("");
            }}
          >
            {modes[k]}
            {mode === k && <Check />}
          </button>
        ))}
        <p>
          Puoi rimuovere l’interesse dai Seguiti. Le iscrizioni push scadono
          dopo un anno senza modifiche.
        </p>
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className="luAction" onClick={() => save()}>
          {busy ? "Attendi…" : prefs[id] ? "Salva modifiche" : "Segui"}
        </button>
        {prefs[id] && (
          <button
            disabled={busy}
            className="luRemove"
            onClick={() => save(true)}
          >
            Non seguire più
          </button>
        )}
      </dialog>
    </div>
  );
}
