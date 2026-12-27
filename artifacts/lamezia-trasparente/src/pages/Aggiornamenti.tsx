import { useEffect, useRef, useState } from "react";
import { Bell, Check, Plus, X, Landmark, FileText, Search } from "lucide-react";
import { apiFetch, configuredApiBaseUrl } from "../lib/apiBaseUrl";
import "./aggiornamenti.css";
type Mode = "local" | "now" | "daily";
type Prefs = Record<string, Mode>;
type Entry = {
  id: string;
  title: string;
  tags: string[];
  date: string;
  url: string;
};
type Data = { items: Entry[]; topics: Record<string, string>; key: string };
const path =
  !configuredApiBaseUrl &&
  [
    "lameziatrasparente.it",
    "www.lameziatrasparente.it",
    "lamezia-trasparente.pages.dev",
  ].includes(location.hostname)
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
function encode(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}
async function sync(prefs: Prefs, key: string) {
  const remote = Object.fromEntries(
    Object.entries(prefs).filter(([, m]) => m !== "local"),
  );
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
export function Aggiornamenti() {
  const [data, set] = useState<Data>(),
    [failed, fail] = useState(false),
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
  async function testPush() {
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
            : "Invio non riuscito. Riattiva gli avvisi.",
      );
    } catch {
      status("Connessione non disponibile. Riprova.");
    }
  }
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let active = true;
    const load = () =>
      apiFetch(path)
        .then((r) => {
          if (!r.ok) throw Error();
          return r.json();
        })
        .then((v) => {
          if (active) {
            set(v);
            fail(false);
          }
        })
        .catch(() => {
          if (active) fail(true);
        });
    void load();
    window.addEventListener("focus", load);
    return () => {
      active = false;
      window.removeEventListener("focus", load);
    };
  }, []);
  if (!data)
    return (
      <div className="luAlerts" role="status">
        {failed ? (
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
      JSON.stringify({ prefs: next, read: seen.slice(-600) }),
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
      if ((prefs[id] && prefs[id] !== "local") || (!remove && mode !== "local"))
        await sync(next, key);
      persist(next, read);
      update(next);
      if (!Object.keys(next).length) personal(false);
      modal.current?.close();
    } catch (e) {
      const reason = (e as Error).message;
      warn(
        reason === "home"
          ? "Su iPhone apri in Safari, scegli Condividi → Aggiungi alla schermata Home e riapri dall’icona."
          : reason === "support"
            ? "Questo browser non supporta gli avvisi. Scegli Solo su ’a Lumera."
            : reason === "denied"
              ? "Permesso non concesso. Controlla le impostazioni del dispositivo."
              : "Salvataggio non riuscito. Riprova o controlla i permessi del browser.",
      );
    } finally {
      wait(false);
    }
  }
  const row = (k: string) => (
    <button key={k} className="luRow" onClick={() => edit(k)}>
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
        <nav aria-label="Aggiornamenti">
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
        {failed && (
          <p role="status">
            Aggiornamento non riuscito. Vedi gli ultimi dati caricati.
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
            {ids.some((k) => prefs[k] !== "local") && (
              <>
                <button className="luRow" onClick={testPush}>
                  <Bell />
                  Invia una notifica di prova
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
            <label>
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
            <div className="luChoices">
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
