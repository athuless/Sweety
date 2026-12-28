import "dotenv/config";
import { readFileSync } from "node:fs";
import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
    host: process.env.PGHOST,
    port: process.env.PGPORT,
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    ssl: process.env.PGHOST === "db" && process.env.LOCAL_COMPOSE === "true" ? false : {
        rejectUnauthorized: true,
        ca: readFileSync(new URL("./supabase.crt", import.meta.url))
    }
});

export default pool;