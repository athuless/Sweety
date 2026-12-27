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
      `SELECT id,
        time_slot AS "timeSlot",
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
// Shared function for monthly reports
async function rangeReport(req, res, previousMonth) {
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

  let endDate = date;

  // Calculate last day of previous month
  if (previousMonth) {
    const lastDay = new Date(date);

    lastDay.setUTCDate(0);

    endDate = lastDay.toISOString().slice(0, 10);
  }

  // Calculate first day of the reporting month
  const startDate = endDate.slice(0, 7) + "-01";

  try {
    const { rows } = await pool.query(
      `SELECT
          COUNT(*) AS count,
          MAX(glucose_mg_dl) AS highest,
          MIN(glucose_mg_dl) AS lowest,
          ROUND(AVG(glucose_mg_dl), 1) AS average
       FROM sweety.glucose_readings
       WHERE user_id = $1
       AND reading_date BETWEEN $2 AND $3`,
      [req.userId, startDate, endDate]
    );

    const row = rows[0];

    return res.status(200).json({
      startDate,
      endDate,
      count: Number(row.count),
      highest: row.highest,
      lowest: row.lowest,
      average: row.average === null
        ? null
        : Number(row.average)
    });

  } catch (error) {
    console.error("Report failed", error.code);

    return res.status(500).json({
      message: "Could not load report."
    });
  }
}

// Month-to-date report
export function getMonthToDateReport(req, res) {
  return rangeReport(req, res, false);
}

// Previous month report
export function getMonthlyReport(req, res) {
  return rangeReport(req, res, true);
}