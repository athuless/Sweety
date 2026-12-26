import pool from "../config/db.js";

export async function getReadings(req, res) {
  try {
    const result = await pool.query(
      `SELECT id,
              TO_CHAR(reading_date, 'YYYY-MM-DD') AS "readingDate",
              time_slot AS "timeSlot",
              glucose_mg_dl AS "glucoseMgDl"
       FROM sweety.glucose_readings
       WHERE user_id = $1
       ORDER BY reading_date DESC, id DESC`,
      [req.userId]
    );

    return res.json({
      readings: result.rows
    });

  } catch (error) {
    console.error("Fetching readings failed", error.code);

    return res.status(500).json({
      message: "Could not load readings."
    });
  }
}

const slots = [
  "morning_fasting",
  "after_breakfast",
  "after_lunch",
  "after_dinner"
];

export async function addReading(req, res) {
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

  try {
    // Insert glucose reading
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

      return res.status(409).json({ message });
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