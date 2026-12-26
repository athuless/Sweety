import bcrypt from "bcrypt";
import pool from "../config/db.js";

async function register(req, res) {
    const { name, email, password } = req.body || {};

    // Validate name
    if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
            message: "Name is required."
        });
    }

    // Validate email
    if (typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({
            message: "Enter a valid email."
        });
    }

    // Validate password
    if (typeof password !== "string" || password.trim().length < 8) {
        return res.status(400).json({
            message: "Use at least 8 characters."
        });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
        return res.status(400).json({
            message: "Password exceeds 72 bytes."
        });
    }

    try {
        // Hash the password
        const hash = await bcrypt.hash(password, 12);

        // Insert user into database
        const result = await pool.query(
            `INSERT INTO sweety.users (name, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, name, email`,
            [name.trim(), email.trim().toLowerCase(), hash]
        );

        return res.status(201).json({
            user: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505" &&
            error.constraint === "users_email_unique") {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        console.error("Registration failed", error.code);

        return res.status(500).json({
            message: "Could not register user."
        });
    }
}

export { register };