import express from "express";

import {
  register,
  login,
  logout,
} from "../controllers/authController.js";

import requireAuth from "../middleware/authMiddleware.js";
import pool from "../config/db.js";

const router = express.Router();

// Register user
router.post("/register", register);

// Login user
router.post("/login", login);

// Logout user
router.post("/logout", logout);

// Get authenticated user
router.get("/me", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email
       FROM sweety.users
       WHERE id = $1`,
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "User not found.",
      });
    }

    return res.status(200).json({
      userId: req.userId,
      user: result.rows[0],
    });

  } catch (error) {
    console.error("Fetching user failed", error.code);

    return res.status(500).json({
      message: "Could not load user details.",
    });
  }
});

export default router;