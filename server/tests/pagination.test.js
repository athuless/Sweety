import test from "node:test";
import assert from "node:assert/strict";
import pool from "../config/db.js";
import { getReadings } from "../controllers/readingController.js";

function response() {
  return {
    status(code) { this.code = code; return this; },
    json(data) { this.data = data; }
  };
}

test("reject invalid pagination and filters before querying", async t => {
  const querySpy = t.mock.method(pool, "query", async () => ({ rows: [] }));
  for (const query of [
    { page: "0" }, { limit: "125" }, { page: "2.5" }, { limit: ["1", "2"] },
    { from: "2026-02-29" }, { from: "2026-04-01", to: "2026-03-01" }, { slot: "other" }
  ]) {
    const res = response();
    await getReadings({ userId: 4, query }, res);
    assert.equal(res.code, 400);
  }
  assert.equal(querySpy.mock.callCount(), 0);
});

test("bind the signed-in user and filters and preserve totals past the last page", async t => {
  const spy = t.mock.method(pool, "query", async () => ({ rows: [{ total: 3, readings: [] }] }));
  const query = { page: "3", limit: "2", from: "2026-02-01", slot: "after_lunch" };
  const res = response();
  await getReadings({ userId: 4, query }, res);
  assert.deepEqual(spy.mock.calls[0].arguments[1], [4, query.from, null, query.slot, 2, 4]);
  assert.deepEqual(res.data, { page: 3, limit: 2, total: 3, totalPages: 2, readings: [] });
});
