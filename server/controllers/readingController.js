import pool from "../config/db.js";

// Allowed time slots
const slots = [
  "morning_fasting",
  "after_breakfast",
  "after_lunch",
  "after_dinner"
];

function validDate(value) {
  return typeof value === "string" &&
    /^(?!0000)\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value;
}

export async function getReadings(req, res) {
  const { page = "1", limit = "20", from = "", to = "", slot = "" } = req.query;
  const positive = value => typeof value === "string" && /^[1-9]\d*$/.test(value);
  // Four readings per day for up to 31 days in the chart.
  if (!positive(page) || !positive(limit) || Number(page) > 1000000 || Number(limit) > 124) {
    return res.status(400).json({ message: "Use page 1-1000000 and limit 1-124." });
  }
  if ((from !== "" && !validDate(from)) || (to !== "" && !validDate(to)) ||
      (from && to && from > to) || (slot !== "" && !slots.includes(slot))) {
    return res.status(400).json({ message: "Invalid date range or time slot." });
  }

  const size = Number(limit);
  const offset = (Number(page) - 1) * size;
  try {
    // Count and page share one snapshot, including when the page is empty.
    const { rows } = await pool.query(
      `WITH filtered AS NOT MATERIALIZED (
         SELECT id, reading_date, time_slot, glucose_mg_dl
         FROM sweety.glucose_readings
         WHERE user_id = $1
           AND ($2::date IS NULL OR reading_date >= $2)
           AND ($3::date IS NULL OR reading_date <= $3)
           AND ($4::text IS NULL OR time_slot = $4)
       ), batch AS (
         SELECT id, to_char(reading_date, 'YYYY-MM-DD') AS "readingDate",
                time_slot AS "timeSlot", glucose_mg_dl AS "glucoseMgDl"
         FROM filtered ORDER BY reading_date DESC, id DESC
         LIMIT $5 OFFSET $6
       )
       SELECT (SELECT count(*)::int FROM filtered) AS total,
              COALESCE(json_agg(batch ORDER BY "readingDate" DESC, id DESC), '[]') AS readings
       FROM batch`,
      [req.userId, from || null, to || null, slot || null, size, offset]
    );
    const { total, readings } = rows[0];
    return res.status(200).json({
      readings, total, page: Number(page), limit: size, totalPages: Math.ceil(total / size)
    });
  } catch (error) {
    console.error("Fetching readings failed", error.code);
    return res.status(500).json({ message: "Could not load readings." });
  }
}

// Validation middleware for creating and updating readings
export function validateReading(req, res, next) {
  const { readingDate, timeSlot, glucoseMgDl } = req.body || {};

  // Check whether glucose value is provided
  if (glucoseMgDl == null || glucoseMgDl === "") {
    return res.status(400).json({
      message: "Please enter a glucose value."
    });
  }

  // Validate glucose range
  if (
    !Number.isInteger(glucoseMgDl) ||
    glucoseMgDl < 40 ||
    glucoseMgDl > 600
  ) {
    return res.status(400).json({
      message: "Enter a whole number between 40 and 600 mg/dl."
    });
  }

  // Validate time slot
  if (!slots.includes(timeSlot)) {
    return res.status(400).json({
      message: "Select a valid time slot."
    });
  }

  // Validate date format and calendar date
  if (
    typeof readingDate !== "string" ||
    !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(readingDate) ||
    Number.isNaN(Date.parse(readingDate)) ||
    new Date(readingDate).toISOString().slice(0, 10) !== readingDate
  ) {
    return res.status(400).json({
      message: "Enter a valid date (YYYY-MM-DD)."
    });
  }

  // Get today's date in Indian time
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Kolkata"
  });

  // Prevent future readings
  if (readingDate > today) {
    return res.status(400).json({
      message: "Date cannot be in the future."
    });
  }

  // Pass control to the next function
  next();
}

// Add a new glucose reading
export async function addReading(req, res) {
  const { readingDate, timeSlot, glucoseMgDl } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO sweety.glucose_readings
       (user_id, reading_date, time_slot, glucose_mg_dl)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT ON CONSTRAINT one_reading_per_slot
       DO NOTHING
       RETURNING id,
         TO_CHAR(reading_date, 'YYYY-MM-DD') AS "readingDate",
         time_slot AS "timeSlot",
         glucose_mg_dl AS "glucoseMgDl"`,
      [req.userId, readingDate, timeSlot, glucoseMgDl]
    );

    // Handle duplicate readings and daily limits
    if (result.rowCount === 0) {
      const count = await pool.query(
        `SELECT COUNT(*)::int AS total
         FROM sweety.glucose_readings
         WHERE user_id = $1 AND reading_date = $2`,
        [req.userId, readingDate]
      );

      const message = count.rows[0].total >= 4
        ? "You can add only 4 readings per day."
        : "You already have a reading for this slot and date.";

      return res.status(409).json({
        message
      });
    }

    return res.status(201).json({
      reading: result.rows[0]
    });

  } catch (error) {
    console.error("Adding reading failed", error.code);

    return res.status(500).json({
      message: "Could not save reading."
    });
  }
}

// Update an existing glucose reading
export async function updateReading(req, res) {
  const { id } = req.params;

  const { readingDate, timeSlot, glucoseMgDl } = req.body;

  // Validate reading ID
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) {
    return res.status(400).json({
      message: "Invalid reading ID."
    });
  }

  try {
    const result = await pool.query(
      `UPDATE sweety.glucose_readings
       SET reading_date = $1,
           time_slot = $2,
           glucose_mg_dl = $3
       WHERE id = $4 AND user_id = $5
       RETURNING id,
         TO_CHAR(reading_date, 'YYYY-MM-DD') AS "readingDate",
         time_slot AS "timeSlot",
         glucose_mg_dl AS "glucoseMgDl"`,
      [readingDate, timeSlot, glucoseMgDl, id, req.userId]
    );

    // Reading does not exist or belongs to another user
    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Reading not found."
      });
    }

    return res.status(200).json({
      reading: result.rows[0]
    });

  } catch (error) {
    // Prevent duplicate readings while updating
    if (
      error.code === "23505" &&
      error.constraint === "one_reading_per_slot"
    ) {
      return res.status(409).json({
        message: "You already have a reading for this slot and date."
      });
    }

    console.error("Updating reading failed", error.code);

    return res.status(500).json({
      message: "Could not update reading."
    });
  }
}

// Delete a glucose reading
export async function deleteReading(req, res) {
  const { id } = req.params;

  // Validate reading ID
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2147483647) {
    return res.status(400).json({
      message: "Invalid reading ID."
    });
  }

  try {
    const result = await pool.query(
      `DELETE FROM sweety.glucose_readings
       WHERE id = $1 AND user_id = $2`,
      [id, req.userId]
    );

    // Check whether a reading was deleted
    if (result.rowCount === 0) {
      return res.status(404).json({
        message: "Reading not found."
      });
    }

    return res.status(200).json({
      message: "Reading deleted successfully."
    });

  } catch (error) {
    console.error("Deleting reading failed", error.code);

    return res.status(500).json({
      message: "Could not delete reading."
    });
  }
}