import express from "express";
import request from "supertest";
import { beforeEach, expect, test, vi } from "vitest";
import { devicePush } from "./devicePush";

const { query, sendNotification } = vi.hoisted(() => ({
  query: vi.fn(),
  sendNotification: vi.fn(),
}));
vi.mock("@workspace/db", () => ({ pool: { query } }));
vi.mock("web-push", () => ({ default: { sendNotification } }));

const app = express().use(express.json()).use("/api/device-push", devicePush);
const testPush = () =>
  request(app)
    .post("/api/device-push/test")
    .set("Origin", "https://lamezia-trasparente.pages.dev")
    .send({ token: "t".repeat(43) });

beforeEach(() => {
  vi.resetAllMocks();
});

test.each([
  [0, 404],
  [1, 429],
])(
  "distinguishes expired and rate-limited registrations (%i rows)",
  async (rowCount, status) => {
    query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rowCount });
    await testPush().expect(status);
    expect(query.mock.calls[0]![1]).toEqual(query.mock.calls[1]![1]);
    expect(sendNotification).not.toHaveBeenCalled();
  },
);

test("accepts a test only after provider acceptance", async () => {
  query
    .mockResolvedValueOnce({ rows: [{ subscription: {} }] })
    .mockResolvedValueOnce({ rowCount: 1, rows: [{}] });
  sendNotification.mockResolvedValueOnce({ statusCode: 201 });
  await testPush().expect(202);
  expect(sendNotification).toHaveBeenCalledTimes(1);
});
