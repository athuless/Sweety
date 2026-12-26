import { test } from "node:test";
import assert from "node:assert/strict";
import pool from "../config/db.js";

import {
  validateReading
} from "../controllers/readingController.js";

import {
  getDailyReport,
  getMonthlyReport,
  getMonthToDateReport
} from "../controllers/reportController.js";

// Mock Express response
function response() {
  return {
    status(code) {
      this.code = code;
      return this;
    },

    json(data) {
      this.body = data;
    }
  };
}

// Helper function for glucose validation
function validate(value) {
  const body = {
    readingDate: "2026-12-25",
    timeSlot: "morning_fasting",
    glucoseMgDl: value
  };

  const res = response();

  validateReading({ body }, res, () => {
    res.passed = true;
  });

  return res;
}

// Test 1: Valid glucose boundaries
test("Accepts both glucose limits", () => {
  for (const value of [40, 600]) {
    assert.equal(validate(value).passed, true);
  }
});

// Test 2: Invalid glucose values
test("Rejects missing, fractional and out-of-range values", () => {
  for (const value of [undefined, 39, 600.5, 98.5, 601]) {
    const res = validate(value);

    assert.equal(res.code, 400);
    assert.ok(!res.passed);
  }
});

// Test 3: Daily report calculation
test("Daily report rounds the average to one decimal", async t => {
  const rows = [95, 145, 160, 135].map(
    glucoseMgDl => ({ glucoseMgDl })
  );

  t.mock.method(pool, "query", async () => ({ rows }));

  const res = response();

  await getDailyReport(
    { userId: 7, query: { date: "2026-12-25" } },
    res
  );

  assert.equal(res.body.count, 4);
  assert.equal(res.body.average, 133.8);
});

// Tests 4, 5 and 6: Report date ranges
for (const [report, date, start, end] of [
  [
    getMonthToDateReport,
    "2026-12-25",
    "2026-12-01",
    "2026-12-25"
  ],
  [
    getMonthlyReport,
    "2027-01-01",
    "2026-12-01",
    "2026-12-31"
  ],
  [
    getMonthlyReport,
    "2024-03-31",
    "2024-02-01",
    "2024-02-29"
  ]
]) {
  test(`Report covers ${start} to ${end}`, async t => {
    const rows = [
      {
        count: "0",
        highest: null,
        lowest: null,
        average: null
      }
    ];

    const query = t.mock.method(
      pool,
      "query",
      async () => ({ rows })
    );

    const res = response();

    await report(
      { userId: 7, query: { date } },
      res
    );

    assert.deepEqual(
      query.mock.calls[0].arguments[1],
      [7, start, end]
    );

    assert.equal(res.body.count, 0);
    assert.equal(res.body.average, null);
  });
}