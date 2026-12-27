import { test } from "vitest";
import assert from "node:assert/strict";
import { allowedEndpoint, labels, select } from "./pushPolicy";
const row = {
  id: "a7",
  url: "/albo/7",
  title: "Caronte",
  date: "2026-12-27",
  tags: labels("Sambiase, percorso di Caronte", ["albo"]),
};
test("deduplicate overlapping preferences and respect the subscription baseline", () => {
  const prefs = { sambiase: "daily", caronte: "now" } as const;
  assert.equal(select([row], prefs, [], false).length, 1);
  assert.equal(select([row], prefs, ["a7"], true).length, 0);
  assert.equal(select([row], { albo: "daily" }, [], false).length, 0);
  assert.equal(select([row], { albo: "daily" }, [], true).length, 1);
});
test("accept Apple and FCM subscriptions only on trusted HTTPS origins", () => {
  for (const u of [
    "https://web.push.apple.com/abc12345",
    "https://fcm.googleapis.com/fcm/send/testing",
  ])
    assert.ok(allowedEndpoint(u));
  for (const u of [
    "https://web.push.apple.com.example.org/testing",
    "http://web.push.apple.com/testing",
    "https://localhost/testing",
  ])
    assert.ok(!allowedEndpoint(u));
});
