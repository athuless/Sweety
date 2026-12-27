import bcrypt from "bcrypt";
import pool from "../config/db.js";
import jwt from "jsonwebtoken";

async function register(req, res) {
  const { name, email, password } = req.body || {};

  // Validate name
  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      message: "Name is required.",
    });
  }

  // Validate email
  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({
      message: "Enter a valid email.",
    });
  }

  // Validate password
  if (typeof password !== "string" || password.trim().length < 8) {
    return res.status(400).json({
      message: "Use at least 8 characters.",
    });
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
      message: "Password exceeds 72 bytes.",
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
      [name.trim(), email.trim().toLowerCase(), hash],
    );

    return res.status(201).json({
      user: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505" && error.constraint === "users_email_unique") {
      return res.status(409).json({
        message: "Email already registered.",
      });
    }

    console.error("Registration failed", error.code);

    return res.status(500).json({
      message: "Could not register user.",
    });
  }
}

// Used when an email is not registered
const dummyHash = await bcrypt.hash("unused", 12);

async function login(req, res) {
  const { email, password } = req.body || {};

  // Validate input
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    return res.status(400).json({
      message: "Email and password are required.",
    });
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({
      message: "Password exceeds 72 bytes.",
    });
  }

  try {
    // Find the user
    const result = await pool.query(
      `SELECT id, name, email, password_hash
             FROM sweety.users
             WHERE LOWER(BTRIM(email)) = $1`,
      [email.trim().toLowerCase()],
    );

    const user = result.rows[0];

    // Compare password with stored hash
    const matches = await bcrypt.compare(
      password,
      user?.password_hash ?? dummyHash,
    );

    // Check credentials
    if (!user || !matches) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Generate JWT token
    const token = jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, {
      algorithm: "HS256",
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });
    // Store JWT in an HTTP-only cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/api",
      maxAge: 60 * 60 * 1000,
    });

    // Return token and user details
    // Return user details
    return res.status(200).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login failed", error.code || error.name);

    return res.status(500).json({
      message: "Could not log in.",
    });
  }
}

// Logout user
function logout(req, res) {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api",
  });

  return res.status(200).json({
    message: "Logged out successfully.",
  });
}

export { register, login, logout };
