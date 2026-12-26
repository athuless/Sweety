import bcrypt from "bcrypt";
import pool from "./config/db.js";

const email = "demo@example.com";
const password = process.env.DEMO_PASSWORD;

async function seed() {
  // Validate demo password
  if (
    !password ||
    password.trim().length < 8 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    throw new Error(
      "Set DEMO_PASSWORD in server/.env (8+ characters, max 72 bytes)."
    );
  }

  // Hash demo password
  const hash = await bcrypt.hash(password, 12);

  // Create demo user and sample readings
  const result = await pool.query(
    `WITH demo AS (
       INSERT INTO sweety.users (
         name,
         email,
         password_hash
       )
       VALUES ($1, $2, $3)
       ON CONFLICT DO NOTHING
       RETURNING id
     )

     INSERT INTO sweety.glucose_readings (
       user_id,
       reading_date,
       time_slot,
       glucose_mg_dl
     )

     SELECT
       demo.id,
       (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')::date
         - d.days_ago,
       s.slot,
       s.base_value + (d.days_ago * 7) % 13

     FROM demo

     CROSS JOIN generate_series(0, 34) AS d(days_ago)

     CROSS JOIN (VALUES
       ('morning_fasting', 95),
       ('after_breakfast', 145),
       ('after_lunch', 160),
       ('after_dinner', 135)
     ) AS s(slot, base_value)`,

    ["Demo User", email, hash]
  );

  if (result.rowCount === 0) {
    console.log("Email already exists. No user or readings changed.");
    return;
  }

  console.log(`Created ${email} with ${result.rowCount} readings.`);
}

try {
  await seed();
} catch (error) {
  console.error("Seed failed:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}