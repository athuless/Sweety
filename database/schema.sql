-- Sweety uses the Express API to access these tables.
-- Keep this schema outside the schemas exposed by the Supabase Data API.
BEGIN;

CREATE SCHEMA IF NOT EXISTS sweety;

CREATE TABLE IF NOT EXISTS sweety.users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL CHECK (btrim(name) <> ''),
    email TEXT NOT NULL CHECK (btrim(email) <> ''),
    password_hash TEXT NOT NULL CHECK (password_hash <> ''),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Treat different capitalization of the same email as one account.
CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique
    ON sweety.users (lower(btrim(email)));

CREATE TABLE IF NOT EXISTS sweety.glucose_readings (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES sweety.users(id),
    reading_date DATE NOT NULL,
    time_slot TEXT NOT NULL CHECK (time_slot IN (
        'morning_fasting', 'after_breakfast', 'after_lunch', 'after_dinner'
    )),
    glucose_mg_dl INTEGER NOT NULL CHECK (glucose_mg_dl BETWEEN 40 AND 600),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    -- Four possible slots and one reading per slot allow up to four per day.
    CONSTRAINT one_reading_per_slot UNIQUE (user_id, reading_date, time_slot)
);

-- The API checks for future dates and fractional inputs before saving a reading.
COMMIT;

-- A successful setup returns two rows.
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'sweety'
  AND table_name IN ('users', 'glucose_readings')
ORDER BY table_name;

ALTER TABLE sweety.users ENABLE ROW LEVEL SECURITY;

ALTER TABLE sweety.glucose_readings ENABLE ROW LEVEL SECURITY;