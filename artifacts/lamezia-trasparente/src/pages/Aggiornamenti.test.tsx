import { beforeEach, afterEach, expect, test, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Aggiornamenti } from "./Aggiornamenti";
import { apiFetch } from "../lib/apiBaseUrl";

vi.mock("../lib/apiBaseUrl", () => ({
  configuredApiBaseUrl: null,
  apiFetch: vi.fn(),
}));

const mockedApiFetch = vi.mocked(apiFetch);
const requestPermission = vi.fn();
const storage = "lumera.alerts.1";
const token = "t".repeat(43);
const topics = { albo: "Albo pretorio", caronte: "Terme di Caronte" };

function response(value: unknown, ok = true) {
  return {
    ok,
    status: ok ? 200 : 503,
    json: async () => value,
  } as Response;
}

function apiResponse() {
  return response({ items: [], topics, key: "k".repeat(87) });
}

async function openAlboPreferences() {
  render(<Aggiornamenti />);
  fireEvent.click(await screen.findByRole("button", { name: /^Seguiti/u }));
  fireEvent.click(
    await screen.findByRole("button", { name: /Albo pretorio/u }),
  );
  await screen.findByRole("dialog");
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  requestPermission.mockResolvedValue("denied");
  vi.stubGlobal("Notification", { permission: "denied", requestPermission });
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value() {
      this.setAttribute("open", "");
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value() {
      this.removeAttribute("open");
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test("switching an interest to local does not request a revoked permission", async () => {
  localStorage.setItem(
    storage,
    JSON.stringify({ prefs: { albo: "now", caronte: "now" }, read: [] }),
  );
  localStorage.setItem(storage + ".token", token);
  mockedApiFetch.mockImplementation(async (input, init) => {
    if (String(input) === "/api/device-push" && !init?.method)
      return apiResponse();
    if (String(input) === "/api/device-push/prefs") return response(undefined);
    throw new Error(`Unexpected request: ${String(input)}`);
  });

  await openAlboPreferences();
  fireEvent.click(screen.getByRole("button", { name: "Solo su ’a Lumera" }));
  fireEvent.click(screen.getByRole("button", { name: "Salva modifiche" }));

  await waitFor(() => {
    const saved = JSON.parse(localStorage.getItem(storage)!);
    expect(saved.prefs).toEqual({ albo: "local", caronte: "now" });
  });
  expect(requestPermission).not.toHaveBeenCalled();
  const update = mockedApiFetch.mock.calls.find(
    ([input]) => String(input) === "/api/device-push/prefs",
  );
  expect(update).toBeDefined();
  expect(JSON.parse(String(update?.[1]?.body)).prefs).toEqual({
    caronte: "now",
  });
});

test("changing an existing push frequency uses preferences without requesting permission", async () => {
  localStorage.setItem(
    storage,
    JSON.stringify({ prefs: { albo: "now", caronte: "now" }, read: [] }),
  );
  localStorage.setItem(storage + ".token", token);
  mockedApiFetch.mockImplementation(async (input, init) => {
    if (String(input) === "/api/device-push" && !init?.method)
      return apiResponse();
    if (String(input) === "/api/device-push/prefs") return response(undefined);
    throw new Error(`Unexpected request: ${String(input)}`);
  });

  await openAlboPreferences();
  fireEvent.click(screen.getByRole("button", { name: "Riepilogo dalle 19" }));
  fireEvent.click(screen.getByRole("button", { name: "Salva modifiche" }));

  await waitFor(() => {
    const saved = JSON.parse(localStorage.getItem(storage)!);
    expect(saved.prefs).toEqual({ albo: "daily", caronte: "now" });
  });
  expect(requestPermission).not.toHaveBeenCalled();
  const update = mockedApiFetch.mock.calls.find(
    ([input]) => String(input) === "/api/device-push/prefs",
  );
  expect(JSON.parse(String(update?.[1]?.body)).prefs).toEqual({
    albo: "daily",
    caronte: "now",
  });
  expect(
    mockedApiFetch.mock.calls.filter(
      ([input, init]) =>
        String(input) === "/api/device-push" && init?.method === "POST",
    ),
  ).toHaveLength(0);
});

test("removing an interest does not request a revoked permission", async () => {
  localStorage.setItem(
    storage,
    JSON.stringify({ prefs: { albo: "now", caronte: "now" }, read: [] }),
  );
  localStorage.setItem(storage + ".token", token);
  mockedApiFetch.mockImplementation(async (input, init) => {
    if (String(input) === "/api/device-push" && !init?.method)
      return apiResponse();
    if (String(input) === "/api/device-push/prefs") return response(undefined);
    throw new Error(`Unexpected request: ${String(input)}`);
  });

  await openAlboPreferences();
  fireEvent.click(screen.getByRole("button", { name: "Non seguire più" }));

  await waitFor(() => {
    const saved = JSON.parse(localStorage.getItem(storage)!);
    expect(saved.prefs).toEqual({ caronte: "now" });
  });
  expect(requestPermission).not.toHaveBeenCalled();
  const update = mockedApiFetch.mock.calls.find(
    ([input]) => String(input) === "/api/device-push/prefs",
  );
  expect(JSON.parse(String(update?.[1]?.body)).prefs).toEqual({
    caronte: "now",
  });
});

test("removing the last push interest detaches the registration without consent", async () => {
  localStorage.setItem(
    storage,
    JSON.stringify({ prefs: { albo: "now" }, read: [] }),
  );
  localStorage.setItem(storage + ".token", token);
  mockedApiFetch.mockImplementation(async (input, init) => {
    if (String(input) === "/api/device-push" && !init?.method)
      return apiResponse();
    if (String(input) === "/api/device-push/remove") return response(undefined);
    throw new Error(`Unexpected request: ${String(input)}`);
  });

  await openAlboPreferences();
  fireEvent.click(screen.getByRole("button", { name: "Non seguire più" }));

  await waitFor(() => {
    const saved = JSON.parse(localStorage.getItem(storage)!);
    expect(saved.prefs).toEqual({});
  });
  expect(localStorage.getItem(storage + ".token")).toBeNull();
  expect(requestPermission).not.toHaveBeenCalled();
  const removal = mockedApiFetch.mock.calls.find(
    ([input]) => String(input) === "/api/device-push/remove",
  );
  expect(JSON.parse(String(removal?.[1]?.body))).toEqual({ token });
});

test("cold start keeps saved local interests available without consent", async () => {
  localStorage.setItem(
    storage,
    JSON.stringify({ prefs: { albo: "local" }, read: [] }),
  );
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" });
  const today = day.format(new Date());
  const tomorrow = day.format(Date.now() + 86400000);
  mockedApiFetch.mockRejectedValue(new Error("API offline"));
  const staticFetch = vi.fn().mockResolvedValue(
    response([
      {
        date: today,
        end: tomorrow,
        kind: "albo",
        title: "Sambiase, percorso di Caronte",
        url: "/albo/albo-2026-1",
      },
    ]),
  );
  vi.stubGlobal("fetch", staticFetch);

  render(<Aggiornamenti />);
  expect(
    await screen.findByText("Sambiase, percorso di Caronte"),
  ).toBeInTheDocument();
  expect(
    await screen.findByText(/Gli avvisi sul telefono non sono disponibili/u),
  ).toBeInTheDocument();
  expect(staticFetch).toHaveBeenCalledWith(
    "/data/aggiornamenti.json",
    expect.objectContaining({ signal: expect.anything() }),
  );

  fireEvent.click(screen.getByRole("button", { name: /^Seguiti/u }));
  fireEvent.click(
    await screen.findByRole("button", { name: /Albo pretorio/u }),
  );
  await screen.findByRole("dialog");
  expect(
    screen.getByRole("button", { name: "Solo su ’a Lumera" }),
  ).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("button", { name: "Salva modifiche" }));

  await waitFor(() => {
    const saved = JSON.parse(localStorage.getItem(storage)!);
    expect(saved.prefs).toEqual({ albo: "local" });
  });
  expect(requestPermission).not.toHaveBeenCalled();
  expect(
    mockedApiFetch.mock.calls.filter(([, init]) => init?.method === "POST"),
  ).toHaveLength(0);
});

test("a slow API leaves local interests accessible and restores push when ready", async () => {
  localStorage.setItem(storage, JSON.stringify({ prefs: { albo: "now" } }));
  let resolve!: (value: Response) => void;
  mockedApiFetch.mockImplementation(
    () =>
      new Promise<Response>((done) => {
        resolve = done;
      }),
  );
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response([])));
  render(<Aggiornamenti />);
  fireEvent.click(await screen.findByRole("button", { name: /^Seguiti/u }));
  fireEvent(window, new Event("focus"));
  expect(mockedApiFetch).toHaveBeenCalledTimes(1);
  expect(screen.queryByText("Invia una notifica di prova")).toBeNull();
  resolve(apiResponse());
  expect(
    await screen.findByText("Invia una notifica di prova"),
  ).toBeInTheDocument();
  expect(requestPermission).not.toHaveBeenCalled();
});

test("an expired registration can be recreated explicitly without sharing local interests", async () => {
  localStorage.setItem(
    storage,
    JSON.stringify({ prefs: { albo: "daily", caronte: "local" } }),
  );
  localStorage.setItem(storage + ".token", token);
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response([])));
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("PushManager", class {});
  requestPermission.mockResolvedValue("granted");
  const subscription = { endpoint: "https://web.push.apple.com/example" };
  const subscribe = vi.fn().mockResolvedValue(subscription);
  vi.stubGlobal("navigator", {
    userAgent: "Android",
    serviceWorker: {
      register: vi.fn(),
      ready: Promise.resolve({ pushManager: { subscribe } }),
    },
  });
  mockedApiFetch.mockResolvedValue(apiResponse());
  render(<Aggiornamenti />);
  fireEvent.click(await screen.findByRole("button", { name: /^Seguiti/u }));
  fireEvent.click(await screen.findByText("Riattiva gli avvisi"));
  expect(await screen.findByText(/Iscrizione aggiornata/u)).toBeInTheDocument();
  expect(requestPermission).toHaveBeenCalledTimes(1);
  const post = mockedApiFetch.mock.calls.find(
    ([, init]) => init?.method === "POST",
  );
  expect(JSON.parse(String(post?.[1]?.body))).toEqual({
    token,
    subscription,
    prefs: { albo: "daily" },
  });
});

test("expired subscriptions still allow unfollowing without requesting permission", async () => {
  localStorage.setItem(
    storage,
    JSON.stringify({ prefs: { albo: "now", caronte: "daily" } }),
  );
  localStorage.setItem(storage + ".token", token);
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response([])));
  mockedApiFetch.mockImplementation(async (_, init) =>
    init?.method === "POST"
      ? new Response(null, { status: 404 })
      : apiResponse(),
  );
  await openAlboPreferences();
  fireEvent.click(screen.getByRole("button", { name: "Non seguire più" }));
  expect(await screen.findByText(/Iscrizione scaduta/u)).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem(storage)!).prefs).toEqual({
    caronte: "daily",
  });
  expect(requestPermission).not.toHaveBeenCalled();
});
