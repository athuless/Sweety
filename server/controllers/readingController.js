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