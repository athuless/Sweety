import pool from "../config/db.js";

export async function getDailyReport(req, res) {
  const { date } = req.query;

  // Validate selected date
  if (
    typeof date !== "string" ||
    !/^(?!0000)\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  ) {
    return res.status(400).json({
      message: "Enter a valid date (YYYY-MM-DD)."
    });
  }

  try {
    // Fetch readings for the selected date
    const result = await pool.query(
      `SELECT time_slot AS "timeSlot",
              glucose_mg_dl AS "glucoseMgDl"
       FROM sweety.glucose_readings
       WHERE user_id = $1 AND reading_date = $2
       ORDER BY CASE time_slot
         WHEN 'morning_fasting' THEN 1
         WHEN 'after_breakfast' THEN 2
         WHEN 'after_lunch' THEN 3
         WHEN 'after_dinner' THEN 4
       END`,
      [req.userId, date]
    );

    const readings = result.rows;

    // Extract glucose values
    const values = readings.map(row => row.glucoseMgDl);

    // Calculate total and count
    const count = values.length;

    const total = values.reduce(
      (sum, value) => sum + value,
      0
    );

    // Return report
    return res.status(200).json({
      date,
      count,
      highest: count ? Math.max(...values) : null,
      lowest: count ? Math.min(...values) : null,
      average: count
        ? Number((total / count).toFixed(1))
        : null,
      readings
    });

  } catch (error) {
    console.error("Daily report failed", error.code);

    return res.status(500).json({
      message: "Could not load daily report."
    });
  }
}